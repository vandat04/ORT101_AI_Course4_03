import { Router } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth.js';
import {
  createBorrow,
  listBorrows,
  returnBorrow,
} from '../services/borrow-service.js';

export const borrowsRouter = Router();
borrowsRouter.use(requireAuth);

const createBorrowSchema = z.object({
  equipmentId: z.number().int().positive(),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').max(1000),
});

const returnBorrowSchema = z.object({
  returnGoodQty: z.number().int().min(0),
  returnDamagedQty: z.number().int().min(0),
  damageNote: z.string().trim().max(300).optional(),
  returnImageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) =>
        v === '' ||
        v.startsWith('http://') ||
        v.startsWith('https://') ||
        v.startsWith('/images/'),
      'returnImageUrl must be an http(s) URL or /images/... path'
    )
    .optional(),
});

function parseId(raw: string | string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

borrowsRouter.get('/', async (req: AuthRequest, res) => {
  const borrows = await listBorrows(req.userId!, req.userRole ?? 'STUDENT');
  res.json(borrows);
});

borrowsRouter.post('/', async (req: AuthRequest, res) => {
  const parsed = createBorrowSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await createBorrow({
    equipmentId: parsed.data.equipmentId,
    userId: req.userId!,
    quantity: parsed.data.quantity,
  });
  if (result.status === 'not_found') {
    res.status(404).json({ error: result.error });
    return;
  }
  if (result.status === 'bad_request') {
    res.status(400).json({ error: result.error });
    return;
  }
  res.status(201).json(result.borrow);
});

borrowsRouter.post('/:id/return', async (req: AuthRequest, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid borrow id' });
    return;
  }
  const parsed = returnBorrowSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await returnBorrow({
    borrowId: id,
    userId: req.userId!,
    userRole: req.userRole ?? 'STUDENT',
    returnGoodQty: parsed.data.returnGoodQty,
    returnDamagedQty: parsed.data.returnDamagedQty,
    damageNote: parsed.data.damageNote,
    returnImageUrl: parsed.data.returnImageUrl || undefined,
  });
  if (result.status === 'not_found') {
    res.status(404).json({ error: result.error });
    return;
  }
  if (result.status === 'forbidden') {
    res.status(403).json({ error: result.error });
    return;
  }
  if (result.status === 'bad_request') {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result.borrow);
});
