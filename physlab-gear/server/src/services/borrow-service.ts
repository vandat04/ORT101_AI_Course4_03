import { readDb, withTransaction } from '../nosql/store.js';

export async function listBorrows(userId: number, role: string) {
  const db = await readDb();
  const filtered =
    role === 'ADMIN'
      ? db.borrows
      : db.borrows.filter((b) => b.userId === userId);

  return filtered
    .slice()
    .sort((a, b) => b.borrowedAt.localeCompare(a.borrowedAt))
    .map((b) => {
      const eq = db.equipment.find((e) => e.id === b.equipmentId);
      const user = db.users.find((u) => u.id === b.userId);
      return {
        ...b,
        equipment: eq
          ? { id: eq.id, code: eq.code, name: eq.name }
          : { id: b.equipmentId, code: 'UNKNOWN', name: 'Deleted equipment' },
        user: user
          ? { id: user.id, name: user.name, email: user.email }
          : undefined,
      };
    });
}

export async function createBorrow(input: {
  equipmentId: number;
  userId: number;
  quantity: number;
}) {
  return withTransaction((db) => {
    const equipment = db.equipment.find((e) => e.id === input.equipmentId);
    if (!equipment) {
      return { status: 'not_found' as const, error: 'Equipment not found' };
    }
    if (input.quantity > equipment.availableQty) {
      return {
        status: 'bad_request' as const,
        error: `Not enough available quantity (available: ${equipment.availableQty})`,
      };
    }

    equipment.availableQty -= input.quantity;
    equipment.borrowedQty += input.quantity;
    equipment.updatedAt = new Date().toISOString();

    const borrowDoc = {
      id: ++db.counters.borrows,
      equipmentId: equipment.id,
      userId: input.userId,
      quantity: input.quantity,
      status: 'BORROWED' as const,
      returnGoodQty: 0,
      returnDamagedQty: 0,
      damageNote: null,
      returnImageUrl: null,
      borrowedAt: new Date().toISOString(),
      returnedAt: null,
    };
    db.borrows.push(borrowDoc);

    return {
      status: 'ok' as const,
      borrow: {
        ...borrowDoc,
        equipment: { id: equipment.id, code: equipment.code, name: equipment.name },
      },
    };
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
  return withTransaction((db) => {
    const borrow = db.borrows.find((b) => b.id === input.borrowId);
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

    const equipment = db.equipment.find((e) => e.id === borrow.equipmentId);
    if (!equipment) {
      return { status: 'not_found' as const, error: 'Equipment not found' };
    }

    equipment.availableQty += input.returnGoodQty;
    equipment.borrowedQty -= borrow.quantity;
    equipment.damagedQty += input.returnDamagedQty;
    equipment.updatedAt = new Date().toISOString();

    borrow.status = 'RETURNED';
    borrow.returnGoodQty = input.returnGoodQty;
    borrow.returnDamagedQty = input.returnDamagedQty;
    borrow.damageNote = input.damageNote ?? null;
    borrow.returnImageUrl = input.returnImageUrl ?? null;
    borrow.returnedAt = new Date().toISOString();

    return {
      status: 'ok' as const,
      borrow: {
        ...borrow,
        equipment: { id: equipment.id, code: equipment.code, name: equipment.name },
      },
    };
  });
}
