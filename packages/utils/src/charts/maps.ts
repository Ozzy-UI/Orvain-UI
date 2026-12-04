import { fmtTrim, type ChartKit } from './kit';
import { geoCountries, geoView } from './geo';
import { type ChartSpec } from './spec';
import type { ChartLegendEntry, ChartNode, ChartTipRow, ChartTone } from './scene';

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
const onTone = (i: number) => `o${i + 1}` as ChartTone;
const binLegend = (labels: readonly string[] = BINS): ChartLegendEntry[] => [
  ...labels.map((label, i) => ({ label, tone: stepTone(i), texture: 'box' as const })),
  { label: 'No data', tone: 't3' as ChartTone, texture: 'hatch' as const },
];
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
    const byName = new Map(d.items.map((c) => [c.name, c]));
    const hatch = k.hatch('ink', 4, 0.9, 0, { op: 0.22 });
    const withData: { c: ReturnType<typeof geoCountries>[number]; v: number; bin: number }[] = [];
    geoCountries().forEach((c) => {
      const it = byName.get(c.name);
      if (!it) {
        k.bg.push({ t: 'path', d: c.rings.map(view.ringPath).join(''), fill: hatch, fade: true, dl: 200 });
        return;
      }
      withData.push({ c, v: it.value, bin: binOf(it.value, t) });
    });
    withData
      .sort((a, b) => b.v - a.v)
      .forEach(({ c, v, bin }) => {
        const cy = view.centroid(c)[1];
        const m = k.mark('country', {
          title: c.name,
          rows: [sw(stepTone(bin), d.measure, fmtTrim(String(v))), row('Band', labels[bin] ?? '')],
        });
        m.nodes.push({ t: 'path', d: c.rings.map(view.ringPath).join(''), fill: stepTone(bin), ring: true, fade: true, dl: Math.round((Math.max(0, cy) / h) * 500) });
      });
    const top = withData[0];
    if (top) {
      const [cx, cy] = view.centroid(top.c);
      const ly = Math.max(14, cy - 58);
      const g: ChartNode[] = [];
      k.text(g, cx, ly, `${top.c.name} ${fmtTrim(String(top.v))}`, { anchor: 'middle', kind: 'vlab', halo: true });
      k.text(g, cx, ly + 14, 'per million, the highest', { anchor: 'middle', halo: true });
      k.line(g, cx, ly + 20, cx, cy - 7, 'dropAcc');
      k.circle(g, cx, cy, 6, 'acc', { halo: true });
      k.circle(g, cx, cy, 3, 'acc');
      k.fg.push({ t: 'g', children: g, fade: true, dl: 700 });
    }
  },
};

