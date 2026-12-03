import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

describe('Auth API', () => {
  it('registers a student and omits passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'student@physlab.edu',
      name: 'Minh',
      password: 'password123',
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.role).toBe('STUDENT');
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('rejects duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'dup@physlab.edu',
      name: 'A',
      password: 'password123',
    });
    const res = await request(app).post('/api/auth/register').send({
      email: 'dup@physlab.edu',
      name: 'B',
      password: 'password123',
    });
    expect(res.status).toBe(409);
  });

  it('rejects wrong password with 401', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'login@physlab.edu',
      name: 'Lan',
      password: 'password123',
    });
    const bad = await request(app).post('/api/auth/login').send({
      email: 'login@physlab.edu',
      password: 'wrong',
    });
    expect(bad.status).toBe(401);
  });
});
