import { prisma } from '../db.js';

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
  const q = filters?.q?.trim();
  const category = filters?.category?.trim();

  return prisma.equipment.findMany({
    where: {
      ...(q
        ? {
            OR: [{ name: { contains: q } }, { code: { contains: q } }],
          }
        : {}),
      ...(category && category !== 'all' ? { category } : {}),
    },
    orderBy: { createdAt: 'asc' },
  });
}

export async function getEquipmentById(id: number) {
  return prisma.equipment.findUnique({ where: { id } });
}

export async function createEquipment(input: CreateEquipmentInput) {
  const existing = await prisma.equipment.findUnique({
    where: { code: input.code },
  });
  if (existing) {
    return { status: 'conflict' as const, error: 'Equipment code already exists' };
  }

  const equipment = await prisma.equipment.create({
    data: {
      code: input.code,
      name: input.name,
      category: input.category,
      totalQty: input.totalQty,
      availableQty: input.totalQty,
      borrowedQty: 0,
      damagedQty: 0,
      imageUrl: input.imageUrl ?? null,
    },
  });
  return { status: 'ok' as const, equipment };
}

export async function updateEquipment(id: number, input: UpdateEquipmentInput) {
  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) return { status: 'not_found' as const };

  const nextTotal = input.totalQty ?? existing.totalQty;
  const allocated = existing.borrowedQty + existing.damagedQty;
  if (nextTotal < allocated) {
    return {
      status: 'bad_request' as const,
      error: `totalQty cannot be less than borrowed + damaged (${allocated})`,
    };
  }

  const nextAvailable = nextTotal - allocated;
  const equipment = await prisma.equipment.update({
    where: { id },
    data: {
      name: input.name ?? existing.name,
      category: input.category ?? existing.category,
      totalQty: nextTotal,
      availableQty: nextAvailable,
      imageUrl: input.imageUrl !== undefined ? input.imageUrl : existing.imageUrl,
    },
  });
  return { status: 'ok' as const, equipment };
}

export async function deleteEquipment(id: number) {
  const existing = await prisma.equipment.findUnique({ where: { id } });
  if (!existing) return { status: 'not_found' as const };
  if (existing.borrowedQty > 0) {
    return {
      status: 'bad_request' as const,
      error: 'Cannot delete equipment while units are currently borrowed',
    };
  }
  await prisma.equipment.delete({ where: { id } });
  return { status: 'ok' as const };
}

export async function repairDamaged(id: number, quantity: number) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.equipment.findUnique({ where: { id } });
    if (!existing) return { status: 'not_found' as const };
    if (quantity > existing.damagedQty) {
      return {
        status: 'bad_request' as const,
        error: `Cannot repair ${quantity} units (damaged: ${existing.damagedQty})`,
      };
    }
    const equipment = await tx.equipment.update({
      where: { id },
      data: {
        damagedQty: existing.damagedQty - quantity,
        availableQty: existing.availableQty + quantity,
      },
    });
    return { status: 'ok' as const, equipment };
  });
}

export async function retireDamaged(id: number, quantity: number) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.equipment.findUnique({ where: { id } });
    if (!existing) return { status: 'not_found' as const };
    if (quantity > existing.damagedQty) {
      return {
        status: 'bad_request' as const,
        error: `Cannot retire ${quantity} units (damaged: ${existing.damagedQty})`,
      };
    }
    const equipment = await tx.equipment.update({
      where: { id },
      data: {
        damagedQty: existing.damagedQty - quantity,
        totalQty: existing.totalQty - quantity,
      },
    });
    return { status: 'ok' as const, equipment };
  });
}

export async function getInventoryStats() {
  const agg = await prisma.equipment.aggregate({
    _sum: {
      totalQty: true,
      availableQty: true,
      borrowedQty: true,
      damagedQty: true,
    },
    _count: { id: true },
  });
  return {
    items: agg._count.id,
    totalQty: agg._sum.totalQty ?? 0,
    availableQty: agg._sum.availableQty ?? 0,
    borrowedQty: agg._sum.borrowedQty ?? 0,
    damagedQty: agg._sum.damagedQty ?? 0,
  };
}
