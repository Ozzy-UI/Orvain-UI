#!/usr/bin/env node
// Assembles the publishable FREE package for one framework.
//
//   node scripts/stage-free-package.mjs react|vue
//
// The workspace packages `@orvain/react` and `@orvain/vue` hold the full
// library and are private: they are never published. What goes to npm under
// those same names is the free build (`pnpm --filter @orvain/<fw> build:free`,
// output in dist-free/), which contains only the components listed in
// packages/<fw>/src/free.ts. This script wraps that build in
// packages/<fw>/free-package/ with its own package.json, README and LICENSE.
//
// Run `npm pack` (or publish) from that directory, not from packages/<fw>.

import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const framework = process.argv[2];
if (!['react', 'vue'].includes(framework ?? '')) {
  console.error('Usage: node scripts/stage-free-package.mjs react|vue');
  process.exit(1);
}

const pkgDir = join(root, 'packages', framework);
const dist = join(pkgDir, 'dist-free');
const out = join(pkgDir, 'free-package');
if (!existsSync(join(dist, 'free.js'))) {
  console.error(`${dist} has no free build. Run: pnpm --filter @orvain/${framework} build:free`);
  process.exit(1);
}

const full = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
const versionOf = (name) => {
  const dir = name.replace('@orvain/', '');
  return JSON.parse(readFileSync(join(root, 'packages', dir, 'package.json'), 'utf8')).version;
};
// `workspace:^` only means something inside the monorepo: write real ranges.
const dependencies = Object.fromEntries(
  Object.entries(full.dependencies ?? {}).map(([name, range]) => [
    name,
    String(range).startsWith('workspace:') ? `^${versionOf(name)}` : range,
  ]),
);

const manifest = {
  name: full.name,
  version: full.version,
  description: `Orvain UI free components for ${framework === 'react' ? 'React' : 'Vue'}`,
  type: 'module',
  main: './dist/free.cjs',
  module: './dist/free.js',
  types: './dist/free.d.ts',
  exports: {
    '.': {
      import: { types: './dist/free.d.ts', default: './dist/free.js' },
      require: { types: './dist/free.d.cts', default: './dist/free.cjs' },
    },
    './style.css': './dist/style.css',
    './package.json': './package.json',
  },
  sideEffects: ['**/*.css'],
  files: ['dist', '!dist/**/*.map', 'README.md', 'LICENSE'],
  license: full.license,
  repository: full.repository,
  homepage: full.homepage,
  bugs: full.bugs,
  keywords: full.keywords,
  publishConfig: { access: 'public' },
  dependencies,
  peerDependencies: full.peerDependencies,
  peerDependenciesMeta: full.peerDependenciesMeta,
};
for (const key of Object.keys(manifest)) if (manifest[key] === undefined) delete manifest[key];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(dist, join(out, 'dist'), { recursive: true });
cpSync(join(pkgDir, 'LICENSE'), join(out, 'LICENSE'));
const readme = join(pkgDir, 'README.free.md');
if (!existsSync(readme)) {
  console.error(`Missing ${readme}`);
  process.exit(1);
}
cpSync(readme, join(out, 'README.md'));
writeFileSync(join(out, 'package.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`staged ${manifest.name}@${manifest.version} in ${out}`);
