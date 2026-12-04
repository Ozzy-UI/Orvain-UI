// Style Dictionary build script
// Reads src/*.json (+ .figma/tokens.json when present) and outputs:
//   dist/tokens.css            — published CSS: foundation tokens + every token the
//                                components and Storybooks reference (usage.json), no comments
//   dist/tokens.full.css       — every token, no comments (opt-in: @orvain/tokens/css/full)
//   dist/tokens.annotated.css  — every token with its Figma provenance comment (authoring only, not published)
//   dist/tokens.scss           — SCSS variables
//   dist/index.js              — ESM JS constants
//   dist/index.cjs             — CJS JS constants
//   dist/index.d.ts            — TypeScript declarations (ESM)
//   dist/index.d.cts           — the same declarations for `require` (CJS)

import StyleDictionary from 'style-dictionary';
import { register } from '@tokens-studio/sd-transforms';
import fs from 'fs';
import path from 'path';
import { FOUNDATION } from './foundation.mjs';
import { isCornerRadiusToken, scaleCornerValue } from './corner-scale.mjs';

// Register Tokens Studio transforms (handles Figma Variables JSON format)
register(StyleDictionary);

// Style Dictionary >= 5.5 turns 8-digit hex colours into rgba() with the alpha computed
// from the 0-255 byte (#0707070a -> 0.0392156862745098). The source intends the designer's
// value (0.04), so round every rgba() alpha to 2 decimals, as the published 0.1.0 had.
const roundAlpha = (v) =>
  typeof v === 'string'
    ? v.replace(/(rgba\([^)]*,\s*)(\d*\.\d{4,})(\s*\))/g, (_, a, n, b) => `${a}${+Number(n).toFixed(2)}${b}`)
    : v;
StyleDictionary.registerTransform({
  name: 'orvain/color/round-alpha',
  type: 'value',
  transitive: true,
  filter: (token) => typeof (token.$value ?? token.value) === 'string',
  transform: (token) => roundAlpha(token.$value ?? token.value),
});

const srcTokenFiles = fs
  .readdirSync('src')
  .filter((f) => f.endsWith('.json'))
  .map((f) => path.posix.join('src', f));

// Some source files carry a stray top-level `"description": { "value": "...", "type": "string" }`
// token (prose about the component, not a design value — 22 files do this). Style Dictionary has
// no distinction from a real token, so every platform emitted it as a real variable; one of those
// values contains characters (unescaped parens/semicolon-like punctuation) that broke PostCSS's
// strict parser and failed the Storybook build. Drop any token whose own key is literally
// "description" from every platform's output — never a real design value.
const isNotDescriptionToken = (token) => token.path[token.path.length - 1] !== 'description';

const sd = new StyleDictionary({
  // Reads every structured token file under src/ (all 121+ component and
  // shared token sheets — previously only 4 of the 7 hardcoded paths here
  // actually existed, so every other src/*.json was silently skipped) plus,
  // when available, the Figma-extracted .figma/tokens.json at the repo root.
  source: [
    ...srcTokenFiles,
    // Figma auto-extracted override layer — only present after running `extract`
    ...(fs.existsSync('../../.figma/tokens.json') ? ['../../.figma/tokens.json'] : []),
  ],
  platforms: {
    css: {
      transformGroup: 'tokens-studio',
      transforms: ['ts/resolveMath', 'ts/size/px', 'ts/color/css/hexrgba', 'orvain/color/round-alpha', 'name/kebab'],
      prefix: 'orvain',
      buildPath: 'dist/',
      files: [
        {
          destination: 'tokens.annotated.css',
          format: 'css/variables',
          filter: isNotDescriptionToken,
          options: {
            selector: ':root',
            outputReferences: true,
          },
        },
      ],
    },
    scss: {
      transformGroup: 'tokens-studio',
      transforms: ['ts/resolveMath', 'ts/size/px', 'ts/color/css/hexrgba', 'orvain/color/round-alpha', 'name/camel'],
      prefix: 'orvain',
      buildPath: 'dist/',
      files: [
        {
          destination: 'tokens.scss',
          format: 'scss/variables',
          filter: isNotDescriptionToken,
          options: { outputReferences: true },
        },
      ],
    },
    js: {
      transformGroup: 'tokens-studio',
      transforms: ['ts/resolveMath', 'ts/size/px', 'ts/color/css/hexrgba', 'orvain/color/round-alpha', 'name/camel'],
      buildPath: 'dist/',
      files: [
        {
          destination: 'index.js',
          format: 'javascript/es6',
          filter: isNotDescriptionToken,
        },
        {
          destination: 'index.cjs',
          format: 'javascript/module-flat',
          filter: isNotDescriptionToken,
        },
        {
          destination: 'index.d.ts',
          format: 'typescript/es6-declarations',
          filter: isNotDescriptionToken,
        },
      ],
    },
  },
});

