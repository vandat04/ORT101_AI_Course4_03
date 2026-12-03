import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';

async function registerToken(email: string, role: 'STUDENT' | 'ADMIN' = 'STUDENT') {
  const res = await request(app).post('/api/auth/register').send({
    email,
    name: email.split('@')[0],
    password: 'password123',
    role,
  });
  return res.body.token as string;
}

describe('Equipment & Borrow Inventory Consistency', () => {
  it('returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/equipment');
    expect(res.status).toBe(401);
  });

  it('creates equipment with availableQty === totalQty and validates imageUrl', async () => {
    const token = await registerToken('admin@physlab.edu', 'ADMIN');

    const badImg = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'PHY-01',
        name: 'Multimeter',
        category: 'Electricity',
        totalQty: 10,
        imageUrl: 'javascript:alert(1)',
      });
    expect(badImg.status).toBe(400);

    const res = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'PHY-DMM-01',
        name: 'Digital Multimeter',
        category: 'Electricity',
        totalQty: 10,
        imageUrl: '/images/multimeter.jpg',
      });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      totalQty: 10,
      availableQty: 10,
      borrowedQty: 0,
      damagedQty: 0,
      imageUrl: '/images/multimeter.jpg',
    });
  });

  it('enforces totalQty = availableQty + borrowedQty + damagedQty across borrow and return', async () => {
    const token = await registerToken('student1@physlab.edu');
    const eqRes = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'PHY-OSC-01',
        name: 'Oscilloscope',
        category: 'Electricity',
        totalQty: 5,
      });
    const eqId = eqRes.body.id as number;

    const overBorrow = await request(app)
      .post('/api/borrows')
      .set('Authorization', `Bearer ${token}`)
      .send({ equipmentId: eqId, quantity: 6 });
    expect(overBorrow.status).toBe(400);
    expect(overBorrow.body.error).toMatch(/not enough/i);

    const borrowRes = await request(app)
      .post('/api/borrows')
      .set('Authorization', `Bearer ${token}`)
      .send({ equipmentId: eqId, quantity: 3 });
    expect(borrowRes.status).toBe(201);
    const borrowId = borrowRes.body.id as number;

    const afterBorrow = await request(app)
      .get(`/api/equipment/${eqId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterBorrow.body).toMatchObject({
      totalQty: 5,
      availableQty: 2,
      borrowedQty: 3,
      damagedQty: 0,
    });

    const mismatchReturn = await request(app)
      .post(`/api/borrows/${borrowId}/return`)
      .set('Authorization', `Bearer ${token}`)
      .send({ returnGoodQty: 1, returnDamagedQty: 1 });
    expect(mismatchReturn.status).toBe(400);

    const returnRes = await request(app)
      .post(`/api/borrows/${borrowId}/return`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        returnGoodQty: 2,
        returnDamagedQty: 1,
        damageNote: 'Broken probe tip',
        returnImageUrl: '/images/damaged-probe.jpg',
      });
    expect(returnRes.status).toBe(200);
    expect(returnRes.body.status).toBe('RETURNED');

    const afterReturn = await request(app)
      .get(`/api/equipment/${eqId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterReturn.body).toMatchObject({
      totalQty: 5,
      availableQty: 4,
      borrowedQty: 0,
      damagedQty: 1,
    });
    expect(
      afterReturn.body.availableQty +
        afterReturn.body.borrowedQty +
        afterReturn.body.damagedQty
    ).toBe(afterReturn.body.totalQty);
  });

  it('prevents deleting equipment with active borrows', async () => {
    const token = await registerToken('student2@physlab.edu');
    const eqRes = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'PHY-OPT-01',
        name: 'Optical Bench',
        category: 'Optics',
        totalQty: 2,
      });
    const eqId = eqRes.body.id as number;

    await request(app)
      .post('/api/borrows')
      .set('Authorization', `Bearer ${token}`)
      .send({ equipmentId: eqId, quantity: 1 });

    const delRes = await request(app)
      .delete(`/api/equipment/${eqId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.status).toBe(400);
  });

  it('repairs and retires damaged units while preserving inventory invariant', async () => {
    const token = await registerToken('mgr@physlab.edu', 'ADMIN');
    const eqRes = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${token}`)
      .send({
        code: 'PHY-PSU-01',
        name: 'DC Power Supply',
        category: 'Electricity',
        totalQty: 5,
      });
    const eqId = eqRes.body.id as number;

    const br = await request(app)
      .post('/api/borrows')
      .set('Authorization', `Bearer ${token}`)
      .send({ equipmentId: eqId, quantity: 3 });

    await request(app)
      .post(`/api/borrows/${br.body.id}/return`)
      .set('Authorization', `Bearer ${token}`)
      .send({ returnGoodQty: 1, returnDamagedQty: 2 });

    const repaired = await request(app)
      .post(`/api/equipment/${eqId}/repair`)
      .set('Authorization', `Bearer ${token}`)
      .send({ quantity: 1 });
    expect(repaired.status).toBe(200);
    expect(repaired.body).toMatchObject({
      totalQty: 5,
      availableQty: 4,
      borrowedQty: 0,
      damagedQty: 1,
    });

    const retired = await request(app)
      .post(`/api/equipment/${eqId}/retire`)
      .set('Authorization', `Bearer ${token}`)
      .send({ quantity: 1 });
    expect(retired.status).toBe(200);
    expect(retired.body).toMatchObject({
      totalQty: 4,
      availableQty: 4,
      borrowedQty: 0,
      damagedQty: 0,
    });

    const stats = await request(app)
      .get('/api/equipment/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(stats.status).toBe(200);
    expect(stats.body).toEqual({
      items: 1,
      totalQty: 4,
      availableQty: 4,
      borrowedQty: 0,
      damagedQty: 0,
    });
  });
});
