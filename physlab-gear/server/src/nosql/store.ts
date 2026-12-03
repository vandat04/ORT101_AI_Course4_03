import fs from 'node:fs/promises';
import path from 'node:path';

export interface UserDoc {
  id: number;
  email: string;
  name: string;
  role: 'STUDENT' | 'ADMIN';
  passwordHash: string;
  createdAt: string;
}

export interface EquipmentDoc {
  id: number;
  code: string;
  name: string;
  category: string;
  totalQty: number;
  availableQty: number;
  borrowedQty: number;
  damagedQty: number;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BorrowDoc {
  id: number;
  equipmentId: number;
  userId: number;
  quantity: number;
  status: 'BORROWED' | 'RETURNED';
  returnGoodQty: number;
  returnDamagedQty: number;
  damageNote: string | null;
  returnImageUrl: string | null;
  borrowedAt: string;
  returnedAt: string | null;
}

export interface NoSqlDatabase {
  counters: { users: number; equipment: number; borrows: number };
  users: UserDoc[];
  equipment: EquipmentDoc[];
  borrows: BorrowDoc[];
}

const EMPTY_DB: NoSqlDatabase = {
  counters: { users: 0, equipment: 0, borrows: 0 },
  users: [],
  equipment: [],
  borrows: [],
};

function getDataDir(): string {
  if (process.env.NOSQL_DATA_DIR) {
    return path.resolve(process.env.NOSQL_DATA_DIR);
  }
  const folder = process.env.NODE_ENV === 'test' ? 'data-test' : 'data';
  return path.resolve(process.cwd(), folder);
}

function getCollectionPaths(dir: string) {
  return {
    counters: path.join(dir, 'counters.json'),
    users: path.join(dir, 'users.json'),
    equipment: path.join(dir, 'equipment.json'),
    borrows: path.join(dir, 'borrows.json'),
  };
}

async function readJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw) as T;
  } catch {
    return structuredClone(fallback);
  }
}

async function writeJson(filePath: string, data: unknown): Promise<void> {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export async function readDb(): Promise<NoSqlDatabase> {
  const dir = getDataDir();
  await fs.mkdir(dir, { recursive: true });
  const paths = getCollectionPaths(dir);
  const [counters, users, equipment, borrows] = await Promise.all([
    readJson(paths.counters, EMPTY_DB.counters),
    readJson(paths.users, EMPTY_DB.users),
    readJson(paths.equipment, EMPTY_DB.equipment),
    readJson(paths.borrows, EMPTY_DB.borrows),
  ]);
  return { counters, users, equipment, borrows };
}

async function saveDb(db: NoSqlDatabase): Promise<void> {
  const dir = getDataDir();
  await fs.mkdir(dir, { recursive: true });
  const paths = getCollectionPaths(dir);
  await Promise.all([
    writeJson(paths.counters, db.counters),
    writeJson(paths.users, db.users),
    writeJson(paths.equipment, db.equipment),
    writeJson(paths.borrows, db.borrows),
  ]);
}

let writeQueue: Promise<unknown> = Promise.resolve();

export function withTransaction<T>(
  fn: (db: NoSqlDatabase) => Promise<T> | T
): Promise<T> {
  const next = writeQueue.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await saveDb(db);
    return result;
  });
  writeQueue = next.catch(() => undefined);
  return next;
}

export async function resetDb(): Promise<void> {
  await withTransaction((db) => {
    db.counters = { users: 0, equipment: 0, borrows: 0 };
    db.users = [];
    db.equipment = [];
    db.borrows = [];
  });
}

export async function nosqlHealthCheck(): Promise<boolean> {
  try {
    const dir = getDataDir();
    await fs.mkdir(dir, { recursive: true });
    await fs.access(dir);
    return true;
  } catch {
    return false;
  }
}