await sd.buildAllPlatforms();
// The Figma notes on each token are JSDoc in index.d.ts, where editors show
// them; as trailing comments in index.js they only double the file's size.
fs.writeFileSync(
  'dist/index.js',
  fs
    .readFileSync('dist/index.js', 'utf8')
    .replace(/^(export const [^\n]*?;|\s+"[^\n]*";) \/\/ [^\n]*$/gm, '$1'),
);
// In a "type": "module" package a .d.ts is typed as ESM; `require` consumers
// under node16/nodenext need declarations typed as CommonJS.
fs.copyFileSync('dist/index.d.ts', 'dist/index.d.cts');
console.log('✅ @orvain/tokens built successfully');

// ── Fonts ──────────────────────────────────────────────────────────
// Components declare `font-family: 'Satoshi', system-ui, sans-serif`. Satoshi's
// licence (Fontshare Free Font License) does not allow handing the font file to
// others, so the published package carries no Satoshi file and no @font-face for
// it: consumers add Satoshi from Fontshare (see the README) or get system-ui.
// This repository's own apps load it from apps/shared-assets/fonts/satoshi.css.
// A stale copy from an older build must not reach the published package.
fs.rmSync('dist/fonts', { recursive: true, force: true });
fs.mkdirSync('dist/fonts', { recursive: true });

// Inter Medium (500): used by the PageSeparator `/` and `•` glyphs. Ship
// `fonts/Inter-Medium.woff2` (Inter 4.x, OFL); the face is only emitted once the
// binary exists so builds don't break before it is added.
const interFontFace = fs.existsSync('fonts/Inter-Medium.woff2')
  ? `@font-face {
  font-family: 'Inter';
  src: url('./fonts/Inter-Medium.woff2') format('woff2');
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}

`
  : '';
if (interFontFace) {
  fs.copyFileSync('fonts/Inter-Medium.woff2', 'dist/fonts/Inter-Medium.woff2');
}
const cssPath = 'dist/tokens.annotated.css';

// ── Corner scale ─────────────────────────────────────────
// `--orvain-corner-scale` (corner.scale, default 1) multiplies every corner radius,
// so a product theme can make the whole library sharper or rounder with one value.
// Every radius token with a literal value is emitted as
// `calc(<value> * var(--orvain-corner-scale, 1))`; tokens that reference another
// radius token keep their var() and follow it. At the default scale of 1 each
// value computes to exactly what it was. Pills (96 and up: 96, 128, 256, 999,
// 9999) stay pills, 0 stays square, and radii that are not corners (a blur, an
// SVG ring) are left alone. JS, SCSS and TypeScript outputs keep the plain numbers.
{
  const built = fs.readFileSync(cssPath, 'utf8');
  let scaled = 0;
  const out = built.replace(/^(\s+)(--orvain-[\w-]+): ([^;]*);/gm, (line, ws, name, value) => {
    if (!isCornerRadiusToken(name)) return line;
    const next = scaleCornerValue(value);
    if (next === value) return line;
    scaled++;
    return `${ws}${name}: ${next};`;
  });
  fs.writeFileSync(cssPath, out);
  console.log(`✅ Corner scale: ${scaled} radius tokens follow --orvain-corner-scale`);
}

