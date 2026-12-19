import { describe, expect, it } from 'vitest';
import { boxesHit, catAxis, fitText, placeLabel, polyBoxes, rectBox, ruleSpots, textBox } from './sceneLabels';
import { ChartKit } from './kit';
import { buildChart, chartSpecs, type ChartKind } from './index';
import type { ChartNode, ChartScene, ChartText } from './scene';

const walk = (nodes: ChartNode[], out: ChartNode[] = []): ChartNode[] => {
  for (const n of nodes) {
    out.push(n);
    if (n.t === 'g') walk(n.children, out);
  }
  return out;
};
const all = (s: ChartScene): ChartNode[] => walk([...s.bg, ...s.fg, ...s.marks.flatMap((m) => m.nodes)]);
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const demo = (kind: ChartKind) => clone((chartSpecs[kind] as unknown as { demo: unknown }).demo) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const build = (kind: ChartKind, data: unknown, o: { width?: number; variant?: string } = {}) => buildChart(kind, { uid: 'u', width: o.width ?? 560, data: data as never, ...(o.variant ? { variant: o.variant } : {}) });
const bbox = (n: ChartNode, oy = 0): { y0: number; y1: number } | null => {
  if (n.t === 'path') {
    const nums = n.d.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    const ys = nums.filter((_v, i) => i % 2 === 1);
    return ys.length ? { y0: Math.min(...ys) + oy, y1: Math.max(...ys) + oy } : null;
  }
  return null;
};

describe('placement helper', () => {
  it('textBox anchors, boxes hit and polylines are many small obstacles', () => {
    const a = textBox(100, 20, 'Average 11k', { anchor: 'end' });
    expect(a.x1).toBe(100);
    expect(a.x0).toBeLessThan(100);
    expect(boxesHit(a, rectBox(90, 10, 95, 20))).toBe(true);
    expect(boxesHit(a, rectBox(0, 100, 5, 120))).toBe(false);
    expect(polyBoxes([[0, 0], [100, 0]]).length).toBeGreaterThan(10);
  });

  it('takes the first free spot and falls to the least covered one', () => {
    const line = polyBoxes([[0, 50], [200, 50]]);
    const spots = ruleSpots(50, 0, 200, 'Average 5');
    const spot = placeLabel(spots, 'Average 5', line);
    const b = textBox(spot.x, spot.y, 'Average 5', { anchor: spot.anchor });
    expect(line.some((o) => boxesHit(b, o))).toBe(false);
    const wall = [rectBox(0, 0, 200, 100)];
    expect(placeLabel(spots, 'Average 5', wall)).toBeDefined();
  });

  it('fitText cuts with an ellipsis and keeps the full text for the title', () => {
    expect(fitText('Short', 200)).toEqual({ s: 'Short' });
    const cut = fitText('A very long category label that cannot fit', 80);
    expect(cut.s.endsWith('…')).toBe(true);
    expect(cut.title).toBe('A very long category label that cannot fit');
  });

  it('catAxis keeps every category label inside the chart', () => {
    const k = new ChartKit('u', 300, 100);
    const items = Array.from({ length: 6 }, (_, i) => ({ cx: 25 + i * 50, s: `Category number ${i} with a long name` }));
    catAxis(k, items, 90, { slot: 50, W: 300 });
    const texts = k.bg.filter((n): n is ChartText => n.t === 'text');
    expect(texts.length).toBeGreaterThan(0);
    for (const t of texts) {
      const b = textBox(t.x, t.y, t.s, { anchor: t.anchor });
      expect(b.x0).toBeGreaterThanOrEqual(-1);
      expect(b.x1).toBeLessThanOrEqual(301);
    }
  });
});

