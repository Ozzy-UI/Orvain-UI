#!/usr/bin/env node
// Checks the `"use client"` directives in the built @orvain/react ES output.
//
//   node scripts/check-use-client.mjs [packages/react/dist | packages/react/dist-free]
//
// Needs a built package (`pnpm build`, which also builds dist-free). Fails when
//   - a module that imports a hook or createContext from React, or calls a hook,
//     does not start with "use client" (a Server Component importing it would fail);
//   - a package entry (index, primitives, blocks, free, premium) carries it (every
//     export, helpers included, would turn into a client reference).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { needsClient } from './vite-use-client.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(process.argv[2] ?? path.join(repo, 'packages/react/dist'));
// The free build has the single entry `free.js`.
const ENTRIES = path.basename(dist) === 'dist-free' ? ['free.js'] : ['index.js', 'primitives.js', 'blocks.js', 'free.js', 'premium.js'];
const DIRECTIVE = /^"use client";\n/;
// Independent of the plugin's own heuristic: a named hook / createContext import from React.
const REACT_CLIENT_IMPORT = /import\s*\{[^}]*\b(use[A-Z]\w*|createContext)\b[^}]*\}\s*from\s*"react"/;

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.name.endsWith('.js') ? [p] : [];
  });

const problems = [];
let marked = 0;
const files = walk(dist);
for (const file of files) {
  const rel = path.relative(dist, file);
  const code = fs.readFileSync(file, 'utf8');
  const hasDirective = DIRECTIVE.test(code);
  const body = code.replace(DIRECTIVE, '');
  if (hasDirective) marked++;
  if (ENTRIES.includes(rel)) {
    if (hasDirective) problems.push(`${rel}: package entry must not be a client module`);
    continue;
  }
  if (!hasDirective && (needsClient(body) || REACT_CLIENT_IMPORT.test(body))) {
    problems.push(`${rel}: uses client-only React APIs but has no "use client"`);
  }
}
for (const entry of ENTRIES) if (!files.includes(path.join(dist, entry))) problems.push(`${entry}: missing`);

for (const p of problems) console.error(p);
console.log(`use-client: ${marked} of ${files.length} ES modules are client modules, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
