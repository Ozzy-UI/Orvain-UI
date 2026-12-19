import { fmtTrim, measure, type ChartKit } from './kit';
import { DOT, OPACITY, RADIUS, STAGGER, STROKE, TICK_SIZE, stagger } from './constants';
import { geoCountries, geoView } from './geo';
import { discBox, firstClear, fit, inside, overlaps, textBox, type Box as LabelBox } from './labelFit';
import { bubbleDisc, bubbleLabels, pickBubble, type Bubble } from './bubbles';
import { scaleEntry, tickLabel, titleLabel } from './sceneLabels';
import { type ChartSpec } from './spec';
import type { ChartLegendEntry, ChartNode, ChartTipRow, ChartTone } from './scene';


/**
 * The country a data name stands for: the name itself, or the longest country
 * name it starts with ("Netherlands, with a much longer name"), so a long or
 * annotated label still colours its region.
 */
function countryNamed(name: string, known: ReadonlySet<string>): string | undefined {
  if (known.has(name)) return name;
  let best: string | undefined;
  for (const c of known) if (name.startsWith(c) && /^[\s,;(:–-]/.test(name.slice(c.length)) && (!best || c.length > best.length)) best = c;
  return best;
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const fm = (v: number): string => {
  const a = Math.abs(v);
  if (a >= 1e6) return `${fmtTrim((v / 1e6).toFixed(a >= 1e7 ? 0 : 1))}M`;
  if (a >= 1e3) return `${fmtTrim((v / 1e3).toFixed(a >= 1e4 ? 0 : 1))}k`;
  return String(Math.round(v));
};
const money = (millions: number) => `$${fmtTrim(millions.toFixed(1))}M`;
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const sw = (swatch: ChartTone, label: string, value: string): ChartTipRow => ({ swatch, label, value });

/** Six sequential steps from five thresholds. */
const THRESHOLDS = [5, 10, 20, 40, 80];
const BINS = ['Under 5', '5 to 10', '10 to 20', '20 to 40', '40 to 80', '80 and over'];
const binOf = (v: number, t: readonly number[] = THRESHOLDS) => {
  let i = 0;
  while (i < t.length && v >= t[i]!) i++;
  return i;
};
const stepTone = (i: number) => `s${i + 1}` as ChartTone;
const binLegend = (labels: readonly string[] = BINS): ChartLegendEntry[] => [
  ...labels.map((label, i) => ({ label, tone: stepTone(i), texture: 'box' as const })),
  { label: 'No data', tone: 't3' as ChartTone, texture: 'hatch' as const },
];
/** Height of a heat bar (spacing 1). */
const BAR_H = 4;
const mapHeight = (w: number) => Math.max(220, Math.round(w * 0.52));

/* ====================================================================
 * Choropleth map
 * ==================================================================== */
export interface ChoroplethData {
  caption: string;
  measure: string;
  /** Four to six ascending upper bounds for the steps (default 5, 10, 20, 40, 80). */
  thresholds?: number[] | undefined;
  /** Country names as in Natural Earth ("United States of America"). */
  items: { name: string; value: number }[];
}
const CTRY: [string, number][] = [
  ['United States of America', 64], ['Canada', 58], ['Mexico', 11], ['Brazil', 14], ['Argentina', 9], ['Chile', 13], ['Colombia', 6], ['Peru', 4],
  ['United Kingdom', 71], ['Ireland', 88], ['France', 41], ['Germany', 52], ['Netherlands', 94], ['Belgium', 47], ['Switzerland', 62], ['Austria', 38],
  ['Spain', 27], ['Portugal', 33], ['Italy', 19], ['Sweden', 83], ['Norway', 76], ['Denmark', 79], ['Finland', 68], ['Poland', 17],
  ['Czechia', 24], ['Romania', 8], ['Greece', 9], ['Ukraine', 7], ['Turkey', 6], ['Israel', 57], ['United Arab Emirates', 36], ['Saudi Arabia', 8],
  ['Egypt', 2], ['Nigeria', 3], ['Kenya', 4], ['South Africa', 9], ['Morocco', 3], ['India', 5], ['Pakistan', 1.5],
  ['China', 2], ['Japan', 31], ['South Korea', 44], ['Taiwan', 29], ['Vietnam', 4], ['Thailand', 6], ['Malaysia', 12], ['Indonesia', 3], ['Philippines', 5],
  ['Australia', 61], ['New Zealand', 55],
];

export const choropleth: ChartSpec<ChoroplethData> = {
  id: 'choropleth',
  name: 'Choropleth map',
  use: 'Use it for a rate per region, like adoption per million people.',
  accent: 'blue',
  summary: 'World choropleth of active workspaces per million people. Highest in the Netherlands (94), Ireland (88) and Sweden (83); lowest in Pakistan and Egypt.',
  height: mapHeight,
  legend: () => binLegend(),
  demo: { caption: 'Active workspaces per million people, by country', measure: 'Workspaces per million', items: CTRY.map(([name, value]) => ({ name, value })) },
  table: (d) => ({ caption: d.caption, columns: ['Country', d.measure], rows: d.items.slice().sort((a, b) => b.value - a.value).map((c) => [c.name, fmtTrim(String(c.value))]) }),
  build(k, { w, h, data: d }) {
    const view = geoView(w, h);
    const t = d.thresholds ?? THRESHOLDS;
    const labels = t.length === THRESHOLDS.length ? BINS : [`Under ${t[0]}`, ...t.slice(1).map((v, i) => `${t[i]} to ${v}`), `${t[t.length - 1]} and over`];
    const known = new Set(geoCountries().map((c) => c.name));
    const byName = new Map<string, { name: string; value: number }>();
    d.items.forEach((c) => {
      const key = countryNamed(c.name, known);
      if (key && !byName.has(key)) byName.set(key, c);
    });
    const withData: { c: ReturnType<typeof geoCountries>[number]; v: number; bin: number; label: string }[] = [];
    geoCountries().forEach((c) => {
      const it = byName.get(c.name);
      if (!it) {
        k.bg.push({ t: 'path', d: c.rings.map(view.ringPath).join(''), fill: k.piece.texture('hatch', 't3'), fade: true, dl: STAGGER.late / 2 });
        return;
      }
      withData.push({ c, v: it.value, bin: binOf(it.value, t), label: it.name });
    });
    withData
      .sort((a, b) => b.v - a.v)
      .forEach(({ c, v, bin, label }) => {
        const cy = view.centroid(c)[1];
        const m = k.mark('country', {
          title: label,
          rows: [sw(stepTone(bin), d.measure, fmtTrim(String(v))), row('Band', labels[bin] ?? '')],
        });
        m.nodes.push({ t: 'path', d: c.rings.map(view.ringPath).join(''), fill: stepTone(bin), ring: true, fade: true, dl: stagger(Math.round((Math.max(0, cy) / h) * 30), { step: 'tight', max: STAGGER.late }) });
      });
    const top = withData[0];
    if (top) {
      const [cx, cy] = view.centroid(top.c);
      const ly = Math.max(14, cy - 58);
      const g: ChartNode[] = [];
      // The callout names the country (cut to the card) and keeps its value whole.
      const val = ` ${fmtTrim(String(top.v))}`;
      const name = fit(top.label, w - 8 - measure(val, 14, 600), 14, 600);
      const head = `${name}${val}`;
      const hp = inside(cx, measure(head, 14, 600), 4, w - 4);
      k.piece.valueLabel(g, hp.x, ly, head, { anchor: hp.anchor, size: 'label', halo: true, title: name === top.label ? undefined : `${top.label}${val}` });
      const cap = 'per million, the highest';
      // the caption is a soft pill: its own ground, so it never reads over the no-data hatch
      const cw = Math.ceil(measure(cap, 12, 500)) + 16;
      const cp = inside(cx, cw, 4, w - 4);
      k.piece.badge(g, cp.x, ly + 20, cap, { anchor: cp.anchor, tone: 'neutral', fade: false });
      k.piece.rule(g, { kind: 'drop', tone: 'acc', x1: cx, y1: ly + 32, x2: cx, y2: cy - 7 });
      k.piece.point(g, cx, cy, { tone: 'acc', kind: 'ring', size: 'lg' });
      k.fg.push({ t: 'g', children: g, fade: true, dl: STAGGER.late });
    }
  },
};

/** The land as one path filled with a dot texture. */
function landDots(k: ChartKit, w: number, h: number) {
  const view = geoView(w, h);
  const step = w < 480 ? 4 : 5;
  const dd = geoCountries().map((c) => c.rings.map(view.ringPath).join('')).join('');
  k.bg.push({ t: 'path', d: dd, fill: k.piece.texture('dot', 't2', { gap: step, strength: 'full', ground: false, look: 'light' }) });
  return view;
}

/* ====================================================================
 * Bubble map
 * ==================================================================== */
export interface BubbleMapData {
  caption: string;
  regions: { id: string; name: string }[];
  /** revenue in millions of dollars, customers as a count. */
  places: { name: string; lon: number; lat: number; region: string; revenue: number; customers: number }[];
}
const REGIONS = [{ id: 'na', name: 'North America' }, { id: 'la', name: 'Latin America' }, { id: 'eu', name: 'Europe' }, { id: 'me', name: 'Middle East and Africa' }, { id: 'ap', name: 'Asia Pacific' }];
const CITIES: [string, number, number, string, number, number][] = [
  ['San Francisco', -122.4, 37.8, 'na', 4.8, 1240], ['New York', -74, 40.7, 'na', 6.1, 1820], ['Chicago', -87.6, 41.9, 'na', 1.9, 610], ['Austin', -97.7, 30.3, 'na', 1.4, 520],
  ['Toronto', -79.4, 43.7, 'na', 2.2, 740], ['Mexico City', -99.1, 19.4, 'la', 0.9, 430], ['São Paulo', -46.6, -23.5, 'la', 1.6, 690],
  ['London', -0.1, 51.5, 'eu', 5.2, 1610], ['Berlin', 13.4, 52.5, 'eu', 2.6, 940], ['Paris', 2.35, 48.9, 'eu', 2.1, 780], ['Amsterdam', 4.9, 52.4, 'eu', 1.8, 560],
  ['Stockholm', 18.1, 59.3, 'eu', 1.2, 380], ['Madrid', -3.7, 40.4, 'eu', 0.8, 350],
  ['Lagos', 3.4, 6.5, 'me', 0.3, 210], ['Nairobi', 36.8, -1.3, 'me', 0.25, 160], ['Dubai', 55.3, 25.2, 'me', 1.1, 290], ['Johannesburg', 28, -26.2, 'me', 0.4, 190],
  ['Bangalore', 77.6, 13, 'ap', 1.3, 820], ['Singapore', 103.8, 1.35, 'ap', 2.4, 640], ['Tokyo', 139.7, 35.7, 'ap', 3.3, 880], ['Seoul', 127, 37.6, 'ap', 1.5, 470], ['Sydney', 151.2, -33.9, 'ap', 2.0, 590],
];

const bubbleMap: ChartSpec<BubbleMapData> = {
  id: 'bubble-map',
  name: 'Bubble map',
  use: 'Use it for totals at a place, where area should track size, not land mass.',
  accent: 'blue',
  variants: [['revenue', 'Revenue'], ['customers', 'Customers']],
  summary: 'Bubble map of annual revenue by city across 22 cities; New York leads with $6.1M, then London with $5.2M.',
  height: mapHeight,
  legend: (v, d) => {
    const rev = v !== 'customers';
    const val = (c: BubbleMapData['places'][number]) => (rev ? c.revenue : c.customers);
    const max = Math.max(...d.places.map(val));
    const keys = rev ? [1, 3, 6] : [250, 750, 1500];
    // The bubbles are one grey (the regions are named in the tooltip), so only the size key is shown: a region row would key nothing.
    return [
      scaleEntry(rev ? 'Revenue' : 'Customers', { kind: 'size', steps: keys.map((n) => ({ level: +Math.sqrt(n / max).toFixed(2), label: rev ? `$${n}M` : fm(n) })) }),
    ];
  },
  demo: {
    caption: 'Annual revenue and customers by city',
    regions: REGIONS,
    places: CITIES.map(([name, lon, lat, region, revenue, customers]) => ({ name, lon, lat, region, revenue, customers })),
  },
  table: (d) => ({
    caption: d.caption,
    columns: ['City', 'Region', 'Revenue', 'Customers'],
    rows: d.places.map((c) => [c.name, d.regions.find((r) => r.id === c.region)?.name ?? c.region, money(c.revenue), fm(c.customers)]),
  }),
  build(k, { w, h, variant, data: d }) {
    const rev = variant !== 'customers';
    const view = landDots(k, w, h);
    const val = (c: BubbleMapData['places'][number]) => (rev ? c.revenue : c.customers);
    const max = Math.max(...d.places.map(val));
    const rmax = Math.max(12, Math.min(30, w * 0.035));
    const rs = (v: number) => rmax * Math.sqrt(v / max);
    // Biggest first, smallest on top: a small city is never buried. One soft blue tint; the top city is the solid accent.
    const bySize = d.places.slice().sort((a, b) => val(b) - val(a));
    const top = bySize[0]!;
    const narrow = w < 420;
    const bs: (Bubble & { key: string })[] = bySize.map((c, i) => {
      const [x, y] = view.project(c.lon, c.lat);
      return { cx: x, cy: y, r: rs(val(c)), tone: 'acc' as ChartTone, lead: c === top, name: c.name, insideOnly: narrow || i > 4, key: c.region, series: c.region };
    });
    const taken: LabelBox[] = [];
    {
      const [x, y] = view.project(top.lon, top.lat);
      const r = rs(val(top));
      const g: ChartNode[] = [];
      const ly = Math.max(14, y - r - 46);
      const big = rev ? money(top.revenue) : fm(top.customers);
      const bp = inside(x, measure(big, 14, 600), 4, w - 4);
      k.piece.valueLabel(g, bp.x, ly, big, { anchor: bp.anchor, size: 'label', halo: true });
      const nm = fit(top.name, w - 8);
      const np = inside(x, measure(nm), 4, w - 4);
      tickLabel(k, g, np.x, ly + 14, nm, { full: top.name, anchor: np.anchor, halo: true });
      k.piece.rule(g, { kind: 'drop', tone: 'acc', x1: x, y1: ly + 20, x2: x, y2: y - r - 3 });
      k.fg.push({ t: 'g', children: g, fade: true, dl: STAGGER.late });
      const cw = Math.max(measure(big, 14, 600), measure(nm));
      taken.push({ x0: x - cw / 2 - 4, y0: ly - 14, x1: x + cw / 2 + 4, y1: ly + 18 }, { x0: x - 3, y0: ly + 18, x1: x + 3, y1: y - r });
    }
    // The five biggest cities are named beside their bubble where there is room; the rest are named in the value card.
    const labels = bubbleLabels(k, bs, { x0: 2, y0: 0, x1: w - 2, y1: h - 2 }, taken, { maxW: narrow ? 72 : 110 });
    bs.forEach((b, i) => {
      const c = bySize[i]!;
      const regionName = d.regions.find((q) => q.id === c.region)?.name ?? c.region;
      const m = k.mark(c.region, { title: c.name, rows: [sw('acc', regionName, ''), row('Revenue', money(c.revenue)), row('Customers', fm(c.customers))] }, [b.cx - b.r, b.cy - b.r, 2 * b.r, 2 * b.r]);
      m.x = b.cx;
      m.y = b.cy;
      bubbleDisc(k, m.nodes, b, { dl: stagger(i, { step: 'tight' }) });
      const lab = b.lead ? null : labels[i];
      if (lab) m.nodes.push({ t: 'g', fade: true, dl: STAGGER.late, children: lab });
    });
    k.pick = (px, py, hidden) => pickBubble(bs, px, py, hidden);
  },
};

/* ====================================================================
 * Flow map
 * ==================================================================== */
export interface FlowMapData {
  caption: string;
  /** What a lane carries ("Pallets a week"). */
  unit: string;
  hubs: { id: string; name: string; lon: number; lat: number }[];
  lanes: { hub: string; to: string; lon: number; lat: number; value: number }[];
}
const HUBS = [{ id: 'ams', name: 'Rotterdam', lon: 4.48, lat: 51.92 }, { id: 'sin', name: 'Singapore', lon: 103.82, lat: 1.35 }, { id: 'mem', name: 'Memphis', lon: -90.05, lat: 35.15 }];
const LANES: [string, string, number, number, number][] = [
  ['ams', 'London', -0.1, 51.5, 420], ['ams', 'Berlin', 13.4, 52.5, 380], ['ams', 'Madrid', -3.7, 40.4, 210], ['ams', 'Stockholm', 18.1, 59.3, 140], ['ams', 'Dubai', 55.3, 25.2, 160], ['ams', 'Lagos', 3.4, 6.5, 90],
  ['sin', 'Sydney', 151.2, -33.9, 310], ['sin', 'Tokyo', 139.7, 35.7, 280], ['sin', 'Bangalore', 77.6, 13, 240], ['sin', 'Jakarta', 106.8, -6.2, 190], ['sin', 'Seoul', 127, 37.6, 150],
  ['mem', 'New York', -74, 40.7, 410], ['mem', 'Los Angeles', -118.2, 34.1, 330], ['mem', 'Toronto', -79.4, 43.7, 260], ['mem', 'Mexico City', -99.1, 19.4, 220], ['mem', 'São Paulo', -46.6, -23.5, 170],
];

/** A lane's stroke: the chart hairline for the smallest volume up to twice the data line (1.5 times on a narrow card). */
const laneWidth = (v: number, max: number, narrow: boolean) => STROKE.hair + (v / max) * ((narrow ? 1.5 : 2) * STROKE.line - STROKE.hair);

const flowMap: ChartSpec<FlowMapData> = {
  id: 'flow-map',
  name: 'Flow map',
  use: 'Use it for movement between places, like shipments from hubs to cities.',
  accent: 'blue',
  summary: 'Flow map of weekly shipments from three fulfilment hubs to 16 cities. Rotterdam to London is the busiest lane at 420 pallets a week.',
  height: mapHeight,
  demo: { caption: 'Weekly shipments from three hubs', unit: 'Pallets a week', hubs: HUBS, lanes: LANES.map(([hub, to, lon, lat, value]) => ({ hub, to, lon, lat, value })) },
  // Hubs and cities are plain keys; the width key reads a lane's volume off its thickness.
  legend: (_v, d, w) => {
    const max = Math.max(...d.lanes.map((l) => l.value));
    const steps = [max / 4, max / 2, max].map((v) => (v >= 50 ? Math.round(v / 10) * 10 : Math.round(v)));
    return [
      { label: 'Hub', tone: 'acc', texture: 'ring' },
      { label: 'City', tone: 'acc', texture: 'solid' },
      scaleEntry(d.unit, { kind: 'width', steps: steps.map((v) => ({ level: +(laneWidth(v, max, w < 420) / laneWidth(max, max, w < 420)).toFixed(2), label: fm(v) })) }, 'acc'),
    ];
  },
  table: (d) => ({ caption: d.caption, columns: ['From', 'To', d.unit], rows: d.lanes.map((l) => [d.hubs.find((x) => x.id === l.hub)?.name ?? l.hub, l.to, String(l.value)]) }),
  build(k, { w, h, data: d }) {
    const view = landDots(k, w, h);
    const narrow = w < 420;
    const max = Math.max(...d.lanes.map((l) => l.value));
    const top = d.lanes.reduce((a, b) => (b.value > a.value ? b : a));
    // The five busiest cities are named; the others show their name while hovered or focused.
    const named = new Set(narrow ? [] : d.lanes.slice().sort((a, b) => b.value - a.value).slice(0, 5));
    const hubTotal = (id: string) => d.lanes.filter((l) => l.hub === id).reduce((a, l) => a + l.value, 0);
    const hubName = (id: string) => d.hubs.find((x) => x.id === id)?.name ?? id;
    const bounds: LabelBox = { x0: 2, y0: 2, x1: w - 2, y1: h - 2 };

    const hubs = d.hubs.map((hb) => {
      const [x, y] = view.project(hb.lon, hb.lat);
      return { hb, x, y };
    });
    // Every lane bows the same way (north), a fifth of its length, so a hub's lanes fan out instead of crossing.
    const lanes = d.lanes.map((l) => {
      const hb = hubs.find((q) => q.hb.id === l.hub)!;
      const [x2, y2] = view.project(l.lon, l.lat);
      const dx = x2 - hb.x;
      const dy = y2 - hb.y;
      const dist = Math.hypot(dx, dy) || 1;
      let nx = -dy / dist;
      let ny = dx / dist;
      if (ny > 0 || (Math.abs(ny) < 0.15 && nx > 0)) {
        nx = -nx;
        ny = -ny;
      }
      const qx = (hb.x + x2) / 2 + nx * 0.2 * dist;
      const qy = (hb.y + y2) / 2 + ny * 0.2 * dist;
      const isT = l === top;
      return { l, hb, x1: hb.x, y1: hb.y, x2, y2, qx, qy, isT, r: isT ? DOT.lg : DOT.sm };
    });

    // Label ladder: right, left, above, below, then the corners; a spot must miss every Point, every label placed so far and the card edge.
    const points: LabelBox[] = [...hubs.map((q) => discBox(q.x, q.y, DOT.lg + 2)), ...lanes.map((q) => discBox(q.x2, q.y2, q.r + 1.5))];
    const taken: LabelBox[] = [];
    const spotFor = (x: number, y: number, r: number, s: string, weight: number, loose = false) => {
      const tw = measure(s, TICK_SIZE, weight);
      const g = r + 5;
      const dg = (r + 2) * 0.8;
      const spots = ([
        [x + g, y + 4, 'start'], [x - g, y + 4, 'end'], [x, y - r - 5, 'middle'], [x, y + r + 13, 'middle'],
        [x + dg, y - dg - 2, 'start'], [x + dg, y + dg + 10, 'start'], [x - dg, y - dg - 2, 'end'], [x - dg, y + dg + 10, 'end'],
      ] as const).map(([sx, sy, anchor]) => ({ x: sx, y: sy, anchor, box: textBox(sx, sy, tw, anchor) }));
      const own = discBox(x, y, r + 1.5);
      const obstacles = [...(loose ? [] : points.filter((p) => !overlaps(p, own))), ...taken];
      const p = firstClear(spots, obstacles, bounds, 1);
      if (p) taken.push(p.box);
      return p;
    };
    const maxW = narrow ? 80 : 96;

    // The busiest lane's value sits right beside its city: no long leader line.
    const tl = lanes.find((q) => q.isT)!;
    const callout: ChartNode[] = [];
    {
      const big = narrow ? fm(top.value) : `${fm(top.value)} a week`;
      const rw = narrow ? 120 : 200;
      const from = fit(hubName(top.hub), rw / 2 - 8);
      const route = `${from} → ${fit(top.to, rw - measure(`${from} → `))}`;
      const cw = Math.max(measure(big, 14, 600), measure(route));
      const ch = 30;
      const g = tl.r + 8;
      const spots = ([
        [tl.x2 - g, tl.y2 - ch - 2, 'end'], [tl.x2 + g, tl.y2 - ch - 2, 'start'], [tl.x2 - g, tl.y2 - ch / 2, 'end'], [tl.x2, tl.y2 - tl.r - 8 - ch, 'middle'], [tl.x2 - g, tl.y2 - ch - 30, 'end'], [tl.x2 - g, tl.y2 + 4, 'end'], [tl.x2 + g, tl.y2 + 4, 'start'], [tl.x2, tl.y2 + tl.r + 8, 'middle'],
      ] as const).map(([x, y, anchor]) => ({ x, y, anchor, box: { x0: anchor === 'start' ? x : anchor === 'end' ? x - cw : x - cw / 2, y0: y, x1: (anchor === 'start' ? x : anchor === 'end' ? x - cw : x - cw / 2) + cw, y1: y + ch } }));
      const own = discBox(tl.x2, tl.y2, tl.r + 1.5);
      const p = firstClear(spots, [...points.filter((q) => !overlaps(q, own)), ...taken], bounds, 2) ?? spots[0]!;
      const y0 = Math.max(p.y, bounds.y0);
      taken.push(p.box);
      k.piece.valueLabel(callout, p.x, y0 + 13, big, { anchor: p.anchor, size: 'label', halo: true });
      tickLabel(k, callout, p.x, y0 + 27, route, { full: `${hubName(top.hub)} → ${top.to}`, anchor: p.anchor, halo: true });
      // A short drop only when the value had to move away from its city.
      const cx = (p.box.x0 + p.box.x1) / 2;
      if (Math.hypot(cx - tl.x2, p.box.y1 - tl.y2) > 24 + cw / 2 + tl.r) k.piece.rule(callout, { kind: 'drop', tone: 'acc', x1: cx, y1: p.box.y1 + 2, x2: tl.x2, y2: tl.y2 - tl.r - 3 });
    }

    // Hubs are named next (on their halo over a city Point when every spot touches one).
    const hubLabels: ChartNode[] = [];
    hubs.forEach(({ hb, x, y }) => {
      const nm = fit(hb.name, maxW, TICK_SIZE, 600);
      const p = spotFor(x, y, DOT.lg, nm, 600) ?? spotFor(x, y, DOT.lg, nm, 600, true);
      if (p) titleLabel(k, hubLabels, p.x, p.y, nm, { full: hb.name, halo: true, anchor: p.anchor, strong: true });
    });

    // Thin lanes first, the busiest last, so a big lane is never cut by a small one.
    const order = lanes.slice().sort((a, b) => (a.isT ? 1 : b.isT ? -1 : a.l.value - b.l.value));
    order.forEach((q, i) => {
      const { l, hb } = q;
      const m = k.mark(l.hub, {
        title: `${hb.hb.name} → ${l.to}`,
        rows: [sw('acc', d.unit, String(l.value)), row('Share of hub', `${Math.round((l.value / hubTotal(l.hub)) * 100)}%`), ...(q.isT ? [row('Lane', 'Busiest')] : [])],
      }, [q.x2 - 6, q.y2 - 6, 12, 12]);
      m.x = q.x2;
      m.y = q.y2;
      // The lane fades in from its hub to the city, so direction reads without arrows.
      const paint = k.fade('acc', q.x1, q.y1, q.x2, q.y2, q.isT ? OPACITY.groundStrong : 0, q.isT ? OPACITY.inkFull : OPACITY.inkStrong);
      m.nodes.push({ t: 'path', d: `M${r1(q.x1)},${r1(q.y1)}Q${r1(q.qx)},${r1(q.qy)} ${r1(q.x2)},${r1(q.y2)}`, paint, sw: r1(laneWidth(l.value, max, narrow)), draw: true, dl: stagger(i) });
      if (q.isT) k.piece.disc(m.nodes, q.x2, q.y2, DOT.lg, 'acc', { fillOpacity: OPACITY.areaStrong, outline: 'acc', ring: true, fade: true, dl: STAGGER.late });
      else k.piece.point(m.nodes, q.x2, q.y2, { tone: 'acc', size: 'sm', fade: true, dl: STAGGER.late });
      if (q.isT) return;
      const nm = fit(l.to, maxW);
      const p = named.has(l) ? spotFor(q.x2, q.y2, q.r, nm, 400) : null;
      const lab: ChartNode[] = [];
      if (p) {
        tickLabel(k, lab, p.x, p.y, nm, { full: l.to, anchor: p.anchor, halo: true });
        m.nodes.push({ t: 'g', fade: true, dl: STAGGER.late, children: lab });
      } else {
        // Named only while hovered or focused, on the first free spot (pins draw above everything).
        const tw = measure(nm);
        const spots = ([[q.x2 + q.r + 5, q.y2 + 4, 'start'], [q.x2 - q.r - 5, q.y2 + 4, 'end'], [q.x2, q.y2 - q.r - 5, 'middle'], [q.x2, q.y2 + q.r + 13, 'middle']] as const).map(([x, y, anchor]) => ({ x, y, anchor, box: textBox(x, y, tw, anchor) }));
        const s = firstClear(spots, [], bounds, 0) ?? spots[0]!;
        tickLabel(k, lab, s.x, s.y, nm, { full: l.to, anchor: s.anchor, halo: true });
        m.pins = lab;
      }
    });

    // Hubs on top of their lanes: the Point ring look (card fill, ring, centre dot).
    hubs.forEach(({ hb, x, y }) => {
      const m = k.mark(hb.id, { title: `${hb.name} hub`, rows: [sw('acc', d.unit, fm(hubTotal(hb.id))), row('Cities served', String(d.lanes.filter((l) => l.hub === hb.id).length))] }, [x - 9, y - 9, 18, 18]);
      m.x = x;
      m.y = y;
      k.piece.point(m.nodes, x, y, { tone: 'acc', kind: 'hollow', size: 'lg', fade: true, dl: STAGGER.late });
      k.piece.point(m.nodes, x, y, { tone: 'acc', size: 'sm', fade: true, dl: STAGGER.late });
    });
    if (hubLabels.length) k.fg.push({ t: 'g', children: hubLabels, fade: true, dl: STAGGER.late });
    k.fg.push({ t: 'g', children: callout, fade: true, dl: STAGGER.late });
  },
};

/* ====================================================================
 * Tile grid map
 * ==================================================================== */
export interface TileGridData {
  caption: string;
  measure: string;
  thresholds?: number[] | undefined;
  /** col and row place the tile on the grid. */
  tiles: { code: string; name: string; col: number; row: number; value: number }[];
}
const US: [string, string, number, number, number][] = [
  ['AK', 'Alaska', 0, 0, 22], ['ME', 'Maine', 10, 0, 18], ['WI', 'Wisconsin', 5, 1, 27], ['VT', 'Vermont', 9, 1, 31], ['NH', 'New Hampshire', 10, 1, 29],
  ['WA', 'Washington', 0, 2, 74], ['ID', 'Idaho', 1, 2, 16], ['MT', 'Montana', 2, 2, 12], ['ND', 'North Dakota', 3, 2, 9], ['MN', 'Minnesota', 4, 2, 38], ['IL', 'Illinois', 5, 2, 42], ['MI', 'Michigan', 6, 2, 26], ['NY', 'New York', 8, 2, 81], ['MA', 'Massachusetts', 9, 2, 88],
  ['OR', 'Oregon', 0, 3, 47], ['NV', 'Nevada', 1, 3, 24], ['WY', 'Wyoming', 2, 3, 8], ['SD', 'South Dakota', 3, 3, 7], ['IA', 'Iowa', 4, 3, 14], ['IN', 'Indiana', 5, 3, 17], ['OH', 'Ohio', 6, 3, 23], ['PA', 'Pennsylvania', 7, 3, 33], ['NJ', 'New Jersey', 8, 3, 52], ['CT', 'Connecticut', 9, 3, 45], ['RI', 'Rhode Island', 10, 3, 36],
  ['CA', 'California', 0, 4, 92], ['UT', 'Utah', 1, 4, 49], ['CO', 'Colorado', 2, 4, 61], ['NE', 'Nebraska', 3, 4, 11], ['MO', 'Missouri', 4, 4, 19], ['KY', 'Kentucky', 5, 4, 10], ['WV', 'West Virginia', 6, 4, 4], ['VA', 'Virginia', 7, 4, 44], ['MD', 'Maryland', 8, 4, 41], ['DE', 'Delaware', 9, 4, 28],
  ['AZ', 'Arizona', 1, 5, 32], ['NM', 'New Mexico', 2, 5, 13], ['KS', 'Kansas', 3, 5, 12], ['AR', 'Arkansas', 4, 5, 6], ['TN', 'Tennessee', 5, 5, 21], ['NC', 'North Carolina', 6, 5, 39], ['SC', 'South Carolina', 7, 5, 15], ['DC', 'District of Columbia', 8, 5, 97],
  ['OK', 'Oklahoma', 3, 6, 9], ['LA', 'Louisiana', 4, 6, 7], ['MS', 'Mississippi', 5, 6, 3], ['AL', 'Alabama', 6, 6, 5], ['GA', 'Georgia', 7, 6, 35],
  ['HI', 'Hawaii', 0, 7, 20], ['TX', 'Texas', 3, 7, 46], ['FL', 'Florida', 8, 7, 30],
];

/** The tile grid's four heat steps: three bounds (the Heatmap Table's four `chart.heat` steps). */
const TILE_THRESHOLDS = [10, 25, 50];
const heatTone = (i: number) => `h${i + 1}` as ChartTone;
/** The bin of `n` a value falls in, as one of the four heat steps. */
const heatStepOf = (bin: number, n: number) => (n <= 4 ? bin : Math.round((bin * 3) / (n - 1)));
const bandLabels = (t: readonly number[]) => [`Under ${t[0]}`, ...t.slice(1).map((v, i) => `${t[i]} to ${v}`), `${t[t.length - 1]} and over`];

/** A square of side `w` centred on (cx, cy) with corners of radius `r`. */
function roundSquare(cx: number, cy: number, w: number, r: number): string {
  const x = cx - w / 2;
  const y = cy - w / 2;
  const q = Math.min(r, w / 2);
  return `M${r1(x + q)},${r1(y)}H${r1(x + w - q)}A${q},${q} 0 0 1 ${r1(x + w)},${r1(y + q)}V${r1(y + w - q)}A${q},${q} 0 0 1 ${r1(x + w - q)},${r1(y + w)}H${r1(x + q)}A${q},${q} 0 0 1 ${r1(x)},${r1(y + w - q)}V${r1(y + q)}A${q},${q} 0 0 1 ${r1(x + q)},${r1(y)}Z`;
}

/** A pointy-top hexagon `w` wide (flat to flat) centred on (cx, cy), every corner rounded with radius `r`. */
function roundHexagon(cx: number, cy: number, w: number, r: number): string {
  const R = w / Math.sqrt(3);
  const t = r * Math.tan(Math.PI / 6); // how far each 60° corner's arc starts from the corner
  const p = Array.from({ length: 6 }, (_, q) => {
    const a = (Math.PI / 180) * (60 * q - 90);
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)] as const;
  });
  let d = '';
  p.forEach((c, i) => {
    const a = p[(i + 5) % 6]!;
    const b = p[(i + 1) % 6]!;
    const toward = (o: readonly [number, number]) => {
      const len = Math.hypot(o[0] - c[0], o[1] - c[1]);
      return [c[0] + ((o[0] - c[0]) / len) * t, c[1] + ((o[1] - c[1]) / len) * t];
    };
    const [sx, sy] = toward(a);
    const [ex, ey] = toward(b);
    d += `${i ? 'L' : 'M'}${r1(sx!)},${r1(sy!)}A${r},${r} 0 0 1 ${r1(ex!)},${r1(ey!)}`;
  });
  return `${d}Z`;
}

