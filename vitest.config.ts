import path from 'node:path';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Next compiles JSX with the automatic runtime; match it so components can be rendered in tests.
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './'),
    },
  },
  test: {
    environment: 'node',
    setupFiles: ['./vitest.setup.ts'],
  },
});
