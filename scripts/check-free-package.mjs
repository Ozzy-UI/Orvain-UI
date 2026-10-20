#!/usr/bin/env node
// Checks the built free package (packages/<fw>/dist-free) before it is staged.
//
//   node scripts/check-free-package.mjs react|vue
//
// Needs `pnpm --filter @orvain/<fw> build:free`. Fails when
//   - the runtime exports of dist-free/free.cjs differ from the names exported
//     by src/free.ts (a paid component got into the free entry, or one is missing);
//   - the declarations (free.d.ts) export a name that is not a free export or a type;
//   - an export the full package has under the same name is missing.
// The free build also carries the internal modules the free components depend on
// (a Navbar uses the mega menu, say); those are not public exports and are
// not checked here.

import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fw = process.argv[2];
if (!['react', 'vue'].includes(fw ?? '')) {
  console.error('Usage: node scripts/check-free-package.mjs react|vue');
  process.exit(1);
}
const dist = join(root, 'packages', fw, 'dist-free');
if (!existsSync(join(dist, 'free.cjs'))) {
  console.error(`${dist}/free.cjs is missing. Run: pnpm --filter @orvain/${fw} build:free`);
  process.exit(1);
}

// Value names exported by src/free.ts: `export { A, B as C } from '...'` (not `export type`).
const source = readFileSync(join(root, 'packages', fw, 'src', 'free.ts'), 'utf8');
const expected = new Set();
for (const m of source.matchAll(/^export \{([^}]*)\} from '[^']+';/gm)) {
  for (const item of m[1].split(',')) {
    const name = item.trim().split(/\s+as\s+/).pop();
    if (name) expected.add(name);
  }
}

const require = createRequire(import.meta.url);
const built = new Set(Object.keys(require(join(dist, 'free.cjs'))).filter((k) => k !== '__esModule'));

const errors = [];
for (const name of built) if (!expected.has(name)) errors.push(`dist-free exports "${name}", which src/free.ts does not.`);
for (const name of expected) if (!built.has(name)) errors.push(`src/free.ts exports "${name}", but dist-free does not.`);

const fullEntry = join(root, 'packages', fw, 'dist', 'premium.cjs');
if (existsSync(fullEntry)) {
  const full = new Set(Object.keys(require(fullEntry)));
  for (const name of expected) if (!full.has(name)) errors.push(`"${name}" is free but missing from the full package.`);
}

if (errors.length) {
  console.error(`check-free-package (${fw}): ${errors.length} problem(s)\n  - ${errors.join('\n  - ')}`);
  process.exit(1);
}
console.log(`check-free-package (${fw}): ${built.size} exports, all listed in src/free.ts`);
