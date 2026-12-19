import { fmtTrim, measure } from './kit';
import { BADGE, HIT, INK_PLAIN, NODE, OPACITY, RADIUS, STAGGER, STROKE, stagger } from './constants';
import { bubbleDisc } from './bubbles';
import { tickLabel, titleLabel } from './sceneLabels';
import { discBox, firstClear, fit, inside, textBox, type Box } from './labelFit';
import { type ChartSpec } from './spec';
import type { ChartMark, ChartMarkFill, ChartNode, ChartTipRow, ChartTone } from './scene';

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

/** Most line segments one arc is drawn with (a full circle needs about 105). */
const MAX_ARC_SEGMENTS = 200;
/** Most nodes and links the network layout reads; the rest are dropped. */
export const MAX_NETWORK_NODES = 500;
export const MAX_NETWORK_LINKS = 2000;

/** Points of a circular arc as line segments, so a path holds only coordinate pairs. */
function arcPts(r: number, a0: number, a1: number): string {
  const n = clamp(Math.ceil(Math.abs(a1 - a0) / 0.06), 2, MAX_ARC_SEGMENTS);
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
    // The outcome labels sit right of the last column: room for the longest, up to a third of the card.
    const lastCol = Math.max(...d.nodes.map((n) => n.col));
    const sumAll = sum(d.nodes.filter((n) => n.col === 0).map((n) => d.links.filter((l) => l.source === n.id).reduce((a, l) => a + l.value, 0)));
    const endLabel = (n: { name: string; id: string }) => {
      const v = d.links.filter((l) => l.target === n.id).reduce((a, l) => a + l.value, 0);
      return measure(n.name, 12, 600) + measure(` ${fm(v)}${narrow ? '' : ` · ${Math.round((v / (sumAll || 1)) * 100)}%`}`, 12, 600) + 16;
    };
    const endW = Math.max(0, ...d.nodes.filter((n) => n.col === lastCol).map(endLabel));
    // narrow cards keep the outcome names in the right margin too, never on top of the flows
    const margin = narrow ? clamp(endW, 96, w * 0.4) : clamp(endW, 128, w * 0.4);
    const G = sankeyLayout(d, { x0: 0, y0: 6, x1: w - margin, y1: h - 6 }, 10, narrow ? 16 : 22);
    const last = Math.max(...d.nodes.map((n) => n.col));
    const total = sum(G.nodes.filter((n) => n.col === 0).map((n) => n.value));
    const pct = (v: number, of: number) => `${Math.round((v / of) * 100)}%`;
    const hn = k.piece.texture('hatch', 'ink', { strength: 'wash', ground: false, look: 'light' });
    const outLook = (id: string): { fill: string; op: number; tone: ChartTone } =>
      id === 'signup' ? { fill: 'acc', op: OPACITY.inkSoft, tone: 'acc' } : id === 'trial' ? { fill: 'acc', op: OPACITY.areaStrong, tone: 'acc' } : { fill: hn, op: 1, tone: 't3' };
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
      k.piece.bar(m.nodes, n.x0, n.y0, n.x1, Math.max(n.y1, n.y0 + 1), { tone: nodeTone(n), ...(n.id === 'trial' ? { fill: k.piece.texture('tick', 'acc', INK_PLAIN) } : {}), radius: 'xs', grow: 'y', dl: stagger(n.col, { step: 'wide' }) });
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
      m.nodes.push({ t: 'path', d: d1, fill: (look ? look.fill : 'ink') as never, fillOpacity: look ? (look.fill.startsWith('p:') ? undefined : look.op) : OPACITY.groundStrong, grow: 'x', dl: stagger(l.s.col * 5 + (i % 10), { step: 'tight' }) });
    });
    // labels: one line, cut to the room before the next column (or the card edge), and spread apart where nodes are short
    const colX0 = (c: number) => Math.min(...G.nodes.filter((n) => n.col === c).map((n) => n.x0));
    const colX1 = (c: number) => Math.max(...G.nodes.filter((n) => n.col === c).map((n) => n.x1));
    const labels = G.nodes.map((n) => {
      const right = n.x0 < w / 2 || n.col === last;
      const tx = right ? n.x1 + 6 : n.x0 - 6;
      const showVal = !narrow || n.value > 9000 || n.col === last;
      let suffix = showVal ? ` ${fm(n.value)}${n.col === last && !narrow ? ` · ${pct(n.value, total)}` : ''}` : undefined;
      const room = right ? (n.col === last ? w : colX0(n.col + 1)) - tx - 4 : tx - (n.col ? colX1(n.col - 1) + 4 : 2);
      if (suffix && room - measure(suffix, 12) < 40) suffix = undefined;
      const wt = suffix || n.id === 'signup' ? 600 : 400;
      const name = fit(n.name, room - (suffix ? measure(suffix, 12) : 0), 12, wt);
      return { n, right, tx, suffix, name, wt, room, y: (n.y0 + n.y1) / 2 + 4, col: n.col };
    });
    // short neighbouring nodes: keep their labels a line apart
    const groups = new Map<string, typeof labels>();
    labels.forEach((l) => groups.set(`${l.col}${l.right}`, [...(groups.get(`${l.col}${l.right}`) ?? []), l]));
    groups.forEach((g) => {
      g.sort((a, b) => a.y - b.y);
      for (let i = 1; i < g.length; i++) if (g[i]!.y - g[i - 1]!.y < 15) g[i]!.y = g[i - 1]!.y + 15;
      const over = g.length ? g[g.length - 1]!.y - (h - 4) : 0;
      if (over > 0) g.forEach((l) => (l.y -= over));
    });
    labels.forEach(({ n, right, tx, suffix, name, y, wt }) => {
      if (!name) return;
      // A label between two columns stands on a card-coloured pill, so no ribbon runs through its text.
      if (n.col > 0 && n.col < last) {
        const tw = measure(name, 12, wt) + (suffix ? measure(suffix, 12, 600) : 0);
        k.fg.push({ t: 'rect', x: (right ? tx : tx - tw) - 4, y: y - 13, w: tw + 8, h: 18, r: RADIUS.sm, fill: 'card', fade: true, dl: STAGGER.late });
      }
      titleLabel(k, k.fg, tx, y, name, { full: n.name, anchor: right ? 'start' : 'end', strong: n.id === 'signup', halo: true, fade: true, dl: STAGGER.late, ...(suffix ? { suffix } : {}) });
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
    // Negative or non-finite entries would blow up the layout angles: count them as 0.
    const mat = d.matrix.map((r) => r.map((v) => (Number.isFinite(v) && v > 0 ? v : 0)));
    const n = d.names.length;
    // Name room beside the ring is capped (under a quarter of the card): longer names are cut, the ring does not shrink for them.
    const hm = clamp(Math.ceil(Math.max(...d.names.map((nm) => measure(nm, 12)))) + 16, narrow ? 34 : 44, w * 0.24);
    const R = Math.max(40, Math.min(w / 2 - hm, h / 2 - (narrow ? 34 : 44)));
    const ri = R - 14;
    const tone = (i: number) => CHORD_TONES[i % CHORD_TONES.length]!;
    // d3-chord layout: groups in order, subgroups descending
    const pad = 0.035;
    const sums = mat.map((r) => sum(r));
    const kk = (2 * Math.PI - pad * n) / sum(sums);
    const sub: { a0: number; a1: number; v: number }[][] = Array.from({ length: n }, () => []);
    const groups: { a0: number; a1: number }[] = [];
    let x = 0;
    for (let i = 0; i < n; i++) {
      const x0 = x;
      const order = mat[i]!.map((_, j) => j).sort((a, b) => mat[i]![b]! - mat[i]![a]!);
      order.forEach((j) => {
        const v = mat[i]![j]!;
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
    const pair = (c: { s: number; t: number }) => mat[c.s]![c.t]! + mat[c.t]![c.s]!;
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
      const sent = sum(mat[i]!);
      const recv = sum(mat.map((r) => r[i]!));
      const partner = mat[i]!.map((v, j) => v + mat[j]![i]!).reduce((best, v, j) => (j !== i && v > (mat[i]![best]! + mat[best]![i]!) ? j : best), i === 0 ? 1 : 0);
      const m = k.mark(`t${i}`, {
        title: d.names[i]!,
        rows: [sw(tone(i), 'Sent', fm(sent)), sw(tone(i), 'Received', fm(recv)), row('Top partner', d.names[partner]!)],
      });
      k.piece.seriesLine(m.nodes, dd, { tone: tone(i), width: 'line', draw: false, fade: true, dl: stagger(i, { step: 'wide' }) });
      m.nodes.push({ t: 'path', d: `${outer.replace(/^L/, 'M')}${inner}Z`, fill: 'ink', fillOpacity: HIT.fillOpacity });
      const mid = (g.a0 + g.a1) / 2;
      const [lx, ly] = toXY(R + 8, mid);
      const anchor = Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'start' : 'end';
      const dy = ly - cy;
      const room = anchor === 'start' ? w - lx - 2 : anchor === 'end' ? lx - 2 : 2 * Math.min(lx, w - lx) - 4;
      titleLabel(k, k.fg, lx, dy < -R * 0.7 ? ly - 2 : dy > R * 0.7 ? ly + 10 : ly + 4, fit(d.names[i]!, room), { full: d.names[i]!, anchor, halo: true, series: `t${i}` });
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
        rows: [sw(tone(c.s), `${d.names[c.s]!} → ${d.names[c.t]!}`, fm(mat[c.s]![c.t]!)), sw(tone(c.t), `${d.names[c.t]!} → ${d.names[c.s]!}`, fm(mat[c.t]![c.s]!))],
      });
      m.nodes.push({ t: 'path', d: path, fill: isTop ? 'acc' : 'ink', fillOpacity: isTop ? OPACITY.inkFaint : OPACITY.ground, ring: true, fade: true, dl: stagger(idx, { step: 'tight', from: STAGGER.late / 2 }) });
    });
    if (!narrow) {
      const ta = d.names[top.s]!;
      const tb = d.names[top.t]!;
      k.piece.valueLabel(k.fg, 4, h - 22, `${fm(pair(top))} a week`, { size: 'label', fade: true, dl: STAGGER.late });
      const below = h - 8 - cy;
      const capRoom = Math.abs(below) >= R + 14 ? w - 8 : Math.max(60, cx - Math.sqrt(Math.max(0, R * R - below * below)) - 12);
      tickLabel(k, k.fg, 4, h - 8, fit(`${ta} and ${tb}`, capRoom), { full: `${ta} and ${tb}`, fade: true, dl: STAGGER.late });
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
  /** Each group's soft texture rides inside its tint while `patterns` is on (print, colour-blind readers). */
  groups: { id: string; name: string; texture?: 'tick' | 'dot' | 'hatch' | undefined }[];
  nodes: { id: string; group: string }[];
  /** value is in thousands of units: 4 and up is a busy link (heavier), under 1 a quiet one (lightest). */
  links: { source: string; target: string; value: number }[];
  /** Soft textures inside the group tints (default on). */
  patterns?: boolean | undefined;
}
/** Group colours, softened to tints: Data is the neutral grey so only three groups carry hue. */
const NET_TONES: ChartTone[] = ['acc', 'purple', 'grey', 'green', 'orange', 'red'];
/** Three node sizes by connections (radius 6 / 8 / 12, the chart-canvas node tokens), not one per count. */
const nodeR = (deg: number) => (deg >= 6 ? NODE.lg : deg >= 3 ? NODE.md : NODE.sm);
/** Link weight: busy links one step heavier, quiet links the lightest neutral. No dotted lines. */
const linkLook = (v: number): { tone: ChartTone; sw: number } => (v >= 4 ? { tone: 'n2', sw: STROKE.mark } : v < 1 ? { tone: 'n4', sw: STROKE.hair } : { tone: 'n3', sw: STROKE.hair });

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
  legend: (_v, d) => {
    const pat = d.patterns !== false;
    return d.groups.map((g, i) => ({ key: g.id, label: g.name, tone: NET_TONES[i % NET_TONES.length]!, texture: pat ? g.texture : undefined }));
  },
  demo: {
    caption: 'Service dependencies, by calls a second',
    unit: 'Calls a second',
    groups: [{ id: 'edge', name: 'Edge' }, { id: 'core', name: 'Core services', texture: 'dot' }, { id: 'data', name: 'Data', texture: 'hatch' }, { id: 'pay', name: 'Payments', texture: 'tick' }],
    nodes: NET_NODES.map(([id, group]) => ({ id, group })),
    links: NET_LINKS.map(([source, target, value]) => ({ source, target, value })),
  },
  table: (d) => ({ caption: d.caption, columns: ['Service', 'Group', 'Depends on', d.unit], rows: d.links.map((l) => [l.source, d.groups.find((g) => g.id === d.nodes.find((n) => n.id === l.source)?.group)?.name ?? '', l.target, `${l.value}k`]) }),
  build(k, { w, h, data: d }) {
    const nodes: FNode[] = d.nodes.slice(0, MAX_NETWORK_NODES).map((n) => ({ id: n.id, group: n.group, deg: 0, r: NODE.sm, x: 0, y: 0, vx: 0, vy: 0 }));
    const byId = new Map(nodes.map((n) => [n.id, n]));
    // Keep the first N nodes and links: the layout is quadratic, and a link to a dropped node is dropped too.
    const links = d.links
      .slice(0, MAX_NETWORK_LINKS)
      .filter((l) => byId.has(l.source) && byId.has(l.target))
      .map((l) => ({ s: byId.get(l.source)!, t: byId.get(l.target)!, v: l.value }));
    links.forEach((l) => {
      l.s.deg++;
      l.t.deg++;
    });
    nodes.forEach((n) => (n.r = nodeR(n.deg)));
    forceLayout(nodes, links, w, h, w < 480 ? 10 : 16);
    const gi = (g: string) => Math.max(0, d.groups.findIndex((x) => x.id === g));
    const tone = (g: string) => NET_TONES[gi(g) % NET_TONES.length]!;
    const pat = d.patterns !== false;
    const tex: Record<string, ChartMarkFill | undefined> = {};
    d.groups.forEach((g) => {
      tex[g.id] = pat && g.texture ? k.piece.texture(g.texture, tone(g.id), { strength: 'soft', ground: false, look: 'light' }) : undefined;
    });
    const hub = nodes.reduce((a, b) => (b.deg > a.deg ? b : a));
    k.dim = true;
    // Every link is one solid line: hairline, busy ones a step heavier, quiet ones the lightest neutral.
    links.forEach((l) => {
      const lk = linkLook(l.v);
      k.piece.rule(k.bg, { kind: 'link', tone: lk.tone, x1: l.s.x, y1: l.s.y, x2: l.t.x, y2: l.t.y, sw: lk.sw, series: l.s.group });
    });
    // Soft tint + hairline ring on a card gap ring (the Bubble look); the hub is solid.
    const disc = (into: ChartNode[], n: FNode, dl?: number) => {
      if (n === hub) {
        const g: ChartNode[] = [];
        k.piece.disc(g, n.x, n.y, n.r, tone(n.group), { ring: true });
        into.push({ t: 'g', grow: 's', dl, children: g });
      } else bubbleDisc(k, into, { cx: n.x, cy: n.y, r: n.r, tone: tone(n.group), name: n.id }, { texture: tex[n.group], dl });
    };
    const base = k.marks.length;
    const marks = nodes.map((n, i) => {
      const ls = links.filter((l) => l.s === n || l.t === n).sort((a, b) => b.v - a.v);
      const nb = ls.map((l) => (l.s === n ? l.t : l.s));
      const top = ls[0];
      const m = k.mark(n.group, {
        title: n.id,
        rows: [
          sw(tone(n.group), d.groups[gi(n.group)]?.name ?? n.group, ''),
          row('Connections', String(n.deg)),
          ...(top ? [row('Busiest link', `${(top.s === n ? top.t : top.s).id} · ${top.v}k`)] : []),
          row('Neighbours', nb.slice(0, 3).map((o) => o.id).join(', ') + (nb.length > 3 ? ` +${nb.length - 3}` : '')),
        ],
      }, [n.x - n.r - 3, n.y - n.r - 3, n.r * 2 + 6, n.r * 2 + 6]);
      disc(m.nodes, n, stagger(i, { step: 'tight' }));
      // While active: its neighbours stay lit, the rest dim, and its own links draw in its colour on top.
      m.with = nb.map((o) => base + nodes.indexOf(o));
      const pins: ChartNode[] = [];
      ls.forEach((l) => k.piece.rule(pins, { kind: 'link', tone: tone(n.group), x1: l.s.x, y1: l.s.y, x2: l.t.x, y2: l.t.y, sw: STROKE.mark }));
      [...nb, n].forEach((o) => disc(pins, o));
      m.pins = pins;
      return m;
    });
    // Names: the hub first, then the busiest nodes. Each goes below, above, right or left of its dot (kept inside the card),
    // wherever it touches no dot, no line and no other name; a name with no clear spot is left to its value card.
    const showAll = w >= 520;
    const bounds: Box = { x0: 2, y0: 2, x1: w - 2, y1: h - 2 };
    const dots = nodes.map((n) => discBox(n.x, n.y, n.r + 3));
    const placed: Box[] = [];
    const edgeBoxes = links.map((l) => {
      const steps = Math.max(1, Math.round(Math.hypot(l.t.x - l.s.x, l.t.y - l.s.y) / 12));
      return Array.from({ length: steps + 1 }, (_q, i): [Box, FNode, FNode] => {
        const px = l.s.x + ((l.t.x - l.s.x) * i) / steps;
        const py = l.s.y + ((l.t.y - l.s.y) * i) / steps;
        return [{ x0: px - 2, y0: py - 2, x1: px + 2, y1: py + 2 }, l.s, l.t];
      });
    }).flat();
    const hubNote = `${hub.deg} links`;
    const noteW = measure(hubNote, BADGE.fontSize, 500) + BADGE.paddingInline * 2;
    const order = [hub, ...nodes.filter((n) => n !== hub && (showAll || n.deg >= 4)).sort((a, b) => b.deg - a.deg)];
    order.forEach((n) => {
      const strong = n === hub;
      const name = fit(n.id, w < 480 ? 96 : 130, 12, strong ? 600 : 400);
      const nw = Math.max(measure(name, 12, strong ? 600 : 400), strong ? noteW : 0);
      const spots = ([
        [n.x, n.y + n.r + 14, 'middle'],
        [n.x, n.y - n.r - 7, 'middle'],
        [n.x + n.r + 7, n.y + 4, 'start'],
        [n.x - n.r - 7, n.y + 4, 'end'],
        // the four corners, for a dot whose sides are all crossed by lines
        [n.x + n.r + 5, n.y + n.r + 12, 'start'],
        [n.x - n.r - 5, n.y + n.r + 12, 'end'],
        [n.x + n.r + 5, n.y - n.r - 5, 'start'],
        [n.x - n.r - 5, n.y - n.r - 5, 'end'],
      ] as const).map(([x, y, an]) => {
        const ins = an === 'middle' ? inside(x, nw, 2, w - 2) : { x, anchor: an };
        const box = textBox(ins.x, y, nw, ins.anchor, 12);
        return { x: ins.x, y, an: ins.anchor, box: strong ? { ...box, y1: box.y1 + BADGE.height + 4 } : box };
      });
      const own = dots.filter((_b, i) => nodes[i] !== n);
      const edges = edgeBoxes.filter(([, a, b]) => a !== n && b !== n).map(([bx]) => bx);
      // a clear spot first (sides, then corners); a name on a line (halo keeps it readable) beats a missing name
      const spot = firstClear(spots, [...own, ...placed, ...edges], bounds, 2) ?? firstClear(spots, [...own, ...placed], bounds, 2);
      if (!spot) return;
      placed.push(spot.box);
      const into = marks[nodes.indexOf(n)]!.nodes;
      titleLabel(k, into, spot.x, spot.y, name, { full: n.id, anchor: spot.an, strong, halo: true, fade: true, dl: STAGGER.late });
      if (strong) k.piece.badge(into, spot.x, spot.y + 6 + BADGE.height / 2, hubNote, { tone: 'neutral', anchor: spot.an, dl: STAGGER.late });
    });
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
      t.kids.forEach((c) => k.piece.seriesLine(k.bg, link(t, c), { tone: 't2', width: 'hair', draw: true, dl: stagger(t.depth * 3, { step: 'wide' }), series: c.n.name }));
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
      if (t.depth === 0) k.piece.point(g, 0, 0, { tone: 'ink', size: 'lg' });
      else if (t.folded) k.piece.point(g, 0, 0, { tone: 'acc', kind: 'ring', size: 'lg' });
      else if (hasKids) k.piece.point(g, 0, 0, { tone: 't3', kind: 'hollow', size: 'lg' });
      let tx = 9;
      if (isLeaf) {
        if (DS) {
          for (let q = 0; q < v; q++) k.piece.point(g, q * DS, 0, { tone: 'acc', size: 'xs' });
          tx = (v - 1) * DS + 8;
        } else k.piece.point(g, 0, 0, { tone: 'acc', size: 'md' });
      }
      const up = narrow && hasKids;
      const suffix = (hasKids && !narrow) || (isLeaf && !DS) ? ` ${v}` : undefined;
      const sfx = t.folded ? `${suffix ?? ''} +${t.n.children!.length}` : suffix;
      // One line, cut to the room: before its children's column (or the card edge for a leaf), so names never run over each other.
      const kidX = t.kids.length ? Math.min(...t.kids.map((c) => c.x)) : Infinity;
      const sw0 = sfx ? measure(sfx, 12) : 0;
      if (up) {
        // Above the node, starting at it, and ending before the column of its children (where the next names start).
        const x0 = Math.max(t.depth === 0 ? -6 : -4, 2 - t.x);
        const room = (Number.isFinite(kidX) ? kidX - t.x - 4 : w - t.x - 4) - x0;
        const keepSfx = sfx && measure(t.n.name, 12, 600) + sw0 <= room ? sfx : undefined;
        const full = fit(t.n.name, room - (keepSfx ? sw0 : 0), 12, keepSfx ? 600 : 400);
        if (full) titleLabel(k, g, x0, -11, full, { full: t.n.name, anchor: 'start', halo: true, ...(keepSfx ? { suffix: keepSfx } : {}) });
      } else {
        const room = (Number.isFinite(kidX) ? kidX - 8 : w - 8) - (t.x + tx);
        // the name comes first: the count (and fold marker) is dropped before the name is cut
        const showSfx = sfx && measure(t.n.name, 12, 600) + sw0 <= room ? sfx : undefined;
        const name = fit(t.n.name, room - (showSfx ? sw0 : 0), 12, showSfx ? 600 : 400);
        if (name) titleLabel(k, g, tx, 4, name, { full: t.n.name, halo: true, ...(showSfx ? { suffix: showSfx } : {}) });
      }
      m.nodes.push({ t: 'g', tx: r1(t.x), ty: r1(t.y), children: g, fade: true, dl: stagger(t.depth * 3, { step: 'wide' }) });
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
