#!/usr/bin/env node
// Generates the Dart token files of the `orvain_ui` Flutter package from the
// Style Dictionary build of @orvain/tokens (packages/tokens/dist/tokens.full.css).
//
//   node packages/flutter/tool/generate.mjs           write lib/src/generated/*.g.dart
//   node packages/flutter/tool/generate.mjs --check   exit 1 when a file is out of date
//
// The CSS build is the single source: it already holds every value resolved
// from src/*.json, the Figma layer and themes/dark.json, so web and Flutter read
// the same numbers. Run `pnpm --filter @orvain/tokens build` first.
//
// What is exported (the foundations; component tokens stay web-only for now):
//   colours     the semantic roles (surface, content, border, overlay, focus,
//               brand / success / warning / error) in light and dark
//   spacing     --orvain-global-spacing-*
//   radius      --orvain-border-radius-* (corner scale 1)
//   borders     --orvain-border-width-*
//   shadow      the one soft shadow (--orvain-shadow-lift-soft), light and dark
//   type scale  --orvain-type-scale-{mobile,tablet,desktop}-*
//   motion      --orvain-motion-*
//   breakpoints --orvain-breakpoint-*

import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const PKG = resolve(HERE, '..');
const CSS = resolve(PKG, '../tokens/dist/tokens.full.css');
const OUT = join(PKG, 'lib/src/generated');
const CHECK = process.argv.includes('--check');

if (!existsSync(CSS)) {
  console.error(`Missing ${CSS}. Build the tokens first: pnpm --filter @orvain/tokens build`);
  process.exit(1);
}
const css = readFileSync(CSS, 'utf8');

// ── Parse the CSS blocks ────────────────────────────────────────────
const block = (selector) => {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) throw new Error(`No "${selector}" block in tokens.full.css`);
  const end = css.indexOf('\n}', start);
  const map = new Map();
  for (const m of css.slice(start, end).matchAll(/^\s*(--orvain-[\w-]+):\s*([^;]*);/gm)) map.set(m[1], m[2].trim());
  return map;
};
const LIGHT = block(':root');
const DARK = new Map([...LIGHT, ...block('[data-theme="dark"]')]);

/** Resolves var() references (with fallbacks) and corner-scale calc() wrappers. */
const resolveValue = (theme, value, seen = new Set()) => {
  let v = value;
  for (let i = 0; i < 50 && /var\(--/.test(v); i++) {
    v = v.replace(/var\((--orvain-[\w-]+)(?:,\s*([^()]*))?\)/g, (_, name, fallback) => {
      if (seen.has(name)) throw new Error(`Reference loop at ${name}`);
      if (theme.has(name)) return resolveValue(theme, theme.get(name), new Set([...seen, name]));
      if (fallback !== undefined) return fallback.trim();
      throw new Error(`Unknown token ${name}`);
    });
  }
  // calc(12 * 1) / calc(12px * 1): the corner scale at its default of 1.
  return v.replace(/calc\(\s*(-?[\d.]+)(px)?\s*\*\s*1\s*\)/g, '$1$2');
};
const raw = (theme, name) => {
  if (!theme.has(name)) throw new Error(`Missing token ${name}`);
  return resolveValue(theme, theme.get(name));
};

// ── Colours ─────────────────────────────────────────────────────────
/** [r, g, b, a] with r/g/b 0-255 and a 0-1. */
const parseColor = (input) => {
  const v = input.trim();
  if (v === 'transparent') return [0, 0, 0, 0];
  let m = /^#([0-9a-f]{3,8})$/i.exec(v);
  if (m) {
    let h = m[1];
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (i) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)$/i.exec(v);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [+m[1], +m[2], +m[3], a];
  }
  m = /^color-mix\(\s*in srgb\s*,\s*(.+?)\s+([\d.]+)%\s*,\s*(.+?)(?:\s+([\d.]+)%)?\s*\)$/i.exec(v);
  if (m) {
    // CSS Color 5 mixing in sRGB with premultiplied alpha.
    const p1 = parseFloat(m[2]) / 100;
    const p2 = m[4] === undefined ? 1 - p1 : parseFloat(m[4]) / 100;
    const a = parseColor(m[1]);
    const b = parseColor(m[3]);
    const alpha = a[3] * p1 + b[3] * p2;
    if (alpha === 0) return [0, 0, 0, 0];
    const ch = (i) => (a[i] * a[3] * p1 + b[i] * b[3] * p2) / alpha;
    return [ch(0), ch(1), ch(2), alpha];
  }
  throw new Error(`Unsupported colour "${v}"`);
};
const dartColor = ([r, g, b, a]) => {
  const hex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0').toUpperCase();
  return `Color(0x${hex(a * 255)}${hex(r)}${hex(g)}${hex(b)})`;
};

