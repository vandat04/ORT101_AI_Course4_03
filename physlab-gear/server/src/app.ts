import express from 'express';
import cors from 'cors';
import { authRouter } from './routes/auth.js';
import { borrowsRouter } from './routes/borrows.js';
import { equipmentRouter } from './routes/equipment.js';

export const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/equipment', equipmentRouter);
app.use('/api/borrows', borrowsRouter);
