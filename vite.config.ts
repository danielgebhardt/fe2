import { defineConfig } from 'vitest/config';
import { webApp } from './scripts/webapp.ts';
export default defineConfig({
  base: './',
  plugins: [webApp()],
  build: { target: 'es2022', chunkSizeWarningLimit: 4000 },
  server: { port: 5210, strictPort: true },
  test: {
    projects: [
      { extends: true, test: { name: 'game', include: ['tests/*.test.ts'] } },
      // the rules that came along, tried out in the first game's battles
      { extends: true, test: { name: 'first', testTimeout: 30_000, include: ['tests/first/*.test.ts'], setupFiles: ['tests/first/install.ts'] } },
    ],
  },
});