const camel = (s) =>
  s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^([0-9])/, '_$1');

// Semantic colour roles only: primitives (color.primitive.*, the brand ramp)
// never change between themes and are not meant to be used directly.
const COLOR_ROLE = /^--orvain-color-((?:surface|content|border|overlay|focus|interaction)-[\w-]+|(?:brand|success|warning|error)-(?:surface|content|border)-[\w-]+)$/;
const colorNames = [...LIGHT.keys()].filter((n) => COLOR_ROLE.test(n)).sort();
const colorFields = colorNames.map((name) => ({
  name,
  field: camel(name.replace('--orvain-color-', '')),
  light: dartColor(parseColor(raw(LIGHT, name))),
  dark: dartColor(parseColor(raw(DARK, name))),
}));

// ── Shadows ─────────────────────────────────────────────────────────
const splitTop = (v) => {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (const c of v) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ',' && depth === 0) {
      parts.push(cur.trim());
      cur = '';
    } else cur += c;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
};
const num = (s) => +(+s.replace(/px$/, '')).toFixed(3);
// CSS blur radius B is a Gaussian with sigma B / 2; Flutter turns blurRadius r into
// sigma r * 0.57735 + 0.5. Solve for r so the shadow spreads the same on both.
const flutterBlur = (cssBlur) => (cssBlur <= 1 ? cssBlur / 2 : +((cssBlur / 2 - 0.5) / 0.57735).toFixed(2));
const dartShadow = (value) =>
  splitTop(value).map((layer) => {
    if (/\binset\b/.test(layer)) throw new Error(`Inset shadow is not supported in Flutter: ${layer}`);
    const colorMatch = /(color-mix\(.*\)|rgba?\([^)]*\)|#[0-9a-f]{3,8}|transparent)/i.exec(layer);
    if (!colorMatch) throw new Error(`Shadow without a colour: ${layer}`);
    const lengths = layer.replace(colorMatch[0], '').trim().split(/\s+/).map(num);
    const [x = 0, y = 0, blur = 0, spread = 0] = lengths;
    return `BoxShadow(color: ${dartColor(parseColor(colorMatch[0]))}, offset: Offset(${x}, ${y}), blurRadius: ${flutterBlur(blur)}, spreadRadius: ${spread})`;
  });
const SHADOW = '--orvain-shadow-lift-soft';

// ── Scales ──────────────────────────────────────────────────────────
const tokensWith = (prefix) =>
  [...LIGHT.keys()].filter((n) => n.startsWith(prefix)).map((n) => [n, n.slice(prefix.length), raw(LIGHT, n)]);
const dartNum = (v) => {
  const n = +String(v).replace(/px$/, '');
  if (!Number.isFinite(n)) throw new Error(`Not a number: ${v}`);
  return Number.isInteger(n) ? `${n}` : `${+n.toFixed(4)}`;
};
const spacingName = (k) => (k === 'px' ? 'spacePx' : `space${k.replace('-', 'p')}`);
const sizeName = (k) => camel(k.replace(/^2xl/, 'xxl').replace(/^3xl/, 'xxxl'));

