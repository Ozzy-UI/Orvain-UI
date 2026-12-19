import { describe, expect, it } from 'vitest';
import { ChartKit } from './kit';
import { nodeView } from './view';
import { DASH, DOT, HIT, OPACITY, PATTERN, PATTERN_LOOK, RADIUS, RAMP_OPACITY, SERIES_DASH, STROKE } from './constants';
import type { ChartGroup, ChartNode } from './scene';

const kit = () => new ChartKit('t', 400, 240);
const view = (n: ChartNode) => nodeView(n);

describe('pieces', () => {
  it('bar: radius from the ladder, roles, states', () => {
    const k = kit();
    const into: ChartNode[] = [];
    const fill = k.piece.bar(into, 0, 0, 20, 100, { end: 't' });
    expect(fill.fill).toBe('acc');
    expect(fill.d).toBe(kit().bar([], 0, 0, 20, 100, 't', 'acc', { r: RADIUS.sm }).d);
    expect(k.piece.bar(into, 0, 0, 20, 100, { role: 'track' }).fill).toBe('t1');
    expect(k.piece.bar(into, 0, 0, 20, 100, { role: 'ghost' }).fillOpacity).toBe(OPACITY.areaStrong);
    expect(k.piece.bar(into, 0, 0, 20, 100, { role: 'segment' }).ring).toBe(true);
    const over = k.piece.bar(into, 0, 0, 20, 100, { state: 'over' });
    expect(over.fill).toBe('orange');
    const proj = k.piece.bar(into, 0, 0, 20, 100, { state: 'projected' });
    expect(String(proj.fill).startsWith('p:')).toBe(true);
    expect(proj.outline).toBe('acc');
    expect(k.patterns.some((p) => p.kind === 'hatch')).toBe(true);
    const hov = k.piece.bar(into, 0, 0, 20, 100, { state: 'hover' });
    expect(view(hov).keys).toContain('stHover');
    expect(view(proj).keys).toContain('sAcc');
  });

  it('texture registry reuses one pattern per distinct texture', () => {
    const k = kit();
    const a = k.piece.texture('hatch', 'acc');
    const b = k.piece.texture('hatch', 'acc');
    const c = k.piece.texture('tick', 'acc');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(k.patterns).toHaveLength(2);
  });

  it('texture: strength steps set the ink, looks set the geometry', () => {
    const k = kit();
    k.piece.texture('hatch', 'acc', { strength: 'wash', ground: false, look: 'fine' });
    k.piece.texture('hatch', 'acc', { strength: 'full' });
    const [wash, full] = k.patterns;
    expect(wash).toMatchObject({ op: OPACITY.inkWash, gap: PATTERN_LOOK.fine.hatch.gap, w: PATTERN_LOOK.fine.hatch.width });
    expect(wash!.ground).toBeUndefined();
    expect(full).toMatchObject({ op: OPACITY.inkFull, gap: PATTERN.hatch.gap, ground: OPACITY.ground });
  });

  it('band: a textured band takes the ink options', () => {
    const k = kit();
    k.piece.band([], 0, 0, 50, 20, { tone: 'acc', texture: 'hatch', ink: { strength: 'wash', ground: false, look: 'fine' } });
    expect(k.patterns[0]!.op).toBe(OPACITY.inkWash);
  });

  it('rule: the forecast split is a dotted muted hairline', () => {
    const k = kit();
    const split = k.piece.rule([], { kind: 'forecast', x1: 5, y1: 0, x2: 5, y2: 100 });
    expect(view(split).keys).toEqual(['ref']);
    expect(view(split).attrs['stroke-width']).toBe(STROKE.hair);
  });

  it('point: sizes, hollow, ring', () => {
    const k = kit();
    const into: ChartNode[] = [];
    expect(k.piece.point(into, 5, 5).r).toBe(DOT.md);
    const hollow = k.piece.point(into, 5, 5, { kind: 'hollow', size: 'hover' });
    expect(hollow.fill).toBe('card');
    expect(hollow.outline).toBe('acc');
    expect(hollow.r).toBe(DOT.hover);
    expect(k.piece.point(into, 5, 5, { kind: 'ring' }).ring).toBe(true);
  });

  it('seriesLine: width ladder, area, forecast dash', () => {
    const k = kit();
    const into: ChartNode[] = [];
    const s = k.piece.seriesLine(into, 'M0,0 L10,10', { area: 'M0,0 L10,10 L10,20 Z' });
    expect(s.line.sw).toBe(STROKE.line);
    expect(s.line.draw).toBe(true);
    expect(s.area?.fillOpacity).toBe(OPACITY.area);
    const f = k.piece.seriesLine(into, 'M0,0 L10,10', { forecast: true, width: 'mark' });
    expect(f.line.dash).toBe(DASH);
    expect(f.line.draw).toBe(false);
    expect(f.line.sw).toBe(STROKE.mark);
  });

  it('rule: grid and base are solid hairlines, meaning lines are dotted and keep their tone', () => {
    const k = kit();
    const into: ChartNode[] = [];
    const grid = k.piece.rule(into, { kind: 'grid', x1: 0, y1: 5.5, x2: 100, y2: 5.5 });
    expect(view(grid).keys).toEqual(['gl']);
    expect(view(grid).attrs['stroke-width']).toBe(STROKE.hair);
    const target = k.piece.rule(into, { kind: 'target', x1: 0, y1: 5.5, x2: 100, y2: 5.5 });
    // cascade: the line kind comes before the tone, so the ink tone wins in the sheet
    expect(view(target).keys).toEqual(['ref', 'sInk']);
    expect(view(target).attrs['stroke-width']).toBe(STROKE.hair);
    const labelled = k.piece.rule(into, { kind: 'limit', x1: 0, y1: 5.5, x2: 100, y2: 5.5, label: 'Limit', badge: 'warning' }) as ChartGroup;
    expect(labelled.t).toBe('g');
    const pill = labelled.children.find((c): c is ChartGroup => c.t === 'g')!;
    expect(pill.children.some((c) => c.t === 'rect' && c.badge === 'warning')).toBe(true);
  });

  it('badge: soft pill sized from the Badge tokens, returns its box', () => {
    const k = kit();
    const into: ChartNode[] = [];
    const box = k.piece.badge(into, 100, 40, 'Operational', { tone: 'success', anchor: 'end' });
    expect(box.h).toBe(24);
    expect(box.x1).toBe(100);
    const g = into[0] as ChartGroup;
    const rect = g.children[0]!;
    expect(rect.t === 'rect' && rect.r).toBe(12);
    expect(view(rect).keys).toContain('bdgSuccess');
    expect(view(g.children[1]!).keys).toContain('bdgTSuccess');
  });

  it('hoverColumn and crosshair', () => {
    const k = kit();
    const m = k.piece.hoverColumn('a', { title: 't', rows: [] }, 10, 0, 20, 100, { wash: true });
    expect(m.hit).toEqual([10, 0, 20, 100]);
    expect(m.wash).toBe(true);
    k.piece.crosshair(4, 90);
    expect(k.crosshair).toEqual({ top: 4, bottom: 90 });
  });

  it('latest and callout draw no halo and keep a separation ring on the dot', () => {
    const k = kit();
    k.latest(100, 50, { label: '12', base: 200 });
    const g = k.fg[0] as ChartGroup;
    const circles = g.children.filter((c) => c.t === 'circle');
    expect(circles).toHaveLength(1);
    expect(circles[0]!.t === 'circle' && circles[0]!.ring).toBe(true);
  });
});