// ── Responsive type scale (Figma "Responsive Tokens" → TypeScale) ──
// src/type-scale.json holds one unitless set per Figma mode (mobile / tablet /
// desktop). CSS custom properties can't be used inside @media, so we emit one
// breakpoint-independent alias per style that switches value at the Figma
// breakpoints (mobile-first: breakpoint.tablet.min 768, breakpoint.desktop.min
// 1024). Components write `font-size: var(--orvain-type-responsive-h2-font-size)`
// and get 32 → 40 → 48px without a media query of their own.
// Units: Size is a px dimension; Letter-Spacing is a percentage of the font size in
// Figma (e.g. -1.5 on 16px = -0.24px), so it stays unitless and becomes `value × 0.01em`.
{
  const built = fs.readFileSync(cssPath, 'utf8');
  const styles = [
    ...new Set(
      [...built.matchAll(/--orvain-type-scale-mobile-([a-z0-9-]+)-font-size:/g)].map((m) => m[1]),
    ),
  ];
  const bp = JSON.parse(fs.readFileSync('src/breakpoints.json', 'utf8')).breakpoint;
  const block = (mode) =>
    styles
      .map((s) => {
        const v = (p) => `var(--orvain-type-scale-${mode}-${s}-${p})`;
        return [
          `  --orvain-type-responsive-${s}-font-size: ${v('font-size')};`,
          `  --orvain-type-responsive-${s}-font-weight: ${v('font-weight')};`,
          `  --orvain-type-responsive-${s}-line-height: ${v('line-height')};`,
          `  --orvain-type-responsive-${s}-letter-spacing: calc(${v('letter-spacing')} * 0.01em);`,
        ].join('\n');
      })
      .join('\n');
  const responsiveCss = `
/* Responsive type scale: --orvain-type-responsive-<style>-* resolve to the
   Figma Responsive Tokens mode for the current viewport (generated in build.mjs). */
:root {
${block('mobile')}
}
@media (min-width: ${bp.tablet.min.value}px) { /* breakpoint.tablet.min */
  :root {
${block('tablet').replace(/^/gm, '  ')}
  }
}
@media (min-width: ${bp.desktop.min.value}px) { /* breakpoint.desktop.min */
  :root {
${block('desktop').replace(/^/gm, '  ')}
  }
}
`;
  if (!built.includes('--orvain-type-responsive-')) {
    fs.writeFileSync(cssPath, built + responsiveCss);
  }
  console.log(`✅ Responsive type scale: ${styles.length} styles × 3 breakpoints appended`);
}

