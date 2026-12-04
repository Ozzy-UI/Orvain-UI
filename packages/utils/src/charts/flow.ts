import { fmtTrim, measure } from './kit';
import { type ChartSpec } from './spec';
import type { ChartMark, ChartNode, ChartTipRow, ChartTone } from './scene';

/* ---------- helpers ---------- */
const r1 = (v: number) => Math.round(v * 10) / 10;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
/** 7.5k, 38k, 420. */
const fm = (v: number): string => {
  const a = Math.abs(v);
  if (a >= 1e6) return `${fmtTrim((v / 1e6).toFixed(a >= 1e7 ? 0 : 1))}M`;
  if (a >= 1e3) return `${fmtTrim((v / 1e3).toFixed(a >= 1e4 ? 0 : 1))}k`;
  return String(Math.round(v));
};
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const sw = (swatch: ChartTone, label: string, value: string): ChartTipRow => ({ swatch, label, value });
const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

/** Points of a circular arc as line segments, so a path holds only coordinate pairs. */
function arcPts(r: number, a0: number, a1: number): string {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.06));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    d += `L${r1(r * Math.sin(a))},${r1(-r * Math.cos(a))}`;
  }
  return d;
}

/* ====================================================================
 * Sankey
 * ==================================================================== */
export interface SankeyData {
  caption: string;
  /** What the links carry ("Visits"). */
  unit: string;
  /** Columns left to right; the last column holds the outcomes. */
  nodes: { id: string; name: string; col: number }[];
  links: { source: string; target: string; value: number }[];
}
interface SNode {
  id: string;
  name: string;
  col: number;
  value: number;
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  out: SLink[];
  inn: SLink[];
}
interface SLink {
  s: SNode;
  t: SNode;
  value: number;
  width: number;
  y0: number;
  y1: number;
}

/** Lays the nodes out in columns and stacks them, relaxing each toward the nodes it links to. */
function sankeyLayout(d: SankeyData, ext: { x0: number; y0: number; x1: number; y1: number }, nw: number, pad: number) {
  const nodes: SNode[] = d.nodes.map((n) => ({ ...n, value: 0, x0: 0, x1: 0, y0: 0, y1: 0, out: [], inn: [] }));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const links: SLink[] = d.links.map((l) => ({ s: byId.get(l.source)!, t: byId.get(l.target)!, value: l.value, width: 0, y0: 0, y1: 0 }));
  links.forEach((l) => {
    l.s.out.push(l);
    l.t.inn.push(l);
  });
  nodes.forEach((n) => (n.value = Math.max(sum(n.out.map((l) => l.value)), sum(n.inn.map((l) => l.value)))));
  const cols = Math.max(...nodes.map((n) => n.col)) + 1;
  const columns: SNode[][] = Array.from({ length: cols }, (_, c) => nodes.filter((n) => n.col === c));
  const kx = cols > 1 ? (ext.x1 - ext.x0 - nw) / (cols - 1) : 0;
  nodes.forEach((n) => {
    n.x0 = ext.x0 + n.col * kx;
    n.x1 = n.x0 + nw;
  });
  const H = ext.y1 - ext.y0;
  const ky = Math.min(...columns.map((c) => (H - (c.length - 1) * pad) / sum(c.map((n) => n.value))));
  links.forEach((l) => (l.width = Math.max(1, l.value * ky)));
  columns.forEach((c) => {
    let y = ext.y0;
    c.forEach((n) => {
      n.y0 = y;
      n.y1 = y + n.value * ky;
      y = n.y1 + pad;
    });
  });
  const center = (n: SNode) => (n.y0 + n.y1) / 2;
  const collide = (c: SNode[], alpha: number) => {
    const col = c;
    let y = ext.y0;
    col.forEach((n) => {
      const dy = (y - n.y0) * alpha;
      if (dy > 1e-6) {
        n.y0 += dy;
        n.y1 += dy;
      }
      y = n.y1 + pad;
    });
    if (y - pad - ext.y1 > 0) {
      y = ext.y1;
      for (let i = col.length - 1; i >= 0; i--) {
        const n = col[i]!;
        const dy = (n.y1 - y) * 1;
        if (dy > 1e-6) {
          n.y0 -= dy;
          n.y1 -= dy;
        }
        y = n.y0 - pad;
      }
    }
  };
  const pull = (n: SNode, to: SLink[], other: (l: SLink) => SNode, alpha: number) => {
    const w = sum(to.map((l) => l.value));
    if (!w) return;
    const target = sum(to.map((l) => center(other(l)) * l.value)) / w;
    const dy = (target - center(n)) * alpha;
    n.y0 += dy;
    n.y1 += dy;
  };
  const iterations = 6;
  for (let i = 0; i < iterations; i++) {
    const alpha = 0.99 ** i;
    const beta = Math.max(1 - alpha, (i + 1) / iterations);
    for (let c = cols - 2; c >= 0; c--) {
      columns[c]!.forEach((n) => pull(n, n.out, (l) => l.t, beta));
      collide(columns[c]!, alpha);
    }
    for (let c = 1; c < cols; c++) {
      columns[c]!.forEach((n) => pull(n, n.inn, (l) => l.s, beta));
      collide(columns[c]!, alpha);
    }
  }
  nodes.forEach((n) => {
    let y = n.y0;
    [...n.out].sort((a, b) => center(a.t) - center(b.t)).forEach((l) => {
      l.y0 = y + l.width / 2;
      y += l.width;
    });
    y = n.y0;
    [...n.inn].sort((a, b) => center(a.s) - center(b.s)).forEach((l) => {
      l.y1 = y + l.width / 2;
      y += l.width;
    });
  });
  return { nodes, links, columns };
}

