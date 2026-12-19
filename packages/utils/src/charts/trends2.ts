import { MINUS, barPath, fmtInt, fmtTrim, measure } from './kit';
import { aspect, type ChartSpec } from './spec';
import type { ChartMark, ChartNode, ChartTipRow, ChartTone } from './scene';
import { CHART_SIZE, DASH, INK_HATCH, RADIUS, STAGGER, TEXT_SIZE, stagger } from './constants';
import { REVEAL } from './trends';
import { fitText, placeLabel, polyBoxes, rectBox, textBox } from './sceneLabels';
import { ab, addD, niceApproved, areaD, curveD, day, fD, fDW, fM, fMs, gauss, iso, lin, money, pad, parse, r2, rng, spread, sw, tcount, type P } from './trendlib';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ord = (n: number) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
const addM = (d: Date, n: number) => day(d.getUTCFullYear(), d.getUTCMonth() + n, 1);
const signed = (v: number, digits = 0) => `${v > 0 ? '+' : v < 0 ? MINUS : ''}${Math.abs(v).toFixed(digits)}`;

/** A straight-segment path through the points. */
const straightPath = (pts: readonly P[]): string => `M${pts.map((p) => `${r2(p[0])},${r2(p[1])}`).join('L')}`;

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
  // one entry per stream, each with its own colour and texture
  legend: (_v, d) => d.genres.map((g) => ({ key: g.key, label: g.name, tone: g.tone, texture: g.texture })),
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
    const yBase = Math.round(h - mb) + 0.5;
    k.piece.rule(k.bg, { kind: 'base', x1: x0, y1: yBase, x2: x1, y2: yBase });
    G.forEach((g, j) => {
      const T_: P[] = L[j]!.map((p, i) => [x(i), y(p[1])]);
      const B_: P[] = L[j]!.map((p, i) => [x(i), y(p[0])]);
      const fill = k.piece.texture(g.texture, g.tone, { strength: g.texture === 'tick' ? 'soft' : 'strong', look: 'light', angle: j ? -45 : 45 });
      const dl = stagger(j, { step: 'wide' });
      k.piece.fillPath(k.bg, areaD(T_, B_), { fill, fade: true, dl, series: g.key });
      k.piece.seriesLine(k.bg, curveD(T_), { tone: g.tone, width: 'mark', draw: false, fade: true, dl, series: g.key });
      if (j === 0) k.piece.seriesLine(k.bg, curveD(B_), { tone: g.tone, width: 'mark', draw: false, fade: true, series: g.key });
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
        const half = measure(g.name, TEXT_SIZE.tick, 600) / 2 + 4;
        const tx = Math.max(x0 + half, Math.min(x1 - half, x(bi)));
        const lab: ChartNode[] = [];
        k.piece.valueLabel(lab, tx, (y(L[j]![bi]![0]) + y(L[j]![bi]![1])) / 2 + 4, g.name, { size: 'tick', anchor: 'middle', halo: true });
        k.fg.push({ t: 'g', fade: true, dl: REVEAL.forecast, series: g.key, children: lab });
      }
    });
    G.forEach((g, j) => {
      W.forEach((wk, i) => {
        const yt = y(L[j]![i]![1]);
        const yb = y(L[j]![i]![0]);
        const rows: ChartTipRow[] = G.map((q, kk) => sw(q.tone, q.name, `${q.values[i]!.toFixed(1)}M h`, kk === j)).reverse();
        rows.push({ label: 'Total', value: `${G.reduce((a, q) => a + q.values[i]!, 0).toFixed(1)}M h`, total: true });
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
    k.piece.crosshair(mt, h - mb);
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
    ...(d.target ? [{ label: d.target.label, tone: 'ink' as const, texture: 'dash' as const }] : []),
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
    k.piece.fillPath(k.bg, areaD(F.map((p, kk) => [fx(kk), f.y(p.h95)]), F.map((p, kk) => [fx(kk), f.y(p.l95)])), { fill: k.piece.texture('hatch', 'acc', { strength: 'faint', look: 'fine' }), fade: true, dl: REVEAL.forecast, series: 'b95' });
    k.piece.fillPath(k.bg, areaD(F.map((p, kk) => [fx(kk), f.y(p.h80)]), F.map((p, kk) => [fx(kk), f.y(p.l80)])), { fill: k.piece.texture('hatch', 'acc', INK_HATCH), fade: true, dl: REVEAL.forecast, series: 'b80' });
    const pa: P[] = A.map((v, i) => [x(i), f.y(v)]);
    const lastLab = money(A[NA - 1]!);
    const lastSub = fMs(M[NA - 1]!) + (M[NA - 1]!.getUTCMonth() === 0 ? '' : ` ${M[NA - 1]!.getUTCFullYear()}`);
    const lx = pa[NA - 1]![0] - 10;
    const ly = pa[NA - 1]![1] - 26;
    const ty = d.target ? Math.round(f.y(d.target.value)) + 0.5 : 0;
    // the latest value card keeps off the target line and the actual line (it moves above or below them)
    const callout = k.latest(pa[NA - 1]![0], pa[NA - 1]![1], { drop: false, label: lastLab, sub: lastSub, lx, ly, series: 'act', avoid: [...polyBoxes(pa), ...(d.target ? [rectBox(f.x0, ty - 2, f.x1, ty + 2)] : [])] })!;
    if (d.target) {
      // the target label takes the end of the rule where it touches neither the forecast hatch nor the latest callout
      const label = `${d.target.label} ${money(d.target.value)}`;
      const lw = measure(label, TEXT_SIZE.tick);
      const top = ty - 6 - TEXT_SIZE.tick;
      const hits = (x0: number, x1: number) => {
        if (x0 < callout.x1 + 6 && x1 > callout.x0 - 6 && top < callout.y1 && ty > callout.y0) return true;
        for (let i = 0; i < NA + NF; i++) {
          const cx = x(i);
          if (cx < x0 - 4 || cx > x1 + 4) continue;
          const [yt, yb] = i < NA ? [f.y(A[i]!) - 4, f.y(A[i]!) + 4] : [f.y(F[i - NA + 1]!.h95), f.y(F[i - NA + 1]!.l95)];
          if (yt < ty && yb > top) return true;
        }
        return false;
      };
      const right = !hits(f.x1 - lw, f.x1);
      const left = !right && !hits(f.x0 + 6, f.x0 + 6 + lw);
      const tgt: ChartNode[] = [];
      k.piece.rule(tgt, { kind: 'target', x1: f.x0, y1: ty, x2: f.x1, y2: ty });
      k.piece.axisLabel(tgt, left ? f.x0 + 6 : f.x1, ty - 6, label, { anchor: left ? 'start' : 'end', halo: true });
      k.fg.push({ t: 'g', children: tgt, fade: true, dl: REVEAL.forecast });
    }
    const tx = Math.round(fx(0));
    const tg: ChartNode[] = [];
    k.piece.rule(tg, { kind: 'forecast', x1: tx, y1: mt - 8, x2: tx, y2: h - mb });
    k.piece.axisLabel(tg, tx - 6, mt - 10, 'Actual', { anchor: 'end' });
    k.piece.axisLabel(tg, tx + 6, mt - 10, 'Forecast');
    k.fg.push({ t: 'g', children: tg, fade: true, dl: REVEAL.area });
    k.piece.seriesLine(k.bg, curveD(pa), { series: 'act' });
    k.piece.seriesLine(k.bg, curveD(F.map((p, kk) => [fx(kk), f.y(p.v)])), { forecast: true, fade: true, dl: REVEAL.forecast, series: 'fc' });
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
    k.piece.crosshair(mt, h - mb);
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
    const gut = Math.ceil(Math.max(...rl.map((s) => measure(s)), measure(`${CONV[CONV.length - 1]!.toFixed(1)}%`, TEXT_SIZE.tick, 600))) + 14;
    const f = k.vframe({ max: nt.hi, fmt: (v) => ab(v * 1000, '$'), top: mt, bottom: mb, right: gut, ticks: nt });
    const y2 = lin(0, step * n, f.yb, mt);
    nt.t.forEach((v, i) => k.piece.axisLabel(k.bg, f.x1 + 10, Math.round(f.y(v)) + 4, rl[i]!));
    const bw = (f.x1 - f.x0) / N;
    const bwid = Math.min(28, bw * 0.56);
    const cx = (i: number) => f.x0 + bw * (i + 0.5);
    k.xLabels(M.map((dd, i) => ({ x: cx(i), s: fMs(dd) })), h - 6, w);
    const lp: P[] = CONV.map((v, i) => [cx(i), y2(v)]);
    k.piece.seriesLine(k.bg, curveD(lp), { tone: 'ink', dl: REVEAL.area, series: 'conv' });
    const L = N - 1;
    const barBoxes = REV.map((v, i) => rectBox(cx(i) - bwid / 2, f.y(v), cx(i) + bwid / 2, f.yb));
    const card = k.callout(cx(L), 13, f.y(REV[L]!), money(REV[L]!), 'Oct revenue', { noDot: true, half: bwid / 2, series: 'rev' });
    const dots: ChartNode[] = [];
    lp.forEach((p, i) => k.piece.point(dots, p[0], p[1], { tone: 'ink', kind: 'ring', size: i === L ? 'hover' : 'sm' }));
    // the rate's end label keeps off the bars, the line and the revenue card
    const rate = `${CONV[L]!.toFixed(1)}%`;
    const rx = lp[L]![0];
    const ry = lp[L]![1];
    const axisBoxes = nt.t.map((v, i) => textBox(f.x1 + 10, Math.round(f.y(v)) + 4, rl[i]!, { size: TEXT_SIZE.tick }));
    // first in the axis column at the line's end, then a little above or below that in the same column, before any spot over the bars
    const spot = placeLabel([{ x: f.x1 + 10, y: ry + 4, anchor: 'start' as const }, { x: f.x1 + 10, y: ry + 18, anchor: 'start' as const }, { x: f.x1 + 10, y: ry - 10, anchor: 'start' as const }, ...[-10, -26, -42, 22, 38].flatMap((dy) => [{ x: rx - 10, y: ry + dy, anchor: 'end' as const }, { x: rx, y: ry + dy, anchor: 'middle' as const }])], rate, [...polyBoxes(lp), ...barBoxes, card, ...axisBoxes], { size: TEXT_SIZE.tick, weight: 600, bounds: { x0: f.x0, x1: k.W } });
    k.piece.valueLabel(dots, spot.x, spot.y, rate, { size: 'tick', anchor: spot.anchor, halo: true });
    k.fg.push({ t: 'g', children: dots, fade: true, dl: REVEAL.late, series: 'conv' });
    REV.forEach((v, i) => {
      const m = k.mark('rev', { title: fM(M[i]!), rows: [sw(i === L ? 'acc' : 't3', 'Revenue', money(v)), sw('ink', 'Conversion rate', `${CONV[i]!.toFixed(1)}%`)] }, [cx(i) - bw / 2, mt, bw, f.yb - mt]);
      k.piece.bar(m.nodes, cx(i) - bwid / 2, f.y(v), cx(i) + bwid / 2, f.yb, { fill: k.piece.texture('tick', i === L ? 'acc' : 't3'), end: 't', radius: 'xs', grow: 'y', dl: stagger(i), series: 'rev' });
      m.x = cx(i);
      m.y = Math.min(f.y(v), lp[i]![1]);
      m.dots = [{ x: lp[i]![0], y: lp[i]![1], tone: 'ink' }];
    });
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
        const mk = { width: 'mark', draw: false, fade: true, dl, series } as const;
        k.piece.seriesLine(m.nodes, `M${X},${r2(y(p.high))}V${r2(wt)}M${X},${r2(wb)}V${r2(y(p.low))}`, { ...mk, tone: 't3' });
        const bh = Math.max(1.5, Math.abs(y(p.open) - y(p.close)));
        const inset = up ? 0.75 : 0;
        const bx0 = X - body / 2 + inset;
        const by0 = wt + inset;
        const bx1 = bx0 + Math.max(1, body - inset * 2);
        const by1 = by0 + Math.max(1, bh - inset * 2);
        const rr = Math.min(RADIUS.xs, body / 3);
        // a day that closed higher is a hollow body, one that closed lower a filled bar
        if (up) k.piece.seriesLine(m.nodes, barPath(bx0, by0, bx1, by1, 'a', rr), { ...mk, tone: 'acc' });
        else k.piece.bar(m.nodes, bx0, by0, bx1, by1, { tone: 'red', radius: 'xs', fade: true, dl, series });
      } else {
        const mk = { tone, width: 'mark', draw: false, fade: true, dl, series } as const;
        k.piece.seriesLine(m.nodes, `M${X},${r2(y(p.high))}V${r2(y(p.low))}`, mk);
        k.piece.seriesLine(m.nodes, `M${X - tick},${r2(y(p.open))}H${X}`, mk);
        k.piece.seriesLine(m.nodes, `M${X},${r2(y(p.close))}H${X + tick}`, mk);
      }
      m.x = cx(i);
      m.y = y(p.high);
    });
    const Lp = D[N - 1]!;
    const lx = cx(N - 1);
    const lt: ChartTone = Lp.close >= Lp.open ? 'acc' : 'red';
    const lb: ChartNode[] = [];
    k.piece.rule(lb, { kind: 'drop', x1: f.x0, y1: y(Lp.close), x2: lx - body / 2 - 3, y2: y(Lp.close) });
    k.piece.valueLabel(lb, lx - 6, 13, usd(Lp.close), { anchor: 'end' });
    k.piece.axisLabel(lb, lx - 6, 27, `Close, ${fD(Lp.d)}`, { anchor: 'end' });
    k.piece.rule(lb, { kind: 'drop', tone: lt, x1: lx, y1: 4, x2: lx, y2: y(Lp.high) - 4 });
    k.fg.push({ t: 'g', children: lb, fade: true, dl: REVEAL.late });
    k.pick = nearestX(k.marks, { x0: f.x0, x1: f.x1, top: mt, bottom: h - mb });
    k.piece.crosshair(mt, h - mb);
    k.start = N - 1;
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
    // The label columns take what the names need, never more than a quarter of the card each: the slopes keep half the width.
    // Each column holds the gap to the dot (12), the value, a gap (6) and the name, measured the way they are drawn.
    const need = (c: (typeof C)[number]) => measure(c.label, TEXT_SIZE.tick) + 12 + Math.max(measure(String(c.a), TEXT_SIZE.tick, 600), measure(String(c.b), TEXT_SIZE.tick, 600)) + 6 + 4;
    const lw = Math.min(Math.max(...C.map(need)), w * 0.25);
    const nameRoom = (v: number) => Math.max(24, lw - 12 - measure(String(v), TEXT_SIZE.tick, 600) - 6 - 2);
    const xa = lw;
    const xb = w - lw;
    const all = C.flatMap((c) => [c.a, c.b]);
    const y = lin(Math.min(...all) - 2, Math.max(...all) + 2, h - mb, mt);
    k.piece.axisLabel(k.bg, xa, 12, d.from, { anchor: 'middle' });
    k.piece.axisLabel(k.bg, xb, 12, d.to, { anchor: 'middle' });
    k.piece.rule(k.bg, { kind: 'base', x1: xa + 0.5, y1: mt - 8, x2: xa + 0.5, y2: h - mb + 4 });
    k.piece.rule(k.bg, { kind: 'base', x1: xb + 0.5, y1: mt - 8, x2: xb + 0.5, y2: h - mb + 4 });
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
      if (c.up) k.piece.seriesLine(m.nodes, line, { tone: 'acc', dl: stagger(rank, { step: 'wide' }), series });
      else k.piece.seriesLine(m.nodes, line, { tone: 't3', dash: DASH, draw: false, fade: true, dl: stagger(rank, { step: 'wide', from: STAGGER.base * 5 }), series });
      const dg: ChartNode[] = [];
      k.piece.point(dg, xa, y(c.a), { tone, kind: 'hollow', size: 'hover' });
      k.piece.point(dg, xb, y(c.b), { tone: c.up ? 'acc' : 'ink', kind: 'ring', size: 'hover' });
      const ly = Ls.find((o) => o.j === i)!.y + 4;
      const ry = Rs.find((o) => o.j === i)!.y + 4;
      k.piece.valueLabel(dg, xa - 12, ly, String(c.a), { size: 'tick', anchor: 'end' });
      const na = fitText(c.label, nameRoom(c.a), TEXT_SIZE.tick);
      const nb = fitText(c.label, nameRoom(c.b), TEXT_SIZE.tick);
      k.piece.axisLabel(dg, xa - 12 - measure(String(c.a), TEXT_SIZE.tick, 600) - 6, ly, na.s, { kind: 'cat', anchor: 'end', title: na.title });
      k.piece.valueLabel(dg, xb + 12, ry, String(c.b), { size: 'tick' });
      k.piece.axisLabel(dg, xb + 12 + measure(String(c.b), TEXT_SIZE.tick, 600) + 6, ry, nb.s, { kind: 'cat', title: nb.title });
      m.nodes.push({ t: 'g', children: dg, fade: true, dl: stagger(rank, { step: 'wide', from: REVEAL.area }), series });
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
    // one series leads (the data's own, else the one that ends on the best rank); the others stay muted
    const leadKey = d.series.find((a) => a.lead)?.key ?? [...d.series].sort((p, q) => p.ranks[p.ranks.length - 1]! - q.ranks[q.ranks.length - 1]!)[0]?.key;
    const A = d.series.map((a) => ({ ...a, lead: a.key === leadKey }));
    const M = d.months.map(parse);
    const N = M.length;
    const ranks = A.length;
    const mt = 14;
    const mb = 28;
    const lw = Math.max(...A.map((a) => measure(a.name, TEXT_SIZE.tick, 600)));
    const x0 = measure('5th') + 18;
    const x1 = w - lw - 24;
    const x = lin(0, N - 1, x0 + 6, x1);
    const y = lin(1, ranks, mt, h - mb - 6);
    for (let r = 1; r <= ranks; r++) {
      const yy = Math.round(y(r)) + 0.5;
      k.piece.rule(k.bg, { kind: 'grid', x1: x0, y1: yy, x2: x1, y2: yy });
      k.piece.axisLabel(k.bg, x0 - 8, yy + 4, ord(r), { anchor: 'end' });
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
      k.piece.seriesLine(k.bg, dd, { tone, width: a.lead ? 'bold' : 'mark', dl: stagger(j, { step: 'wide' }), series: a.key });
      const dg: ChartNode[] = [];
      a.ranks.forEach((rk, i) => (a.lead ? k.piece.point(dg, x(i), y(rk), { kind: 'ring', size: 'lg' }) : k.piece.point(dg, x(i), y(rk), { tone: 't3', kind: 'hollow' })));
      if (a.lead) k.piece.valueLabel(dg, x1 + 12, y(a.ranks[N - 1]!) + 4, a.name, { size: 'tick' });
      else k.piece.axisLabel(dg, x1 + 12, y(a.ranks[N - 1]!) + 4, a.name);
      k.fg.push({ t: 'g', children: dg, fade: true, dl: stagger(j, { step: 'wide', from: REVEAL.area }), series: a.key });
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
const OVERVIEW = CHART_SIZE.overview;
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
    if (pts.length > 1) k.piece.seriesLine(k.bg, straightPath(pts), { clip, draw: !win });
    // overview: the whole series as a soft silhouette in the lightest wash (radius lg); the chosen window is the plain
    // card inset by 4px (radius md, concentric), and the silhouette takes the accent inside it. Week labels sit at the
    // top of the strip and step aside for the window.
    const oy0 = h - OVERVIEW;
    const oy1 = h - 2;
    const ox = lin(0, N, f.x0, f.x1);
    const omax = Math.max(...V);
    const oy = lin(0, omax, oy1 - 4, oy0 + 18);
    const inset = 4;
    k.piece.bar(k.bg, f.x0, oy0, f.x1, oy1, { tone: 'wash', radius: 'lg' });
    const xa = ox(a);
    const xb = ox(b);
    if (xb - xa > 1) k.piece.bar(k.bg, xa, oy0 + inset, xb, oy1 - inset, { tone: 'card', radius: 'md' });
    const nb = Math.max(20, Math.floor((f.x1 - f.x0) / 2));
    const per = N / nb;
    const sil: P[] = [];
    for (let kk = 0; kk < nb; kk++) {
      const s_ = Math.floor(kk * per);
      const e_ = Math.min(N, Math.floor((kk + 1) * per));
      let m = 0;
      for (let i = s_; i < e_; i++) m = Math.max(m, V[i]!);
      sil.push([f.x0 + inset + ((kk + 0.5) * (f.x1 - f.x0 - 2 * inset)) / nb, oy(m)]);
    }
    const silLine = straightPath(sil);
    const silArea = `${silLine} L${r2(sil[sil.length - 1]![0])} ${r2(oy1 - inset)} L${r2(sil[0]![0])} ${r2(oy1 - inset)} Z`;
    k.piece.seriesLine(k.bg, silLine, { tone: 'n2', width: 'hair', area: silArea, areaFill: 'n4', draw: false });
    if (xb - xa > 1) {
      const win = k.clip(xa, oy0, xb - xa, oy1 - oy0);
      k.piece.fillPath(k.bg, silArea, { fill: 'card' }).clip = win;
      const lit = k.piece.seriesLine(k.bg, silLine, { width: 'mark', area: silArea, draw: false, clip: win });
      if (lit.area) lit.area.clip = win;
    }
    for (let dn = 7; dn < 30; dn += 7) {
      const tx = ox(dn * 24);
      const label = fD(addD(s0, dn));
      const l0 = tx + 6;
      const l1 = l0 + measure(label);
      if (l1 > xa - 8 && l0 < xb + 8) continue;
      if (l1 > f.x1 - inset) continue;
      k.piece.axisLabel(k.bg, l0, oy0 + 13, label);
    }
    const fmtT = (i: number) => {
      const n = Math.round(i);
      return `${n >= N ? fD(addD(s0, N / 24)) : fD(tD(n))} ${n >= N ? '00' : pad(n % 24)}:00`;
    };
    const readout = `${fmtT(a)}–${fmtT(b)}`;
    // the readout under the strip says which period is in view; how to drive the window is the strip's spoken help
    const hrs = Math.round(b - a);
    const len = hrs < 48 ? `${hrs} hours` : `${Math.round(hrs / 24)} days`;
    const shown = span > 72 ? `${fD(tD(Math.round(a)))} – ${fD(tD(Math.min(N - 1, Math.round(b) - 1)))}` : readout;
    k.caption = `${shown} · ${len}`;
    k.brush = { x0: f.x0, x1: f.x1, y0: oy0, y1: oy1, n: N, min: 12, a, b, step: 12, text: `${readout}, ${len}. Drag on the overview to choose a window, drag the window to move it, double-click to reset.` };
    const li = Math.min(N - 1, Math.floor(b));
    if (li >= Math.ceil(a)) {
      const px = x(li);
      // the latest value: a small value card beside its dot, no rule across the plot
      k.latest(px, f.y(V[li]!), { drop: false, label: `${ab(V[li]!)} req/h`, sub: `${pad(li % 24)}:00, ${fD(tD(li))}`, lx: px - 6, ly: mt - 20 });
    }
    for (let i = Math.ceil(a); i <= Math.floor(b) && i < N; i++) {
      const m = k.mark('v', { title: tl(i), rows: [sw('acc', d.measure, fmtInt(V[i]!))] });
      m.x = x(i);
      m.y = f.y(V[i]!);
      m.dots = [{ x: x(i), y: f.y(V[i]!), tone: 'acc' }];
    }
    k.pick = nearestX(k.marks, { x0: f.x0, x1: f.x1, top: mt, bottom: h - mb });
    k.piece.crosshair(mt, h - mb);
    k.start = k.marks.length - 1;
  },
};

export const trendCharts2 = {
  stream,
  forecast,
  combo,
  candle,
  slope,
  bump,
  brush,
} as const;
