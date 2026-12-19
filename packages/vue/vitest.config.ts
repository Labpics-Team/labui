import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Mount tests use the same conditional browser entry as an application bundle.
  // Explicit /ssr helper tests remain on their server-only entry.
  resolve: { conditions: ['browser'] },
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
  },
});