describe('negative values draw real bars on both sides of a zero baseline', () => {
  const flip = (v: number, i: number) => (i % 3 === 2 ? -Math.round(v * 0.45) : v);

  it('vertical bar', () => {
    const d = demo('vertical-bar');
    d.items.forEach((it: { value: number }, i: number) => (it.value = flip(it.value, i)));
    d.axis = [-8000, 0, 8000, 16000];
    const { scene } = build('vertical-bar', d);
    const base = scene.bg.find((n) => n.t === 'line' && n.kind === 'base');
    expect(base).toBeDefined();
    const zero = (base as { y1: number }).y1;
    // each bar is a bundle of thin ticks in one group
    const bars = scene.marks.flatMap((m) => m.nodes).filter((n): n is Extract<ChartNode, { t: 'g' }> => n.t === 'g' && n.children.some((c) => c.t === 'rect' && c.w <= 3));
    expect(bars).toHaveLength(12);
    const span = (n: Extract<ChartNode, { t: 'g' }>) => {
      const rs = n.children.filter((c): c is Extract<ChartNode, { t: 'rect' }> => c.t === 'rect');
      return { y0: Math.min(...rs.map((c) => c.y)), y1: Math.max(...rs.map((c) => c.y + c.h)) };
    };
    const below = bars.filter((n) => span(n).y1 > zero + 4);
    expect(below).toHaveLength(4);
    below.forEach((n) => expect(n.grow).toBe('yneg'));
    // a bar below the baseline is as tall as its value, not a stub
    below.forEach((n) => expect(span(n).y1 - span(n).y0).toBeGreaterThan(8));
  });

  it('horizontal bar keeps its labels left of the baseline', () => {
    const d = demo('horizontal-bar');
    d.items.forEach((it: { value: number }, i: number) => (it.value = flip(it.value, i)));
    d.axis = [-20000, 0, 20000, 40000, 60000];
    const { scene } = build('horizontal-bar', d);
    const base = scene.bg.find((n) => n.t === 'line' && n.kind === 'base') as { x1: number } | undefined;
    expect(base).toBeDefined();
    const g = scene.marks.flatMap((m) => m.nodes).filter((n): n is Extract<ChartNode, { t: 'g' }> => n.t === 'g');
    const labels = g.flatMap((x) => x.children).filter((n): n is ChartText => n.t === 'text' && n.anchor === 'end' && n.x < base!.x1);
    expect(labels.length).toBeGreaterThanOrEqual(8);
  });

  it('lollipop stems never reach the label column', () => {
    const d = demo('lollipop');
    d.items.forEach((it: { value: number }, i: number) => (it.value = flip(it.value, i)));
    const { scene } = build('lollipop', d);
    const nodes = all(scene);
    const labelRight = Math.max(...nodes.filter((n): n is ChartText => n.t === 'text' && n.anchor === 'end' && n.x < 150).map((n) => n.x));
    const dots = nodes.filter((n) => n.t === 'circle');
    dots.forEach((c) => expect((c as { cx: number }).cx).toBeGreaterThan(labelRight));
  });

  it('grouped and stacked bars draw below the baseline too', () => {
    const d = demo('grouped-bar');
    d.series.forEach((s: { values: number[] }, si: number) => (s.values = s.values.map((v, i) => ((i + si) % 4 === 3 ? -v * 0.5 : v))));
    for (const variant of ['g', 's']) {
      const { scene } = build('grouped-bar', d, { variant });
      const zero = (scene.bg.find((n) => n.t === 'line' && n.kind === 'base') as { y1: number }).y1;
      const bars = scene.marks.flatMap((m) => m.nodes).filter((n) => n.t === 'path');
      expect(bars.some((n) => (bbox(n)?.y0 ?? 0) >= zero - 1 && (bbox(n)?.y1 ?? 0) > zero + 8)).toBe(true);
    }
  });
});

describe('striped bars', () => {
  it.each(['vertical-bar', 'horizontal-bar', 'small-multiples'] as const)('%s draws its bars as bundles of thin ticks', (kind) => {
    const { scene } = buildChart(kind, { uid: 'u', width: 560 });
    const thin = all(scene).filter((n) => n.t === 'rect' && n.w <= 3 && n.h > 8);
    expect(thin.length).toBeGreaterThan(10);
  });
  it('combo bars carry the tick texture', () => {
    const { scene } = buildChart('combo', { uid: 'u', width: 560 });
    expect(scene.patterns.filter((p) => p.kind === 'tick').length).toBeGreaterThan(0);
  });
  it('a negative vertical bar is striped below the zero baseline', () => {
    const d = clone(demo('vertical-bar')) as { items: { value: number }[] };
    d.items[1]!.value = -Math.abs(d.items[1]!.value);
    const { scene } = build('vertical-bar', d, { width: 560 });
    const gs = all(scene).filter((n): n is Extract<ChartNode, { t: 'g' }> => n.t === 'g' && (n.grow === 'yneg' || n.grow === 'y') && !!n.children?.some((c) => c.t === 'rect' && c.w <= 3));
    const down = gs.filter((n) => n.grow === 'yneg');
    const up = gs.filter((n) => n.grow === 'y');
    expect(down.length).toBeGreaterThan(0);
    expect(up.length).toBeGreaterThan(0);
  });
});

