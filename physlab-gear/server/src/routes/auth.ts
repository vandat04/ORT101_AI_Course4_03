import { Router } from 'express';
import { z } from 'zod';
import { AuthRequest, requireAuth } from '../middleware/auth.js';
import {
  getUserById,
  loginUser,
  registerUser,
} from '../services/auth-service.js';

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  name: z.string().trim().min(1, 'Name is required').max(60),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

authRouter.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await registerUser({
    email: parsed.data.email,
    name: parsed.data.name,
    password: parsed.data.password,
    role: 'STUDENT',
  });
  if ('error' in result) {
    res.status(409).json({ error: result.error });
    return;
  }
  res.status(201).json(result);
});

authRouter.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res
      .status(400)
      .json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' });
    return;
  }
  const result = await loginUser(parsed.data);
  if ('error' in result) {
    res.status(401).json({ error: result.error });
    return;
  }
  res.json(result);
});

authRouter.get('/me', requireAuth, async (req: AuthRequest, res) => {
  const user = await getUserById(req.userId!);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json({ user });
});
