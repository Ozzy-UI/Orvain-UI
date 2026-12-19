/* eslint-disable @typescript-eslint/no-explicit-any -- token JSON is read untyped */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { BADGE, DASH, DOT, NODE, OPACITY, PATTERN, RADIUS, STAGGER, STROKE, TEXTURES, TEXT_SIZE, TONE_VAR, WEDGE, renderedSize, stagger } from './constants';
import { ellipsize, measure, thin } from './text';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../');
const json = (p: string) => JSON.parse(readFileSync(resolve(root, p), 'utf8')) as Record<string, any>;
const canvas = json('tokens/src/chart-canvas.json').chart.canvas;
const chart = json('tokens/src/chart.json').chart;
const borders = json('tokens/src/borders.json');
const typography = json('tokens/src/typography.json').typography;
const badge = json('tokens/src/badge.json').badge;
const dark = json('tokens/themes/dark.json').tokens as Record<string, { value: string }>;
const num = (t: { value: string }) => Number(t.value);

describe('chart constants mirror their tokens', () => {
  it('stroke widths, dots, opacities, patterns, delays', () => {
    for (const [k, v] of Object.entries(STROKE)) expect(num(canvas.stroke[k])).toBe(v);
    for (const [k, v] of Object.entries(DOT)) expect(num(canvas.dot[k])).toBe(v);
    for (const [k, v] of Object.entries(NODE)) expect(num(canvas.node[k])).toBe(v);
    const op = { dim: 'dim', off: 'off', area: 'area', areaStrong: 'area-strong', ground: 'ground', groundStrong: 'ground-strong', inkFaint: 'ink-faint', inkSoft: 'ink-soft', inkStrong: 'ink-strong' } as const;
    for (const [k, t] of Object.entries(op)) expect(num(canvas.opacity[t])).toBe(OPACITY[k as keyof typeof OPACITY]);
    expect(canvas.dash.value).toBe(DASH);
    expect(num(canvas.pattern['hatch-gap'])).toBe(PATTERN.hatch.gap);
    expect(num(canvas.pattern['hatch-width'])).toBe(PATTERN.hatch.width);
    expect(num(canvas.pattern['hatch-angle'])).toBe(PATTERN.hatch.angle);
    expect(num(canvas.pattern['tick-width'])).toBe(PATTERN.tick.width);
    expect(num(canvas.pattern['tick-gap'])).toBe(PATTERN.tick.gap);
    expect(num(canvas.pattern['dot-gap'])).toBe(PATTERN.dot.gap);
    expect(num(canvas.pattern['dot-radius'])).toBe(PATTERN.dot.radius);
    expect(num(canvas.motion['stagger-tight'])).toBe(STAGGER.tight);
    expect(num(canvas.motion.stagger)).toBe(STAGGER.base);
    expect(num(canvas.motion['stagger-wide'])).toBe(STAGGER.wide);
    expect(num(canvas.motion.late)).toBe(STAGGER.late);
  });

  it('bar radii come from the design-system radius ladder', () => {
    for (const [k, v] of Object.entries(RADIUS)) expect(num(borders.borderRadius[k])).toBe(v);
  });

  it('wedge gap, inset and hole are steps of the spacing scale', () => {
    const css = readFileSync(resolve(root, 'tokens/dist/tokens.css'), 'utf8');
    const space = (k: string) => Number(new RegExp(`--orvain-global-spacing-${k}: ([0-9.]+);`).exec(css)?.[1]);
    expect(space('0-5')).toBe(WEDGE.gap);
    expect(space('1')).toBe(WEDGE.inset);
    expect(space('5')).toBe(WEDGE.hole);
  });

  it('text sizes come from the type tokens, badge from the Badge tokens', () => {
    expect(num(typography.fontSize.xs)).toBe(TEXT_SIZE.tick);
    expect(num(typography.fontSize.sm)).toBe(TEXT_SIZE.label);
    expect(num(typography.fontSize['2xl'])).toBe(TEXT_SIZE.big);
    expect(num(badge.geometryXs.height)).toBe(BADGE.height);
    expect(num(badge.geometryXs.paddingInlinePill)).toBe(BADGE.paddingInline);
    expect(num(badge.geometryXs.fontSize)).toBe(BADGE.fontSize);
    expect(num(badge.geometryXs.gap)).toBe(BADGE.gap);
  });

  it('the part texture registry equals the chart.hatch / stripes / dots tokens', () => {
    expect(num(chart.hatch.angle)).toBe(TEXTURES.hatch.angle);
    expect(num(chart.hatch.line)).toBe(TEXTURES.hatch.line);
    expect(num(chart.hatch.pitch)).toBe(TEXTURES.hatch.pitch);
    expect(num(chart.hatch.opacity)).toBe(TEXTURES.hatch.opacity);
    expect(num(chart.stripes.angle)).toBe(TEXTURES.stripes.angle);
    expect(num(chart.stripes.line)).toBe(TEXTURES.stripes.line);
    expect(num(chart.stripes.pitch)).toBe(TEXTURES.stripes.pitch);
    expect(num(chart.dots.size)).toBe(TEXTURES.dots.size);
    expect(num(chart.dots.gap)).toBe(TEXTURES.dots.gap);
  });
});

