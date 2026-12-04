import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(__dirname, 'src/index.ts'),
      name: 'OrvainUtils',
    },
    rollupOptions: {
      external: [],
      output: [
        {
          // ESM: one file per source module. With `"sideEffects": false` a
          // consumer's bundler drops every module it does not use, including
          // the demo data some modules compute when they load.
          format: 'es',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: '[name].js',
        },
        {
          // CJS: one bundled file.
          format: 'cjs',
          entryFileNames: 'index.cjs',
        },
      ],
    },
    sourcemap: false,
  },
});
