import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { registerUser } from '../src/services/auth-service.js';

async function createAdminToken(email: string) {
  const res = await registerUser({
    email,
    name: 'Admin',
    password: 'password123',
    role: 'ADMIN',
  });
  if ('error' in res) throw new Error(res.error);
  return res.token;
}

async function createStudentToken(email: string) {
  const res = await request(app).post('/api/auth/register').send({
    email,
    name: email.split('@')[0],
    password: 'password123',
    role: 'ADMIN', // must be ignored by public register
  });
  return res.body.token as string;
}

describe('Equipment & Borrow Inventory Consistency', () => {
  it('returns 401 when unauthenticated and 403 when student tries to add equipment', async () => {
    const unauth = await request(app).get('/api/equipment');
    expect(unauth.status).toBe(401);

    const studentToken = await createStudentToken('stud-sec@physlab.edu');
    const forbidden = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        code: 'PHY-SEC-01',
        name: 'Laser',
        category: 'Optics',
        totalQty: 2,
      });
    expect(forbidden.status).toBe(403);
  });

  it('creates equipment with availableQty === totalQty and validates imageUrl', async () => {
    const token = await createAdminToken('admin@physlab.edu');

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
    const adminToken = await createAdminToken('admin2@physlab.edu');
    const studentToken = await createStudentToken('student1@physlab.edu');

    const eqRes = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'PHY-OSC-01',
        name: 'Oscilloscope',
        category: 'Electricity',
        totalQty: 5,
      });
    const eqId = eqRes.body.id as number;

    const overBorrow = await request(app)
      .post('/api/borrows')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ equipmentId: eqId, quantity: 6 });
    expect(overBorrow.status).toBe(400);

    const borrowRes = await request(app)
      .post('/api/borrows')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ equipmentId: eqId, quantity: 3 });
    expect(borrowRes.status).toBe(201);
    const borrowId = borrowRes.body.id as number;

    const mismatchReturn = await request(app)
      .post(`/api/borrows/${borrowId}/return`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ returnGoodQty: 1, returnDamagedQty: 1 });
    expect(mismatchReturn.status).toBe(400);

    const returnRes = await request(app)
      .post(`/api/borrows/${borrowId}/return`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        returnGoodQty: 2,
        returnDamagedQty: 1,
        damageNote: 'Broken probe tip',
        returnImageUrl: '/images/damaged-probe.jpg',
      });
    expect(returnRes.status).toBe(200);

    const afterReturn = await request(app)
      .get(`/api/equipment/${eqId}`)
      .set('Authorization', `Bearer ${studentToken}`);
    expect(afterReturn.body).toMatchObject({
      totalQty: 5,
      availableQty: 4,
      borrowedQty: 0,
      damagedQty: 1,
    });
  });

  it('prevents deleting equipment with active borrows and supports repair/retire', async () => {
    const adminToken = await createAdminToken('admin3@physlab.edu');
    const studentToken = await createStudentToken('student2@physlab.edu');

    const eqRes = await request(app)
      .post('/api/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        code: 'PHY-PSU-01',
        name: 'DC Power Supply',
        category: 'Electricity',
        totalQty: 5,
      });
    const eqId = eqRes.body.id as number;

    const br = await request(app)
      .post('/api/borrows')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ equipmentId: eqId, quantity: 3 });

    const delRes = await request(app)
      .delete(`/api/equipment/${eqId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(400);

    await request(app)
      .post(`/api/borrows/${br.body.id}/return`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({ returnGoodQty: 1, returnDamagedQty: 2 });

    const repaired = await request(app)
      .post(`/api/equipment/${eqId}/repair`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: 1 });
    expect(repaired.body).toMatchObject({
      totalQty: 5,
      availableQty: 4,
      borrowedQty: 0,
      damagedQty: 1,
    });

    const retired = await request(app)
      .post(`/api/equipment/${eqId}/retire`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ quantity: 1 });
    expect(retired.body).toMatchObject({
      totalQty: 4,
      availableQty: 4,
      borrowedQty: 0,
      damagedQty: 0,
    });
  });

  it('returns 200 and db ok from GET /health', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', db: 'ok' });
  });
});
