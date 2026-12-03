import { execSync } from 'node:child_process';
import { afterAll, beforeAll, beforeEach } from 'vitest';
import { prisma } from '../src/db.js';

beforeAll(() => {
  execSync('npx prisma db push --skip-generate', {
    stdio: 'pipe',
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
  });
});

beforeEach(async () => {
  await prisma.borrowRecord.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});