const SANKEY_SRC: [string, string, number][] = [['organic', 'Organic search', 42000], ['social', 'Social', 12000], ['paid', 'Paid ads', 18000], ['other', 'Other (email, referral)', 15000]];
const SANKEY_L1: [string, string, number][] = [['organic', 'home', 20000], ['organic', 'docs', 14000], ['organic', 'pricing', 8000], ['social', 'home', 9000], ['social', 'docs', 3000], ['paid', 'home', 7000], ['paid', 'pricing', 11000], ['other', 'home', 7000], ['other', 'pricing', 8000]];
const SANKEY_L2: [string, string, number][] = [['home', 'left', 37500], ['home', 'trial', 2500], ['home', 'signup', 3000], ['docs', 'left', 12000], ['docs', 'trial', 3000], ['docs', 'signup', 2000], ['pricing', 'left', 15000], ['pricing', 'trial', 5500], ['pricing', 'signup', 6500]];

export const sankey: ChartSpec<SankeyData> = {
  id: 'sankey',
  name: 'Sankey',
  use: 'Use it for volumes that split and merge across stages, like traffic to outcomes.',
  accent: 'blue',
  summary: 'Sankey of 87k visits this month: four traffic sources flow into three landing pages, then into left, started trial or signed up. Organic search is the largest source; Pricing converts best; 74% of visits leave.',
  height: (w) => (w < 520 ? 420 : clamp(Math.round(w * 0.38), 320, 440)),
  legend: () => [
    { key: 'signup', label: 'Signed up', tone: 'acc', texture: 'box' },
    { key: 'trial', label: 'Started trial', tone: 'acc', texture: 'soft' },
    { key: 'left', label: 'Left', tone: 't3', texture: 'hatch' },
  ],
  demo: {
    caption: 'Visits this month, from traffic source through landing page to outcome',
    unit: 'Visits',
    nodes: [
      ...SANKEY_SRC.map(([id, name]) => ({ id, name, col: 0 })),
      ...[['home', 'Home'], ['docs', 'Docs'], ['pricing', 'Pricing']].map(([id, name]) => ({ id: id!, name: name!, col: 1 })),
      ...[['left', 'Left'], ['trial', 'Started trial'], ['signup', 'Signed up']].map(([id, name]) => ({ id: id!, name: name!, col: 2 })),
    ],
    links: [...SANKEY_L1, ...SANKEY_L2].map(([source, target, value]) => ({ source, target, value })),
  },
  table: (d) => {
    const name = (id: string) => d.nodes.find((n) => n.id === id)?.name ?? id;
    return { caption: d.caption, columns: ['From', 'To', d.unit], rows: d.links.map((l) => [name(l.source), name(l.target), fm(l.value)]) };
  },
  build(k, { w, h, data: d }) {
    const narrow = w < 520;
    const G = sankeyLayout(d, { x0: 0, y0: 6, x1: narrow ? w : w - 128, y1: h - 6 }, 10, narrow ? 16 : 22);
    const last = Math.max(...d.nodes.map((n) => n.col));
    const total = sum(G.nodes.filter((n) => n.col === 0).map((n) => n.value));
    const pct = (v: number, of: number) => `${Math.round((v / of) * 100)}%`;
    const hn = k.hatch('ink', 5, 1.2, 0, { op: 0.26 });
    const outLook = (id: string): { fill: string; op: number; tone: ChartTone } =>
      id === 'signup' ? { fill: 'acc', op: 0.62, tone: 'acc' } : id === 'trial' ? { fill: 'acc', op: 0.24, tone: 'acc' } : { fill: hn, op: 1, tone: 't3' };
    const nodeTone = (n: SNode): ChartTone => (n.col < last ? 'ink' : n.id === 'left' ? 't3' : 'acc');
    const mid = (a: number, b: number) => (a + b) / 2;
    const fromOf = (n: SNode) => n.inn.map((l) => row(`From ${l.s.name}`, fm(l.value)));
    // nodes
    G.nodes.forEach((n) => {
      const series = n.col === last ? n.id : 'traffic';
      const rows: ChartTipRow[] =
        n.col === 0
          ? [sw('ink', d.nodes.length ? 'Visits' : '', fm(n.value)), row('Share of traffic', pct(n.value, total))]
          : [sw(nodeTone(n), 'Total', fm(n.value)), row('Share of visits', pct(n.value, total)), ...fromOf(n)];
      const m = k.mark(series, { title: n.name, rows }, [n.x0 - 3, n.y0 - 2, n.x1 - n.x0 + 6, n.y1 - n.y0 + 4]);
      k.bar(m.nodes, n.x0, n.y0, n.x1, Math.max(n.y1, n.y0 + 1), 'a', n.id === 'trial' ? k.tickPat('acc', 2, 2) : nodeTone(n), { r: 2, grow: 'y', dl: n.col * 260 });
    });
    // links
    G.links.forEach((l, i) => {
      const x0 = l.s.x1;
      const x1 = l.t.x0;
      const xm = mid(x0, x1);
      const hw = l.width / 2;
      const d1 = `M${r1(x0)},${r1(l.y0 - hw)}C${r1(xm)},${r1(l.y0 - hw)} ${r1(xm)},${r1(l.y1 - hw)} ${r1(x1)},${r1(l.y1 - hw)}L${r1(x1)},${r1(l.y1 + hw)}C${r1(xm)},${r1(l.y1 + hw)} ${r1(xm)},${r1(l.y0 + hw)} ${r1(x0)},${r1(l.y0 + hw)}Z`;
      const toOut = l.t.col === last;
      const look = toOut ? outLook(l.t.id) : null;
      const m = k.mark(toOut ? l.t.id : 'traffic', {
        title: `${l.s.name} → ${l.t.name}`,
        rows: [sw(look ? look.tone : 'ink', d.unit, fm(l.value)), row(`Of ${l.s.name}`, pct(l.value, l.s.value))],
      });
      m.nodes.push({ t: 'path', d: d1, fill: (look ? look.fill : 'ink') as never, fillOpacity: look ? (look.fill.startsWith('p:') ? undefined : look.op) : 0.09, grow: 'x', dl: l.s.col * 260 + (i % 10) * 12 });
    });
    // labels
    G.nodes.forEach((n) => {
      const right = n.x0 < w / 2 || (!narrow && n.col === last);
      const tx = right ? n.x1 + 6 : n.x0 - 6;
      const showVal = !narrow || n.value > 9000 || n.col === last;
      const suffix = showVal ? ` ${fm(n.value)}${n.col === last && !narrow ? ` · ${pct(n.value, total)}` : ''}` : undefined;
      k.text(k.fg, tx, (n.y0 + n.y1) / 2 + 4, n.name, { anchor: right ? 'start' : 'end', kind: 'ttl', strong: n.id === 'signup', halo: true, fade: true, dl: 600, ...(suffix ? { suffix } : {}) });
    });
  },
};

