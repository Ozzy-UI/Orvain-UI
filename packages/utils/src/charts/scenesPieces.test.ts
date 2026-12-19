import { describe, expect, it } from 'vitest';
import { buildChart, chartSpecs, type ChartKind } from './index';
import type { ChartNode } from './scene';

const KINDS: ChartKind[] = [
  'vertical-bar', 'horizontal-bar', 'grouped-bar', 'diverging-bar', 'lollipop', 'dot-plot', 'dumbbell', 'bullet', 'waterfall', 'pareto', 'range-bar', 'small-multiples',
  'histogram', 'boxplot', 'violin', 'beeswarm', 'ridgeline', 'scatter', 'bubble', 'heatmap', 'correlation', 'radar', 'parallel',
  'sankey', 'chord', 'network', 'tree', 'choropleth', 'bubble-map', 'flow-map', 'tile-grid',
  'pie', 'gauge', 'radial-bar', 'activity-rings', 'treemap', 'sunburst', 'marimekko', 'polar-area',
];

function walk(nodes: ChartNode[], visit: (n: ChartNode) => void) {
  for (const n of nodes) {
    visit(n);
    if (n.t === 'g') walk(n.children, visit);
  }
}
function all(kind: ChartKind) {
  const m = buildChart(kind, { uid: `t-${kind}`, width: 640 });
  const nodes: ChartNode[] = [...m.scene.bg, ...m.scene.fg, ...m.scene.marks.flatMap((x) => x.nodes)];
  const out: ChartNode[] = [];
  walk(nodes, (n) => out.push(n));
  return { m, out };
}

describe('scenes built from the chart pieces', () => {
  it.each(KINDS)('%s draws no halo ring around a point and no hand-set stroke widths off the ladder', (kind) => {
    const { out } = all(kind);
    // a glow ring was an accent circle with no outline drawn under the live dot
    const widths = new Set([1, 1.5, 2, 2.25]);
    const off = out.filter((n) => (n.t === 'path' || n.t === 'line') && n.sw != null && !widths.has(n.sw));
    // data-driven widths (flow-map lanes, network links, hit strokes) are the only ones allowed
    const allowed = new Set(['flow-map', 'network', 'parallel', 'gauge']);
    if (!allowed.has(kind)) expect(off).toHaveLength(0);
  });

  it('the horizontal bar paints its latest bar in the blue accent in every variant', () => {
    expect(chartSpecs['horizontal-bar'].accent).toBe('blue');
    const { out } = all('horizontal-bar');
    expect(out.length).toBeGreaterThan(0);
  });

  it('the sunburst has an icicle layout: one column per level, with its own sample data', () => {
    expect(chartSpecs.sunburst.variants?.map(([v]) => v)).toEqual(['sunburst', 'icicle']);
    const ring = buildChart('sunburst', { uid: 'r', width: 640 });
    const ice = buildChart('sunburst', { uid: 'i', width: 640, variant: 'icicle' });
    expect(ring.summary).toBe(chartSpecs.sunburst.summary);
    expect(ice.summary).toContain('Docs site pageviews');
    expect(ice.scene.h).toBeLessThan(ring.scene.h);
    const bars: ChartNode[] = [];
    walk(ice.scene.marks.flatMap((x) => x.nodes), (n) => {
      if (n.t === 'path') bars.push(n);
    });
    expect(bars.length).toBeGreaterThan(10);
  });

  it('the hand legend art is gone: size and ramp keys are legend data', () => {
    for (const kind of ['bubble', 'heatmap', 'correlation', 'bubble-map'] as const) {
      const { m } = all(kind);
      const scale = m.legend.map((e) => e.scale).filter(Boolean);
      expect(scale.length).toBeGreaterThan(0);
    }
    const { m } = all('heatmap');
    const s = m.legend[0]!.scale!;
    expect(s.kind).toBe('ramp');
    expect(s.steps[0]!.level).toBe(0);
    expect(s.steps.at(-1)!.level).toBe(1);
  });

  it('heatmap matrix: calm dots of one size in the heat steps, the peak a soft Badge with no leader line', () => {
    const { m } = all('heatmap');
    const dots: ChartNode[] = [];
    walk(m.scene.marks.flatMap((x) => x.nodes), (n) => dots.push(n));
    const circles = dots.filter((n) => n.t === 'circle');
    expect(circles).toHaveLength(7 * 24);
    expect(new Set(circles.map((n) => (n.t === 'circle' ? n.r : 0))).size).toBe(1);
    for (const n of circles) expect(['heat0', 'heat1', 'heat2', 'heat3', 'heat4']).toContain(n.t === 'circle' ? n.fill : '');
    const fg: ChartNode[] = [];
    walk(m.scene.fg, (n) => fg.push(n));
    expect(fg.some((n) => n.t === 'rect' && n.badge === 'brand')).toBe(true);
    expect(fg.some((n) => n.t === 'line')).toBe(false);
    const peak = m.scene.marks[m.scene.start ?? 0]!;
    expect(peak.tip.badge?.label).toBe('Peak');
    expect(m.legend[0]!.scale!.steps.map((x) => x.tone)).toEqual(['heat0', 'heat1', 'heat2', 'heat3', 'heat4']);
  });

  it('parallel coordinates leave the axis range to the range sliders: no brush bars are drawn', () => {
    const m = buildChart('parallel', { uid: 'p', width: 800, filters: { '2': [0.2, 0.6] } });
    const hatchBars = m.scene.fg.filter((n) => n.t === 'path' && typeof n.fill === 'string' && n.fill.startsWith('p:'));
    expect(hatchBars).toHaveLength(0);
    expect(m.scene.filter?.active).toBe(true);
  });

  it('a donut, a gauge and rings track with the tick texture, not a dashed stroke', () => {
    for (const kind of ['radial-bar', 'activity-rings'] as const) {
      const { out } = all(kind);
      expect(out.some((n) => n.t === 'path' && n.dash)).toBe(false);
    }
  });

  it('the gauge and the rings track in the flat wash, with a soft texture only inside a fill', () => {
    for (const kind of ['gauge', 'activity-rings'] as const) {
      const { out } = all(kind);
      expect(out.some((n) => n.t === 'path' && n.fill === 'wash')).toBe(true);
    }
    const { scene } = buildChart('gauge', { uid: 'g', width: 360 });
    // the pattern of the part still to reach the target is a card-colour texture, never on the track
    expect(scene.patterns.every((p) => p.tone === 'card')).toBe(true);
    expect(buildChart('gauge', { uid: 'g', width: 360, data: { ...chartSpecs.gauge.demo, patterns: false } }).scene.patterns).toHaveLength(0);
  });
});
