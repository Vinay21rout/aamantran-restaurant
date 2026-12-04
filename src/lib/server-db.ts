import { promises as fs } from "fs";
import path from "path";
import {
  INITIAL_ASSISTANCE_REQUESTS,
  INITIAL_BOOKINGS,
  INITIAL_MENU_ITEMS,
  INITIAL_TABLES,
} from "@/data/aamantran";
import {
  BookingRequest,
  MenuItem,
  RestaurantTable,
  TableAssistanceRequest,
} from "@/types/restaurant";

interface RuntimeDb {
  menuItems: MenuItem[];
  tables: RestaurantTable[];
  bookings: BookingRequest[];
  assistanceRequests: TableAssistanceRequest[];
}

const DB_PATH = path.join(process.cwd(), "data", "runtime-db.json");

let memoryStore: RuntimeDb = {
  menuItems: structuredClone(INITIAL_MENU_ITEMS),
  tables: structuredClone(INITIAL_TABLES),
  bookings: structuredClone(INITIAL_BOOKINGS),
  assistanceRequests: structuredClone(INITIAL_ASSISTANCE_REQUESTS),
};

async function readDb(): Promise<RuntimeDb> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<RuntimeDb>;
    memoryStore = {
      menuItems: parsed.menuItems ?? structuredClone(INITIAL_MENU_ITEMS),
      tables: parsed.tables ?? structuredClone(INITIAL_TABLES),
      bookings: parsed.bookings ?? structuredClone(INITIAL_BOOKINGS),
      assistanceRequests:
        parsed.assistanceRequests ?? structuredClone(INITIAL_ASSISTANCE_REQUESTS),
    };
    return memoryStore;
  } catch {
    return memoryStore;
  }
}

async function writeDb(db: RuntimeDb): Promise<void> {
  memoryStore = db;
  try {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch {
    // On read-only serverless file systems (e.g., Vercel without Supabase), keep in-memory store.
  }
}

export async function getMenuItems(): Promise<MenuItem[]> {
  const db = await readDb();
  return db.menuItems;
}

export async function updateMenuItem(
  id: string,
  patch: Partial<Pick<MenuItem, "available" | "price" | "isFeatured">>
): Promise<MenuItem | null> {
  const db = await readDb();
  const idx = db.menuItems.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  db.menuItems[idx] = { ...db.menuItems[idx], ...patch };
  await writeDb(db);
  return db.menuItems[idx];
}

export async function addMenuItem(item: MenuItem): Promise<MenuItem> {
  const db = await readDb();
  db.menuItems.unshift(item);
  await writeDb(db);
  return item;
}

export async function getTables(): Promise<RestaurantTable[]> {
  const db = await readDb();
  return db.tables;
}

export async function getTableById(
  id: string
): Promise<RestaurantTable | null> {
  const db = await readDb();
  return db.tables.find((t) => t.id === id) ?? null;
}

export async function updateTableStatus(
  id: string,
  status: RestaurantTable["status"]
): Promise<RestaurantTable | null> {
  const db = await readDb();
  const idx = db.tables.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  const prevStatus = db.tables[idx].status;
  db.tables[idx] = { ...db.tables[idx], status };

  // When an occupied table becomes available again, rotate PIN & QR version so previous guests cannot reorder
  if (prevStatus === "occupied" && status === "available") {
    db.tables[idx].tablePin = String(Math.floor(1000 + Math.random() * 9000));
    db.tables[idx].qrVersion = (db.tables[idx].qrVersion ?? 1) + 1;
  }

  await writeDb(db);
  return db.tables[idx];
}

export async function rotateTableSecurity(
  id: string
): Promise<RestaurantTable | null> {
  const db = await readDb();
  const idx = db.tables.findIndex((t) => t.id === id);
  if (idx === -1) return null;
  db.tables[idx] = {
    ...db.tables[idx],
    tablePin: String(Math.floor(1000 + Math.random() * 9000)),
    qrVersion: (db.tables[idx].qrVersion ?? 1) + 1,
  };
  await writeDb(db);
  return db.tables[idx];
}

export async function getBookings(): Promise<BookingRequest[]> {
  const db = await readDb();
  return db.bookings;
}

export async function createBooking(
  input: Omit<BookingRequest, "id" | "referenceCode" | "status" | "createdAt">
): Promise<BookingRequest> {
  const db = await readDb();
  const code = `AAM-${Math.floor(1000 + Math.random() * 9000)}`;
  const booking: BookingRequest = {
    ...input,
    id: `bk-${Date.now()}`,
    referenceCode: code,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  db.bookings.unshift(booking);
  await writeDb(db);
  return booking;
}

export async function updateBooking(
  id: string,
  patch: Partial<Pick<BookingRequest, "status" | "assignedTable">>
): Promise<BookingRequest | null> {
  const db = await readDb();
  const idx = db.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  db.bookings[idx] = { ...db.bookings[idx], ...patch };

  if (patch.status === "confirmed" && patch.assignedTable) {
    const tIdx = db.tables.findIndex((t) => t.id === patch.assignedTable);
    if (tIdx !== -1) {
      db.tables[tIdx].status = "reserved";
    }
  }
  await writeDb(db);
  return db.bookings[idx];
}

export async function getAssistanceRequests(): Promise<TableAssistanceRequest[]> {
  const db = await readDb();
  return db.assistanceRequests;
}

export async function createAssistanceRequest(
  input: Omit<TableAssistanceRequest, "id" | "status" | "createdAt">
): Promise<TableAssistanceRequest> {
  const db = await readDb();
  const req: TableAssistanceRequest = {
    ...input,
    id: `req-${Date.now()}`,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  db.assistanceRequests.unshift(req);
  await writeDb(db);
  return req;
}

export async function resolveAssistanceRequest(
  id: string
): Promise<TableAssistanceRequest | null> {
  const db = await readDb();
  const idx = db.assistanceRequests.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  db.assistanceRequests[idx].status = "resolved";
  await writeDb(db);
  return db.assistanceRequests[idx];
}
