#!/usr/bin/env node
// Imports the round country flags of circle-flags (HatScripts, MIT, see
// ../NOTICE) into src/flags/, one SVG per ISO 3166-1 alpha-2 code (plus `eu`).
//
//   node scripts/import-flags.mjs <path to circle-flags/flags> [--replace]
//
// Get the source from the published package (registry.npmjs.org/circle-flags)
// and unpack it outside the repo; nothing from it is executed, the SVGs are
// read as text. Flags already in src/flags/ (the ones taken from Figma) are kept
// unless --replace is given. Labels come from Intl.DisplayNames, with a few
// shorter common names; existing labels.json entries win.
//
// Each SVG is normalised to the set's conventions:
//   • drawn at 20 × 20 (the Figma "Rounded Flags" size), viewBox kept;
//   • the circle mask id is prefixed `odsa-<code>-` (gen-assets.mjs requires it,
//     renderers make it unique per instance);
//   • the library's off-white #eee and charcoal #333 become the Figma palette's
//     #F0F0F0 and #000, so imported and Figma flags sit side by side unchanged;
//   • class attributes are dropped (the artwork is styled by its fills only).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ISO_3166_1_ALPHA_2 = `
ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz
ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg eh er es et fi fj fk fm fo
fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu id ie il im in io iq ir is it je
jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo
mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw
py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm
tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws ye yt za zm zw`
  .trim()
  .split(/\s+/);

// ISO 3166-1 "exceptionally reserved" codes that pickers need too: `eu` is the
// flag the currency fields show for EUR.
const RESERVED_CODES = ['eu'];
const CODES = [...ISO_3166_1_ALPHA_2, ...RESERVED_CODES];

// Intl's names where a shorter everyday name reads better in a picker.
const SHORT_NAMES = {
  cd: 'DR Congo',
  cg: 'Congo',
  hk: 'Hong Kong',
  mm: 'Myanmar',
  mo: 'Macao',
  ps: 'Palestine',
  um: 'U.S. Outlying Islands',
};

const PALETTE = { '#eee': '#F0F0F0', '#333': '#000' };

const [sourceArg, ...flags] = process.argv.slice(2);
if (!sourceArg) {
  console.error('usage: node scripts/import-flags.mjs <circle-flags/flags dir> [--replace]');
  process.exit(1);
}
const replace = flags.includes('--replace');
const source = path.resolve(sourceArg);
const flagsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'flags');
const labelsFile = path.join(flagsDir, 'labels.json');
const labels = JSON.parse(fs.readFileSync(labelsFile, 'utf8'));
const regionName = new Intl.DisplayNames(['en'], { type: 'region' });

function normalise(code, svg) {
  const m = svg.trim().match(/^<svg\b[^>]*\sviewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>$/);
  if (!m) throw new Error(`${code}.svg: not a single <svg> with a viewBox`);
  if (/<(script|style|foreignObject|image|use)\b|\son[a-z]+=|href=/i.test(m[2])) {
    throw new Error(`${code}.svg: unexpected content; only shapes and the circle mask are imported`);
  }
  const body = m[2]
    .replace(/\sclass="[^"]*"/g, '')
    .replace(/\sid="([^"]+)"/g, (_, id) => ` id="odsa-${code}-${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#odsa-${code}-${id})`)
    .replace(/fill="(#[0-9a-fA-F]{3,6})"/g, (all, hex) => (PALETTE[hex.toLowerCase()] ? `fill="${PALETTE[hex.toLowerCase()]}"` : all));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="${m[1]}">${body}</svg>\n`;
}

let added = 0;
let kept = 0;
for (const code of CODES) {
  const target = path.join(flagsDir, `${code}.svg`);
  if (fs.existsSync(target) && !replace) {
    kept++;
  } else {
    const file = path.join(source, `${code}.svg`);
    if (!fs.existsSync(file)) throw new Error(`${file} not found`);
    fs.writeFileSync(target, normalise(code, fs.readFileSync(file, 'utf8')));
    added++;
  }
  labels[code] ??= { label: SHORT_NAMES[code] ?? regionName.of(code.toUpperCase()) };
}

const sorted = Object.fromEntries(Object.keys(labels).sort().map((k) => [k, labels[k]]));
fs.writeFileSync(labelsFile, `${JSON.stringify(sorted, null, 2)}\n`);
console.log(`import-flags: ${added} imported, ${kept} kept → src/flags/ (${CODES.length} codes)`);