describe('legends list every series', () => {
  const tones = ['acc', 'purple', 'orange', 'green'];
  const tex = ['hatch', 'dot', 'tick'];
  it('area and streamgraph: one distinct entry per series', () => {
    const a = demo('area');
    a.regions = Array.from({ length: 8 }, (_, i) => ({ ...clone(a.regions[i % 4]), key: `r${i}`, name: `Region ${i}`, tone: tones[i % 4], texture: tex[i % 3] }));
    const la = (chartSpecs.area as unknown as { legend: (v: string, d: unknown, w: number) => { label: string; tone: string; texture?: string }[] }).legend('area', a, 560);
    expect(la).toHaveLength(8);
    expect(new Set(la.map((e) => `${e.tone}|${e.texture}`)).size).toBe(8);
    const s = demo('stream');
    s.genres = Array.from({ length: 8 }, (_, i) => ({ ...clone(s.genres[i % 4]), key: `g${i}`, name: `Genre ${i}`, tone: tones[i % 4], texture: tex[i % 3] }));
    const ls = (chartSpecs.stream as unknown as { legend: (v: string, d: unknown, w: number) => { label: string }[] }).legend('', s, 560);
    expect(ls).toHaveLength(8);
  });

  it('the forecast target is a dashed line key, not a bar', () => {
    const d = { ...demo('forecast'), target: { value: 540, label: 'Target' } };
    const l = (chartSpecs.forecast as unknown as { legend: (v: string, d: unknown, w: number) => { label: string; texture?: string }[] }).legend('', d, 560);
    expect(l.find((e) => e.label === 'Target')?.texture).toBe('dash');
  });
});

describe('collisions', () => {
  it('the average rule label keeps off the data line', () => {
    const d = { ...demo('line'), reference: { label: 'Average' }, area: true };
    for (const width of [360, 560]) {
      const { scene } = build('line', d, { width });
      const label = all(scene).find((n): n is ChartText => n.t === 'text' && /^Average/.test(n.s))!;
      const b = textBox(label.x, label.y, label.s, { anchor: label.anchor });
      const line = scene.bg.find((n) => n.t === 'path' && n.stroke === 'acc' && n.draw) as { d: string } | undefined;
      expect(line).toBeDefined();
      const nums = line!.d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
      for (let i = 0; i + 1 < nums.length; i += 2) {
        const [x, y] = [nums[i]!, nums[i + 1]!];
        if (x > b.x0 && x < b.x1) expect(y < b.y0 - 1 || y > b.y1 + 1).toBe(true);
      }
    }
  });

  it('the forecast value card stays off the target line', () => {
    const d = { ...demo('forecast'), target: { value: 540, label: 'Target' } };
    for (const width of [390, 560, 720]) {
      const { scene } = build('forecast', d, { width });
      const rule = all(scene).find((n) => n.t === 'line' && n.kind === 'ref' && n.y1 === n.y2) as { y1: number } | undefined;
      const card = all(scene).find((n): n is ChartText => n.t === 'text' && n.halo === true && n.kind === 'vl' && /^\$\d+k$/.test(n.s))!;
      const b = textBox(card.x, card.y, card.s, { anchor: card.anchor, lines: 2 });
      expect(rule).toBeDefined();
      expect(rule!.y1 < b.y0 - 1 || rule!.y1 > b.y1 + 1).toBe(true);
    }
  });

  it('the combo end label is not on a bar or the line', () => {
    const { scene } = buildChart('combo', { uid: 'u', width: 560 });
    const t = all(scene).find((n): n is ChartText => n.t === 'text' && n.s === '3.5%' && n.halo === true)!;
    const b = textBox(t.x, t.y, t.s, { anchor: t.anchor, weight: 600 });
    const bars = scene.marks.flatMap((m) => m.nodes).filter((n) => n.t === 'path' && n.series === 'rev');
    bars.forEach((n) => {
      const nums = (n as { d: string }).d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
      const xs = nums.filter((_v, i) => i % 2 === 0);
      const ys = nums.filter((_v, i) => i % 2 === 1);
      const r = rectBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys));
      expect(boxesHit(b, r, 0)).toBe(false);
    });
  });

  it('the dot-stack target pill is clear of every column of dots', () => {
    const { scene } = buildChart('dot-stack', { uid: 'u', width: 560 });
    const pill = all(scene).find((n) => n.t === 'rect' && n.badge) as { x: number; w: number };
    const dots = scene.marks.flatMap((m) => m.nodes).filter((n) => n.t === 'circle') as { cx: number }[];
    expect(pill).toBeDefined();
    dots.forEach((c) => expect(c.cx).toBeLessThan(pill.x));
  });

  it('long category labels are cut with the full text in the title, and stay inside the chart', () => {
    const walkText = (kind: ChartKind) => {
      const data = clone(demo(kind));
      const long = (v: unknown, key = ''): unknown => (typeof v === 'string' ? (['label', 'name'].includes(key) && /[A-Za-z]{3}/.test(v) ? `${v} with a much longer name` : v) : Array.isArray(v) ? v.map((x) => long(x, key)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, long(x, k)])) : v);
      return all(build(kind, long(data)).scene).filter((n): n is ChartText => n.t === 'text');
    };
    for (const kind of ['vertical-bar', 'horizontal-bar', 'lollipop', 'timeline', 'ranked-bars'] as const) {
      const texts = walkText(kind);
      const cut = texts.filter((t) => t.s.endsWith('…'));
      // a bar chart thins its category labels first, so it may have nothing to cut
      if (kind !== 'vertical-bar') expect(cut.length, kind).toBeGreaterThan(0);
      cut.forEach((t) => expect(t.title?.length ?? 0, kind).toBeGreaterThan(t.s.length));
      texts.forEach((t) => {
        const b = textBox(t.x, t.y, t.s, { anchor: t.anchor });
        expect(b.x1, `${kind} ${t.s}`).toBeLessThanOrEqual(560 + 12);
      });
    }
  });
});

