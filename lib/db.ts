import { promises as fs } from "fs";
import path from "path";
import { put, head } from "@vercel/blob";
import { WorkOrder } from "./types";

const SEED_FILE = path.join(process.cwd(), "data", "work-orders.json");
const BLOB_PATH = "work-orders.json";
const USE_BLOB = !!process.env.VERCEL;

// local-disk path, used only when NOT on Vercel
const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "work-orders.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function readAll(): Promise<WorkOrder[]> {
  if (USE_BLOB) {
    try {
      const blob = await head(BLOB_PATH);
      const res = await fetch(blob.url, { cache: "no-store" });
      return (await res.json()) as WorkOrder[];
    } catch {
      // no blob yet — seed from the bundled sample data
      const seed = await fs.readFile(SEED_FILE, "utf-8").catch(() => "[]");
      const orders = JSON.parse(seed) as WorkOrder[];
      await writeAll(orders);
      return orders;
    }
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]\n", "utf-8");
  }
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  try {
    return JSON.parse(raw) as WorkOrder[];
  } catch {
    return [];
  }
}

async function writeAll(orders: WorkOrder[]): Promise<void> {
  if (USE_BLOB) {
    await put(BLOB_PATH, JSON.stringify(orders, null, 2), {
      access: "public",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(orders, null, 2) + "\n", "utf-8");
}

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(task, task);
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function getWorkOrders(filters?: { status?: string; q?: string }): Promise<WorkOrder[]> {
  let orders = await readAll();
  if (filters?.status) orders = orders.filter((o) => o.status === filters.status);
  if (filters?.q) {
    const needle = filters.q.trim().toLowerCase();
    if (needle) orders = orders.filter((o) => o.title.toLowerCase().includes(needle));
  }
  return orders.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export async function getWorkOrderById(id: string): Promise<WorkOrder | null> {
  const orders = await readAll();
  return orders.find((o) => o.id === id) ?? null;
}

export async function createWorkOrder(data: Omit<WorkOrder, "id" | "updatedAt">): Promise<WorkOrder> {
  return enqueueWrite(async () => {
    const orders = await readAll();
    const { randomUUID } = await import("crypto");
    const newOrder: WorkOrder = { ...data, id: randomUUID(), updatedAt: new Date().toISOString() };
    orders.push(newOrder);
    await writeAll(orders);
    return newOrder;
  });
}

export async function updateWorkOrder(id: string, data: Omit<WorkOrder, "id" | "updatedAt">): Promise<WorkOrder | null> {
  return enqueueWrite(async () => {
    const orders = await readAll();
    const index = orders.findIndex((o) => o.id === id);
    if (index === -1) return null;
    const updated: WorkOrder = { ...orders[index], ...data, id: orders[index].id, updatedAt: new Date().toISOString() };
    orders[index] = updated;
    await writeAll(orders);
    return updated;
  });
}

export async function deleteWorkOrder(id: string): Promise<boolean> {
  return enqueueWrite(async () => {
    const orders = await readAll();
    const next = orders.filter((o) => o.id !== id);
    if (next.length === orders.length) return false;
    await writeAll(next);
    return true;
  });
}