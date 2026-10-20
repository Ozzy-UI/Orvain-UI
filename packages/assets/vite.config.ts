import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: { index: resolve(__dirname, 'src/index.ts') },
      name: 'OrvainAssets',
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: [],
      // Each asset is both re-exported by its kind's barrel and lazily imported by
      // its registry. In the ESM build every module is its own file either way.
      onwarn(warning, warn) {
        if (warning.message.includes('dynamic import will not move module')) return;
        warn(warning);
      },
      output: [
        {
          // ESM: one file per source module, so every asset (dist/generated/<kind>/*.js)
          // is its own module and bundlers keep only the assets that are imported.
          format: 'es',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: '[name].js',
        },
        {
          // CJS: the entry plus one chunk per lazily loaded asset. Chunks get the
          // .cjs extension so they are not read as ESM (the package is "type": "module").
          format: 'cjs',
          entryFileNames: '[name].cjs',
          chunkFileNames: '[name]-[hash].cjs',
          exports: 'named',
        },
      ],
    },
    sourcemap: false,
  },
});
