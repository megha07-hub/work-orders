import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { WorkOrder } from "./types";

const SEED_FILE = path.join(process.cwd(), "data", "work-orders.json");
const DATA_DIR = process.env.VERCEL
  ? path.join(os.tmpdir(), "work-orders-data")
  : path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "work-orders.json");

/**
 * Tiny file-based "database". Not safe for concurrent multi-process writes
 * (fine for this assessment's scope: single dev server, no auth, no DB).
 * A module-level mutex serializes writes within one Node process so two
 * near-simultaneous requests (e.g. rapid double-submit) don't corrupt the
 * JSON file via interleaved writes.
 */
let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureDataFile(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    let seed = "[]\n";
    try {
      seed = await fs.readFile(SEED_FILE, "utf-8");
    } catch { }
    await fs.writeFile(DATA_FILE, seed, "utf-8");
  }
}

async function readAll(): Promise<WorkOrder[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as WorkOrder[];
  } catch {
    return [];
  }
}

async function writeAll(orders: WorkOrder[]): Promise<void> {
  await ensureDataFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(orders, null, 2) + "\n", "utf-8");
}

function enqueueWrite<T>(task: () => Promise<T>): Promise<T> {
  const result = writeQueue.then(task, task);
  // Swallow errors in the queue chain itself so one failed write doesn't
  // permanently wedge the queue for subsequent operations.
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function getWorkOrders(filters?: {
  status?: string;
  q?: string;
}): Promise<WorkOrder[]> {
  let orders = await readAll();

  if (filters?.status) {
    orders = orders.filter((o) => o.status === filters.status);
  }
  if (filters?.q) {
    const needle = filters.q.trim().toLowerCase();
    if (needle) {
      orders = orders.filter((o) => o.title.toLowerCase().includes(needle));
    }
  }

  // Most recently updated first — most useful default ordering for a work
  // order queue.
  return orders.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getWorkOrderById(id: string): Promise<WorkOrder | null> {
  const orders = await readAll();
  return orders.find((o) => o.id === id) ?? null;
}

export async function createWorkOrder(
  data: Omit<WorkOrder, "id" | "updatedAt">
): Promise<WorkOrder> {
  return enqueueWrite(async () => {
    const orders = await readAll();
    const { randomUUID } = await import("crypto");
    const newOrder: WorkOrder = {
      ...data,
      id: randomUUID(),
      updatedAt: new Date().toISOString(),
    };
    orders.push(newOrder);
    await writeAll(orders);
    return newOrder;
  });
}

export async function updateWorkOrder(
  id: string,
  data: Omit<WorkOrder, "id" | "updatedAt">
): Promise<WorkOrder | null> {
  return enqueueWrite(async () => {
    const orders = await readAll();
    const index = orders.findIndex((o) => o.id === id);
    if (index === -1) return null;
    const updated: WorkOrder = {
      ...orders[index],
      ...data,
      id: orders[index].id,
      updatedAt: new Date().toISOString(),
    };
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
