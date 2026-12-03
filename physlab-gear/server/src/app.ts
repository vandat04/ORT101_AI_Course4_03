import { randomUUID } from 'node:crypto';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { nosqlHealthCheck } from './nosql/store.js';
import { authRouter } from './routes/auth.js';
import { borrowsRouter } from './routes/borrows.js';
import { equipmentRouter } from './routes/equipment.js';

export const app = express();

const allowedOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: allowedOrigin }));
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});
app.use(express.json({ limit: '100kb' }));

app.use((req, res, next) => {
  const requestId = randomUUID();
  const start = Date.now();
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  res.on('finish', () => {
    if (process.env.NODE_ENV === 'test') return;
    console.log(
      JSON.stringify({
        level: res.statusCode >= 500 ? 50 : 30,
        requestId,
        method: req.method,
        path: req.originalUrl,
        status: res.statusCode,
        durationMs: Date.now() - start,
      })
    );
  });
  next();
});

app.get('/health', async (_req, res) => {
  const ok = await nosqlHealthCheck();
  if (ok) {
    res.json({ status: 'ok', db: 'ok' });
  } else {
    res.status(503).json({ status: 'error', db: 'unreachable' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/equipment', equipmentRouter);
app.use('/api/borrows', borrowsRouter);

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  const requestId = String(res.locals.requestId ?? '');
  console.error(
    JSON.stringify({
      level: 50,
      requestId,
      message: 'Unhandled server error',
      stack: err instanceof Error ? err.stack : String(err),
    })
  );
  res.status(500).json({ error: 'Internal server error', requestId });
});
