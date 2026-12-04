import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { cssModules, libCss, libFileNames } from '../../scripts/vite-lib-css.mjs';
import { useClientDirective } from '../../scripts/vite-use-client.mjs';
import pkg from './package.json';

// Every runtime dependency and peer stays external (react/jsx-runtime,
// react-dom/client, clsx, @orvain/*): the consumer's bundler dedupes them.
const deps = [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})];
const external = (id: string) => deps.some((dep) => id === dep || id.startsWith(`${dep}/`));
// @orvain/styles is a devDependency: its stylesheets are compiled into this
// package, and these output names place them next to their components.
const { entryFileNames, assetFileNames } = libFileNames(__dirname);

export default defineConfig({
  plugins: [react(), ...libCss({ blocks: { coreEntry: 'primitives', fileName: 'blocks.css' } }), useClientDirective()],
  css: { modules: cssModules() },
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        primitives: resolve(__dirname, 'src/primitives.ts'),
        blocks: resolve(__dirname, 'src/blocks.ts'),
        free: resolve(__dirname, 'src/free.ts'),
        premium: resolve(__dirname, 'src/premium.ts'),
      },
    },
    // One CSS file per component, imported by that component's module (see
    // scripts/vite-lib-css.mjs), plus the aggregated dist/style.css (components)
    // and dist/blocks.css (the blocks' own stylesheets).
    cssCodeSplit: true,
    // Unminified JS, like most component libraries: the consumer's bundler
    // minifies anyway, and readable dist code keeps stack traces and
    // "go to source" usable. CSS stays minified (it is only hashed class names).
    minify: false,
    cssMinify: 'esbuild',
    rollupOptions: {
      external,
      output: [
        {
          // ESM: one file per source module, so bundlers tree-shake per component.
          format: 'es',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames,
          assetFileNames,
        },
        {
          // CJS: unchanged shape (entry files + shared chunks, no CSS imports).
          format: 'cjs',
          entryFileNames: '[name].cjs',
          chunkFileNames: '[name]-[hash].cjs',
          exports: 'named',
          assetFileNames,
        },
      ],
    },
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