/* ====================================================================
 * Chord
 * ==================================================================== */
export interface ChordData {
  caption: string;
  /** What the ribbons carry ("Messages a week"). */
  unit: string;
  names: string[];
  /** matrix[from][to] */
  matrix: number[][];
}
const CHORD_TONES: ChartTone[] = ['acc', 'purple', 'orange', 'green', 'grey', 'red'];

export const chord: ChartSpec<ChordData> = {
  id: 'chord',
  name: 'Chord diagram',
  use: 'Use it for two-way exchange inside one group, like messages between teams.',
  accent: 'blue',
  summary: 'Chord diagram of weekly messages between six teams. Product and Engineering exchange the most, 2.3k a week in total.',
  height: (w) => clamp(Math.round(w * 0.86), 300, 440),
  legend: () => ['Product', 'Design', 'Engineering', 'Sales', 'Marketing', 'Support'].map((label, i) => ({ key: `t${i}`, label, tone: CHORD_TONES[i]! })),
  demo: {
    caption: 'Messages a week between six teams',
    unit: 'Messages a week',
    names: ['Product', 'Design', 'Engineering', 'Sales', 'Marketing', 'Support'],
    matrix: [
      [0, 820, 1240, 310, 450, 280],
      [760, 0, 980, 90, 520, 110],
      [1100, 870, 0, 160, 140, 640],
      [380, 70, 190, 0, 690, 540],
      [470, 610, 120, 720, 0, 230],
      [300, 90, 710, 460, 210, 0],
    ],
  },
  table: (d) => ({
    caption: d.caption,
    columns: ['From', 'To', d.unit],
    rows: d.matrix.flatMap((r, i) => r.flatMap((v, j) => (v ? [[d.names[i]!, d.names[j]!, fm(v)]] : []))),
  }),
  build(k, { w, h, data: d }) {
    const narrow = w < 420;
    const n = d.names.length;
    const hm = Math.max(narrow ? 34 : 44, Math.ceil(Math.max(...d.names.map((nm) => measure(nm, 12)))) + 16);
    const R = Math.min(w / 2 - hm, h / 2 - (narrow ? 34 : 44));
    const ri = R - 14;
    const tone = (i: number) => CHORD_TONES[i % CHORD_TONES.length]!;
    // d3-chord layout: groups in order, subgroups descending
    const pad = 0.035;
    const sums = d.matrix.map((r) => sum(r));
    const kk = (2 * Math.PI - pad * n) / sum(sums);
    const sub: { a0: number; a1: number; v: number }[][] = Array.from({ length: n }, () => []);
    const groups: { a0: number; a1: number }[] = [];
    let x = 0;
    for (let i = 0; i < n; i++) {
      const x0 = x;
      const order = d.matrix[i]!.map((_, j) => j).sort((a, b) => d.matrix[i]![b]! - d.matrix[i]![a]!);
      order.forEach((j) => {
        const v = d.matrix[i]![j]!;
        sub[i]![j] = { a0: x, a1: x + v * kk, v };
        x += v * kk;
      });
      groups[i] = { a0: x0, a1: x };
      x += pad;
    }
    const chords: { s: number; t: number }[] = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j <= i; j++) {
        const a = sub[i]![j]!;
        const b = sub[j]![i]!;
        if (a.v || b.v) chords.push(a.v < b.v ? { s: j, t: i } : { s: i, t: j });
      }
    const pair = (c: { s: number; t: number }) => d.matrix[c.s]![c.t]! + d.matrix[c.t]![c.s]!;
    const top = chords.reduce((a, b) => (pair(b) > pair(a) ? b : a));
    const cx = w / 2;
    const cy = h / 2;
    const toXY = (r: number, a: number): [number, number] => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    const move = (dd: string) =>
      dd.replace(/([ML])(-?[\d.]+),(-?[\d.]+)/g, (_m, c: string, a: string, b: string) => `${c}${r1(cx + Number(a))},${r1(cy + Number(b))}`);
    // groups: tick rings
    for (let i = 0; i < n; i++) {
      const g = groups[i]!;
      const step = 3.8 / R;
      let dd = '';
      for (let a = g.a0 + step / 2; a < g.a1; a += step) {
        const [x0, y0] = toXY(ri, a);
        const [x1, y1] = toXY(R, a);
        dd += `M${r1(x0)},${r1(y0)}L${r1(x1)},${r1(y1)}`;
      }
      const outer = move(arcPts(R, g.a0, g.a1));
      const inner = move(arcPts(ri, g.a1, g.a0));
      const sent = sum(d.matrix[i]!);
      const recv = sum(d.matrix.map((r) => r[i]!));
      const partner = d.matrix[i]!.map((v, j) => v + d.matrix[j]![i]!).reduce((best, v, j) => (j !== i && v > (d.matrix[i]![best]! + d.matrix[best]![i]!) ? j : best), i === 0 ? 1 : 0);
      const m = k.mark(`t${i}`, {
        title: d.names[i]!,
        rows: [sw(tone(i), 'Sent', fm(sent)), sw(tone(i), 'Received', fm(recv)), row('Top partner', d.names[partner]!)],
      });
      m.nodes.push({ t: 'path', d: dd, stroke: tone(i), sw: 1.8, fade: true, dl: i * 60 });
      m.nodes.push({ t: 'path', d: `${outer.replace(/^L/, 'M')}${inner}Z`, fill: 'ink', fillOpacity: 0 });
      const mid = (g.a0 + g.a1) / 2;
      const [lx, ly] = toXY(R + 8, mid);
      const anchor = Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'start' : 'end';
      const dy = ly - cy;
      k.text(k.fg, lx, dy < -R * 0.7 ? ly - 2 : dy > R * 0.7 ? ly + 10 : ly + 4, d.names[i]!, { anchor, kind: 'ttl', halo: true, series: `t${i}` });
    }
    // ribbons
    chords.forEach((c, idx) => {
      const sa = sub[c.s]![c.t]!;
      const ta = sub[c.t]![c.s]!;
      const rr = ri - 3;
      const [sx0, sy0] = toXY(rr, sa.a0);
      let path = `M${r1(sx0)},${r1(sy0)}${move(arcPts(rr, sa.a0, sa.a1))}`;
      if (sa.a0 !== ta.a0 || sa.a1 !== ta.a1) {
        path += `Q${r1(cx)},${r1(cy)} ${r1(toXY(rr, ta.a0)[0])},${r1(toXY(rr, ta.a0)[1])}${move(arcPts(rr, ta.a0, ta.a1))}`;
      }
      path += `Q${r1(cx)},${r1(cy)} ${r1(sx0)},${r1(sy0)}Z`;
      const isTop = c === top;
      const m = k.mark(`t${c.s}`, {
        title: `${d.names[c.s]!} and ${d.names[c.t]!}`,
        rows: [sw(tone(c.s), `${d.names[c.s]!} → ${d.names[c.t]!}`, fm(d.matrix[c.s]![c.t]!)), sw(tone(c.t), `${d.names[c.t]!} → ${d.names[c.s]!}`, fm(d.matrix[c.t]![c.s]!))],
      });
      m.nodes.push({ t: 'path', d: path, fill: isTop ? 'acc' : 'ink', fillOpacity: isTop ? 0.42 : 0.07, ring: true, fade: true, dl: 500 + idx * 20 });
    });
    if (!narrow) {
      const ta = d.names[top.s]!;
      const tb = d.names[top.t]!;
      k.text(k.fg, 4, h - 22, `${fm(pair(top))} a week`, { kind: 'vlab', fade: true, dl: 700 });
      k.text(k.fg, 4, h - 8, `${ta} and ${tb}`, { fade: true, dl: 700 });
    }
  },
};

