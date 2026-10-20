// Checks on the built stylesheets (run `node build.mjs` first; `pnpm test` runs after the build in CI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FOUNDATION } from '../foundation.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const declarations = (css) => {
  const out = new Map();
  for (const m of css.matchAll(/^\s*(--orvain-[\w-]+):\s*([^;]*);/gm)) if (!out.has(m[1])) out.set(m[1], m[2].trim());
  return out;
};
const slimCss = read('dist/tokens.css');
const fullCss = read('dist/tokens.full.css');
const slim = declarations(slimCss);
const full = declarations(fullCss);

test('published stylesheets carry no comments', () => {
  for (const css of [slimCss, fullCss]) assert.equal(css.includes('/*'), false);
});

test('tokens.css is a subset of tokens.full.css with identical values', () => {
  for (const [name, value] of slim) assert.equal(full.get(name), value, name);
  assert.ok(full.size > slim.size);
});

test('every var() inside tokens.css resolves within tokens.css', () => {
  const unresolved = new Set();
  for (const m of slimCss.matchAll(/var\((--orvain-[\w-]+)/g)) if (!slim.has(m[1])) unresolved.add(m[1]);
  assert.deepEqual([...unresolved], []);
});

test('tokens.css ships every foundation token', () => {
  const missing = [...full.keys()].filter((n) => FOUNDATION.test(n) && !slim.has(n));
  assert.deepEqual(missing, []);
});

test('tokens.css ships every token usage.json lists', () => {
  const usage = JSON.parse(read('usage.json'));
  assert.deepEqual(usage.tokens.filter((n) => !slim.has(n)), []);
});

test('both stylesheets carry the global reduced-motion guard once', () => {
  for (const css of [slimCss, fullCss]) {
    const blocks = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\}\s*\}/g) ?? [];
    assert.equal(blocks.length, 1);
    for (const decl of [
      'animation-duration: 0.01ms !important',
      'animation-iteration-count: 1 !important',
      'transition-duration: 0.01ms !important',
      'scroll-behavior: auto !important',
    ]) {
      assert.ok(blocks[0].includes(decl), decl);
    }
  }
});

// Fixed by design: the focus ring keeps #1A6EF8 (dark: Blue/500) whatever the
// brand colour, so its contrast never depends on a rebrand.
const FIXED_BY_DESIGN = new Set(['--orvain-color-brand-border-focused']);

test('semantic brand colours alias the brand ramp', () => {
  const chainReachesRamp = (name, depth = 0) => {
    if (/^--orvain-color-brand-primary-\d+$/.test(name)) return true;
    const ref = full.get(name)?.match(/var\((--orvain-[\w-]+)\)/);
    return ref && depth < 20 ? chainReachesRamp(ref[1], depth + 1) : false;
  };
  const literalOnly = [...full.keys()].filter(
    (n) =>
      /^--orvain-color-brand-(content|surface|border)-/.test(n) &&
      !/on-solid$/.test(n) &&
      !FIXED_BY_DESIGN.has(n) &&
      !chainReachesRamp(n),
  );
  assert.deepEqual(literalOnly, []);
});

