import { MINUS, barPath, fmtInt, fmtTrim, measure } from './kit';
import { aspect, type ChartSpec } from './spec';
import type { ChartMark, ChartNode, ChartTipRow, ChartTone } from './scene';
import { ab, addD, niceApproved, areaD, curveD, day, fD, fDW, fM, fMs, gauss, iso, lin, money, pad, parse, r2, rng, spread, sw, tcount, type P } from './trendlib';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ord = (n: number) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
const addM = (d: Date, n: number) => day(d.getUTCFullYear(), d.getUTCMonth() + n, 1);
const signed = (v: number, digits = 0) => `${v > 0 ? '+' : v < 0 ? MINUS : ''}${Math.abs(v).toFixed(digits)}`;

/** A straight-segment path through the points. */
const sparkPath = (pts: readonly P[]): string => `M${pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join('L')}`;

/** The mark nearest the pointer along x, within the plot. */
function nearestX(marks: readonly ChartMark[], box: { x0: number; x1: number; top: number; bottom: number }) {
  return (px: number, py: number): number => {
    if (px < box.x0 - 24 || px > box.x1 + 24 || py < box.top - 24 || py > box.bottom + 24) return -1;
    let bi = 0;
    let bd = Infinity;
    marks.forEach((m, i) => {
      const dd = Math.abs(m.x! - px);
      if (dd < bd) {
        bd = dd;
        bi = i;
      }
    });
    return bi;
  };
}

/* ---------- streamgraph ---------- */
export interface StreamData {
  caption: string;
  /** First day of each week (ISO). */
  weeks: string[];
  genres: { key: string; name: string; tone: ChartTone; texture: 'hatch' | 'dot' | 'tick'; /** Millions of hours. */ values: number[] }[];
}
function streamDemo(): StreamData {
  const r = rng(31);
  const N = 52;
  const w0 = day(2025, 0, 6);
  const gen = [
    (i: number) => 36 + 4 * Math.sin((i / 52) * 12.566) + (i >= 46 ? (i - 45) * 1.5 : 0) + gauss(r) * 0.6,
    (i: number) => 16 + 19 * (i / 51) + gauss(r) * 0.5,
    (i: number) => 25 - 8 * Math.exp(-((i - 28) ** 2) / 70) + gauss(r) * 0.5,
    (i: number) => 8 + 21 * Math.exp(-((i - 29) ** 2) / 34) + gauss(r) * 0.4,
  ];
  const meta = [
    { key: 'pop', name: 'Pop', tone: 'acc', texture: 'hatch' },
    { key: 'hip', name: 'Hip-hop', tone: 'purple', texture: 'dot' },
    { key: 'rock', name: 'Rock', tone: 'orange', texture: 'tick' },
    { key: 'elec', name: 'Electronic', tone: 'green', texture: 'hatch' },
  ] as const;
  return {
    caption: 'Weekly listening hours by genre, 2025, in millions of hours',
    weeks: Array.from({ length: N }, (_, i) => iso(addD(w0, i * 7))),
    genres: meta.map((m, j) => ({ ...m, values: Array.from({ length: N }, (_, i) => Math.max(2, +gen[j]!(i).toFixed(1))) })),
  };
}
/** Stack layers around a centre line that moves with the stream (Byron and Wattenberg's wiggle). */
function wiggleStack(values: number[][]): [number, number][][] {
  const n = values.length;
  const m = values[0]?.length ?? 0;
  const L = values.map((v) => v.map((x): [number, number] => [0, x]));
  let y = 0;
  for (let j = 1; j < m; j++) {
    let s1 = 0;
    let s2 = 0;
    for (let i = 0; i < n; i++) {
      const a = L[i]![j]![1];
      const b = L[i]![j - 1]![1];
      let s3 = (a - b) / 2;
      for (let k = 0; k < i; k++) s3 += L[k]![j]![1] - L[k]![j - 1]![1];
      s1 += a;
      s2 += s3 * a;
    }
    L[0]![j - 1]![0] = y;
    L[0]![j - 1]![1] += y;
    if (s1) y -= s2 / s1;
  }
  if (m) {
    L[0]![m - 1]![0] = y;
    L[0]![m - 1]![1] += y;
  }
  for (let i = 1; i < n; i++) for (let q = 0; q < m; q++) {
    L[i]![q]![0] = L[i - 1]![q]![1];
    L[i]![q]![1] += L[i]![q]![0];
  }
  const c = (L[0] ?? []).map((p, j) => (p[0] + L[n - 1]![j]![1]) / 2);
  L.forEach((l) => l.forEach((p, j) => {
    p[0] -= c[j]!;
    p[1] -= c[j]!;
  }));
  return L;
}
export const stream: ChartSpec<StreamData> = {
  id: 'stream',
  name: 'Streamgraph',
  use: 'Use it for how the mix of many categories shifts, when the shape matters more than exact values.',
  accent: 'blue',
  summary: 'Weekly listening hours by genre in 2025, four genres. Electronic swells in mid-summer, hip-hop grows all year, pop peaks over the December holidays.',
  height: aspect(0.625),
  demo: streamDemo(),
  legend: () => streamDemo().genres.map((g) => ({ key: g.key, label: g.name, tone: g.tone, texture: g.texture })),
  table: (d) => ({ caption: d.caption, columns: ['Week of', ...d.genres.map((g) => `${g.name} (M h)`)], rows: d.weeks.map((wk, i) => [fD(parse(wk)), ...d.genres.map((g) => g.values[i]!.toFixed(1))]) }),
  build(k, { data: d, h, w }) {
    const G = d.genres;
    const W = d.weeks.map(parse);
    const N = W.length;
    const mt = 10;
    const mb = 26;
    const x0 = 6;
    const x1 = w - 6;
    const L = wiggleStack(G.map((g) => g.values));
    const lo = Math.min(...L[0]!.map((p) => p[0]));
    const hi = Math.max(...L[L.length - 1]!.map((p) => p[1]));
    const y = lin(lo - (hi - lo) * 0.03, hi + (hi - lo) * 0.03, h - mb, mt);
    const x = lin(0, N - 1, x0, x1);
    k.xLabels(W.map((dd, i) => ({ dd, x: x(i), s: MON[dd.getUTCMonth()]! })).filter((o) => o.dd.getUTCDate() <= 7), h - 6, w);
    k.line(k.bg, x0, Math.round(h - mb) + 0.5, x1, Math.round(h - mb) + 0.5, 'base');
    G.forEach((g, j) => {
      const T_: P[] = L[j]!.map((p, i) => [x(i), y(p[1])]);
      const B_: P[] = L[j]!.map((p, i) => [x(i), y(p[0])]);
      const fill = g.texture === 'dot' ? k.dotPat(g.tone, 5, 1.3, { op: 0.8, ground: 0.08 }) : g.texture === 'tick' ? k.tickPat(g.tone, 1.5, 2.5, { op: 0.55, ground: 0.08 }) : k.hatch(g.tone, 5, 1.2, 0.08, { op: 0.7, angle: j ? -45 : 45 });
      k.bg.push({ t: 'path', d: areaD(T_, B_), fill, fade: true, dl: j * 70, series: g.key });
      k.bg.push({ t: 'path', d: curveD(T_), stroke: g.tone, sw: 1.5, fade: true, dl: j * 70, series: g.key });
      if (j === 0) k.bg.push({ t: 'path', d: curveD(B_), stroke: g.tone, sw: 1.5, fade: true, series: g.key });
      let bi = -1;
      let bt = 0;
      for (let i = 4; i < N - 4; i++) {
        const t = y(L[j]![i]![0]) - y(L[j]![i]![1]);
        if (t > bt) {
          bt = t;
          bi = i;
        }
      }
      if (bt >= 20) {
        const half = measure(g.name, 12, 600) / 2 + 4;
        const tx = Math.max(x0 + half, Math.min(x1 - half, x(bi)));
        k.fg.push({ t: 'g', fade: true, dl: 600, series: g.key, children: [{ t: 'text', x: r2(tx), y: r2((y(L[j]![bi]![0]) + y(L[j]![bi]![1])) / 2 + 4), s: g.name, anchor: 'middle', kind: 'cat', strong: true, halo: true }] });
      }
    });
    G.forEach((g, j) => {
      W.forEach((wk, i) => {
        const yt = y(L[j]![i]![1]);
        const yb = y(L[j]![i]![0]);
        const rows: ChartTipRow[] = G.map((q, kk) => sw(q.tone, q.name, `${q.values[i]!.toFixed(1)}M h`, kk === j)).reverse();
        rows.push({ label: 'Total', value: `${G.reduce((a, q) => a + q.values[i]!, 0).toFixed(1)}M h` });
        const m = k.mark(g.key, { title: `Week of ${fD(wk)} ${wk.getUTCFullYear()}`, rows });
        m.x = x(i);
        m.y = (yt + yb) / 2;
      });
    });
    k.pick = (px, py) => {
      if (px < x0 - 10 || px > x1 + 10 || py < mt - 20 || py > h - mb + 10) return -1;
      const i = Math.max(0, Math.min(N - 1, Math.round(x.inv(px))));
      let bj = 0;
      let bd = Infinity;
      G.forEach((_g, j) => {
        const yt = y(L[j]![i]![1]);
        const yb = y(L[j]![i]![0]);
        const dd = py < yt ? yt - py : py > yb ? py - yb : 0;
        if (dd < bd) {
          bd = dd;
          bj = j;
        }
      });
      return bj * N + i;
    };
    k.crosshair = { top: mt, bottom: h - mb };
    k.columns = N;
    k.start = (G.length - 1) * N + 30;
    k.dim = true;
  },
};

