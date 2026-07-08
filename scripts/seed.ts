import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { WorkOrder } from "../lib/types";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "work-orders.json");

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

const seedOrders: WorkOrder[] = [
  {
    id: randomUUID(),
    title: "Replace HVAC filter — Building A",
    description:
      "Quarterly filter replacement for the rooftop HVAC unit serving Building A, floors 1-3.",
    priority: "Medium",
    status: "Open",
    updatedAt: daysAgo(0),
  },
  {
    id: randomUUID(),
    title: "Fix leaking valve in server room",
    description:
      "Coolant valve on the CRAC unit is leaking slowly. Needs inspection before it affects uptime.",
    priority: "High",
    status: "In Progress",
    updatedAt: daysAgo(1),
  },
  {
    id: randomUUID(),
    title: "Repaint loading dock markings",
    description: "Faded floor markings at the loading dock need repainting for safety compliance.",
    priority: "Low",
    status: "Open",
    updatedAt: daysAgo(3),
  },
  {
    id: randomUUID(),
    title: "Replace broken conveyor belt sensor",
    description:
      "Sensor #14 on the main conveyor line intermittently fails, causing false stops.",
    priority: "High",
    status: "Open",
    updatedAt: daysAgo(2),
  },
  {
    id: randomUUID(),
    title: "Annual fire extinguisher inspection",
    description: "Routine annual inspection and tagging of all fire extinguishers on site.",
    priority: "Medium",
    status: "Done",
    updatedAt: daysAgo(10),
  },
  {
    id: randomUUID(),
    title: "Calibrate warehouse forklift scales",
    description: "Forklift #3 and #5 weight scales are reading ~2% high and need recalibration.",
    priority: "Low",
    status: "In Progress",
    updatedAt: daysAgo(5),
  },
  {
    id: randomUUID(),
    title: "Replace flickering hallway lighting",
    description: "Fluorescent tubes in the east hallway are flickering and need replacement.",
    priority: "Low",
    status: "Done",
    updatedAt: daysAgo(14),
  },
];

async function seed() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(seedOrders, null, 2) + "\n", "utf-8");
  console.log(`Seeded ${seedOrders.length} work orders to ${DATA_FILE}`);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
