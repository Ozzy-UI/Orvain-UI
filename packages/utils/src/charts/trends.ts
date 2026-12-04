import { fmtInt, fmtPct, measure, niceTicks, type ChartKit } from './kit';
import { aspect, type ChartSpec } from './spec';
import type { ChartMarkFill, ChartNode, ChartTipRow, ChartTone } from './scene';
import { MINUS } from './kit';
import { MON, trim, ab, addD, areaD, curveD, day, fD, fDW, fM, fMs, gauss, iso, lin, money, pad, parse, r2, rng, spread, sw, tcount, type P } from './trendlib';

/* ---------- line ---------- */
export interface LineData {
  caption: string;
  measure: string;
  points: { date: string; value: number }[];
  /** A dotted rule across the plot: an average (the mean unless `value` is set) or a limit. */
  reference?: { label: string; value?: number } | undefined;
  /** Fill under the line in a flat, faint accent. */
  area?: boolean | undefined;
  /** A strip of ticks under the line, one per point (requests under a latency line). */
  strip?: { label: string; values: number[]; unit?: string } | undefined;
  /**
   * A level month by month over a year (points are the first of each month): the area
   * is hatched, the months after `actual` are a forecast (dashed line, lighter hatch,
   * a divider), every month is labelled, and only the last actual point is called out.
   */
  year?: { actual: number; axis: number[]; forecastLabel: string; prefix?: string } | undefined;
}
function lineDemo(): LineData {
  const r = rng(7);
  const s0 = day(2026, 7, 1);
  return {
    caption: 'Daily active users, 1 Aug to 29 Oct 2026',
    measure: 'Daily active users',
    points: Array.from({ length: 90 }, (_, i) => {
      const d = addD(s0, i);
      const wd = d.getUTCDay();
      const v = 12400 + i * 42 + (wd === 0 || wd === 6 ? -1100 : 0) + Math.sin(i / 8.5) * 650 + gauss(r) * 260 + (i === 52 ? 2900 : 0) + (i === 37 ? -1700 : 0);
      return { date: iso(d), value: Math.round(v) };
    }),
  };
}
export const line: ChartSpec<LineData> = {
  id: 'line',
  name: 'Line',
  use: 'Use it for one measure over time, with its high and low called out.',
  accent: 'blue',
  summary: 'Daily active users from 1 Aug to 29 Oct 2026, rising from 11.2k to 15.7k with weekend dips. High 17.4k on 22 Sep, low 11.2k on 1 Aug.',
  height: (w, d) => aspect(9 / 16)(w) + (d.strip ? 64 : 0),
  legend: (_v, d) => [
    ...(d.reference ? [{ label: d.reference.label, tone: 'ink' as const, texture: 'dash' as const }] : []),
    ...(d.strip ? [{ label: d.strip.label, tone: 't3' as const, texture: 'tick' as const }] : []),
  ],
  demo: lineDemo(),
  table: (d) => ({ caption: d.caption, columns: ['Date', d.measure], rows: d.points.map((p) => [fD(parse(p.date)), fmtInt(p.value)]) }),
  build(k, { data: d, h, w }) {
    const D = d.points.map((p) => ({ d: parse(p.date), v: p.value }));
    if (d.year) {
      buildYear(k, d, D, h);
      return;
    }
    const mt = 30;
    const SH = d.strip ? 36 : 0;
    const mb = 26 + (d.strip ? SH + 28 : 0);
    const vs = D.map((p) => p.v);
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const nt = niceTicks(lo - (hi - lo) * 0.22, hi, tcount(h - mt - mb));
    const f = k.vframe({ max: nt.hi, fmt: (v) => ab(v), top: mt, bottom: mb, right: 14, ticks: nt });
    const x = lin(0, D.length - 1, f.x0, f.x1);
    k.xLabels(D.map((p, i) => ({ p, i })).filter((o) => o.p.d.getUTCDay() === 1).map((o) => ({ x: x(o.i), s: fD(o.p.d) })), h - 6, w);
    const pts: P[] = D.map((p, i) => [x(i), f.y(p.v)]);
    const base = f.y(nt.lo);
    const sp = (f.x1 - f.x0) / (D.length - 1);
    const tkw = sp >= 5 ? 2 : 1.5;
    if (d.area) k.bg.push({ t: 'path', d: `${curveD(pts)}L${r2(pts[pts.length - 1]![0])},${r2(base)}L${r2(pts[0]![0])},${r2(base)}Z`, fill: 'acc', fillOpacity: 0.14, fade: true, dl: 300 });
    D.forEach((_p, i) => {
      if (d.area || i === D.length - 1) return;
      const top = pts[i]![1] + 5;
      if (base - top < 2) return;
      k.bg.push({ t: 'rect', x: r2(pts[i]![0] - tkw / 2), y: r2(top), w: tkw, h: r2(base - top), r: tkw / 2, fill: 't1', grow: 'y', dl: i * 6 });
    });
    if (d.reference) {
      const rv = d.reference.value ?? vs.reduce((a, b) => a + b, 0) / vs.length;
      k.rule(f.y(rv), f.x0, f.x1, `${d.reference.label} ${ab(rv)}`);
    }
    if (d.strip) {
      const sv = d.strip.values;
      const smax = Math.max(...sv);
      const sy = base + 28 + SH;
      k.text(k.bg, f.x0, base + 22, d.strip.label);
      sv.forEach((v, i) => {
        const th = Math.max(3, (v / smax) * SH);
        k.bg.push({ t: 'rect', x: r2(pts[i]![0] - tkw / 2), y: r2(sy - th), w: tkw, h: r2(th), r: tkw / 2, fill: i === sv.length - 1 ? 'acc' : 't2', grow: 'y', dl: i * 6 });
      });
    }
    k.bg.push({ t: 'path', d: curveD(pts), stroke: 'acc', sw: 2, draw: true });
    const iMax = vs.indexOf(hi);
    const iMin = vs.indexOf(lo);
    const an: ChartNode[] = [];
    ([[iMax, 'High', -12], [iMin, 'Low', 20]] as const).forEach(([i, l, dy]) => {
      // the latest point has its own label: no second one on top of it
      if (i === D.length - 1) return;
      const px = x(i);
      const py = f.y(vs[i]!);
      k.circle(an, px, py, 3, 'ink', { ring: true });
      const s1 = `${l} ${ab(vs[i]!)}`;
      const s2 = ` · ${fD(D[i]!.d)}`;
      const wd = measure(s1, 12, 600) + measure(s2, 12);
      const tx = Math.max(f.x0, Math.min(w - wd, px - wd / 2));
      k.text(an, tx, py + dy, s1, { kind: 'cat', strong: true, halo: true, suffix: s2 });
    });
    k.fg.push({ t: 'g', children: an, fade: true, dl: 550 });
    const L = D.length - 1;
    k.latest(pts[L]![0], pts[L]![1], { base, label: ab(vs[L]!) });
    D.forEach((p, i) => {
      const rows: ChartTipRow[] = [sw('acc', d.measure, fmtInt(p.v))];
      if (d.strip) rows.push(sw('t2', d.strip.label, `${fmtInt(d.strip.values[i]!)}${d.strip.unit ?? ''}`));
      const m = k.mark('v', { title: `${fDW(p.d)} ${p.d.getUTCFullYear()}`, rows });
      m.x = pts[i]![0];
      m.y = pts[i]![1];
      m.dots = [{ x: pts[i]![0], y: pts[i]![1], tone: 'acc' }];
    });
    const marks = k.marks;
    k.pick = (px, py) => {
      if (px < f.x0 - 24 || px > f.x1 + 24 || py < mt - 24 || py > h - mb + 24) return -1;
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
    k.crosshair = { top: mt, bottom: h - mb };
    k.start = L;
  },
};

const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const signed = (v: number, text: string) => `${v >= 0 ? '+' : MINUS}${text}`;

/** The monthly year view of the line chart (see `LineData.year`). */
function buildYear(k: ChartKit, d: LineData, D: { d: Date; v: number }[], h: number): void {
  const y = d.year!;
  const A = y.actual;
  const pre = y.prefix ?? '';
  const mt = 30;
  const mb = 26;
  const hi = y.axis[y.axis.length - 1]!;
  const nt = { lo: y.axis[0]!, hi, t: y.axis, step: y.axis.length > 1 ? y.axis[1]! - y.axis[0]! : hi };
  const f = k.vframe({ max: hi, fmt: (v) => ab(v, pre), top: mt, bottom: mb, right: 4, ticks: nt });
  const x = lin(0, D.length - 1, f.x0, f.x1);
  const base = f.y(nt.lo);
  const pts: P[] = D.map((p, i) => [x(i), f.y(p.v)]);
  const act = pts.slice(0, A);
  const fc = pts.slice(A - 1);
  const crowded = (f.x1 - f.x0) / (D.length - 1) < 30;
  D.forEach((p, i) => {
    if (crowded && ((i % 2 && i !== A - 1) || i === A - 2)) return;
    k.text(k.bg, x(i), h - 6, MON[p.d.getUTCMonth()]!, { anchor: i === 0 ? 'start' : i === D.length - 1 ? 'end' : 'middle', strong: i === A - 1 });
  });
  const lineA = curveD(act);
  k.bg.push({ t: 'path', d: `${lineA}L${r2(act[A - 1]![0])},${r2(base)}L${r2(act[0]![0])},${r2(base)}Z`, fill: k.hatch('acc', 5, 1.4, 0.07), fade: true, dl: 300 });
  k.bg.push({ t: 'path', d: lineA, stroke: 'acc', sw: 2, draw: true });
  if (fc.length > 1) {
    const lineF = curveD(fc);
    k.bg.push({ t: 'path', d: `${lineF}L${r2(fc[fc.length - 1]![0])},${r2(base)}L${r2(fc[0]![0])},${r2(base)}Z`, fill: k.hatch('acc', 7, 1, 0.07, { op: 0.55 }), fade: true, dl: 450 });
    k.bg.push({ t: 'path', d: lineF, stroke: 'acc', sw: 2, dash: '2 5', fade: true, dl: 700 });
    const dx = Math.round(x(A - 1));
    const tg: ChartNode[] = [];
    k.line(tg, dx, mt - 14, dx, base, 'drop');
    k.text(tg, dx + 6, mt - 6, y.forecastLabel);
    k.fg.push({ t: 'g', children: tg, fade: true, dl: 300 });
  }
  const L = pts[A - 1]!;
  k.latest(L[0], L[1], { drop: false, label: ab(D[A - 1]!.v, pre), lx: L[0] - 8, ly: L[1] - 12, dl: 800 });
  D.forEach((p, i) => {
    const fcst = i >= A;
    const prev = i ? D[i - 1]!.v : null;
    const rows: ChartTipRow[] = [sw('acc', fcst ? 'Forecast' : d.measure, `${pre}${trim((p.v / 1000).toFixed(1))}k`)];
    if (prev != null) rows.push({ label: `vs ${MON[D[i - 1]!.d.getUTCMonth()]}`, value: signed(p.v - prev, fmtPct((Math.abs(p.v - prev) / prev) * 100, 1)) });
    const m = k.mark('v', { title: `${MONL[p.d.getUTCMonth()]} ${p.d.getUTCFullYear()}${fcst ? ' (forecast)' : ''}`, rows });
    m.x = pts[i]![0];
    m.y = pts[i]![1];
    m.dots = [{ x: pts[i]![0], y: pts[i]![1], tone: 'acc', ...(fcst ? { hollow: true } : {}) }];
  });
  const marks = k.marks;
  k.pick = (px, py) => {
    if (px < f.x0 - 24 || px > f.x1 + 24 || py < mt - 24 || py > h - mb + 24) return -1;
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
  k.crosshair = { top: mt, bottom: h - mb };
  k.start = A - 1;
}

/* ---------- multi-line ---------- */
export interface MultiLineData {
  caption: string;
  measure: string;
  weeks: string[];
  series: { key: string; name: string; tone: ChartTone; dash?: string; values: number[] }[];
}
function multiLineDemo(): MultiLineData {
  const r = rng(11);
  const w0 = day(2026, 4, 4);
  const N = 26;
  const gen = [
    (i: number) => 3100 + i * 44 + gauss(r) * 110,
    (i: number) => 2450 + i * 18 + 1750 * Math.exp(-((i - 12) ** 2) / 7) + gauss(r) * 120,
    (i: number) => 1150 + i * 38 + gauss(r) * 80,
    (i: number) => 820 + (i < 14 ? i * 46 : 644 + (i - 14) * 6) + gauss(r) * 60,
  ];
  const meta: { key: string; name: string; tone: ChartTone; dash?: string }[] = [
    { key: 'org', name: 'Organic', tone: 'acc' },
    { key: 'paid', name: 'Paid social', tone: 'purple', dash: '6 4' },
    { key: 'ref', name: 'Referral', tone: 'orange', dash: '.5 4.5' },
    { key: 'par', name: 'Partners', tone: 'green', dash: '10 3 .5 3' },
  ];
  return {
    caption: 'Weekly signups by channel, 26 weeks from 4 May 2026',
    measure: 'Signups',
    weeks: Array.from({ length: N }, (_, i) => iso(addD(w0, i * 7))),
    series: meta.map((m, j) => ({ ...m, values: Array.from({ length: N }, (_, i) => Math.round(gen[j]!(i))) })),
  };
}
const multiLine: ChartSpec<MultiLineData> = {
  id: 'multiline',
  name: 'Multi-line',
  use: 'Use it for comparing a few series over the same period; labels sit at the line ends.',
  accent: 'blue',
  summary: 'Weekly signups by channel, 4 series over 26 weeks from 4 May 2026. Organic grows steadily to 4.2k; paid social spikes to 4.4k during a summer campaign, then falls back to 2.8k.',
  height: aspect(0.625),
  demo: multiLineDemo(),
  table: (d) => ({ caption: d.caption, columns: ['Week of', ...d.series.map((s) => s.name)], rows: d.weeks.map((wk, i) => [fD(parse(wk)), ...d.series.map((s) => fmtInt(s.values[i]!))]) }),
  build(k, { data: d, h }) {
    const N = d.weeks.length;
    const W = d.weeks.map(parse);
    const mt = 12;
    const mb = 26;
    const S = d.series;
    const all = S.flatMap((s) => s.values);
    const nt = niceTicks(0, Math.max(...all), tcount(h - mt - mb));
    const lw = Math.max(...S.map((s) => measure(`${s.name} 0.0k`, 12, 500)));
    const f = k.vframe({ max: nt.hi, fmt: (v) => ab(v), top: mt, bottom: mb, right: Math.ceil(lw) + 22, ticks: nt });
    const x = lin(0, N - 1, f.x0, f.x1);
    k.xLabels(W.map((dd, i) => ({ x: x(i), s: fD(dd) })), h - 6, f.x1 + 10);
    const labs = spread(S.map((s, j) => ({ j, y: f.y(s.values[N - 1]!) })), 15, mt, h - mb);
    S.forEach((s, j) => {
      const pts: P[] = s.values.map((v, i) => [x(i), f.y(v)]);
      if (s.dash) k.bg.push({ t: 'path', d: curveD(pts), stroke: s.tone, sw: 2, dash: s.dash, fade: true, dl: 150 + j * 120, series: s.key });
      else k.bg.push({ t: 'path', d: curveD(pts), stroke: s.tone, sw: 2.25, draw: true, series: s.key });
      const lb = labs.find((o) => o.j === j)!;
      const lg: ChartNode[] = [];
      if (j === 0) k.circle(lg, f.x1, pts[N - 1]![1], 6, s.tone, { halo: true });
      k.circle(lg, f.x1, pts[N - 1]![1], j === 0 ? 3 : 2.5, s.tone);
      k.text(lg, f.x1 + 10, lb.y + 4, `${s.name} `, { kind: 'cat', strong: j === 0, suffix: ab(s.values[N - 1]!) });
      k.fg.push({ t: 'g', children: lg, fade: true, dl: 600, series: s.key });
    });
    S.forEach((s, j) => {
      s.values.forEach((v, i) => {
        const sorted = S.map((q, kk) => ({ q, kk })).sort((a, b) => b.q.values[i]! - a.q.values[i]!);
        const m = k.mark(s.key, { title: `Week of ${fD(W[i]!)}`, rows: sorted.map((o) => sw(o.q.tone, o.q.name, fmtInt(o.q.values[i]!), o.kk === j)) });
        m.x = x(i);
        m.y = f.y(v);
        m.dots = [{ x: x(i), y: f.y(v), tone: s.tone }];
      });
    });
    k.pick = (px, py) => {
      if (px < f.x0 - 24 || px > f.x1 + 24 || py < mt - 20 || py > h - mb + 20) return -1;
      const i = Math.max(0, Math.min(N - 1, Math.round(x.inv(px))));
      let bj = 0;
      let bd = Infinity;
      S.forEach((s, j) => {
        const dd = Math.abs(f.y(s.values[i]!) - py);
        if (dd < bd) {
          bd = dd;
          bj = j;
        }
      });
      return bj * N + i;
    };
    k.crosshair = { top: mt, bottom: h - mb };
    k.columns = N;
    k.start = N - 1;
    k.dim = true;
  },
};

/* ---------- area, stacked and 100% area ---------- */
export interface AreaData {
  caption: string;
  /** First day of each month (ISO). */
  months: string[];
  regions: { key: string; name: string; tone: ChartTone; texture?: 'hatch' | 'dot' | 'tick'; values: number[] }[];
}
function areaDemo(): AreaData {
  const r = rng(23);
  const N = 24;
  const m0 = day(2024, 10, 1);
  const gen = [
    (i: number, t: number) => 420 + 190 * t + 22 * Math.sin((i / 12) * 6.283) + gauss(r) * 8,
    (i: number, t: number) => 280 + 150 * t + 18 * Math.sin((i / 12) * 6.283 + 0.6) + gauss(r) * 7,
    (i: number, t: number) => 140 + 190 * t ** 1.3 + gauss(r) * 6,
    (i: number, t: number) => 58 + 64 * t + gauss(r) * 4,
  ];
  const meta: { key: string; name: string; tone: ChartTone; texture?: 'hatch' | 'dot' | 'tick' }[] = [
    { key: 'na', name: 'North America', tone: 'acc', texture: 'hatch' },
    { key: 'eu', name: 'Europe', tone: 'purple', texture: 'dot' },
    { key: 'ap', name: 'Asia Pacific', tone: 'orange', texture: 'tick' },
    { key: 'la', name: 'Latin America', tone: 'green' },
  ];
  return {
    caption: 'Monthly revenue by region, Nov 2024 to Oct 2026',
    months: Array.from({ length: N }, (_, i) => iso(day(m0.getUTCFullYear(), m0.getUTCMonth() + i, 1))),
    regions: meta.map((m, j) => ({ ...m, values: Array.from({ length: N }, (_, i) => Math.round(gen[j]!(i, i / (N - 1)))) })),
  };
}
export const area: ChartSpec<AreaData> = {
  id: 'area',
  name: 'Area',
  use: 'Use it for totals over time: overlapping, stacked into a whole, or as shares of 100%.',
  accent: 'blue',
  variants: [['area', 'Area'], ['stacked', 'Stacked'], ['pct', '100%']],
  summary: 'Monthly revenue by region, Nov 2024 to Oct 2026. Total grows from $0.90M to $1.49M; Asia Pacific’s share rises fastest, from 16% to 22%.',
  height: aspect(0.625),
  demo: areaDemo(),
  legend: () => [
    { key: 'na', label: 'North America', tone: 'acc', texture: 'hatch' },
    { key: 'eu', label: 'Europe', tone: 'purple', texture: 'dot' },
    { key: 'ap', label: 'Asia Pacific', tone: 'orange', texture: 'tick' },
    { key: 'la', label: 'Latin America', tone: 'green' },
  ],
  table: (d) => ({
    caption: d.caption,
    columns: ['Month', ...d.regions.map((s) => s.name), 'Total'],
    rows: d.months.map((m, i) => [fM(parse(m)), ...d.regions.map((s) => money(s.values[i]!)), money(d.regions.reduce((a, s) => a + s.values[i]!, 0))]),
  }),
  build(k, { data: d, h, variant }) {
    const R = d.regions;
    const M = d.months.map(parse);
    const N = M.length;
    const pct = variant === 'pct';
    const stk = variant !== 'area';
    const mt = pct ? 12 : 30;
    const mb = 26;
    const tot = M.map((_m, i) => R.reduce((a, s) => a + s.values[i]!, 0));
    const top: number[][] = R.map(() => []);
    const bot: number[][] = R.map(() => []);
    M.forEach((_m, i) => {
      let acc = 0;
      R.forEach((s, j) => {
        const v = pct ? (s.values[i]! / tot[i]!) * 100 : s.values[i]!;
        bot[j]![i] = stk ? acc : 0;
        acc += v;
        top[j]![i] = stk ? acc : v;
      });
    });
    const mx = pct ? 100 : Math.max(...top.flat());
    const nt = pct ? { lo: 0, hi: 100, t: [0, 25, 50, 75, 100], step: 25 } : niceTicks(0, mx, tcount(h - mt - mb));
    const f = k.vframe({ max: nt.hi, fmt: pct ? (v) => `${v}%` : (v) => ab(v * 1000, '$'), top: mt, bottom: mb, right: 14, ticks: nt });
    const x = lin(0, N - 1, f.x0, f.x1);
    k.xLabels(M.map((dd, i) => ({ dd, x: x(i), s: fMs(dd) })).filter((o) => o.dd.getUTCMonth() % 3 === 0), h - 6);
    R.forEach((s, j) => {
      const T_: P[] = top[j]!.map((v, i) => [x(i), f.y(v)]);
      const B_: P[] = bot[j]!.map((v, i) => [x(i), f.y(v)]);
      if (stk) {
        const fill: ChartMarkFill = s.texture === 'hatch' ? k.hatch(s.tone, 5, 1.2, 0.08, { op: 0.8 }) : s.texture === 'dot' ? k.dotPat(s.tone, 5, 1.3, { op: 0.8, ground: 0.08 }) : s.texture === 'tick' ? k.tickPat(s.tone, 1.5, 2.5, { op: 0.55, ground: 0.08 }) : s.tone;
        k.bg.push({ t: 'path', d: areaD(T_, B_), fill, fillOpacity: s.texture ? undefined : 0.18, grow: 'y', series: s.key });
      } else if (j === 0) {
        k.bg.push({ t: 'path', d: areaD(T_, B_), fill: k.hatch(s.tone, 7, 1, 0.08, { op: 0.45 }), grow: 'y', series: s.key });
      }
    });
    R.forEach((s, j) => {
      const T_: P[] = top[j]!.map((v, i) => [x(i), f.y(v)]);
      k.bg.push({ t: 'path', d: curveD(T_), stroke: s.tone, sw: 2, draw: true, dl: j * 80, series: s.key });
    });
    if (!pct) {
      const jj = stk ? R.length - 1 : 0;
      const Lx = N - 1;
      k.latest(x(Lx), f.y(top[jj]![Lx]!), { base: f.y(0), tone: stk ? 'ink' : R[0]!.tone, label: money(stk ? tot[Lx]! : R[0]!.values[Lx]!), sub: stk ? `Total, ${fMs(M[Lx]!)}` : R[0]!.name, ly: f.y(top[jj]![Lx]!) - 26, drop: false, anchor: 'end' });
    }
    M.forEach((dd, i) => {
      const rows: ChartTipRow[] = R.map((s) => sw(s.tone, s.name, pct ? `${((s.values[i]! / tot[i]!) * 100).toFixed(1)}%` : money(s.values[i]!)));
      if (stk) rows.push({ label: 'Total', value: money(tot[i]!) });
      const m = k.mark('m', { title: fM(dd), rows });
      m.x = x(i);
      m.y = f.y(top[stk ? R.length - 1 : 0]![i]!);
      m.dots = R.map((s, j) => ({ x: x(i), y: f.y(top[j]![i]!), tone: s.tone }));
    });
    const marks = k.marks;
    k.pick = (px, py) => {
      if (px < f.x0 - 24 || px > f.x1 + 24 || py < mt - 24 || py > h - mb + 24) return -1;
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
    k.crosshair = { top: mt, bottom: h - mb };
    k.start = N - 1;
  },
};

/* ---------- step line ---------- */
export interface StepData {
  caption: string;
  measure: string;
  /** Capacity reserved in advance (drawn as a dotted line). */
  reserved: number;
  /** The day, for the value card ("Wed 28 Oct"). */
  date: string;
  /** One value per 15 minutes, 96 in all. */
  values: number[];
}
function stepDemo(): StepData {
  const r = rng(5);
  const N = 96;
  const V: number[] = [];
  let cur = 4;
  let hold = 0;
  for (let i = 0; i < N; i++) {
    const t = i / 4;
    const load = 380 + 1500 * Math.exp(-((t - 14.5) ** 2) / (2 * 3.1 ** 2)) + 420 * Math.exp(-((t - 9.5) ** 2) / (2 * 1.1 ** 2)) + gauss(r) * 55 + (i === 62 || i === 63 ? 520 : 0);
    const tgt = Math.max(4, Math.min(24, Math.ceil(load / 100)));
    hold++;
    if (tgt > cur) {
      cur = tgt;
      hold = 0;
    } else if (tgt < cur && hold >= 3) {
      cur = Math.max(tgt, cur - 2);
      hold = 0;
    }
    V.push(cur);
  }
  return { caption: 'Active server instances on 28 Oct, every 15 minutes', measure: 'Instances', reserved: 12, date: 'Wed 28 Oct', values: V };
}
const tl = (i: number) => `${pad(Math.floor(i / 4))}:${pad((i % 4) * 15)}`;
export const step: ChartSpec<StepData> = {
  id: 'step',
  name: 'Step line',
  use: 'Use it for values that hold, then jump: capacity, prices, plan limits, headcount.',
  accent: 'blue',
  summary: 'Active server instances on 28 Oct, in 15-minute steps. Overnight it holds at 5, scales to a peak of 23 mid-afternoon, above the reserved capacity of 12, then steps back down.',
  height: aspect(9 / 16),
  demo: stepDemo(),
  table: (d) => ({ caption: d.caption, columns: ['Time', d.measure], rows: d.values.map((v, i) => [tl(i), String(v)]) }),
  build(k, { data: d, h, w }) {
    const V = d.values;
    const N = V.length;
    const mt = 30;
    const mb = 26;
    const nt = niceTicks(0, Math.max(...V) + 2, tcount(h - mt - mb));
    const f = k.vframe({ max: nt.hi, fmt: (v) => String(v), top: mt, bottom: mb, right: 14, ticks: nt });
    const x = lin(0, N, f.x0, f.x1);
    const y = f.y;
    k.xLabels(Array.from({ length: 9 }, (_, kk) => ({ x: x(kk * 12), s: kk === 8 ? '24:00' : `${pad(kk * 3)}:00` })), h - 6, w);
    let dd = `M${r2(x(0))},${r2(y(V[0]!))}`;
    for (let i = 1; i < N; i++) dd += `H${r2(x(i))}V${r2(y(V[i]!))}`;
    dd += `H${r2(x(N))}`;
    const ry = Math.round(y(d.reserved)) + 0.5;
    const ad = `${dd}V${r2(y(0))}H${r2(x(0))}Z`;
    const cA = k.clip(f.x0, ry, f.x1 - f.x0, y(0) - ry);
    const cB = k.clip(f.x0, 0, f.x1 - f.x0, ry);
    k.bg.push({ t: 'path', d: ad, fill: k.tickPat('t2', 1.5, 2.5), clip: cA, grow: 'y' });
    k.bg.push({ t: 'path', d: ad, fill: k.hatch('acc', 5, 1.4, 0.07), clip: cB, grow: 'y' });
    const rg: ChartNode[] = [];
    k.line(rg, f.x0, ry, f.x1, ry, 'drop');
    k.text(rg, f.x0 + 6, ry - 6, `Reserved capacity ${d.reserved}`, { halo: true });
    k.fg.push({ t: 'g', children: rg, fade: true, dl: 500 });
    k.bg.push({ t: 'path', d: dd, stroke: 'acc', sw: 2, draw: true });
    const pk = Math.max(...V);
    const ip = V.indexOf(pk);
    const ip2 = V.lastIndexOf(pk);
    const pxk = (x(ip) + x(ip2 + 1)) / 2;
    k.latest(pxk, y(pk), { base: y(0), up: mt - 4, label: `Peak ${pk}`, sub: `${tl(ip)}–${tl(ip2 + 1)}`, anchor: 'start', lx: pxk + 10, ly: mt - 20 });
    V.forEach((v, i) => {
      const cx = x(i + 0.5);
      const cy = y(v);
      const dv = v - d.reserved;
      const m = k.mark('v', { title: `${d.date}, ${tl(i)} to ${i === N - 1 ? '24:00' : tl(i + 1)}`, rows: [sw('acc', d.measure, String(v)), { label: 'vs reserved', value: `${dv > 0 ? '+' : dv < 0 ? MINUS : ''}${Math.abs(dv)}` }] });
      m.x = cx;
      m.y = cy;
      m.dots = [{ x: cx, y: cy, tone: 'acc' }];
    });
    const marks = k.marks;
    k.pick = (px, py) => {
      if (px < f.x0 - 24 || px > f.x1 + 24 || py < mt - 24 || py > h - mb + 24) return -1;
      let bi = 0;
      let bd = Infinity;
      marks.forEach((m, i) => {
        const dx = Math.abs(m.x! - px);
        if (dx < bd) {
          bd = dx;
          bi = i;
        }
      });
      return bi;
    };
    k.crosshair = { top: mt, bottom: h - mb };
    k.start = 60;
  },
};

export const trendCharts = {
  line,
  multiline: multiLine,
  area,
  step,
} as const;