/* ====================================================================
 * Network
 * ==================================================================== */
export interface NetworkData {
  caption: string;
  /** What a link carries ("Calls a second"). */
  unit: string;
  groups: { id: string; name: string }[];
  nodes: { id: string; group: string }[];
  /** value is in thousands of units; under 1 draws as a dotted line. */
  links: { source: string; target: string; value: number }[];
}
const NET_TONES: ChartTone[] = ['acc', 'purple', 'orange', 'green', 'red', 'grey'];

interface FNode {
  id: string;
  group: string;
  deg: number;
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}
/** A small force layout (link springs, repulsion, centring, collision) run to rest, so the picture is the same on every render. */
function forceLayout(nodes: FNode[], links: { s: FNode; t: FNode }[], w: number, h: number, gap: number) {
  const k = Math.min(w, h);
  nodes.forEach((n, i) => {
    const a = (i / nodes.length) * Math.PI * 2;
    n.x = w / 2 + Math.cos(a) * w * 0.2;
    n.y = h / 2 + Math.sin(a) * h * 0.2;
    n.vx = 0;
    n.vy = 0;
  });
  const count = new Map<FNode, number>();
  links.forEach((l) => {
    count.set(l.s, (count.get(l.s) ?? 0) + 1);
    count.set(l.t, (count.get(l.t) ?? 0) + 1);
  });
  const ticks = 300;
  for (let it = 0; it < ticks; it++) {
    const alpha = (1 - 0.0228) ** it;
    links.forEach((l) => {
      let dx = l.t.x + l.t.vx - l.s.x - l.s.vx || 1e-6;
      let dy = l.t.y + l.t.vy - l.s.y - l.s.vy || 1e-6;
      let d = Math.hypot(dx, dy);
      d = ((d - (k * 0.15 + l.s.r + l.t.r)) / d) * alpha * 0.5;
      dx *= d;
      dy *= d;
      const b = count.get(l.s)! / (count.get(l.s)! + count.get(l.t)!);
      l.t.vx -= dx * b;
      l.t.vy -= dy * b;
      l.s.vx += dx * (1 - b);
      l.s.vy += dy * (1 - b);
    });
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]!;
        const b = nodes[j]!;
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        if (!dx && !dy) {
          dx = 1e-3 * (i + 1);
          dy = 1e-3 * (j + 1);
        }
        const l2 = Math.max(dx * dx + dy * dy, 25);
        const f = (-k * 1.1 * alpha) / l2;
        a.vx += dx * f;
        a.vy += dy * f;
        b.vx -= dx * f;
        b.vy -= dy * f;
      }
    nodes.forEach((n) => {
      n.vx += (w / 2 - n.x) * 0.05 * alpha;
      n.vy += (h / 2 - n.y) * 0.08 * alpha;
    });
    for (let i = 0; i < nodes.length; i++)
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]!;
        const b = nodes[j]!;
        const rr = a.r + b.r + gap * 2;
        const dx = b.x + b.vx - a.x - a.vx;
        const dy = b.y + b.vy - a.y - a.vy;
        const l = Math.hypot(dx, dy);
        if (l < rr && l > 0) {
          const f = ((rr - l) / l) * 0.5;
          a.vx -= dx * f;
          a.vy -= dy * f;
          b.vx += dx * f;
          b.vy += dy * f;
        }
      }
    nodes.forEach((n) => {
      n.vx *= 0.6;
      n.vy *= 0.6;
      n.x += n.vx;
      n.y += n.vy;
      const r = n.r + 2;
      n.x = clamp(n.x, r, w - r);
      n.y = clamp(n.y, r, h - r - 12);
    });
  }
}