/* ---------- forecast band ---------- */
export interface ForecastPoint {
  v: number;
  l80: number;
  h80: number;
  l95: number;
  h95: number;
}
export interface ForecastData {
  caption: string;
  /** First day of each month, actual then forecast (ISO). */
  months: string[];
  /** Actual values, in $k. */
  actual: number[];
  /** The forecast from the last actual month (its first point) onward, in $k. */
  forecast: ForecastPoint[];
  /** A goal to land on, in $k: a dotted rule across the plot. */
  target?: { value: number; label: string } | undefined;
}
function forecastDemo(): ForecastData {
  const r = rng(41);
  const NA = 22;
  const NF = 6;
  const actual = Array.from({ length: NA }, (_, i) => Math.round(208 * 1.04 ** i * (1 + gauss(r) * 0.018)));
  const last = actual[NA - 1]!;
  const forecast = Array.from({ length: NF + 1 }, (_, kk) => {
    const v = last * 1.034 ** kk;
    const sd = v * 0.03 * Math.sqrt(kk);
    return { v, l80: v - 1.28 * sd, h80: v + 1.28 * sd, l95: v - 1.96 * sd, h95: v + 1.96 * sd };
  });
  const m0 = day(2025, 0, 1);
  return { caption: 'Monthly recurring revenue, Jan 2025 to Oct 2026, with a forecast to Apr 2027', months: Array.from({ length: NA + NF }, (_, i) => iso(addM(m0, i))), actual, forecast };
}
const forecastRange = (a: number, b: number) => `${money(a)}–${money(b)}`;
export const forecast: ChartSpec<ForecastData> = {
  id: 'forecast',
  name: 'Forecast band',
  use: 'Use it for projecting a series forward and being honest about how sure you are.',
  accent: 'blue',
  summary: 'Monthly recurring revenue. Actual from Jan 2025 to Oct 2026 grows from $210k to $476k; the forecast reaches $582k by Apr 2027, with a 95% interval of $498k to $666k.',
  height: aspect(0.625),
  demo: forecastDemo(),
  legend: (_v, d) => [
    { key: 'act', label: 'Actual', tone: 'acc', texture: 'line' },
    { key: 'fc', label: 'Forecast', tone: 'acc', texture: 'dash' },
    { key: 'b80', label: '80% interval', tone: 'acc', texture: 'hatch' },
    { key: 'b95', label: '95% interval', tone: 'acc', texture: 'hatch' },
    ...(d.target ? [{ label: d.target.label, tone: 'ink' as const, texture: 'target' as const }] : []),
  ],
  table: (d) => ({
    caption: d.caption,
    columns: ['Month', 'Actual', 'Forecast', '80% low', '80% high', '95% low', '95% high'],
    rows: d.months.map((m, i) => {
      const NA = d.actual.length;
      if (i < NA) return [fM(parse(m)), money(d.actual[i]!), '', '', '', '', ''];
      const f = d.forecast[i - NA + 1]!;
      return [fM(parse(m)), '', money(f.v), money(f.l80), money(f.h80), money(f.l95), money(f.h95)];
    }),
  }),
  build(k, { data: d, h, w }) {
    const A = d.actual;
    const F = d.forecast;
    const NA = A.length;
    const NF = F.length - 1;
    const M = d.months.map(parse);
    const mt = 22;
    const mb = 26;
    const nt = niceApproved(0, Math.max(F[NF]!.h95, d.target ? d.target.value * 1.06 : 0), tcount(h - mt - mb));
    const f = k.vframe({ max: nt.hi, fmt: (v) => ab(v * 1000, '$'), top: mt, bottom: mb, right: 14, ticks: nt });
    const x = lin(0, NA + NF - 1, f.x0, f.x1);
    k.xLabels(M.map((dd, i) => ({ x: x(i), s: fMs(dd) })), h - 6, w);
    const fx = (kk: number) => x(NA - 1 + kk);
    k.bg.push({ t: 'path', d: areaD(F.map((p, kk) => [fx(kk), f.y(p.h95)]), F.map((p, kk) => [fx(kk), f.y(p.l95)])), fill: k.hatch('acc', 7, 1, 0.08, { op: 0.45 }), fade: true, dl: 450, series: 'b95' });
    k.bg.push({ t: 'path', d: areaD(F.map((p, kk) => [fx(kk), f.y(p.h80)]), F.map((p, kk) => [fx(kk), f.y(p.l80)])), fill: k.hatch('acc', 5, 1.4, 0.08), fade: true, dl: 450, series: 'b80' });
    if (d.target) k.rule(f.y(d.target.value), f.x0, f.x1, `${d.target.label} ${money(d.target.value)}`, { dl: 500 });
    const tx = Math.round(fx(0));
    const tg: ChartNode[] = [];
    k.line(tg, tx, mt - 8, tx, h - mb, 'drop');
    k.text(tg, tx - 6, mt - 10, 'Actual', { anchor: 'end' });
    k.text(tg, tx + 6, mt - 10, 'Forecast');
    k.fg.push({ t: 'g', children: tg, fade: true, dl: 300 });
    const pa: P[] = A.map((v, i) => [x(i), f.y(v)]);
    k.bg.push({ t: 'path', d: curveD(pa), stroke: 'acc', sw: 2, draw: true, series: 'act' });
    k.bg.push({ t: 'path', d: curveD(F.map((p, kk) => [fx(kk), f.y(p.v)])), stroke: 'acc', sw: 2, dash: '2 5', fade: true, dl: 600, series: 'fc' });
    const last = A[NA - 1]!;
    k.latest(pa[NA - 1]![0], pa[NA - 1]![1], { drop: false, label: money(last), sub: fMs(M[NA - 1]!) + (M[NA - 1]!.getUTCMonth() === 0 ? '' : ` ${M[NA - 1]!.getUTCFullYear()}`), lx: pa[NA - 1]![0] - 10, ly: pa[NA - 1]![1] - 26, series: 'act' });
    M.forEach((dd, i) => {
      if (i < NA) {
        const m = k.mark('act', { title: fM(dd), rows: [sw('acc', 'Actual MRR', money(A[i]!))] });
        m.x = x(i);
        m.y = f.y(A[i]!);
        m.dots = [{ x: x(i), y: f.y(A[i]!), tone: 'acc' }];
        return;
      }
      const p = F[i - NA + 1]!;
      const m = k.mark('fc', { title: `${fM(dd)} (forecast)`, rows: [sw('acc', 'Forecast', money(p.v)), { label: '80% interval', value: forecastRange(p.l80, p.h80) }, { label: '95% interval', value: forecastRange(p.l95, p.h95) }] });
      m.x = x(i);
      m.y = f.y(p.v);
      m.dots = [{ x: x(i), y: f.y(p.v), tone: 'acc', hollow: true }];
    });
    k.pick = nearestX(k.marks, { x0: f.x0, x1: f.x1, top: mt, bottom: h - mb });
    k.crosshair = { top: mt, bottom: h - mb };
    k.start = NA - 1;
  },
};

