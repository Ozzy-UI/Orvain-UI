import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';
import { cssModuleKeys } from '../../tests/setup/css-module-keys';

// Unit tests: the library's Vite config + jsdom. See docs/testing.md.
export default mergeConfig(
  viteConfig,
  defineConfig({
    plugins: [cssModuleKeys()],
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test-setup.ts'],
      include: ['src/**/*.test.{ts,tsx}'],
      // `pnpm test:coverage` (root): summary in coverage/coverage-summary.json,
      // compared with scripts/baselines/coverage.json by scripts/check-coverage.mjs.
      coverage: {
        provider: 'v8',
        reporter: ['text-summary', 'json-summary'],
        include: ['src/**/*.{ts,tsx}'],
        exclude: ['src/**/*.test.*', 'src/__tests__/**', 'src/test-setup.ts', 'src/**/*.d.ts'],
      },
    },
  }),
);
