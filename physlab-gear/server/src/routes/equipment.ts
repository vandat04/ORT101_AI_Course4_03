import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import {
  createEquipment,
  deleteEquipment,
  getEquipmentById,
  getInventoryStats,
  listEquipment,
  repairDamaged,
  retireDamaged,
  updateEquipment,
} from '../services/equipment-service.js';

export const equipmentRouter = Router();
equipmentRouter.use(requireAuth);

const imageUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('http://') ||
      val.startsWith('https://') ||
      val.startsWith('/images/'),
    'imageUrl must be an http(s) URL or /images/... path'
  );

const createSchema = z.object({
  code: z.string().trim().min(1, 'Code is required').max(30),
  name: z.string().trim().min(1, 'Name is required').max(100),
  category: z.string().trim().min(1, 'Category is required').max(50),
  totalQty: z.number().int().min(1, 'totalQty must be at least 1').max(10000),
  imageUrl: imageUrlSchema.optional(),
});

const updateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  category: z.string().trim().min(1).max(50).optional(),
  totalQty: z.number().int().min(0).max(10000).optional(),
  imageUrl: imageUrlSchema.nullable().optional(),
});

function parseId(raw: string | string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

equipmentRouter.get('/', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q : undefined;
  const category =
    typeof req.query.category === 'string' ? req.query.category : undefined;
  const items = await listEquipment({ q, category });
  res.json(items);
});

equipmentRouter.get('/stats', async (_req, res) => {
  const stats = await getInventoryStats();
  res.json(stats);
});

equipmentRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid equipment id' });
    return;
  }
  const item = await getEquipmentById(id);
  if (!item) {
    res.status(404).json({ error: 'Equipment not found' });
    return;
  }
  res.json(item);
});

equipmentRouter.post('/', requireAdmin, async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await createEquipment({
    ...parsed.data,
    imageUrl: parsed.data.imageUrl || undefined,
  });
  if (result.status === 'conflict') {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result.equipment);
});

equipmentRouter.put('/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid equipment id' });
    return;
  }
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await updateEquipment(id, parsed.data);
  if (result.status === 'not_found') {
    res.status(404).json({ error: 'Equipment not found' });
    return;
  }
  if (result.status === 'bad_request') {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result.equipment);
});

equipmentRouter.delete('/:id', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid equipment id' });
    return;
  }
  const result = await deleteEquipment(id);
  if (result.status === 'not_found') {
    res.status(404).json({ error: 'Equipment not found' });
    return;
  }
  if (result.status === 'bad_request') {
    res.status(400).json({ error: result.error });
    return;
  }
  res.status(204).send();
});

const qtyActionSchema = z.object({
  quantity: z.number().int().min(1, 'Quantity must be at least 1'),
});

equipmentRouter.post('/:id/repair', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid equipment id' });
    return;
  }
  const parsed = qtyActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await repairDamaged(id, parsed.data.quantity);
  if (result.status === 'not_found') {
    res.status(404).json({ error: 'Equipment not found' });
    return;
  }
  if (result.status === 'bad_request') {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result.equipment);
});

equipmentRouter.post('/:id/retire', requireAdmin, async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: 'Invalid equipment id' });
    return;
  }
  const parsed = qtyActionSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await retireDamaged(id, parsed.data.quantity);
  if (result.status === 'not_found') {
    res.status(404).json({ error: 'Equipment not found' });
    return;
  }
  if (result.status === 'bad_request') {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result.equipment);
});