// ── Dark theme ───────────────────────────────────────────
// themes/dark.json lists the tokens whose value differs in dark mode (Figma's
// Neutrals "Dark" mode where Figma has one, derived
// values elsewhere; see docs/dark-mode.md). The light `:root` block above
// is never touched, so a page renders light unless it asks for dark. We append:
//   [data-theme="dark"] { … }                                  explicit dark, any element
//   @media (prefers-color-scheme: dark) {
//     [data-theme="system"] { … } }                            follow the OS (opt-in)
//   [data-theme="light"] { … }                                 explicit light, for a light island inside dark
// The two dark blocks can't share one rule: a selector list can't carry a media
// condition for only one of its selectors, and light-dark() would only cover
// colour tokens (not shadows/gradients) and resolve per use site, not per subtree.
// Each block re-declares the overridden tokens AND every token that aliases one
// of them (transitively), because a custom property's var() is resolved where
// it is declared: without the re-declaration, `--orvain-chart-fill-neutral:
// var(--orvain-color-surface-subtle)` would keep its :root (light) value inside
// a `data-theme="dark"` subtree.
{
  const built = fs.readFileSync(cssPath, 'utf8');
  if (!built.includes('[data-theme="dark"]')) {
    const rootStart = built.indexOf(':root {');
    const rootEnd = built.indexOf('\n}', rootStart);
    const decls = new Map(); // name -> { value, line }
    for (const line of built.slice(rootStart, rootEnd).split('\n')) {
      const m = line.match(/^\s+(--orvain-[\w-]+):\s(.*)$/);
      if (!m) continue;
      let value = m[2];
      const c = value.indexOf(' /*');
      if (c !== -1) value = value.slice(0, c);
      value = value.trim().replace(/;$/, '');
      decls.set(m[1], { value, line: line.replace(/\s\/\*.*$/, '').trimEnd() });
    }
    const kebab = (p) =>
      '--orvain-' +
      p
        .split('.')
        .map((s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase())
        .join('-');
    const resolveRef = (v) =>
      v.replace(/\{([^}]+)\}/g, (_, ref) => {
        const name = kebab(ref);
        if (!decls.has(name)) throw new Error(`themes/dark.json: reference {${ref}} → ${name} does not exist`);
        return `var(${name})`;
      });
    const dark = JSON.parse(fs.readFileSync('themes/dark.json', 'utf8')).tokens;
    const overrides = new Map();
    for (const [p, t] of Object.entries(dark)) {
      const name = kebab(p);
      if (!decls.has(name)) throw new Error(`themes/dark.json: ${p} → ${name} is not a token`);
      overrides.set(name, resolveRef(t.value));
    }
    // Transitive alias closure (tokens whose value var()-references an overridden token).
    const affected = new Set(overrides.keys());
    for (let changed = true; changed; ) {
      changed = false;
      for (const [name, { value }] of decls) {
        if (affected.has(name)) continue;
        const refs = [...value.matchAll(/var\((--orvain-[\w-]+)/g)].map((m) => m[1]);
        if (refs.some((r) => affected.has(r))) {
          affected.add(name);
          changed = true;
        }
      }
    }
    const aliases = [...decls.keys()].filter((n) => affected.has(n) && !overrides.has(n));
    const body = (mode, indent) => {
      const lines = [`color-scheme: ${mode};`];
      for (const [name, v] of overrides) lines.push(`${name}: ${mode === 'dark' ? v : decls.get(name).value};`);
      for (const name of aliases) lines.push(`${name}: ${decls.get(name).value};`);
      return lines.map((l) => indent + l).join('\n');
    };
    const themeCss = `
/* Dark theme (generated in build.mjs from themes/dark.json; see docs/dark-mode.md).
   ${overrides.size} overridden tokens + ${aliases.length} aliases re-declared so they follow the theme
   inside any [data-theme] subtree. Dark is opt-in: data-theme="dark", or data-theme="system"
   to follow the OS. Without the attribute the page stays light. */
[data-theme="dark"] {
${body('dark', '  ')}
}
@media (prefers-color-scheme: dark) {
  [data-theme="system"] {
${body('dark', '    ')}
  }
}
[data-theme="light"] {
${body('light', '  ')}
}
`;
    fs.writeFileSync(cssPath, built + themeCss);
    console.log(`✅ Dark theme: ${overrides.size} overrides + ${aliases.length} aliases appended`);
  }
}

// ── Theme scope ──────────────────────────────────────────
// A product theme (a brief's own palette, from the MCP's get_brand_theme) sets the
// colour roles on the app shell. Component tokens are declared on :root, and a
// var() is resolved where it is declared, so they would keep Orvain's colours. An
// element marked data-orvain-theme re-declares every component token that aliases
// another token, so inside it they resolve against the shell's roles. Colour roles
// are not re-declared here: they inherit (light, or the dark block above) unless
// the shell sets them.
{
  const built = fs.readFileSync(cssPath, 'utf8');
  if (!built.includes('[data-orvain-theme]')) {
    const rootStart = built.indexOf(':root {');
    const rootEnd = built.indexOf('\n}', rootStart);
    const lines = [];
    const seen = new Set();
    for (const line of built.slice(rootStart, rootEnd).split('\n')) {
      const m = line.match(/^\s+(--orvain-[\w-]+):\s(.*)$/);
      if (!m || seen.has(m[1]) || m[1].startsWith('--orvain-color-')) continue;
      let value = m[2];
      const c = value.indexOf(' /*');
      if (c !== -1) value = value.slice(0, c);
      value = value.trim().replace(/;$/, '');
      if (!/var\(--orvain-/.test(value)) continue;
      seen.add(m[1]);
      lines.push(`  ${m[1]}: ${value};`);
    }
    fs.writeFileSync(
      cssPath,
      built +
        `
/* Theme scope (generated in build.mjs): ${lines.length} component tokens re-declared on any
   element with data-orvain-theme, so they follow colour roles set on that element. */
[data-orvain-theme] {
${lines.join('\n')}
}
`,
    );
    console.log(`✅ Theme scope: ${lines.length} component aliases re-declared`);
  }
}

// ── Global rules ───────────────────────────────────────────────────
// Page-wide CSS the components rely on but no single component owns. It lives
// here rather than in @orvain/react / @orvain/vue so it cannot be tree-shaken
// away when a bundler skips the packages' entry files. All `!important` inside
// a media query, so its position in the cascade does not matter.
{
  const built = fs.readFileSync(cssPath, 'utf8');
  const guard = fs.readFileSync('src/reduced-motion.css', 'utf8');
  if (!built.includes('@media (prefers-reduced-motion')) fs.writeFileSync(cssPath, `${built}\n${guard}`);
  console.log('✅ Reduced-motion guard appended');
}

const css = fs.readFileSync(cssPath, 'utf8');
// style-dictionary rewrites the stylesheet from scratch every build, so this
// only needs to guard against double-prepending within a single run — check
// for the @font-face rule itself, not a font-family name (many token values
// already contain 'Satoshi' as a font-family fallback list, which once made this
// guard always true and silently skipped the prepend).
if (interFontFace && !css.startsWith('@font-face')) {
  fs.writeFileSync(cssPath, interFontFace + css);
}
console.log('✅ Fonts: no Satoshi file or @font-face in the package');

// ── Published stylesheets ──────────────────────────────────────────
// The annotated build above carries a Figma-provenance comment on every token
// (about half its bytes) and ~6,500 variables, most of them component tokens no
// component reads. Consumers get two comment-free files instead:
//   tokens.full.css  every token
//   tokens.css       foundation tokens + the tokens listed in usage.json (what the
//                    components and Storybooks reference, see scripts/usage.mjs),
//                    closed over aliases so every var() inside it resolves.
{
  const annotated = fs.readFileSync(cssPath, 'utf8');
  const stripped = annotated
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{2,}/g, '\n');
  fs.writeFileSync('dist/tokens.full.css', stripped);

  // Every declaration, from every block (dark values can alias tokens of their own).
  const values = new Map();
  for (const m of stripped.matchAll(/^\s*(--orvain-[\w-]+):\s*([^;]*);/gm)) {
    values.set(m[1], [...(values.get(m[1]) ?? []), m[2]]);
  }
  const usage = JSON.parse(fs.readFileSync('usage.json', 'utf8'));
  const keep = new Set();
  const queue = [];
  const add = (name) => {
    if (values.has(name) && !keep.has(name)) {
      keep.add(name);
      queue.push(name);
    }
  };
  for (const name of values.keys()) {
    if (FOUNDATION.test(name) || usage.prefixes.some((p) => name.startsWith(p))) add(name);
  }
  for (const name of usage.tokens) add(name);
  while (queue.length) {
    for (const v of values.get(queue.pop())) {
      for (const m of v.matchAll(/var\((--orvain-[\w-]+)/g)) add(m[1]);
    }
  }
  const slim = stripped
    .split('\n')
    .filter((line) => {
      const m = line.match(/^\s*(--orvain-[\w-]+):/);
      return !m || keep.has(m[1]);
    })
    .join('\n');
  fs.writeFileSync('dist/tokens.css', slim);
  const total = [...values.keys()].length;
  console.log(`✅ tokens.css: ${keep.size} of ${total} tokens (the rest only in tokens.full.css)`);
}
