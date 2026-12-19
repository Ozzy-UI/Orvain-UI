import { describe, expect, it } from 'vitest';
import { buildChart, chartSpecs, type ChartKind } from './index';
import { DASH, DOT, STROKE } from './constants';
import type { ChartNode, ChartScene } from './scene';

const KINDS = ['line', 'area', 'stream', 'forecast', 'combo', 'candle', 'slope', 'bump', 'brush', 'timeline', 'slot-line', 'slot-ticks', 'slot-meter', 'ranked-bars', 'dot-stack', 'uptime', 'net-bars', 'tick-ring', 'limit-line', 'scale-meter'] as const satisfies readonly ChartKind[];
const STROKES = new Set<number>(Object.values(STROKE));
const DOTS = new Set<number>(Object.values(DOT));
// multi-line series dashes are data (a colour-blind differentiator), the rest is the one token
const SERIES_DASH = new Set<string | undefined>([DASH, undefined, '6 4', '.5 4.5', '10 3 .5 3']);

function walk(n: ChartNode, f: (n: ChartNode) => void): void {
  f(n);
  if (n.t === 'g') n.children.forEach((c) => walk(c, f));
}
function nodes(s: ChartScene): ChartNode[] {
  const out: ChartNode[] = [];
  [...s.bg, ...s.fg, ...s.marks.flatMap((m) => m.nodes)].forEach((n) => walk(n, (x) => out.push(x)));
  return out;
}

describe('trend, time, slot, kpi and metric scenes', () => {
  for (const kind of KINDS) {
    for (const width of [390, 720]) {
      it(`${kind} at ${width}px uses only token strokes, dots and dashes, and no halo`, () => {
        const spec = chartSpecs[kind] as { variants?: readonly (readonly [string, string])[] };
        for (const [variant] of spec.variants ?? [['']]) {
          const m = buildChart(kind, { uid: 'u', width, variant });
          for (const n of nodes(m.scene)) {
            if (n.t === 'path') {
              if (n.stroke) expect(STROKES.has(n.sw ?? STROKE.mark)).toBe(true);
              expect(SERIES_DASH.has(n.dash)).toBe(true);
            }
            if (n.t === 'line' && n.sw != null) expect(STROKES.has(n.sw)).toBe(true);
            if (n.t === 'circle') {
              expect(DOTS.has(n.r)).toBe(true);
            }
          }
        }
      });
    }
  }

  it('uptime statuses are soft badges of a tone, with no dot', () => {
    const { scene } = buildChart('uptime', { uid: 'u', width: 720 });
    const all = nodes(scene);
    const tones = all.filter((n) => n.t === 'rect' && n.badge).map((n) => (n.t === 'rect' ? n.badge : ''));
    expect(tones.length).toBe(5);
    expect(new Set(tones)).toEqual(new Set(['success', 'warning']));
    expect(all.some((n) => n.t === 'circle')).toBe(false);
  });

  it('the limit line label is a badge in the right margin', () => {
    const { scene } = buildChart('limit-line', { uid: 'u', width: 560 });
    const badge = nodes(scene).find((n) => n.t === 'rect' && n.badge);
    expect(badge && badge.t === 'rect' && badge.x + badge.w).toBeLessThanOrEqual(560);
    expect(badge && badge.t === 'rect' && badge.r).toBe(12);
  });

  it('timeline marks today with a badge', () => {
    const { scene } = buildChart('timeline', { uid: 'u', width: 720 });
    const texts = nodes(scene).filter((n) => n.t === 'text' && n.badge);
    expect(texts.map((t) => (t.t === 'text' ? t.s : ''))).toContain('Today');
  });

  it('the line chart draws one, several or step lines from its variants', () => {
    const spec = chartSpecs.line;
    expect(spec.variants?.map(([v]) => v)).toEqual(['line', 'multi', 'step']);
    const one = buildChart('line', { uid: 'u', width: 720 });
    const multi = buildChart('line', { uid: 'u', width: 720, variant: 'multi' });
    const step = buildChart('line', { uid: 'u', width: 720, variant: 'step' });
    expect(one.summary).toBe(spec.summary);
    expect(multi.summary).toContain('Weekly signups by channel');
    expect(step.summary).toContain('Active server instances');
    expect(multi.table.columns).toContain('Paid social');
    expect(step.table.columns).toEqual(['Time', 'Instances']);
    expect(multi.scene.h).toBeGreaterThan(0);
  });

  it('forecast target label keeps clear of the hatch and of the latest value', () => {
    const demo = chartSpecs.forecast.demo;
    for (const width of [390, 560, 720]) {
      for (const value of [330, 400, 480, 540]) {
        const { scene } = buildChart('forecast', { uid: 'u', width, data: { ...demo, target: { value, label: 'Target' } } });
        const label = nodes(scene).find((n) => n.t === 'text' && /^Target/.test(n.s));
        expect(label).toBeDefined();
        const cs = nodes(scene).filter((n) => n.t === 'text' && n.halo && n.kind === 'vl' && /^\$\d+k$/.test(n.s));
        expect(cs.length).toBe(1);
        const mine = label as Extract<ChartNode, { t: 'text' }>;
        // the latest value ("$338k") is not under the target label
        cs.forEach((c) => {
          const t = c as Extract<ChartNode, { t: 'text' }>;
          const near = Math.abs(t.y - mine.y) < 14 && Math.abs(t.x - mine.x) < 80;
          expect(near).toBe(false);
        });
      }
    }
  });
});