const NET_NODES: [string, string][] = [['CDN', 'edge'], ['API gateway', 'edge'], ['Web app', 'edge'], ['Mobile app', 'edge'], ['Auth', 'edge'], ['Users', 'core'], ['Workspaces', 'core'], ['Projects', 'core'], ['Notifications', 'core'], ['Search', 'core'], ['Postgres', 'data'], ['Redis', 'data'], ['Event bus', 'data'], ['Warehouse', 'data'], ['ML ranking', 'data'], ['Billing', 'pay'], ['Invoices', 'pay'], ['Stripe adapter', 'pay'], ['Tax', 'pay']];
const NET_LINKS: [string, string, number][] = [['Web app', 'CDN', 5.2], ['Mobile app', 'CDN', 2.1], ['Web app', 'API gateway', 8.4], ['Mobile app', 'API gateway', 4.6], ['API gateway', 'Auth', 9.1], ['API gateway', 'Users', 3.2], ['API gateway', 'Workspaces', 4.4], ['API gateway', 'Projects', 7.8], ['API gateway', 'Search', 3.9], ['API gateway', 'Billing', 1.2], ['Auth', 'Users', 6.0], ['Auth', 'Redis', 8.8], ['Users', 'Postgres', 4.1], ['Workspaces', 'Postgres', 3.0], ['Projects', 'Postgres', 6.7], ['Projects', 'Event bus', 2.6], ['Notifications', 'Event bus', 3.3], ['Search', 'Event bus', 2.2], ['Search', 'ML ranking', 1.9], ['ML ranking', 'Warehouse', 0.6], ['Event bus', 'Warehouse', 4.0], ['Billing', 'Invoices', 0.9], ['Billing', 'Stripe adapter', 0.7], ['Billing', 'Tax', 0.4], ['Invoices', 'Postgres', 0.5], ['Billing', 'Event bus', 0.8], ['Workspaces', 'Redis', 2.4], ['Notifications', 'Users', 1.6]];