/** The land as one path filled with a dot texture. */
function landDots(k: ChartKit, w: number, h: number) {
  const view = geoView(w, h);
  const step = w < 480 ? 4 : 5;
  const dd = geoCountries().map((c) => c.rings.map(view.ringPath).join('')).join('');
  k.bg.push({ t: 'path', d: dd, fill: k.dotPat('t2', step, w < 480 ? 0.95 : 1.15) });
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
  legend: () => REGIONS.map((r) => ({ key: r.id, label: r.name, tone: 'ink' as ChartTone, texture: 'none' as const })),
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
    const sorted = d.places.slice().sort((a, b) => val(b) - val(a));
    const top = sorted[0]!;
    sorted.forEach((c, i) => {
      const [x, y] = view.project(c.lon, c.lat);
      const r = rs(val(c));
      const isT = c === top;
      const regionName = d.regions.find((q) => q.id === c.region)?.name ?? c.region;
      const m = k.mark(c.region, { title: c.name, rows: [sw(isT ? 'acc' : 't3', regionName, ''), row('Revenue', money(c.revenue)), row('Customers', fm(c.customers))] }, [x - r, y - r, 2 * r, 2 * r]);
      k.circle(m.nodes, x, y, r, isT ? 'acc' : 't1', isT ? { ring: true, grow: 's', dl: i * 30 } : { outline: 't3', grow: 's', dl: i * 30 });
    });
    {
      const [x, y] = view.project(top.lon, top.lat);
      const r = rs(val(top));
      const g: ChartNode[] = [];
      const ly = Math.max(14, y - r - 46);
      k.text(g, x, ly, rev ? money(top.revenue) : fm(top.customers), { anchor: 'middle', kind: 'vlab', halo: true });
      k.text(g, x, ly + 14, top.name, { anchor: 'middle', halo: true });
      k.line(g, x, ly + 20, x, y - r - 3, 'dropAcc');
      k.fg.push({ t: 'g', children: g, fade: true, dl: 700 });
    }
    if (w >= 420) {
      const keys = rev ? [1, 3, 6] : [250, 750, 1500];
      const kx = w - rmax - 4;
      const ky = h - 4;
      const g: ChartNode[] = [];
      keys.forEach((v) => {
        const r = rs(v);
        k.circle(g, kx, ky - r, r, 'none', { outline: 't3' });
        k.line(g, kx, ky - 2 * r, kx - rmax - 4, ky - 2 * r, 'drop');
        k.text(g, kx - rmax - 7, ky - 2 * r + 4, rev ? `$${v}M` : fm(v), { anchor: 'end' });
      });
      k.fg.push({ t: 'g', children: g });
    }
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

const flowMap: ChartSpec<FlowMapData> = {
  id: 'flow-map',
  name: 'Flow map',
  use: 'Use it for movement between places, like shipments from hubs to cities.',
  accent: 'blue',
  summary: 'Flow map of weekly shipments from three fulfilment hubs to 16 cities. Rotterdam to London is the busiest lane at 420 pallets a week.',
  height: mapHeight,
  legend: () => HUBS.map((hb) => ({ key: hb.id, label: `From ${hb.name}`, tone: 'ink' as ChartTone, texture: 'none' as const })),
  demo: { caption: 'Weekly shipments from three hubs', unit: 'Pallets a week', hubs: HUBS, lanes: LANES.map(([hub, to, lon, lat, value]) => ({ hub, to, lon, lat, value })) },
  table: (d) => ({ caption: d.caption, columns: ['From', 'To', d.unit], rows: d.lanes.map((l) => [d.hubs.find((x) => x.id === l.hub)?.name ?? l.hub, l.to, String(l.value)]) }),
  build(k, { w, h, data: d }) {
    const view = landDots(k, w, h);
    const max = Math.max(...d.lanes.map((l) => l.value));
    const wmax = Math.max(3.5, Math.min(6, w * 0.007));
    const sw_ = (v: number) => 1 + (v / max) * (wmax - 1);
    const top = d.lanes.reduce((a, b) => (b.value > a.value ? b : a));
    const hubTotal = (id: string) => d.lanes.filter((l) => l.hub === id).reduce((a, l) => a + l.value, 0);
    let topXY: [number, number] | null = null;
    d.hubs.forEach((hb) => {
      const [x, y] = view.project(hb.lon, hb.lat);
      const m = k.mark(hb.id, { title: `${hb.name} hub`, rows: [sw('ink', d.unit, fm(hubTotal(hb.id))), row('Destinations', String(d.lanes.filter((l) => l.hub === hb.id).length))] }, [x - 9, y - 9, 18, 18]);
      k.circle(m.nodes, x, y, 6.5, 'card', { outline: 'ink' });
      k.circle(m.nodes, x, y, 2.25, 'ink');
      if (w >= 420) k.text(m.nodes, x + 10, y + 4, hb.name, { kind: 'ttl', halo: true });
    });
    d.lanes.forEach((l, i) => {
      const hb = d.hubs.find((x) => x.id === l.hub)!;
      const [x1, y1] = view.project(hb.lon, hb.lat);
      const [x2, y2] = view.project(l.lon, l.lat);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy) || 1;
      const s = (dx > 0 ? -1 : 1) * 0.22 * dist;
      const cx = (x1 + x2) / 2 + (-dy / dist) * s;
      const cy = (y1 + y2) / 2 + (dx / dist) * s;
      const isT = l === top;
      if (isT) topXY = [x2, y2];
      const m = k.mark(l.hub, {
        title: `${hb.name} → ${l.to}`,
        rows: [sw(isT ? 'acc' : 't3', d.unit, String(l.value)), row('Share of hub', `${Math.round((l.value / hubTotal(l.hub)) * 100)}%`)],
      }, [x2 - 6, y2 - 6, 12, 12]);
      m.nodes.push({ t: 'path', d: `M${r1(x1)},${r1(y1)}Q${r1(cx)},${r1(cy)} ${r1(x2)},${r1(y2)}`, stroke: isT ? 'acc' : 't2', sw: sw_(l.value), draw: true, dl: i * 40 });
      Object.assign(k.circle(m.nodes, x2, y2, 3, isT ? 'acc' : 'ink', { ring: true }), { fade: true, dl: 600 + i * 40 });
    });
    if (topXY) {
      const [x, y] = topXY as [number, number];
      const lx = Math.max(40, x - 34);
      const ly = Math.max(14, y - 40);
      const g: ChartNode[] = [];
      k.text(g, lx, ly, `${top.value} a week`, { anchor: 'end', kind: 'vlab', halo: true });
      k.text(g, lx, ly + 14, `Rotterdam → ${top.to}`, { anchor: 'end', halo: true });
      g.push({ t: 'path', d: `M${r1(lx + 6)},${r1(ly + 2)}L${r1(x - 4)},${r1(y - 4)}`, stroke: 'acc', sw: 1.25, dash: '1 3' });
      k.circle(g, x, y, 6, 'acc', { halo: true });
      k.fg.push({ t: 'g', children: g, fade: true, dl: 800 });
    }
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

export const tileGrid: ChartSpec<TileGridData> = {
  id: 'tile-grid',
  name: 'Tile grid map',
  use: 'Use it when every region should count equally, whatever its land area.',
  accent: 'blue',
  variants: [['squares', 'Squares'], ['hexagons', 'Hexagons']],
  summary: 'US tile grid map of sign-ups per 100k residents. Highest in DC (97), California (92) and Massachusetts (88); lowest in Mississippi and West Virginia.',
  height: (w) => Math.max(220, Math.round(Math.min((w - 4) / 11.5, 50) * 8 + 8)),
  legend: () => binLegend().slice(0, 6),
  demo: { caption: 'Sign-ups per 100k residents, by state', measure: 'Sign-ups per 100k', tiles: US.map(([code, name, col, rowN, value]) => ({ code, name, col, row: rowN, value })) },
  table: (d) => ({ caption: d.caption, columns: ['State', d.measure], rows: d.tiles.slice().sort((a, b) => b.value - a.value).map((s) => [s.name, String(s.value)]) }),
  build(k, { w, h, variant, data: d }) {
    const hex = variant === 'hexagons';
    const t = d.thresholds ?? THRESHOLDS;
    const labels = t.length === THRESHOLDS.length ? BINS : [`Under ${t[0]}`, ...t.slice(1).map((v, i) => `${t[i]} to ${v}`), `${t[t.length - 1]} and over`];
    const cols = Math.max(...d.tiles.map((s) => s.col)) + 1;
    const rows = Math.max(...d.tiles.map((s) => s.row)) + 1;
    const sz = Math.min((w - 4) / (cols + 0.5), 50, (h - 8) / rows);
    const ox = (w - sz * (cols + 0.5)) / 2;
    d.tiles.forEach((s) => {
      const bin = binOf(s.value, t);
      const cx = ox + (s.col + (hex && s.row % 2 ? 0.5 : 0) + 0.5) * sz + (hex ? 0 : sz * 0.25);
      const cy = 4 + (s.row + 0.5) * sz * (hex ? 0.94 : 1) + (hex ? sz * 0.24 : 0);
      const m = k.mark('state', { title: s.name, rows: [sw(stepTone(bin), d.measure, String(s.value)), row('Band', labels[bin] ?? '')] }, [cx - sz / 2, cy - sz / 2, sz, sz]);
      if (hex) {
        const r = sz / Math.sqrt(3) - 1;
        const pts = Array.from({ length: 6 }, (_, q) => {
          const a = (Math.PI / 180) * (60 * q - 30);
          return `${r1(cx + r * Math.cos(a))},${r1(cy + r * Math.sin(a))}`;
        });
        m.nodes.push({ t: 'path', d: `M${pts.join('L')}Z`, fill: stepTone(bin), ring: true, fade: true, dl: s.row * 70 });
      } else {
        k.bar(m.nodes, cx - sz / 2 + 1, cy - sz / 2 + 1, cx + sz / 2 - 1, cy + sz / 2 - 1, 'a', stepTone(bin), { r: Math.min(6, sz * 0.14) });
        const last = m.nodes[m.nodes.length - 1] as ChartNode;
        last.fade = true;
        last.dl = s.row * 70;
      }
      if (sz >= 20) k.text(m.nodes, cx, cy + 4, s.code, { anchor: 'middle', strong: true, tone: onTone(bin), fade: true, dl: s.row * 70 });
    });
  },
};

export const mapCharts = {
  choropleth,
  'bubble-map': bubbleMap,
  'flow-map': flowMap,
  'tile-grid': tileGrid,
} as const;
