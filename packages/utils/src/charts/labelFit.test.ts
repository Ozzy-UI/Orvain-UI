import { describe, expect, it } from 'vitest';
import { buildChart, chartSpecs, type ChartKind, type ChartNode } from './index';
import { measure } from './text';
import { fit, firstClear, inside, overlaps, textBox } from './labelFit';

const LABEL_KEYS = new Set(['label', 'name', 'category', 'measure', 'centre', 'scale', 'labels', 'categories', 'names', 'criteria', 'segments', 'title']);
const longer = (v: unknown, key = ''): unknown => {
  if (typeof v === 'string') return LABEL_KEYS.has(key) && /[A-Za-z]{3}/.test(v) ? `${v} with a much longer name` : v;
  if (Array.isArray(v)) return v.map((x) => longer(x, key));
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, longer(x, k)]));
  return v;
};

describe('labelFit', () => {
  it('cuts to the room with an ellipsis, and leaves a fitting label alone', () => {
    expect(fit('Net revenue retention', 500)).toBe('Net revenue retention');
    const cut = fit('Net revenue retention with a longer name', 90);
    expect(cut.endsWith('…')).toBe(true);
    expect(measure(cut)).toBeLessThanOrEqual(90);
    expect(fit('Anything', 4)).toBe('');
  });
  it('moves a label in from the edges', () => {
    expect(inside(10, 60, 0, 200)).toEqual({ x: 0, anchor: 'start' });
    expect(inside(195, 60, 0, 200)).toEqual({ x: 200, anchor: 'end' });
    expect(inside(100, 60, 0, 200)).toEqual({ x: 100, anchor: 'middle' });
  });
  it('picks the first clear spot', () => {
    const a = { box: textBox(10, 20, 50) };
    const b = { box: textBox(10, 60, 50) };
    expect(overlaps(a.box, b.box)).toBe(false);
    expect(firstClear([a, b], [a.box], { x0: 0, y0: 0, x1: 200, y1: 200 })).toBe(b);
    expect(firstClear([a], [a.box], { x0: 0, y0: 0, x1: 200, y1: 200 })).toBeNull();
  });
});

type Txt = { s: string; x0: number; x1: number; y0: number; y1: number };
function texts(nodes: ChartNode[], out: Txt[] = [], ox = 0, oy = 0): Txt[] {
  for (const n of nodes) {
    if (n.t === 'g') texts(n.children, out, ox + (n.tx ?? 0), oy + (n.ty ?? 0));
    else if (n.t === 'text' && !n.rot) {
      const wd = measure(n.s + (n.suffix ?? ''), n.kind === 'vlab' ? 14 : 12, n.strong ? 600 : 400);
      const x0 = (n.anchor === 'end' ? n.x - wd : n.anchor === 'middle' ? n.x - wd / 2 : n.x) + ox;
      out.push({ s: n.s, x0, x1: x0 + wd, y0: n.y + oy - 10, y1: n.y + oy + 3 });
    }
  }
  return out;
}

describe('radial, flow and geo scenes with long labels', () => {
  const kinds: ChartKind[] = ['boxplot', 'violin', 'beeswarm', 'ridgeline', 'radar', 'parallel', 'correlation', 'polar-area', 'pie', 'sunburst', 'treemap', 'marimekko', 'sankey', 'chord', 'tree', 'flow-map', 'bubble-map', 'choropleth'];
  for (const kind of kinds) {
    for (const width of [560, 360]) {
      it(`${kind} at ${width}px keeps every label inside the card and apart from the others`, () => {
        const spec = chartSpecs[kind] as unknown as { demo: unknown; variants?: [string, string][] };
        for (const variant of spec.variants?.map((v) => v[0]) ?? [undefined]) {
          const m = buildChart(kind, { uid: 'u', width, variant, data: longer(spec.demo) as never });
          const sc = m.scene;
          const all = texts([...sc.bg, ...sc.marks.flatMap((k) => k.nodes), ...sc.fg]);
          for (const t of all) {
            expect(t.x0, `${t.s} starts inside`).toBeGreaterThanOrEqual(-1);
            expect(t.x1, `${t.s} ends inside`).toBeLessThanOrEqual(sc.w + 1);
          }
          for (let i = 0; i < all.length; i++)
            for (let j = i + 1; j < all.length; j++) {
              const a = all[i]!;
              const b = all[j]!;
              expect(a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1, `${a.s} / ${b.s}`).toBe(false);
            }
        }
      });
    }
  }

  it('a choropleth keeps its regions coloured when the names carry extra words', () => {
    const spec = chartSpecs.choropleth;
    const m = buildChart('choropleth', { uid: 'u', width: 560, data: longer(spec.demo) as never });
    expect(m.scene.marks.length).toBeGreaterThan(40);
    expect(m.scene.marks[0]!.tip.title).toContain('Netherlands');
  });

  it('a bubble map draws soft accent bubbles with one solid accent, the top city', () => {
    const m = buildChart('bubble-map', { uid: 'u', width: 560 });
    const walk = (ns: readonly ChartNode[]): ChartNode[] => ns.flatMap((n) => (n.t === 'g' ? walk(n.children) : [n]));
    const discs = walk(m.scene.marks.flatMap((k) => k.nodes)).filter((n) => n.t === 'circle');
    const solid = discs.filter((n) => n.t === 'circle' && n.fill === 'acc' && n.fillOpacity === undefined);
    expect(solid).toHaveLength(1);
    expect(discs.some((n) => n.t === 'circle' && n.fill === 'acc' && n.fillOpacity !== undefined)).toBe(true);
    expect(discs.some((n) => n.t === 'circle' && n.fill === 'purple')).toBe(false);
  });

  it('chord diagrams keep their ring size when names are long', () => {
    const plain = buildChart('chord', { uid: 'u', width: 560 });
    const long = buildChart('chord', { uid: 'u', width: 560, data: longer(chartSpecs.chord.demo) as never });
    const ribbons = (s: typeof plain) => s.scene.marks.length;
    expect(ribbons(long)).toBe(ribbons(plain));
  });
});