const spacing = tokensWith('--orvain-global-spacing-')
  .map(([n, k, v]) => ({ n, name: spacingName(k), value: dartNum(v) }))
  .sort((a, b) => +a.value - +b.value);
const radius = tokensWith('--orvain-border-radius-')
  .map(([n, k, v]) => ({ n, name: sizeName(k), value: dartNum(v) }))
  .sort((a, b) => +a.value - +b.value);
const borderWidth = tokensWith('--orvain-border-width-')
  .map(([n, k, v]) => ({ n, name: sizeName(k), value: dartNum(v) }))
  .sort((a, b) => +a.value - +b.value);
const breakpoints = tokensWith('--orvain-breakpoint-').map(([n, k, v]) => ({ n, name: camel(k), value: dartNum(v) }));

// Motion
const motion = { durations: [], curves: [], numbers: [] };
for (const [n, k, v] of tokensWith('--orvain-motion-')) {
  const name = camel(k);
  let m;
  if ((m = /^([\d.]+)ms$/.exec(v))) motion.durations.push({ n, name, value: `Duration(milliseconds: ${+m[1]})` });
  else if ((m = /^cubic-bezier\(([^)]*)\)$/.exec(v)))
    motion.curves.push({ n, name, value: `Cubic(${m[1].split(',').map((s) => dartNum(s.trim())).join(', ')})` });
  else if (/^-?[\d.]+(px)?$/.test(v)) motion.numbers.push({ n, name, value: dartNum(v) });
  else throw new Error(`Unsupported motion value ${n}: ${v}`);
}
const curveName = (name) => (name.startsWith('easing') ? name.slice(6, 7).toLowerCase() + name.slice(7) : name);

