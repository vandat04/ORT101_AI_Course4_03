import { beforeEach } from 'vitest';
import { resetDb } from '../src/nosql/store.js';

beforeEach(async () => {
  await resetDb();
});
