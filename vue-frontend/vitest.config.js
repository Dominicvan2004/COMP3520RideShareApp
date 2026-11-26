import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config.js';

// Reuses vite.config.js (Vue plugin, @ alias) and runs tests in a fake browser (jsdom).
export default defineConfig((env) =>
  mergeConfig(viteConfig(env), {
    test: {
      environment: 'jsdom',
      include: ['src/**/*.test.js'],
      restoreMocks: true,
    },
  }),
);
