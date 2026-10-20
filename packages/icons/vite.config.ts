import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        // `@orvain/icons/resolve`: name-or-definition → definition.
        resolve: resolve(__dirname, 'src/resolve.ts'),
        // `@orvain/icons/all`: registers every icon (opt-in side-effect import).
        all: resolve(__dirname, 'src/all.ts'),
      },
      name: 'OrvainIcons',
      formats: ['es', 'cjs'],
    },
    rollupOptions: {
      external: [],
      output: [
        {
          // ESM: one file per source module, so every icon (dist/generated/icons/*.js)
          // is its own module and bundlers keep only the icons that are imported.
          format: 'es',
          preserveModules: true,
          preserveModulesRoot: 'src',
          entryFileNames: '[name].js',
        },
        {
          // CJS: entry files + shared chunks. Every format gets its own chunk
          // extension so CJS chunks are not read as ESM (package is "type": "module").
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