export const network: ChartSpec<NetworkData> = {
  id: 'network',
  name: 'Network graph',
  use: 'Use it for connections between many things, like service dependencies.',
  accent: 'blue',
  summary: 'Network of 19 services and 28 dependencies. The API gateway is the hub with 8 connections; Postgres and the event bus are the busiest data stores.',
  height: (w) => clamp(Math.round(w * 0.78), 320, 440),
  legend: () => [
    { key: 'edge', label: 'Edge', tone: 'acc' },
    { key: 'core', label: 'Core services', tone: 'purple' },
    { key: 'data', label: 'Data', tone: 'orange' },
    { key: 'pay', label: 'Payments', tone: 'green' },
  ],
  demo: {
    caption: 'Service dependencies, by calls a second',
    unit: 'Calls a second',
    groups: [{ id: 'edge', name: 'Edge' }, { id: 'core', name: 'Core services' }, { id: 'data', name: 'Data' }, { id: 'pay', name: 'Payments' }],
    nodes: NET_NODES.map(([id, group]) => ({ id, group })),
    links: NET_LINKS.map(([source, target, value]) => ({ source, target, value })),
  },
  table: (d) => ({ caption: d.caption, columns: ['Service', 'Depends on', d.unit], rows: d.links.map((l) => [l.source, l.target, `${l.value}k`]) }),
  build(k, { w, h, data: d }) {
    const nodes: FNode[] = d.nodes.map((n) => ({ id: n.id, group: n.group, deg: 0, r: 0, x: 0, y: 0, vx: 0, vy: 0 }));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const links = d.links.map((l) => ({ s: byId.get(l.source)!, t: byId.get(l.target)!, v: l.value }));
    links.forEach((l) => {
      l.s.deg++;
      l.t.deg++;
    });
    nodes.forEach((n) => (n.r = 4 + n.deg * 1.1));
    forceLayout(nodes, links, w, h, w < 480 ? 10 : 16);
    const gi = (g: string) => Math.max(0, d.groups.findIndex((x) => x.id === g));
    const tone = (g: string) => NET_TONES[gi(g) % NET_TONES.length]!;
    const hub = nodes.reduce((a, b) => (b.deg > a.deg ? b : a));
    k.dim = true;
    links.forEach((l) => {
      const light = l.v < 1;
      k.line(k.bg, l.s.x, l.s.y, l.t.x, l.t.y, light ? 'track' : 'plain', light ? { series: l.s.group } : { stroke: 't2', sw: Math.max(1, Math.sqrt(l.v) * 0.8), series: l.s.group });
    });
    k.circle(k.bg, hub.x, hub.y, hub.r + 6, 'acc', { halo: true });
    const showAll = w >= 520;
    nodes.forEach((n, i) => {
      const nb = links.filter((l) => l.s === n || l.t === n).map((l) => (l.s === n ? l.t : l.s));
      const m = k.mark(n.group, {
        title: n.id,
        rows: [sw(tone(n.group), d.groups[gi(n.group)]?.name ?? n.group, ''), row('Connections', String(n.deg)), row('Neighbours', nb.slice(0, 3).map((o) => o.id).join(', ') + (nb.length > 3 ? ` +${nb.length - 3}` : ''))],
      }, [n.x - n.r - 3, n.y - n.r - 3, n.r * 2 + 6, n.r * 2 + 6]);
      k.circle(m.nodes, n.x, n.y, n.r, tone(n.group), { ring: true, grow: 's', dl: i * 25 });
      if (showAll || n.deg >= 4) k.text(k.fg, n.x, n.y + n.r + 12, n.id, { anchor: 'middle', kind: 'ttl', strong: n === hub, halo: true, series: n.group, fade: true, dl: 500 });
    });
    k.text(k.fg, hub.x, hub.y + hub.r + 25, `${hub.deg} connections`, { anchor: 'middle', halo: true, fade: true, dl: 500 });
  },
};