describe('series and motion', () => {
  it('the dumbbell change is a soft pill, the shared trend pill look', () => {
    const { scene } = buildChart('dumbbell', { uid: 'u', width: 560 });
    const pills = all(scene).filter((n) => n.t === 'rect' && n.badge === 'success');
    expect(pills).toHaveLength(6);
  });

  it('service uptime fades in as one: no staggered grow', () => {
    const { scene } = buildChart('uptime', { uid: 'u', width: 390 });
    const bars = scene.marks.flatMap((m) => m.nodes).filter((n) => n.t === 'path');
    expect(bars.length).toBeGreaterThan(100);
    expect(bars.every((n) => !n.grow && n.dl == null)).toBe(true);
  });

  it('bump with no lead series highlights one and mutes the rest', () => {
    const d = demo('bump');
    d.series.forEach((s: { lead?: boolean }) => (s.lead = false));
    const { scene } = build('bump', d);
    const lines = scene.bg.filter((n) => n.t === 'path' && n.stroke);
    expect(lines.filter((n) => n.t === 'path' && n.stroke === 'acc')).toHaveLength(1);
    expect(lines.filter((n) => n.t === 'path' && n.stroke === 't3').length).toBe(d.series.length - 1);
  });

  it('small multiples draw data in every panel, with a capped draw-in', () => {
    const d = demo('small-multiples');
    d.groups = [...d.groups, ...d.groups.map((g: { label: string }) => ({ ...clone(g), label: `${g.label} 2` }))];
    const { scene } = build('small-multiples', d);
    const bars = scene.marks.flatMap((m) => m.nodes).filter((n) => n.t === 'g' && n.children.some((c) => c.t === 'rect' && c.w <= 3));
    expect(bars).toHaveLength(12 * 7);
    expect(Math.max(...bars.map((n) => n.dl ?? 0))).toBeLessThanOrEqual(700);
  });

  it('the brush overview is the lightest wash, with the window as the plain card', () => {
    const { scene } = buildChart('brush', { uid: 'u', width: 560 });
    const tones = scene.bg.filter((n) => n.t === 'path').map((n) => (n as { fill?: string }).fill);
    expect(tones).toContain('wash');
    expect(tones).toContain('card');
  });
});