test('no token outside the ramps holds a literal brand-ramp colour', () => {
  const rampHex = new Set(
    [...full]
      .filter(([n, v]) => /^--orvain-color-(brand-primary|primitive-blue)-\d+$/.test(n) && v.startsWith('#'))
      .map(([, v]) => v.toLowerCase()),
  );
  const offenders = [...full]
    .filter(([n]) => !/^--orvain-color-(brand-primary|primitive-blue)-\d+$/.test(n) && !n.startsWith('--orvain-global-'))
    .filter(([n]) => !FIXED_BY_DESIGN.has(n))
    .filter(([, v]) => (v.match(/#[0-9a-f]{6}\b/gi) ?? []).some((h) => rampHex.has(h.toLowerCase())))
    .map(([n, v]) => `${n}: ${v}`);
  assert.deepEqual(offenders, []);
});

test('lengths carry a unit', () => {
  assert.equal(full.get('--orvain-sizing-xxxl'), '128px');
  assert.equal(full.get('--orvain-breakpoint-tablet-min'), '768px');
  assert.match(full.get('--orvain-type-scale-desktop-h1-font-size'), /^\d+px$/);
  assert.match(slim.get('--orvain-type-responsive-h1-font-size'), /^var\(--orvain-type-scale-mobile-h1-font-size\)$/);
});

// Text/fill pairs that were darkened (same hue) to meet WCAG AA. Resolved from
// the built light (:root) and dark ([data-theme="dark"]) values, so a later
// token edit that drops one below its ratio fails here.
const darkCss = fullCss.slice(fullCss.indexOf('[data-theme="dark"] {'));
const dark = declarations(darkCss.slice(0, darkCss.indexOf('\n}')));
const resolve = (name, theme) => {
  let v = (theme === 'dark' && dark.get(name)) || full.get(name);
  for (let i = 0; v && i < 20; i++) {
    const ref = v.match(/^var\((--orvain-[\w-]+)(?:,[^)]*)?\)$/);
    if (!ref) break;
    v = (theme === 'dark' && dark.get(ref[1])) || full.get(ref[1]);
  }
  return v;
};
const luminance = (hex) => {
  const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255);
  const [r, g, b] = c.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const PAIRS = [
  // [text, background, minimum ratio, themes]
  ['--orvain-color-brand-content-on-solid', '--orvain-color-brand-surface-solid', 4.5, ['light', 'dark']],
  ['--orvain-color-brand-content-on-solid', '--orvain-color-success-surface-solid', 4.5, ['light', 'dark']],
  ['--orvain-color-brand-content-on-solid', '--orvain-color-error-surface-solid', 4.5, ['light', 'dark']],
  ['--orvain-color-content-on-bright', '--orvain-color-warning-surface-base', 4.5, ['light', 'dark']],
  ['--orvain-color-brand-content-on-tint', '--orvain-color-brand-surface-subtle', 4.5, ['light']],
  ['--orvain-color-success-content-on-pressed', '--orvain-color-interaction-pressed-success-secondary', 4.5, ['light']],
  ['--orvain-color-warning-content-on-pressed', '--orvain-color-interaction-pressed-warning-secondary', 4.5, ['light']],
  ['--orvain-color-content-subtle', '--orvain-color-surface-light', 4.5, ['light', 'dark']],
  ['--orvain-color-content-muted-on-fill', '--orvain-color-surface-subtle', 4.5, ['light', 'dark']],
  ['--orvain-color-content-purple', '--orvain-color-purple-surface-subtle', 4.5, ['light']],
  ['--orvain-color-purple-content-secondary', '--orvain-color-purple-surface-subtle', 4.5, ['light']],
  ['--orvain-color-content-on-solid-subtle', '--orvain-color-surface-dark', 4.5, ['light', 'dark']],
  ['--orvain-chart-tip-text', '--orvain-chart-tip-negative', 4.5, ['light', 'dark']],
  ['--orvain-chart-tip-text', '--orvain-chart-tip-positive', 4.5, ['light', 'dark']],
  // Out-of-month days are inactive and kept lighter than in-month days on purpose (3:1).
  ['--orvain-color-content-outside-month', '--orvain-color-surface-light', 3, ['light', 'dark']],
];

test('darkened text tokens keep their contrast in light and dark', () => {
  const failures = [];
  for (const [fg, bg, min, themes] of PAIRS) {
    for (const theme of themes) {
      const [f, b] = [resolve(fg, theme), resolve(bg, theme)];
      assert.match(f, /^#[0-9a-f]{6}$/i, `${fg} (${theme}) resolves to a hex colour`);
      assert.match(b, /^#[0-9a-f]{6}$/i, `${bg} (${theme}) resolves to a hex colour`);
      const r = ratio(f, b);
      if (r < min) failures.push(`${theme}: ${fg} ${f} on ${bg} ${b} = ${r.toFixed(2)} < ${min}`);
    }
  }
  assert.deepEqual(failures, []);
});