// Type scale
const MODES = ['mobile', 'tablet', 'desktop'];
const WEIGHTS = { 100: 'w100', 200: 'w200', 300: 'w300', 400: 'w400', 500: 'w500', 600: 'w600', 700: 'w700', 800: 'w800', 900: 'w900' };
const styleKeys = [
  ...new Set([...LIGHT.keys()].map((n) => /^--orvain-type-scale-mobile-([a-z0-9-]+)-font-size$/.exec(n)?.[1]).filter(Boolean)),
];
const fontFamily = (name) => {
  const first = raw(LIGHT, name).split(',')[0].trim().replace(/^['"]|['"]$/g, '');
  return first;
};
const PRIMARY_FONT = fontFamily('--orvain-typography-font-family-primary');
const MONO_FONT = fontFamily('--orvain-typography-font-family-mono');
const textStyle = (mode, key) => {
  const t = (p) => raw(LIGHT, `--orvain-type-scale-${mode}-${key}-${p}`);
  const size = +dartNum(t('font-size'));
  const weight = WEIGHTS[Math.round(+t('font-weight') / 100) * 100];
  // Figma letter spacing is a percentage of the font size (-1.5 on 16px = -0.24px).
  const tracking = +((+t('letter-spacing') / 100) * size).toFixed(3);
  return `TextStyle(fontFamily: OrvainFonts.primary, fontSize: ${size}, fontWeight: FontWeight.${weight}, height: ${dartNum(t('line-height'))}, letterSpacing: ${tracking === 0 ? 0 : tracking}, leadingDistribution: TextLeadingDistribution.even)`;
};

// ── Writers ─────────────────────────────────────────────────────────
const HEADER = `// GENERATED FILE. Do not edit by hand.
// Source: @orvain/tokens (Style Dictionary build). Regenerate with
// \`node packages/flutter/tool/generate.mjs\`.
`;
const doc = (n) => `  /// \`${n}\``;

const files = {};

files['colors.g.dart'] = `${HEADER}
import 'package:flutter/widgets.dart';

/// Orvain colour roles, light and dark.
///
/// Read them with \`context.orvain.colors\`.
@immutable
class OrvainColors {
  /// Creates a colour set. Use [OrvainColors.light] or [OrvainColors.dark],
  /// or [copyWith] on one of them to change a few roles.
  const OrvainColors({
${colorFields.map((c) => `    required this.${c.field},`).join('\n')}
  });

${colorFields.map((c) => `${doc(c.name)}\n  final Color ${c.field};`).join('\n\n')}

  /// The light theme.
  static const OrvainColors light = OrvainColors(
${colorFields.map((c) => `    ${c.field}: ${c.light},`).join('\n')}
  );

  /// The dark theme.
  static const OrvainColors dark = OrvainColors(
${colorFields.map((c) => `    ${c.field}: ${c.dark},`).join('\n')}
  );

  /// A copy with the given roles replaced.
  OrvainColors copyWith({
${colorFields.map((c) => `    Color? ${c.field},`).join('\n')}
  }) {
    return OrvainColors(
${colorFields.map((c) => `      ${c.field}: ${c.field} ?? this.${c.field},`).join('\n')}
    );
  }

  /// Blends towards [other] by [t] (0 = this, 1 = other).
  OrvainColors lerp(OrvainColors? other, double t) {
    if (other == null) return this;
    return OrvainColors(
${colorFields.map((c) => `      ${c.field}: Color.lerp(${c.field}, other.${c.field}, t)!,`).join('\n')}
    );
  }
}
`;

files['shadows.g.dart'] = `${HEADER}
import 'package:flutter/widgets.dart';

/// The one Orvain soft shadow, light and dark.
///
/// Read it with \`context.orvain.shadows.soft\`.
@immutable
class OrvainShadows {
  /// Creates a shadow set. Use [OrvainShadows.light] or [OrvainShadows.dark].
  const OrvainShadows({required this.soft});

  /// The soft lift used by cards, menus and sheets. \`${SHADOW}\`
  final List<BoxShadow> soft;

  /// The light theme.
  static const OrvainShadows light = OrvainShadows(
    soft: <BoxShadow>[
${dartShadow(raw(LIGHT, SHADOW)).map((s) => `      ${s},`).join('\n')}
    ],
  );

  /// The dark theme.
  static const OrvainShadows dark = OrvainShadows(
    soft: <BoxShadow>[
${dartShadow(raw(DARK, SHADOW)).map((s) => `      ${s},`).join('\n')}
    ],
  );

  /// A copy with the given shadows replaced.
  OrvainShadows copyWith({List<BoxShadow>? soft}) => OrvainShadows(soft: soft ?? this.soft);

  /// Blends towards [other] by [t] (0 = this, 1 = other).
  OrvainShadows lerp(OrvainShadows? other, double t) {
    if (other == null) return this;
    return OrvainShadows(soft: BoxShadow.lerpList(soft, other.soft, t)!);
  }
}
`;

const constClass = (name, docLine, items, type = 'double') => `/// ${docLine}
abstract final class ${name} {
${items.map((i) => `${doc(i.n)}\n  static const ${type} ${i.name} = ${i.value};`).join('\n\n')}
}
`;

files['foundations.g.dart'] = `${HEADER}
import 'package:flutter/animation.dart';

/// Font families. Orvain does not ship font files: add Satoshi from Fontshare
/// (see the README). Without it, Flutter uses the platform font.
abstract final class OrvainFonts {
  /// \`--orvain-typography-font-family-primary\`
  static const String primary = '${PRIMARY_FONT}';

  /// \`--orvain-typography-font-family-mono\`
  static const String mono = '${MONO_FONT}';
}

${constClass('OrvainSpacing', 'Spacing scale in logical pixels (\`space4\` = 16).', spacing)}
${constClass('OrvainRadius', 'Corner radii in logical pixels. `full` is the pill (a `StadiumBorder`).', radius)}
${constClass('OrvainBorderWidth', 'Border widths in logical pixels. `sm` is the hairline stroke.', borderWidth)}
${constClass('OrvainBreakpoints', 'Screen width breakpoints in logical pixels.', breakpoints)}
/// Calm motion: durations, easing curves and the small distances and scales
/// the components animate with.
abstract final class OrvainMotion {
${motion.durations.map((i) => `${doc(i.n)}\n  static const Duration ${i.name} = ${i.value};`).join('\n\n')}

${motion.curves.map((i) => `${doc(i.n)}\n  static const Curve ${curveName(i.name)} = ${i.value};`).join('\n\n')}

${motion.numbers.map((i) => `${doc(i.n)}\n  static const double ${i.name} = ${i.value};`).join('\n\n')}
}
`;

const styleFields = styleKeys.map((k) => ({ key: k, field: camel(k) }));
files['typography.g.dart'] = `${HEADER}
import 'package:flutter/widgets.dart';

import 'foundations.g.dart';

/// The Orvain type scale: one [TextStyle] per Figma text style. Styles carry
/// no colour; they take it from the surrounding text.
///
/// Read them with \`context.orvain.text.h2\`. Pick a size set with
/// [OrvainTextStyles.mobile], [OrvainTextStyles.tablet] or [OrvainTextStyles.desktop].
@immutable
class OrvainTextStyles {
  /// Creates a text style set.
  const OrvainTextStyles({
${styleFields.map((s) => `    required this.${s.field},`).join('\n')}
  });

${styleFields.map((s) => `  /// \`--orvain-type-scale-*-${s.key}-*\`\n  final TextStyle ${s.field};`).join('\n\n')}

${MODES.map(
  (mode) => `  /// Sizes for ${mode === 'mobile' ? 'phones (the default)' : mode === 'tablet' ? 'tablets' : 'desktop and web'}.
  static const OrvainTextStyles ${mode} = OrvainTextStyles(
${styleFields.map((s) => `    ${s.field}: ${textStyle(mode, s.key)},`).join('\n')}
  );`,
).join('\n\n')}

  /// A copy with the given styles replaced.
  OrvainTextStyles copyWith({
${styleFields.map((s) => `    TextStyle? ${s.field},`).join('\n')}
  }) {
    return OrvainTextStyles(
${styleFields.map((s) => `      ${s.field}: ${s.field} ?? this.${s.field},`).join('\n')}
    );
  }

  /// Blends towards [other] by [t] (0 = this, 1 = other).
  OrvainTextStyles lerp(OrvainTextStyles? other, double t) {
    if (other == null) return this;
    return OrvainTextStyles(
${styleFields.map((s) => `      ${s.field}: TextStyle.lerp(${s.field}, other.${s.field}, t)!,`).join('\n')}
    );
  }
}
`;

// ── Format, then write or check ─────────────────────────────────────
// Formatted with `dart format` inside the package (so its language version
// applies) before comparing, so --check and pub.dev's format check agree.
const TMP = join(PKG, '.dart_tool/orvain_generate');
rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
for (const [file, content] of Object.entries(files)) writeFileSync(join(TMP, file), content);
execFileSync('dart', ['format', '--output=write', TMP], { stdio: 'ignore' });
mkdirSync(OUT, { recursive: true });
let stale = 0;
for (const file of Object.keys(files)) {
  const content = readFileSync(join(TMP, file), 'utf8');
  const path = join(OUT, file);
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null;
  if (current === content) continue;
  if (CHECK) {
    console.error(`Out of date: lib/src/generated/${file}`);
    stale++;
  } else writeFileSync(path, content);
}
rmSync(TMP, { recursive: true, force: true });
if (CHECK && stale) {
  console.error('Run: node packages/flutter/tool/generate.mjs');
  process.exit(1);
}
console.log(
  `${CHECK ? 'Checked' : 'Wrote'} ${Object.keys(files).length} files: ${colorFields.length} colours, ${spacing.length} spacing, ${radius.length} radii, ${styleFields.length} text styles × 3, ${motion.durations.length + motion.curves.length + motion.numbers.length} motion tokens`,
);
