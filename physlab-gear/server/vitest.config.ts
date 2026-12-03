import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      NOSQL_DATA_DIR: './data-test',
      JWT_SECRET: 'test-jwt-secret',
    },
    setupFiles: ['./tests/setup.ts'],
  },
});