/* ====================================================================
 * Tree and dendrogram
 * ==================================================================== */
export interface TreeNode {
  name: string;
  /** Leaves: the count they stand for (a dot each). */
  value?: number;
  children?: TreeNode[];
}
export interface TreeData {
  caption: string;
  /** What a leaf counts ("People"). */
  unit: string;
  root: TreeNode;
}
const ORG: TreeNode = {
  name: 'Orvain',
  children: [
    { name: 'Product', children: [{ name: 'Design', value: 14 }, { name: 'Product management', value: 9 }, { name: 'Research', value: 5 }] },
    {
      name: 'Engineering',
      children: [
        { name: 'Platform', children: [{ name: 'Infrastructure', value: 12 }, { name: 'Data', value: 10 }] },
        { name: 'Apps', children: [{ name: 'Web', value: 18 }, { name: 'Mobile', value: 11 }] },
        { name: 'Quality', value: 7 },
      ],
    },
    {
      name: 'Go-to-market',
      children: [
        { name: 'Sales', children: [{ name: 'Account executives', value: 16 }, { name: 'Sales development', value: 9 }] },
        { name: 'Marketing', value: 13 },
        { name: 'Support', value: 15 },
      ],
    },
  ],
};
const total = (n: TreeNode): number => (n.children ? sum(n.children.map(total)) : (n.value ?? 0));

interface TNode {
  n: TreeNode;
  depth: number;
  parent: TNode | null;
  kids: TNode[];
  x: number;
  y: number;
  folded: boolean;
}