/* ---------- combo bar and line ---------- */
export interface ComboData {
  caption: string;
  /** First day of each month (ISO). */
  months: string[];
  /** Revenue per month, in $k (bars, left axis). */
  revenue: number[];
  /** Conversion rate per month, in % (line, right axis). */
  rate: number[];
}
function comboDemo(): ComboData {
  const m0 = day(2025, 10, 1);
  return {
    caption: 'Revenue and conversion rate by month, Nov 2025 to Oct 2026',
    months: Array.from({ length: 12 }, (_, i) => iso(addM(m0, i))),
    revenue: [312, 298, 341, 356, 372, 365, 398, 421, 409, 447, 472, 516],
    rate: [2.4, 2.2, 2.6, 2.7, 2.9, 2.8, 3.0, 3.1, 2.9, 3.2, 3.3, 3.5],
  };
}
export const combo: ChartSpec<ComboData> = {
  id: 'combo',
  name: 'Combo bar and line',
  use: 'Use it for a volume and a rate that move together; each has its own labelled axis.',
  accent: 'blue',
  summary: 'Combined bar and line chart, Nov 2025 to Oct 2026. Bars show monthly revenue on the left axis, from $312k to $516k; the line shows conversion rate on the right axis, from 2.4% to 3.5%.',
  height: aspect(0.625),
  demo: comboDemo(),
  legend: () => [
    { key: 'rev', label: 'Revenue, $ (left axis)', tone: 't3', texture: 'tick' },
    { key: 'conv', label: 'Conversion rate, % (right axis)', tone: 'ink', texture: 'line' },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Month', 'Revenue', 'Conversion rate'], rows: d.months.map((m, i) => [fM(parse(m)), money(d.revenue[i]!), `${d.rate[i]!.toFixed(1)}%`]) }),
  build(k, { data: d, h, w }) {
    const REV = d.revenue;
    const CONV = d.rate;
    const M = d.months.map(parse);
    const N = M.length;
    const mt = 40;
    const mb = 26;
    const nt = niceApproved(0, Math.max(...REV), tcount(h - mt - mb));
    const n = nt.t.length - 1;
    const cmax = Math.max(...CONV);
    const step = [0.1, 0.2, 0.25, 0.5, 1, 2, 5].find((s) => s * n >= cmax * 1.02) ?? 1;
    const rl = nt.t.map((_v, i) => `${fmtTrim((i * step).toFixed(2))}%`);
    const gut = Math.ceil(Math.max(...rl.map((s) => measure(s)))) + 14;
    const f = k.vframe({ max: nt.hi, fmt: (v) => ab(v * 1000, '$'), top: mt, bottom: mb, right: gut, ticks: nt });
    const y2 = lin(0, step * n, f.yb, mt);
    nt.t.forEach((v, i) => k.text(k.bg, f.x1 + 10, Math.round(f.y(v)) + 4, rl[i]!));
    const bw = (f.x1 - f.x0) / N;
    const bwid = Math.min(28, bw * 0.56);
    const cx = (i: number) => f.x0 + bw * (i + 0.5);
    k.xLabels(M.map((dd, i) => ({ x: cx(i), s: fMs(dd) })), h - 6, w);
    const lp: P[] = CONV.map((v, i) => [cx(i), y2(v)]);
    k.bg.push({ t: 'path', d: curveD(lp), stroke: 'ink', sw: 2, draw: true, dl: 350, series: 'conv' });
    const gp = bwid > 22 ? 3 : 2;
    const L = N - 1;
    const dots: ChartNode[] = [];
    lp.forEach((p, i) => k.circle(dots, p[0], p[1], i === L ? 3.5 : 2, 'ink', { ring: true }));
    k.text(dots, lp[L]![0] - 10, lp[L]![1] - 10, `${CONV[L]!.toFixed(1)}%`, { anchor: 'end', kind: 'vl', strong: true, halo: true });
    k.fg.push({ t: 'g', children: dots, fade: true, dl: 700, series: 'conv' });
    REV.forEach((v, i) => {
      const m = k.mark('rev', { title: fM(M[i]!), rows: [sw(i === L ? 'acc' : 't3', 'Revenue', money(v)), sw('ink', 'Conversion rate', `${CONV[i]!.toFixed(1)}%`)] }, [cx(i) - bw / 2, mt, bw, f.yb - mt]);
      k.ticks(m.nodes, cx(i) - bwid / 2, f.y(v), cx(i) + bwid / 2, f.yb, i === L ? 'acc' : 't3', { tw: 2, gap: gp, grow: 'y', dl: () => i * 30, series: 'rev' });
      m.x = cx(i);
      m.y = Math.min(f.y(v), lp[i]![1]);
      m.dots = [{ x: lp[i]![0], y: lp[i]![1], tone: 'ink' }];
    });
    k.callout(cx(L), 13, f.y(REV[L]!), money(REV[L]!), 'Oct revenue', { noDot: true, half: bwid / 2, series: 'rev' });
    k.start = L;
  },
};

/* ---------- candlestick and OHLC ---------- */
export interface CandleDay {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
}
export interface CandleData {
  caption: string;
  symbol: string;
  days: CandleDay[];
}
function candleDemo(): CandleData {
  const r = rng(97);
  const days: CandleDay[] = [];
  let d = day(2026, 7, 31);
  let c = 138.4;
  while (days.length < 44) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) {
      const o = +(c + gauss(r) * 0.9).toFixed(2);
      const cl = +(o + gauss(r) * 2.3 + 0.12).toFixed(2);
      const hi = +(Math.max(o, cl) + Math.abs(gauss(r)) * 1.3 + 0.15).toFixed(2);
      const lo = +(Math.min(o, cl) - Math.abs(gauss(r)) * 1.3 - 0.15).toFixed(2);
      days.push({ date: iso(d), open: o, high: hi, low: lo, close: cl });
      c = cl;
    }
    d = addD(d, 1);
  }
  return { caption: 'ORVN daily share price, open, high, low and close', symbol: 'ORVN', days };
}
const usd = (v: number) => `$${v.toFixed(2)}`;
export const candle: ChartSpec<CandleData> = {
  id: 'candle',
  name: 'Candlestick',
  use: 'Use it for daily price ranges: open, high, low and close for each session.',
  accent: 'green',
  variants: [['candle', 'Candlestick'], ['ohlc', 'OHLC']],
  summary: 'ORVN daily share price over 44 trading sessions, 31 Aug to 29 Oct 2026, between $134.00 and $150.87, closing at $144.31. Days that closed higher are hollow, days that closed lower are filled.',
  height: aspect(0.625),
  demo: candleDemo(),
  legend: () => [
    { key: 'up', label: 'Closed higher (hollow)', tone: 'acc', texture: 'ring' },
    { key: 'down', label: 'Closed lower (filled)', tone: 'red', texture: 'solid' },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Date', 'Open', 'High', 'Low', 'Close'], rows: d.days.map((p) => [fD(parse(p.date)), usd(p.open), usd(p.high), usd(p.low), usd(p.close)]) }),
  build(k, { data: d, h, w, variant }) {
    const D = d.days.map((p) => ({ ...p, d: parse(p.date) }));
    const N = D.length;
    const mt = 34;
    const mb = 26;
    const lo = Math.min(...D.map((p) => p.low));
    const hi = Math.max(...D.map((p) => p.high));
    const nt = niceApproved(lo - 0.5, hi + 0.5, tcount(h - mt - mb));
    const f = k.vframe({ max: nt.hi, fmt: (v) => `$${v}`, top: mt, bottom: mb, right: 10, ticks: nt });
    const y = f.y;
    const bw = (f.x1 - f.x0) / N;
    const cx = (i: number) => f.x0 + bw * (i + 0.5);
    const body = Math.max(3, Math.min(12, bw * 0.72));
    const tick = Math.max(2, Math.min(6, bw * 0.34));
    const ohlc = variant === 'ohlc';
    k.xLabels(D.map((p, i) => ({ p, i })).filter((o) => o.p.d.getUTCDay() === 1).map((o) => ({ x: cx(o.i), s: fD(o.p.d) })), h - 6, w);
    D.forEach((p, i) => {
      const up = p.close >= p.open;
      const tone: ChartTone = up ? 'acc' : 'red';
      const series = up ? 'up' : 'down';
      const X = Math.round(cx(i)) + 0.5;
      const bwx = Math.max(body, 8);
      const prev = i ? D[i - 1]!.close : p.open;
      const dd = p.close - prev;
      const m = k.mark(series, {
        title: `${fDW(p.d)} ${p.d.getUTCFullYear()}`,
        rows: [
          { label: 'Open', value: usd(p.open) },
          { label: 'High', value: usd(p.high) },
          { label: 'Low', value: usd(p.low) },
          sw(tone, 'Close', usd(p.close)),
          { label: 'Day change', value: `${signed(dd, 2)} (${signed((dd / prev) * 100, 1)}%)` },
        ],
      }, [cx(i) - bwx / 2, mt, bwx, f.yb - mt]);
      const dl = Math.round(i * 12);
      if (!ohlc) {
        const wt = y(Math.max(p.open, p.close));
        const wb = y(Math.min(p.open, p.close));
        m.nodes.push({ t: 'path', d: `M${X},${r2(y(p.high))}V${r2(wt)}M${X},${r2(wb)}V${r2(y(p.low))}`, stroke: 't3', sw: 1.5, fade: true, dl, series });
        const bh = Math.max(1.5, Math.abs(y(p.open) - y(p.close)));
        const inset = up ? 0.75 : 0;
        const bx0 = X - body / 2 + inset;
        const by0 = wt + inset;
        const rr = Math.min(2.5, body / 3);
        const path = barPath(bx0, by0, bx0 + Math.max(1, body - inset * 2), by0 + Math.max(1, bh - inset * 2), 'a', rr);
        m.nodes.push(up ? { t: 'path', d: path, stroke: 'acc', sw: 1.5, fade: true, dl, series } : { t: 'path', d: path, fill: 'red', fade: true, dl, series });
      } else {
        m.nodes.push({ t: 'line', x1: X, y1: r2(y(p.high)), x2: X, y2: r2(y(p.low)), kind: 'plain', stroke: tone, sw: 1.5, fade: true, dl, series });
        m.nodes.push({ t: 'line', x1: X - tick, y1: r2(y(p.open)), x2: X, y2: r2(y(p.open)), kind: 'plain', stroke: tone, sw: 1.5, fade: true, dl, series });
        m.nodes.push({ t: 'line', x1: X, y1: r2(y(p.close)), x2: X + tick, y2: r2(y(p.close)), kind: 'plain', stroke: tone, sw: 1.5, fade: true, dl, series });
      }
      m.x = cx(i);
      m.y = y(p.high);
    });
    const Lp = D[N - 1]!;
    const lx = cx(N - 1);
    const lt: ChartTone = Lp.close >= Lp.open ? 'acc' : 'red';
    const lb: ChartNode[] = [];
    k.line(lb, f.x0, y(Lp.close), lx - body / 2 - 3, y(Lp.close), 'drop');
    k.text(lb, lx - 6, 13, usd(Lp.close), { anchor: 'end', kind: 'vlab' });
    k.text(lb, lx - 6, 27, `Close, ${fD(Lp.d)}`, { anchor: 'end' });
    k.line(lb, lx, 4, lx, y(Lp.high) - 4, 'dropAcc', { stroke: lt });
    k.fg.push({ t: 'g', children: lb, fade: true, dl: 700 });
    k.pick = nearestX(k.marks, { x0: f.x0, x1: f.x1, top: mt, bottom: h - mb });
    k.crosshair = { top: mt, bottom: h - mb };
    k.start = N - 1;
  },
};

/* ---------- sparklines ---------- */
export interface SparkRow {
  key: string;
  kind: 'line' | 'bar' | 'winloss';
  label: string;
  sub: string;
  /** Appended to a value ("ms"). */
  unit?: string | undefined;
  /** Win and loss rows: the point name ("Sprint") and the number of the first point. */
  point?: string | undefined;
  from?: number | undefined;
  /** Values, oldest first; win and loss rows use 1 for met and −1 for missed. */
  values: number[];
}
export interface SparkData {
  caption: string;
  /** The day of the last point (ISO). */
  end: string;
  rows: SparkRow[];
}
function sparkDemo(): SparkData {
  const r = rng(55);
  const end = day(2026, 9, 29);
  const mk = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
  return {
    caption: 'Six metrics, latest value and trend',
    end: iso(end),
    rows: [
      { key: 'signups', kind: 'line', label: 'Signups', sub: 'Daily, last 30 days', values: mk(30, (i) => Math.round(900 + i * 11 + Math.sin(i / 2.2) * 90 + gauss(r) * 60)) },
      { key: 'response', kind: 'line', label: 'Median response', sub: 'Milliseconds, 30 days', unit: ' ms', values: mk(30, (i) => Math.round(230 - i * 1.6 + (i === 17 ? 64 : 0) + gauss(r) * 9)) },
      { key: 'deploys', kind: 'bar', label: 'Deploys', sub: 'Per day, last 21 days', values: mk(21, (i) => { const wd = addD(end, i - 20).getUTCDay(); return wd === 0 || wd === 6 ? Math.round(1 + r() * 2) : Math.round(6 + r() * 7); }) },
      { key: 'tickets', kind: 'bar', label: 'Support tickets', sub: 'Per day, last 21 days', values: mk(21, (i) => Math.round(64 - i * 1.1 + gauss(r) * 7 + (i === 20 ? 9 : 0))) },
      { key: 'sprints', kind: 'winloss', label: 'Sprint goals', sub: 'Met or missed, 16 sprints', point: 'Sprint', from: 28, values: [1, 1, -1, 1, 1, 1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1] },
      { key: 'slo', kind: 'winloss', label: 'Uptime SLO', sub: 'Weekly, last 20 weeks', point: 'Week', from: 24, values: [1, 1, 1, 1, -1, 1, 1, 1, 1, 1, 1, -1, 1, 1, 1, 1, 1, 1, -1, 1] },
    ],
  };
}
const SPARK_ROW = 52;
const sparkVal = (row: SparkRow, v: number) => (row.kind === 'winloss' ? (v > 0 ? 'Met' : 'Missed') : `${fmtInt(v)}${row.unit ?? ''}`);
export const spark: ChartSpec<SparkData> = {
  id: 'spark',
  name: 'Sparklines',
  use: 'Use it for a compact trend next to a number in a list, table or summary.',
  accent: 'blue',
  summary: 'Six sparklines: signups and median response time as lines, deploys and support tickets as bars, sprint goals and uptime SLO as win and loss bars. Each line and bar sparkline marks its latest and lowest value.',
  height: (_w, d) => d.rows.length * SPARK_ROW,
  demo: sparkDemo(),
  legend: () => [
    { label: 'Latest', tone: 'acc', texture: 'solid' },
    { label: 'Lowest', tone: 't3', texture: 'ring' },
    { label: 'Met', tone: 'acc', texture: 'tick' },
    { label: 'Missed', tone: 't3', texture: 'tick' },
  ],
  table: (d) => ({
    caption: d.caption,
    columns: ['Metric', 'Latest', 'Lowest', 'Series'],
    rows: d.rows.map((row) => row.kind === 'winloss'
      ? [row.label, sparkVal(row, row.values[row.values.length - 1]!), '', row.values.map((v) => (v > 0 ? 'met' : 'missed')).join(', ')]
      : [row.label, sparkVal(row, row.values[row.values.length - 1]!), sparkVal(row, Math.min(...row.values)), row.values.join(', ')]),
  }),
  build(k, { data: d, w }) {
    const end = parse(d.end);
    const RH = SPARK_ROW;
    const labW = Math.max(100, Math.min(170, w * 0.34));
    const valW = Math.max(56, Math.min(76, w * 0.16));
    const sx0 = labW + 10;
    const sx1 = w - valW - 12;
    const rowOf: number[] = [];
    d.rows.forEach((row, ri) => {
      const t = ri * RH;
      const n = row.values.length;
      const y0 = t + 12;
      const y1 = t + RH - 12;
      if (ri) k.line(k.bg, 0, t + 0.5, w, t + 0.5, 'base');
      k.text(k.bg, 0, t + 22, row.label, { kind: 'ttl' });
      let sub = row.sub;
      while (measure(sub) > labW - 4 && sub.length > 4) sub = `${sub.slice(0, -2).trimEnd()}…`;
      k.text(k.bg, 0, t + 38, sub);
      const point = (j: number) => (row.kind === 'winloss' ? `${row.point} ${(row.from ?? 0) + j}` : fDW(addD(end, j - (n - 1))));
      const hg = row.key;
      const addMark = (j: number, x: number, yy: number, tone: ChartTone, nodes?: (m: ChartMark) => void, box?: [number, number, number, number]) => {
        const m = k.mark(row.key, { title: row.label, rows: [sw(tone, point(j), sparkVal(row, row.values[j]!))] }, box);
        m.hg = hg;
        m.x = x;
        m.y = yy;
        nodes?.(m);
        rowOf.push(ri);
        return m;
      };
      const vals = row.values;
      const lo = Math.min(...vals);
      const latestTxt = sparkVal(row, vals[n - 1]!);
      if (row.kind === 'line') {
        const hi = Math.max(...vals);
        const x = lin(0, n - 1, sx0 + 4, sx1 - 4);
        const y = lin(lo, hi, y1, y0);
        const pts: P[] = vals.map((v, i) => [x(i), y(v)]);
        k.bg.push({ t: 'path', d: sparkPath(pts), stroke: 'acc', sw: 1.5, draw: true, dl: ri * 60 });
        const mg: ChartNode[] = [];
        const im = vals.indexOf(lo);
        k.circle(mg, pts[im]![0], pts[im]![1], 3, 'card', { outline: 't3' });
        k.circle(mg, pts[n - 1]![0], pts[n - 1]![1], 6, 'acc', { halo: true });
        k.circle(mg, pts[n - 1]![0], pts[n - 1]![1], 2.75, 'acc');
        k.fg.push({ t: 'g', children: mg, fade: true, dl: 400 + ri * 60 });
        vals.forEach((_v, j) => {
          const m = addMark(j, pts[j]![0], pts[j]![1], 'acc');
          m.dots = [{ x: pts[j]![0], y: pts[j]![1], tone: 'acc' }];
        });
        k.text(k.bg, w, t + 22, latestTxt, { anchor: 'end', kind: 'cat', strong: true });
        k.text(k.bg, w, t + 38, `Low ${sparkVal(row, lo)}`, { anchor: 'end' });
      } else if (row.kind === 'bar') {
        const hi = Math.max(...vals);
        const bw = (sx1 - sx0) / n;
        const tk = Math.min(3, Math.max(1.5, bw * 0.3));
        const y = lin(0, hi, y1, y0 + 6);
        vals.forEach((v, j) => {
          const cxx = sx0 + j * bw + 1 + Math.max(1, bw - 2) / 2;
          const by = y(v);
          const tone: ChartTone = j === n - 1 ? 'acc' : 't3';
          addMark(j, cxx, by, tone, (m) => {
            m.nodes.push({ t: 'rect', x: r2(cxx - tk / 2), y: r2(by), w: tk, h: r2(Math.max(tk, y1 - by)), r: tk / 2, fill: tone, grow: 'y', dl: Math.round(ri * 60 + j * 15), series: row.key });
          }, [cxx - 4, by, 8, y1 - by]);
        });
        const im = vals.indexOf(lo);
        const mg: ChartNode[] = [];
        k.circle(mg, sx0 + im * bw + 1 + Math.max(1, bw - 2) / 2, y(lo) - 6, 2.5, 'card', { outline: 't3' });
        k.fg.push({ t: 'g', children: mg, fade: true, dl: 400 + ri * 60 });
        k.text(k.bg, w, t + 22, latestTxt, { anchor: 'end', kind: 'cat', strong: true });
        k.text(k.bg, w, t + 38, `Low ${sparkVal(row, lo)}`, { anchor: 'end' });
      } else {
        const bw = (sx1 - sx0) / n;
        const mid = (y0 + y1) / 2;
        const bh = (y1 - y0) / 2 - 1;
        const tk = Math.min(4, Math.max(2, bw * 0.34));
        k.line(k.bg, sx0, mid + 0.5, sx1, mid + 0.5, 'base');
        vals.forEach((v, j) => {
          const cxx = sx0 + j * bw + 1 + Math.max(1, bw - 2) / 2;
          const upv = v > 0;
          const tone: ChartTone = upv ? 'acc' : 't3';
          addMark(j, cxx, upv ? mid - bh : mid + 1, tone, (m) => {
            m.nodes.push({ t: 'rect', x: r2(cxx - tk / 2), y: r2(upv ? mid - bh : mid + 2), w: tk, h: r2(upv ? bh - 1 : bh - 2), r: tk / 2, fill: tone, grow: upv ? 'y' : 'yneg', dl: Math.round(ri * 60 + j * 15), series: row.key });
          }, [cxx - 4, mid - bh, 8, bh * 2]);
        });
        const wn = vals.filter((v) => v > 0).length;
        k.text(k.bg, w, t + 22, `${wn} of ${n}`, { anchor: 'end', kind: 'cat', strong: true });
        k.text(k.bg, w, t + 38, `${Math.round((wn / n) * 100)}% met`, { anchor: 'end' });
      }
    });
    const marks = k.marks;
    k.pick = (px, py) => {
      const ri = Math.floor(py / RH);
      if (ri < 0 || ri >= d.rows.length || px < sx0 - 10 || px > sx1 + 10) return -1;
      let bi = -1;
      let bd = Infinity;
      marks.forEach((m, i) => {
        if (rowOf[i] !== ri) return;
        const dd = Math.abs(m.x! - px);
        if (dd < bd) {
          bd = dd;
          bi = i;
        }
      });
      return bi;
    };
    k.start = d.rows[0]!.values.length - 1;
  },
};

/* ---------- slope ---------- */
export interface SlopeData {
  caption: string;
  from: string;
  to: string;
  measure: string;
  items: { label: string; a: number; b: number }[];
}
function slopeDemo(): SlopeData {
  const items = ([['Chat', 78, 86], ['Email', 71, 69], ['Phone', 82, 74], ['Community', 64, 72], ['In-app', 69, 81], ['Help centre', 58, 63]] as const).map(([label, a, b]) => ({ label, a, b }));
  return { caption: 'Customer satisfaction by support channel, Q1 and Q3 2026', from: 'Q1 2026', to: 'Q3 2026', measure: 'Satisfaction', items };
}
export const slope: ChartSpec<SlopeData> = {
  id: 'slope',
  name: 'Slope chart',
  use: 'Use it for before and after between two periods: who rose, who fell and by how much.',
  accent: 'blue',
  summary: 'Customer satisfaction by support channel, Q1 versus Q3 2026. Four channels improved, led by in-app (69 to 81); phone fell from 82 to 74 and email from 71 to 69.',
  height: aspect(11 / 16),
  demo: slopeDemo(),
  legend: () => [
    { key: 'up', label: 'Improved', tone: 'acc', texture: 'line' },
    { key: 'down', label: 'Declined', tone: 't3', texture: 'dash' },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Channel', d.from, d.to, 'Change'], rows: d.items.map((c) => [c.label, String(c.a), String(c.b), signed(c.b - c.a)]) }),
  build(k, { data: d, h, w }) {
    const C = d.items.map((c) => ({ ...c, up: c.b >= c.a }));
    const mt = 28;
    const mb = 14;
    const lw = Math.max(...C.map((c) => measure(`${c.label}  00`, 12, 500))) + 14;
    const xa = lw;
    const xb = w - lw;
    const all = C.flatMap((c) => [c.a, c.b]);
    const y = lin(Math.min(...all) - 2, Math.max(...all) + 2, h - mb, mt);
    k.text(k.bg, xa, 12, d.from, { anchor: 'middle' });
    k.text(k.bg, xb, 12, d.to, { anchor: 'middle' });
    k.line(k.bg, xa + 0.5, mt - 8, xa + 0.5, h - mb + 4, 'base');
    k.line(k.bg, xb + 0.5, mt - 8, xb + 0.5, h - mb + 4, 'base');
    const Ls = spread(C.map((c, i) => ({ j: i, y: y(c.a) })), 16, mt - 6, h - mb + 4);
    const Rs = spread(C.map((c, i) => ({ j: i, y: y(c.b) })), 16, mt - 6, h - mb + 4);
    const order = C.map((_c, i) => i).sort((p, q) => C[q]!.b - C[p]!.b);
    order.forEach((i, rank) => {
      const c = C[i]!;
      const tone: ChartTone = c.up ? 'acc' : 't3';
      const series = c.up ? 'up' : 'down';
      const dv = c.b - c.a;
      const m = k.mark(series, { title: c.label, rows: [sw(tone, d.from, String(c.a)), sw(tone, d.to, String(c.b)), { label: 'Change', value: `${signed(dv)} pts` }] });
      m.x = (xa + xb) / 2;
      m.y = (y(c.a) + y(c.b)) / 2;
      m.dots = [{ x: xa, y: y(c.a), tone }, { x: xb, y: y(c.b), tone }];
      const line = `M${xa},${r2(y(c.a))}L${xb},${r2(y(c.b))}`;
      if (c.up) m.nodes.push({ t: 'path', d: line, stroke: 'acc', sw: 2, draw: true, dl: rank * 60, series });
      else m.nodes.push({ t: 'path', d: line, stroke: 't3', sw: 2, dash: '.5 4.5', fade: true, dl: 200 + rank * 60, series });
      const dg: ChartNode[] = [];
      k.circle(dg, xa, y(c.a), 3.5, 'card', { outline: tone });
      if (c.up) k.circle(dg, xb, y(c.b), 7, 'acc', { halo: true });
      k.circle(dg, xb, y(c.b), 3.5, c.up ? 'acc' : 'ink');
      const ly = Ls.find((o) => o.j === i)!.y + 4;
      const ry = Rs.find((o) => o.j === i)!.y + 4;
      k.text(dg, xa - 12, ly, String(c.a), { anchor: 'end', kind: 'cat', strong: true });
      k.text(dg, xa - 12 - measure(String(c.a), 12, 600) - 6, ly, c.label, { anchor: 'end', kind: 'cat' });
      k.text(dg, xb + 12, ry, String(c.b), { kind: 'cat', strong: true });
      k.text(dg, xb + 12 + measure(String(c.b), 12, 600) + 6, ry, c.label, { kind: 'cat' });
      m.nodes.push({ t: 'g', children: dg, fade: true, dl: 300 + rank * 60, series });
    });
    k.pick = (px, py) => {
      if (py < mt - 16 || py > h - mb + 12 || px < xa - lw || px > xb + lw) return -1;
      const t = Math.max(0, Math.min(1, (px - xa) / (xb - xa)));
      let bi = -1;
      let bd = 24;
      order.forEach((ci, mi) => {
        const c = C[ci]!;
        const dd = Math.abs(y(c.a) + (y(c.b) - y(c.a)) * t - py);
        if (dd < bd) {
          bd = dd;
          bi = mi;
        }
      });
      return bi;
    };
    k.dim = true;
    k.start = 0;
  },
};

/* ---------- bump ---------- */
export interface BumpData {
  caption: string;
  /** First day of each month (ISO). */
  months: string[];
  series: { key: string; name: string; /** Rank each month, 1 is best. */ ranks: number[]; lead?: boolean | undefined }[];
}
function bumpDemo(): BumpData {
  const m0 = day(2026, 2, 1);
  return {
    caption: 'Monthly store rank of five budgeting apps, Mar to Oct 2026',
    months: Array.from({ length: 8 }, (_, i) => iso(addM(m0, i))),
    series: [
      { key: 'ledgerly', name: 'Ledgerly', ranks: [1, 1, 2, 2, 3, 3, 2, 2] },
      { key: 'pinecone', name: 'Pinecone', ranks: [2, 3, 3, 4, 4, 5, 5, 4] },
      { key: 'moneta', name: 'Moneta', ranks: [3, 2, 1, 1, 1, 1, 1, 1], lead: true },
      { key: 'tallyho', name: 'Tallyho', ranks: [4, 4, 5, 3, 2, 2, 3, 3] },
      { key: 'brightpot', name: 'Brightpot', ranks: [5, 5, 4, 5, 5, 4, 4, 5] },
    ],
  };
}
export const bump: ChartSpec<BumpData> = {
  id: 'bump',
  name: 'Bump chart',
  use: 'Use it for rank over time, when position matters more than the value behind it.',
  accent: 'orange',
  summary: 'Bump chart of the top five budgeting apps by monthly store rank, March to October 2026. Moneta climbs from 3rd to 1st in May and holds it; Ledgerly slips from 1st to 2nd; Tallyho rises from 5th to 2nd by July.',
  height: aspect(0.625),
  demo: bumpDemo(),
  table: (d) => ({ caption: d.caption, columns: ['App', ...d.months.map((m) => MON[parse(m).getUTCMonth()]!)], rows: d.series.map((s) => [s.name, ...s.ranks.map(ord)]) }),
  build(k, { data: d, h, w }) {
    const A = d.series;
    const M = d.months.map(parse);
    const N = M.length;
    const ranks = A.length;
    const mt = 14;
    const mb = 28;
    const lw = Math.max(...A.map((a) => measure(a.name, 12, 600)));
    const x0 = measure('5th') + 18;
    const x1 = w - lw - 24;
    const x = lin(0, N - 1, x0 + 6, x1);
    const y = lin(1, ranks, mt, h - mb - 6);
    for (let r = 1; r <= ranks; r++) {
      const yy = Math.round(y(r)) + 0.5;
      k.line(k.bg, x0, yy, x1, yy, 'grid');
      k.text(k.bg, x0 - 8, yy + 4, ord(r), { anchor: 'end' });
    }
    k.xLabels(M.map((dd, i) => ({ x: x(i), s: MON[dd.getUTCMonth()]! })), h - 6, x1 + 10);
    [...A].sort((p, q) => (p.lead ? 1 : 0) - (q.lead ? 1 : 0)).forEach((a) => {
      const j = A.indexOf(a);
      const tone: ChartTone = a.lead ? 'acc' : 't3';
      let dd = `M${r2(x(0))},${r2(y(a.ranks[0]!))}`;
      for (let i = 1; i < N; i++) {
        const xm = (x(i - 1) + x(i)) / 2;
        dd += `C${r2(xm)},${r2(y(a.ranks[i - 1]!))} ${r2(xm)},${r2(y(a.ranks[i]!))} ${r2(x(i))},${r2(y(a.ranks[i]!))}`;
      }
      k.bg.push({ t: 'path', d: dd, stroke: tone, sw: a.lead ? 2.5 : 1.5, draw: true, dl: j * 70, series: a.key });
      const dg: ChartNode[] = [];
      a.ranks.forEach((rk, i) => (a.lead ? k.circle(dg, x(i), y(rk), 4, 'acc', { ring: true }) : k.circle(dg, x(i), y(rk), 3, 'card', { outline: 't3' })));
      if (a.lead) k.circle(dg, x(N - 1), y(a.ranks[N - 1]!), 8, 'acc', { halo: true });
      k.text(dg, x1 + 12, y(a.ranks[N - 1]!) + 4, a.name, { kind: a.lead ? 'cat' : 'tick', strong: !!a.lead });
      k.fg.push({ t: 'g', children: dg, fade: true, dl: 300 + j * 70, series: a.key });
    });
    A.forEach((a) => a.ranks.forEach((rk, i) => {
      const prev = i ? a.ranks[i - 1]! : rk;
      const dv = prev - rk;
      const rows: ChartTipRow[] = [sw(a.lead ? 'acc' : 't3', 'Rank', ord(rk))];
      if (i) rows.push({ label: `vs ${MON[M[i - 1]!.getUTCMonth()]}`, value: dv > 0 ? `Up ${dv}` : dv < 0 ? `Down ${-dv}` : 'No change' });
      const m = k.mark(a.key, { title: `${a.name}, ${fM(M[i]!)}`, rows });
      m.x = x(i);
      m.y = y(rk);
      m.dots = [{ x: x(i), y: y(rk), tone: a.lead ? 'acc' : 'ink' }];
    }));
    k.pick = (px, py) => {
      if (px < x0 - 16 || px > x1 + 16 || py < mt - 16 || py > h - mb + 16) return -1;
      let bi = -1;
      let bd = Infinity;
      k.marks.forEach((m, i) => {
        const dd = Math.hypot(m.x! - px, m.y! - py);
        if (dd < bd) {
          bd = dd;
          bi = i;
        }
      });
      return bi;
    };
    k.columns = N;
    k.start = (A.findIndex((a) => a.lead) + 1 || 1) * N - 1;
    k.dim = true;
  },
};

/* ---------- brush and zoom ---------- */
export interface BrushData {
  caption: string;
  measure: string;
  /** The day of the first hour (ISO). */
  start: string;
  /** One value per hour. */
  values: number[];
  /** Hours shown when the chart opens, counted back from the end. */
  open?: number | undefined;
}
function brushDemo(): BrushData {
  const r = rng(77);
  const N = 720;
  const s0 = day(2026, 9, 1);
  const values = Array.from({ length: N }, (_, i) => {
    const dd = addD(s0, Math.floor(i / 24));
    const wd = dd.getUTCDay();
    const hr = i % 24;
    const dayf = Math.exp(-((hr - 14) ** 2) / (2 * 4.2 ** 2));
    let v = (3800 + 10200 * dayf) * (wd === 0 || wd === 6 ? 0.68 : 1) * (1 + (i / N) * 0.18) + gauss(r) * 420;
    if (i >= 20 * 24 + 13 && i <= 20 * 24 + 16) v += [6000, 14500, 9000, 3000][i - (20 * 24 + 13)]!;
    if (i >= 8 * 24 + 2 && i <= 8 * 24 + 4) v *= 0.12;
    return Math.max(300, Math.round(v));
  });
  return { caption: 'Hourly API requests, October 2026', measure: 'Requests', start: iso(s0), values, open: 168 };
}
const OVERVIEW = 44;
export const brush: ChartSpec<BrushData> = {
  id: 'brush',
  name: 'Brush and zoom',
  use: 'Use it for long, dense series: pick a window on the overview to read it in detail.',
  accent: 'blue',
  summary: 'Line chart of hourly API requests with an overview of all of October 2026 below. Traffic follows a daily cycle peaking near 14k in the afternoon; a spike reaches 30k on 21 Oct and an outage drops traffic near zero early on 9 Oct.',
  height: aspect(11 / 16),
  demo: brushDemo(),
  table: (d) => {
    const s0 = parse(d.start);
    const days = Math.floor(d.values.length / 24);
    return {
      caption: `${d.caption}, daily totals`,
      columns: ['Day', d.measure, 'Peak hour'],
      rows: Array.from({ length: days }, (_, i) => {
        const v = d.values.slice(i * 24, i * 24 + 24);
        return [fD(addD(s0, i)), fmtInt(v.reduce((a, b) => a + b, 0)), fmtInt(Math.max(...v))];
      }),
    };
  },
  build(k, { data: d, h, window: win }) {
    const V = d.values;
    const N = V.length;
    const s0 = parse(d.start);
    const open = d.open ?? 168;
    const [a, b] = win ?? [N - open, N];
    const tD = (i: number) => addD(s0, Math.floor(i / 24));
    const tl = (i: number) => `${fDW(tD(i))}, ${pad(i % 24)}:00`;
    const mt = 34;
    const mb = OVERVIEW + 34;
    const i0 = Math.max(0, Math.floor(a));
    const i1 = Math.min(N - 1, Math.ceil(b));
    let mx = 0;
    for (let i = i0; i <= i1; i++) mx = Math.max(mx, V[i]!);
    const nt = niceApproved(0, mx * 1.04, tcount(h - mt - mb));
    const f = k.vframe({ max: nt.hi, fmt: (v) => ab(v), top: mt, bottom: mb, right: 10, ticks: nt });
    const x = lin(a, b, f.x0, f.x1);
    const span = b - a;
    const items: { x: number; s: string }[] = [];
    for (let i = Math.ceil(a); i <= Math.floor(b) && i < N; i++) {
      if (span > 72) {
        if (i % 24 === 0) items.push({ x: x(i), s: fD(tD(i)) });
      } else {
        const stp = span > 30 ? 6 : 3;
        if (i % stp === 0) items.push({ x: x(i), s: i % 24 === 0 ? fD(tD(i)) : `${pad(i % 24)}:00` });
      }
    }
    k.xLabels(items, h - mb + 18, k.W);
    const clip = k.clip(f.x0, 0, f.x1 - f.x0, h - mb + 1);
    const pts: P[] = [];
    for (let i = i0; i <= i1; i++) pts.push([x(i), f.y(V[i]!)]);
    if (pts.length > 1) k.bg.push({ t: 'path', d: sparkPath(pts), stroke: 'acc', sw: 2, clip, ...(win ? {} : { draw: true }) });
    // overview: one tick per 3px bucket (its peak); ticks inside the window take the accent
    const oy0 = h - OVERVIEW;
    const oy1 = h - 2;
    const ox = lin(0, N, f.x0, f.x1);
    const omax = Math.max(...V);
    const oy = lin(0, omax, oy1 - 3, oy0 + 15);
    k.bg.push({ t: 'path', d: barPath(f.x0, oy0, f.x1, oy1, 'a', 6), stroke: 't2', sw: 1 });
    const xa = ox(a);
    const xb = ox(b);
    const nb = Math.max(20, Math.floor((f.x1 - f.x0) / 3));
    const per = N / nb;
    for (let kk = 0; kk < nb; kk++) {
      const s_ = Math.floor(kk * per);
      const e_ = Math.min(N, Math.floor((kk + 1) * per));
      let m = 0;
      for (let i = s_; i < e_; i++) m = Math.max(m, V[i]!);
      const tx = f.x0 + ((kk + 0.5) * (f.x1 - f.x0)) / nb;
      const ty = Math.min(oy(m), oy1 - 3);
      k.bg.push({ t: 'rect', x: r2(tx - 0.75), y: r2(ty), w: 1.5, h: r2(oy1 - 3 - ty + 1.5), r: 0.75, fill: tx >= xa && tx <= xb ? 'acc' : 't2' });
    }
    k.bg.push({ t: 'path', d: barPath(xa + 0.5, oy0 + 0.5, Math.max(xa + 1.5, xb - 0.5), oy1 - 0.5, 'a', 5), stroke: 't3', sw: 1 });
    [xa, xb].forEach((hx) => {
      const dd = barPath(hx - 3, (oy0 + oy1) / 2 - 9, hx + 3, (oy0 + oy1) / 2 + 9, 'a', 3);
      k.bg.push({ t: 'path', d: dd, fill: 'card' });
      k.bg.push({ t: 'path', d: dd, stroke: 'text', sw: 1 });
    });
    for (let dn = 7; dn < 30; dn += 7) {
      const tx = ox(dn * 24);
      const label = fD(addD(s0, dn));
      const l0 = tx + 4;
      const l1 = l0 + measure(label);
      if ([xa, xb].some((hx) => l1 > hx - 8 && l0 < hx + 8) || l1 > f.x1) continue;
      k.text(k.bg, l0, oy0 + 12, label);
    }
    const fmtT = (i: number) => {
      const n = Math.round(i);
      return `${n >= N ? fD(addD(s0, N / 24)) : fD(tD(n))} ${n >= N ? '00' : pad(n % 24)}:00`;
    };
    const readout = `${fmtT(a)}–${fmtT(b)}`;
    k.caption = `Showing ${readout}. Drag on the overview to choose a window, drag the window to move it, double-click to reset.`;
    k.brush = { x0: f.x0, x1: f.x1, y0: oy0, y1: oy1, n: N, min: 12, a, b, step: 12, text: `${readout}, ${Math.round(b - a)} hours` };
    const li = Math.min(N - 1, Math.floor(b));
    if (li >= Math.ceil(a)) {
      const px = x(li);
      k.latest(px, f.y(V[li]!), { base: h - mb, up: mt - 1, label: `${ab(V[li]!)} req/h`, sub: `${pad(li % 24)}:00, ${fD(tD(li))}`, lx: px - 6, ly: mt - 20 });
    }
    for (let i = Math.ceil(a); i <= Math.floor(b) && i < N; i++) {
      const m = k.mark('v', { title: tl(i), rows: [sw('acc', d.measure, fmtInt(V[i]!))] });
      m.x = x(i);
      m.y = f.y(V[i]!);
      m.dots = [{ x: x(i), y: f.y(V[i]!), tone: 'acc' }];
    }
    k.pick = nearestX(k.marks, { x0: f.x0, x1: f.x1, top: mt, bottom: h - mb });
    k.crosshair = { top: mt, bottom: h - mb };
    k.start = k.marks.length - 1;
  },
};

export const trendCharts2 = {
  stream,
  forecast,
  combo,
  candle,
  spark,
  slope,
  bump,
  brush,
} as const;