describe('piece API gaps', () => {
  it('fillPath: pure fill, ladder opacity, state', () => {
    const k = kit();
    const into: ChartNode[] = [];
    const a = k.piece.fillPath(into, 'M0,0L4,0L2,4Z', { fill: 'ink', opacity: 'area', fade: true, dl: 5, series: 's' });
    expect(a).toMatchObject({ t: 'path', fill: 'ink', fillOpacity: OPACITY.area, fade: true, dl: 5, series: 's' });
    expect(a.stroke).toBeUndefined();
    expect(k.piece.fillPath(into, 'M0,0Z', { fill: 'acc' }).fillOpacity).toBeUndefined();
    expect(k.piece.fillPath(into, 'M0,0Z', { fill: 'acc', state: 'over' }).fill).toBe('orange');
    expect(into).toHaveLength(3);
  });

  it('rule track and link', () => {
    const k = kit();
    const into: ChartNode[] = [];
    const t = k.piece.rule(into, { kind: 'track', x1: 0, y1: 5, x2: 9, y2: 5, series: 'a' });
    expect(view(t).keys).toEqual(['trk']);
    expect(view(t).attrs['stroke-width']).toBe(STROKE.mark);
    const l = k.piece.rule(into, { kind: 'link', tone: 't2', x1: 0, y1: 0, x2: 9, y2: 9, sw: 3.5 });
    expect(view(l).keys).not.toContain('trk');
    expect(view(l).attrs['stroke-width']).toBe(3.5);
  });

  it('valueLabel big, rot; axisLabel suffix and strong', () => {
    const k = kit();
    const into: ChartNode[] = [];
    const big = k.piece.valueLabel(into, 1, 2, '42', { size: 'big', anchor: 'middle', suffix: '%' });
    expect(big.kind).toBe('big');
    expect(big.suffix).toBe('%');
    expect(k.piece.valueLabel(into, 1, 2, 'a', { rot: 30 }).rot).toBe(30);
    const ax = k.piece.axisLabel(into, 1, 2, 'Name ', { kind: 'cat', suffix: '12k', strong: true });
    expect(ax).toMatchObject({ kind: 'cat', suffix: '12k', strong: true });
  });

  it('bar fillOpacity takes a ladder step; disc and hit entries', () => {
    const k = kit();
    const into: ChartNode[] = [];
    expect(k.piece.bar(into, 0, 0, 5, 9, { fillOpacity: 'area' }).fillOpacity).toBe(OPACITY.area);
    expect(k.piece.bar(into, 0, 0, 5, 9).fillOpacity).toBeUndefined();
    const d = k.piece.disc(into, 3, 3, 7.5, 'acc', { ring: true, fillOpacity: RAMP_OPACITY[2], fade: true });
    expect(d).toMatchObject({ t: 'circle', r: 7.5, ring: true, fillOpacity: RAMP_OPACITY[2], fade: true });
    expect(HIT.fillOpacity).toBe(0);
    expect(HIT.stroke).toBe(8);
    expect(SERIES_DASH[0]).toBeUndefined();
  });
});

describe('line views', () => {
  it('no line kind sets its own stroke width in the sheet: the attribute is always present', () => {
    const k = kit();
    for (const kind of ['grid', 'base', 'drop', 'dropAcc', 'track', 'ref', 'plain'] as const) {
      const n = view(k.line([], 0, 0, 10, 0, kind));
      expect(typeof n.attrs['stroke-width']).toBe('number');
    }
    expect(view(k.line([], 0, 0, 10, 0, 'ref', { stroke: 'ink', sw: 1.25 })).attrs['stroke-width']).toBe(1.25);
  });
});