export const tree: ChartSpec<TreeData> = {
  id: 'tree',
  name: 'Tree / dendrogram',
  use: 'Use it for nesting, like an org chart or a file tree. Click a node to fold it.',
  accent: 'blue',
  variants: [['tree', 'Tree'], ['dendrogram', 'Dendrogram']],
  summary: 'Collapsible org tree of 139 people: Product 28, Engineering 58, Go-to-market 53. Press Enter on a team to fold or unfold it.',
  height: (w) => (w < 480 ? 400 : 380),
  legend: (_v) => [{ label: 'One dot is one person', tone: 'acc', texture: 'box' }],
  demo: { caption: 'People by team', unit: 'People', root: ORG },
  table: (d) => {
    const rows: string[][] = [];
    const walk = (n: TreeNode, path: string[]) => {
      if (path.length) rows.push([path.join(' / '), String(total(n))]);
      n.children?.forEach((c) => walk(c, [...path, c.name]));
    };
    walk(d.root, []);
    return { caption: d.caption, columns: ['Team', d.unit], rows };
  },
  build(k, { w, h, variant, data: d, folded }) {
    const narrow = w < 480;
    const mk = (n: TreeNode, depth: number, parent: TNode | null): TNode => {
      const t: TNode = { n, depth, parent, kids: [], x: 0, y: 0, folded: !!n.children && folded.has(n.name) };
      if (n.children && !t.folded) t.kids = n.children.map((c) => mk(c, depth + 1, t));
      return t;
    };
    const root = mk(d.root, 0, null);
    const DS = narrow ? 0 : 4.6;
    const maxV = Math.max(...flatten(d.root).filter((x) => !x.children).map((x) => x.value ?? 0));
    const labelW = narrow ? 112 : 132 + maxV * DS;
    const left = narrow ? 14 : 8;
    // leaves evenly spaced, parents at the middle of their children; the dendrogram lines every leaf up at the right
    const leaves: TNode[] = [];
    const visit = (t: TNode) => (t.kids.length ? t.kids.forEach(visit) : leaves.push(t));
    visit(root);
    let prev: TNode | null = null;
    let pos = 0;
    leaves.forEach((l) => {
      if (prev) pos += prev.parent === l.parent ? 1 : 1.25;
      l.x = pos;
      prev = l;
    });
    const settle = (t: TNode) => {
      t.kids.forEach(settle);
      if (t.kids.length) t.x = (t.kids[0]!.x + t.kids[t.kids.length - 1]!.x) / 2;
    };
    settle(root);
    const all: TNode[] = [];
    const collect = (t: TNode) => {
      all.push(t);
      t.kids.forEach(collect);
    };
    collect(root);
    const maxDepth = Math.max(...all.map((t) => t.depth));
    const span = Math.max(1, pos);
    const wd = w - left - labelW;
    all.forEach((t) => {
      const dd = variant === 'dendrogram' && !t.kids.length ? maxDepth : t.depth;
      t.y = 12 + (t.x / span) * (h - 24);
      t.x = left + (dd / Math.max(1, maxDepth)) * wd;
    });
    const link = (s: TNode, t: TNode) => `M${r1(s.x)},${r1(s.y)}C${r1((s.x + t.x) / 2)},${r1(s.y)} ${r1((s.x + t.x) / 2)},${r1(t.y)} ${r1(t.x)},${r1(t.y)}`;
    k.dim = true;
    all.forEach((t) => {
      t.kids.forEach((c) => k.bg.push({ t: 'path', d: link(t, c), stroke: 't2', sw: 1, draw: true, dl: t.depth * 160, series: c.n.name }));
    });
    all.forEach((t) => {
      const hasKids = !!t.n.children;
      const v = total(t.n);
      const rows: ChartTipRow[] = [sw('acc', d.unit, String(v))];
      if (hasKids) rows.push(row(t.folded ? 'Folded teams' : 'Teams', String(t.n.children!.length)));
      if (t.parent) rows.push(row('Reports to', t.parent.n.name));
      let bw = 14;
      let bx = -7;
      const isLeaf = !hasKids;
      const dots = isLeaf && DS ? v : 0;
      if (dots) bw = (dots - 1) * DS + 14;
      const m: ChartMark = k.mark(t.n.name, { title: t.n.name, rows }, [t.x + bx, t.y - 8, bw, 16]);
      if (hasKids) m.toggle = t.n.name;
      const g: ChartNode[] = [];
      if (t.depth === 0) k.circle(g, 0, 0, 5, 'ink');
      else if (t.folded) {
        k.circle(g, 0, 0, 6, 'acc', { halo: true });
        k.circle(g, 0, 0, 4, 'acc');
      } else if (hasKids) k.circle(g, 0, 0, 4.5, 'card', { outline: 't3' });
      let tx = 9;
      if (isLeaf) {
        if (DS) {
          for (let q = 0; q < v; q++) k.circle(g, q * DS, 0, 1.7, 'acc');
          tx = (v - 1) * DS + 8;
        } else k.circle(g, 0, 0, 3, 'acc');
      }
      const up = narrow && hasKids;
      const suffix = (hasKids && !narrow) || (isLeaf && !DS) ? ` ${v}` : undefined;
      const sfx = t.folded ? `${suffix ?? ''} +${t.n.children!.length}` : suffix;
      if (up) k.text(g, t.depth === 0 ? -6 : 0, -11, t.n.name, { anchor: t.depth === 0 ? 'start' : 'middle', kind: 'ttl', halo: true, ...(sfx ? { suffix: sfx } : {}) });
      else k.text(g, tx, 4, t.n.name, { kind: 'ttl', halo: true, ...(sfx ? { suffix: sfx } : {}) });
      m.nodes.push({ t: 'g', tx: r1(t.x), ty: r1(t.y), children: g, fade: true, dl: t.depth * 160 });
    });
  },
};

function flatten(n: TreeNode): TreeNode[] {
  return [n, ...(n.children ?? []).flatMap(flatten)];
}

export const flowCharts = {
  sankey,
  chord,
  network,
  tree,
} as const;
