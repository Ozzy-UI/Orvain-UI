#!/usr/bin/env node
// Resolves an entry of PUBLISH_PACKAGES (see .github/workflows/publish-npm.yml)
// to the directory that gets packed and published.
//
//   node scripts/publish-dir.mjs tokens      ->  packages/tokens
//   node scripts/publish-dir.mjs react:free  ->  packages/react/free-package
//
// A plain entry is the workspace package itself. `<dir>:free` is the free build
// of a private workspace package: this stages it first (see
// scripts/stage-free-package.mjs, which needs `pnpm --filter ./packages/<dir>
// build:free` to have run) and prints the staged directory.

import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** @param {string} entry @returns {{ dir: string, free: boolean }} */
export function parseEntry(entry) {
  const [dir, kind, ...rest] = entry.split(':');
  if (!dir || rest.length || (kind !== undefined && kind !== 'free')) {
    throw new Error(`Bad PUBLISH_PACKAGES entry "${entry}" (expected "<dir>" or "<dir>:free").`);
  }
  return { dir, free: kind === 'free' };
}

/** Directory to pack or publish for one entry; stages the free build when needed. */
export function publishDir(entry) {
  const { dir, free } = parseEntry(entry);
  if (!free) return join(root, 'packages', dir);
  execFileSync('node', [join(root, 'scripts', 'stage-free-package.mjs'), dir], { stdio: ['ignore', 'ignore', 'inherit'] });
  return join(root, 'packages', dir, 'free-package');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const entry = process.argv[2];
  if (!entry) {
    console.error('Usage: node scripts/publish-dir.mjs <entry>');
    process.exit(1);
  }
  console.log(publishDir(entry));
}
