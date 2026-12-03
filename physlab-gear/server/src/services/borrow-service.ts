import { prisma } from '../db.js';

export async function listBorrows(userId: number, role: string) {
  return prisma.borrowRecord.findMany({
    where: role === 'ADMIN' ? {} : { userId },
    include: {
      equipment: { select: { id: true, code: true, name: true } },
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { borrowedAt: 'desc' },
  });
}

export async function createBorrow(input: {
  equipmentId: number;
  userId: number;
  quantity: number;
}) {
  return prisma.$transaction(async (tx) => {
    const equipment = await tx.equipment.findUnique({
      where: { id: input.equipmentId },
    });
    if (!equipment) {
      return { status: 'not_found' as const, error: 'Equipment not found' };
    }
    if (input.quantity > equipment.availableQty) {
      return {
        status: 'bad_request' as const,
        error: `Not enough available quantity (available: ${equipment.availableQty})`,
      };
    }

    await tx.equipment.update({
      where: { id: equipment.id },
      data: {
        availableQty: equipment.availableQty - input.quantity,
        borrowedQty: equipment.borrowedQty + input.quantity,
      },
    });

    const borrow = await tx.borrowRecord.create({
      data: {
        equipmentId: equipment.id,
        userId: input.userId,
        quantity: input.quantity,
        status: 'BORROWED',
      },
      include: {
        equipment: { select: { id: true, code: true, name: true } },
      },
    });

    return { status: 'ok' as const, borrow };
  });
}

export async function returnBorrow(input: {
  borrowId: number;
  userId: number;
  userRole: string;
  returnGoodQty: number;
  returnDamagedQty: number;
  damageNote?: string;
  returnImageUrl?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const borrow = await tx.borrowRecord.findUnique({
      where: { id: input.borrowId },
    });
    if (!borrow) {
      return { status: 'not_found' as const, error: 'Borrow record not found' };
    }
    if (borrow.userId !== input.userId && input.userRole !== 'ADMIN') {
      return { status: 'forbidden' as const, error: 'Forbidden' };
    }
    if (borrow.status === 'RETURNED') {
      return {
        status: 'bad_request' as const,
        error: 'Borrow record already returned',
      };
    }
    if (input.returnGoodQty + input.returnDamagedQty !== borrow.quantity) {
      return {
        status: 'bad_request' as const,
        error: `returnGoodQty + returnDamagedQty must equal borrowed quantity (${borrow.quantity})`,
      };
    }

    const equipment = await tx.equipment.findUnique({
      where: { id: borrow.equipmentId },
    });
    if (!equipment) {
      return { status: 'not_found' as const, error: 'Equipment not found' };
    }

    await tx.equipment.update({
      where: { id: equipment.id },
      data: {
        availableQty: equipment.availableQty + input.returnGoodQty,
        borrowedQty: equipment.borrowedQty - borrow.quantity,
        damagedQty: equipment.damagedQty + input.returnDamagedQty,
      },
    });

    const updated = await tx.borrowRecord.update({
      where: { id: borrow.id },
      data: {
        status: 'RETURNED',
        returnGoodQty: input.returnGoodQty,
        returnDamagedQty: input.returnDamagedQty,
        damageNote: input.damageNote ?? null,
        returnImageUrl: input.returnImageUrl ?? null,
        returnedAt: new Date(),
      },
      include: {
        equipment: { select: { id: true, code: true, name: true } },
      },
    });

    return { status: 'ok' as const, borrow: updated };
  });
}