export const tileGrid: ChartSpec<TileGridData> = {
  id: 'tile-grid',
  name: 'Tile grid map',
  use: 'Use it when every region should count equally, whatever its land area.',
  accent: 'blue',
  variants: [['squares', 'Squares'], ['hexagons', 'Hexagons']],
  summary: 'US tile grid map of sign-ups per 100k residents. Highest in DC (97), California (92) and Massachusetts (88); lowest in Mississippi and West Virginia.',
  height: (w) => Math.max(220, Math.round(Math.min((w - 4) / 11.5, 52) * 8 + 8)),
  legend: () => bandLabels(TILE_THRESHOLDS).map((label, i) => ({ label, tone: heatTone(i), texture: 'line' as const })),
  demo: { caption: 'Sign-ups per 100k residents, by state', measure: 'Sign-ups per 100k', tiles: US.map(([code, name, col, rowN, value]) => ({ code, name, col, row: rowN, value })) },
  table: (d) => ({ caption: d.caption, columns: ['State', d.measure], rows: d.tiles.slice().sort((a, b) => b.value - a.value).map((s) => [s.name, String(s.value)]) }),
  /*
   * Each state is a well (surface-softer, the Heatmap Table's cell) with its
   * code muted at the top and a 4px heat bar along the bottom: the bar's
   * length is the value's share of the largest, its shade one of the four heat
   * steps, on a hairline
   * track. Squares and hexagons take the same corner (radius md, sm under
   * 32px) and the same 4px gap.
   */
  build(k, { w, h, variant, data: d }) {
    const hex = variant === 'hexagons';
    const t = d.thresholds ?? TILE_THRESHOLDS;
    const labels = bandLabels(t);
    const cols = Math.max(...d.tiles.map((s) => s.col)) + 1;
    const rows = Math.max(...d.tiles.map((s) => s.row)) + 1;
    const max = Math.max(...d.tiles.map((s) => s.value), 1);
    const ranked = d.tiles.map((s) => s.value).sort((a, b) => b - a);
    const median = ranked[Math.floor(ranked.length / 2)] ?? 0;
    const gap = 4; // spacing 1: one gap between every pair of tiles
    const pad = 6; // spacing 1.5: inset of the code and the bar
    const across = cols + (hex ? 0.5 : 0);
    const rise = hex ? Math.sqrt(3) / 2 : 1; // row step as a share of the tile pitch
    const tall = (s: number) => (hex ? s * rise * (rows - 1) + ((s - gap) * 2) / Math.sqrt(3) : s * rows);
    let pitch = Math.min((w - 4) / across, 52);
    if (tall(pitch) > h - 8) pitch = (h - 8) / (tall(pitch) / pitch);
    const tw = pitch - gap; // tile width
    const radius = RADIUS[tw >= 32 ? 'md' : 'sm'];
    const ox = (w - pitch * across) / 2;
    const oy = 4 + (h - 8 - tall(pitch)) / 2;
    const big = tw >= 32;
    d.tiles.forEach((s) => {
      const bin = binOf(s.value, t);
      const heat = heatStepOf(bin, t.length + 1);
      const cx = ox + (s.col + 0.5 + (hex && s.row % 2 ? 0.5 : 0)) * pitch;
      const cy = oy + (hex ? tw / Math.sqrt(3) : pitch / 2) + s.row * pitch * rise;
      const dl = stagger(s.row, { step: 'wide' });
      const diff = median ? Math.round((s.value / median - 1) * 100) : 0;
      const rank = ranked.indexOf(s.value) + 1;
      const m = k.mark('state', {
        title: s.name,
        badge: { label: `#${rank} of ${d.tiles.length}`, tone: 'neutral' },
        rows: [sw(heatTone(heat), d.measure, String(s.value)), row('Band', labels[bin] ?? ''), row(`Vs median (${median})`, `${diff >= 0 ? '+' : '−'}${Math.abs(diff)}%`)],
      }, [cx - tw / 2, cy - tw / 2, tw, tw]);
      k.piece.fillPath(m.nodes, hex ? roundHexagon(cx, cy, tw, radius) : roundSquare(cx, cy, tw, radius), { fill: 'wash', fade: true, dl });
      // the heat bar: full width of a square less its inset, about half of a hexagon (its flat middle)
      const bw = hex ? tw * 0.56 : tw - pad * 2;
      const bx = cx - bw / 2;
      const by = hex ? cy + tw * 0.2 : cy + tw / 2 - pad - BAR_H;
      k.piece.bar(m.nodes, bx, by, bx + bw, by + BAR_H, { role: 'track', fill: 'hair', radius: 'xs', fade: true, dl });
      k.piece.bar(m.nodes, bx, by, bx + Math.max(BAR_H, (bw * s.value) / max), by + BAR_H, { tone: heatTone(heat), radius: 'xs', grow: 'x', dl });
      if (big) tickLabel(k, m.nodes, hex ? cx : cx - tw / 2 + pad, hex ? cy - 1 : cy - tw / 2 + pad + 10, s.code, { anchor: hex ? 'middle' : 'start', fade: true, dl });
    });
  },
};

export const mapCharts = {
  choropleth,
  'bubble-map': bubbleMap,
  'flow-map': flowMap,
  'tile-grid': tileGrid,
} as const;
