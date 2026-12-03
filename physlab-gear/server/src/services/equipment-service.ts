import { readDb, withTransaction } from '../nosql/store.js';

export interface CreateEquipmentInput {
  code: string;
  name: string;
  category: string;
  totalQty: number;
  imageUrl?: string;
}

export interface UpdateEquipmentInput {
  name?: string;
  category?: string;
  totalQty?: number;
  imageUrl?: string | null;
}

export async function listEquipment(filters?: { q?: string; category?: string }) {
  const q = filters?.q?.trim().toLowerCase();
  const category = filters?.category?.trim();
  const db = await readDb();

  return db.equipment.filter((item) => {
    if (
      q &&
      !item.name.toLowerCase().includes(q) &&
      !item.code.toLowerCase().includes(q)
    ) {
      return false;
    }
    if (category && category !== 'all' && item.category !== category) {
      return false;
    }
    return true;
  });
}

export async function getEquipmentById(id: number) {
  const db = await readDb();
  return db.equipment.find((item) => item.id === id) ?? null;
}

export async function createEquipment(input: CreateEquipmentInput) {
  return withTransaction((db) => {
    const existing = db.equipment.find((e) => e.code === input.code);
    if (existing) {
      return {
        status: 'conflict' as const,
        error: 'Equipment code already exists',
      };
    }

    const now = new Date().toISOString();
    const equipment = {
      id: ++db.counters.equipment,
      code: input.code,
      name: input.name,
      category: input.category,
      totalQty: input.totalQty,
      availableQty: input.totalQty,
      borrowedQty: 0,
      damagedQty: 0,
      imageUrl: input.imageUrl ?? null,
      createdAt: now,
      updatedAt: now,
    };
    db.equipment.push(equipment);
    return { status: 'ok' as const, equipment };
  });
}

export async function updateEquipment(id: number, input: UpdateEquipmentInput) {
  return withTransaction((db) => {
    const existing = db.equipment.find((e) => e.id === id);
    if (!existing) return { status: 'not_found' as const };

    const nextTotal = input.totalQty ?? existing.totalQty;
    const allocated = existing.borrowedQty + existing.damagedQty;
    if (nextTotal < allocated) {
      return {
        status: 'bad_request' as const,
        error: `totalQty cannot be less than borrowed + damaged (${allocated})`,
      };
    }

    existing.name = input.name ?? existing.name;
    existing.category = input.category ?? existing.category;
    existing.totalQty = nextTotal;
    existing.availableQty = nextTotal - allocated;
    if (input.imageUrl !== undefined) {
      existing.imageUrl = input.imageUrl;
    }
    existing.updatedAt = new Date().toISOString();
    return { status: 'ok' as const, equipment: existing };
  });
}

export async function deleteEquipment(id: number) {
  return withTransaction((db) => {
    const idx = db.equipment.findIndex((e) => e.id === id);
    if (idx === -1) return { status: 'not_found' as const };
    if (db.equipment[idx].borrowedQty > 0) {
      return {
        status: 'bad_request' as const,
        error: 'Cannot delete equipment while units are currently borrowed',
      };
    }
    db.equipment.splice(idx, 1);
    return { status: 'ok' as const };
  });
}

export async function repairDamaged(id: number, quantity: number) {
  return withTransaction((db) => {
    const existing = db.equipment.find((e) => e.id === id);
    if (!existing) return { status: 'not_found' as const };
    if (quantity > existing.damagedQty) {
      return {
        status: 'bad_request' as const,
        error: `Cannot repair ${quantity} units (damaged: ${existing.damagedQty})`,
      };
    }
    existing.damagedQty -= quantity;
    existing.availableQty += quantity;
    existing.updatedAt = new Date().toISOString();
    return { status: 'ok' as const, equipment: existing };
  });
}

export async function retireDamaged(id: number, quantity: number) {
  return withTransaction((db) => {
    const existing = db.equipment.find((e) => e.id === id);
    if (!existing) return { status: 'not_found' as const };
    if (quantity > existing.damagedQty) {
      return {
        status: 'bad_request' as const,
        error: `Cannot retire ${quantity} units (damaged: ${existing.damagedQty})`,
      };
    }
    existing.damagedQty -= quantity;
    existing.totalQty -= quantity;
    existing.updatedAt = new Date().toISOString();
    return { status: 'ok' as const, equipment: existing };
  });
}

export async function getInventoryStats() {
  const db = await readDb();
  return db.equipment.reduce(
    (acc, item) => {
      acc.items += 1;
      acc.totalQty += item.totalQty;
      acc.availableQty += item.availableQty;
      acc.borrowedQty += item.borrowedQty;
      acc.damagedQty += item.damagedQty;
      return acc;
    },
    { items: 0, totalQty: 0, availableQty: 0, borrowedQty: 0, damagedQty: 0 }
  );
}