describe('the tone table equals the chart sheet', () => {
  const css = readFileSync(resolve(root, 'styles/src/components/Chart/Chart.module.css'), 'utf8');
  const fills = new Map([...css.matchAll(/^\.f([A-Za-z0-9]+) \{ fill: (var\([^)]*\)); \}/gm)].map((m) => [m[1]!.toLowerCase(), m[2]!]));
  it('every tone paints the same variable as its fill class', () => {
    for (const [tone, v] of Object.entries(TONE_VAR)) expect(fills.get(tone.toLowerCase()), tone).toBe(v);
  });
});

describe('chart tokens carry no raw colours and resolve in dark', () => {
  const raw = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/;
  const walk = (o: Record<string, any>, path: string, out: [string, string][]) => {
    for (const [k, v] of Object.entries(o)) {
      if (v && typeof v === 'object' && 'value' in v) out.push([`${path}${k}`, String(v.value)]);
      else if (v && typeof v === 'object') walk(v, `${path}${k}.`, out);
    }
  };
  it('chart-canvas.json and chart.json', () => {
    const all: [string, string][] = [];
    walk(canvas, 'chart.canvas.', all);
    walk(chart, 'chart.', all);
    expect(all.filter(([, v]) => raw.test(v)).map(([k]) => k)).toEqual([]);
  });
  it('dark overrides of chart tokens are aliases too', () => {
    expect(Object.entries(dark).filter(([k, v]) => k.startsWith('chart.') && raw.test(v.value)).map(([k]) => k)).toEqual([]);
  });
  it('dark series.blue-light differs from series.blue', () => {
    expect(dark['chart.canvas.series.blue-light']!.value).not.toBe(dark['chart.canvas.series.blue']!.value);
  });
});

describe('measure follows the rendered sizes', () => {
  it('snaps builder sizes to the stylesheet sizes', () => {
    expect(renderedSize(11)).toBe(TEXT_SIZE.tick);
    expect(renderedSize(12)).toBe(TEXT_SIZE.tick);
    expect(renderedSize(13)).toBe(TEXT_SIZE.label);
    expect(renderedSize(14)).toBe(TEXT_SIZE.label);
    expect(measure('Revenue', 11)).toBe(measure('Revenue', 12));
    expect(measure('Revenue')).toBeCloseTo(measure('Revenue', TEXT_SIZE.tick));
    expect(measure('$1.2M', 13, 600)).toBeGreaterThan(measure('$1.2M', 12, 600));
  });
  it('thin and ellipsize use the same widths', () => {
    expect(thin(['January', 'February'], 40)).toBe(Math.ceil((measure('February', TEXT_SIZE.tick) + 10) / 40));
    expect(ellipsize('A very long category label', 60).endsWith('…')).toBe(true);
  });
});

describe('stagger', () => {
  it('steps by the token delay and caps at max', () => {
    expect(stagger(0)).toBe(0);
    expect(stagger(3)).toBe(3 * STAGGER.base);
    expect(stagger(3, { step: 'wide', from: 100 })).toBe(100 + 3 * STAGGER.wide);
    expect(stagger(50, { max: 400 })).toBe(400);
  });
});
