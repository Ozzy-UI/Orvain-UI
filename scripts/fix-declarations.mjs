#!/usr/bin/env node
// Makes emitted declarations resolve under every TypeScript module mode.
//
//   node ../../scripts/fix-declarations.mjs [dist]
//
// tsc / vue-tsc copy the source's extensionless relative specifiers
// (`export * from './primitives'`) into the .d.ts files. `moduleResolution:
// bundler` accepts them, node16/nodenext do not (ESM needs a full path), and in a
// "type": "module" package every .d.ts is typed as ESM, so a CommonJS `require`
// gets no types at all. For every .d.ts under `dist` this script:
//
//   1. rewrites each relative specifier to the file it names: `./x` → `./x.js`,
//      `./dir` → `./dir/index.js`, `./X.vue` → `./X.vue.js` (X.vue.d.ts);
//   2. drops side-effect CSS imports, which carry no types and fail consumers
//      that check side-effect imports (`noUncheckedSideEffectImports`);
//   3. writes a CommonJS twin `.d.cts` next to it whose specifiers end in `.cjs`,
//      for the package's `require` conditions.
//
// A relative specifier that matches no declaration file fails the build.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.argv[2] ?? 'dist');

/** @param {string} dir @returns {string[]} */
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    return e.name.endsWith('.d.ts') ? [p] : [];
  });

// `from '…'`, `import '…'`, `import('…')`, `export … from '…'`, `declare module '…'`.
const SPECIFIER = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\bdeclare\s+module\s+)(['"])(\.{1,2}(?:\/[^'"]*)?)\2/g;
const SIDE_EFFECT_CSS = /^\s*import\s+(['"])[^'"]+\.css\1;?[ \t]*\r?\n/gm;

const files = walk(dist);
let rewritten = 0;
for (const file of files) {
  const dir = path.dirname(file);
  const resolve = (spec) => {
    const target = path.resolve(dir, spec);
    if (spec.endsWith('.js')) return spec.slice(0, -3);
    if (fs.existsSync(`${target}.d.ts`)) return spec;
    if (fs.existsSync(path.join(target, 'index.d.ts'))) return `${spec.replace(/\/$/, '')}/index`;
    throw new Error(`${path.relative(dist, file)}: no declaration file for '${spec}'`);
  };

  const source = fs.readFileSync(file, 'utf8').replace(SIDE_EFFECT_CSS, '');
  /** @param {string} ext */
  const withExtension = (ext) =>
    source.replace(SPECIFIER, (_, lead, quote, spec) => `${lead}${quote}${resolve(spec)}${ext}${quote}`);

  const esm = withExtension('.js');
  // The source map describes the .d.ts; the CJS twin has the same declarations.
  const cjs = withExtension('.cjs').replace(/^\/\/# sourceMappingURL=.*$/m, '').trimEnd() + '\n';
  if (esm !== source) rewritten++;
  fs.writeFileSync(file, esm);
  fs.writeFileSync(file.replace(/\.d\.ts$/, '.d.cts'), cjs);
}
console.log(`fix-declarations: ${files.length} declaration files (${rewritten} rewritten) + .d.cts twins in ${path.relative(process.cwd(), dist) || '.'}`);
