import { fmtInt, fmtPct, measure, niceTicks, type ChartKit } from './kit';
import { aspect, type ChartBuildContext, type ChartSpec } from './spec';
import type { ChartLegendEntry, ChartMarkFill, ChartNode, ChartTable, ChartTipRow, ChartTone } from './scene';
import { MINUS } from './kit';
import { DASH_STYLE, INK_HATCH, STAGGER, TEXT_SIZE, stagger } from './constants';
import { catAxis, polyBoxes, rectBox, textBox, type LabelBox } from './sceneLabels';
import { MON, trim, ab, addD, areaD, curveD, day, fD, fDW, fM, fMs, gauss, iso, lin, money, pad, parse, r2, rng, spread, sw, tcount, type P } from './trendlib';

/** Draw-in delays shared by the trend scenes: the fill under a line, a forecast, the called-out marks. */
export const REVEAL = { area: stagger(5, { step: 'wide' }), forecast: stagger(8, { step: 'wide' }), late: STAGGER.late } as const;

/** Draw-in delay of the i-th of n marks in a long row: spread over the late reveal, never slower than the token step. */
export const rowDelay = (i: number, n: number): number => stagger(i * Math.min(1, STAGGER.late / (n * STAGGER.tight)), { step: 'tight' });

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
const lineSingle: ChartSpec<LineData> = {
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
    if (d.area) k.piece.fillPath(k.bg, `${curveD(pts)}L${r2(pts[pts.length - 1]![0])},${r2(base)}L${r2(pts[0]![0])},${r2(base)}Z`, { fill: 'acc', opacity: 'area', fade: true, dl: REVEAL.area });
    // the drop bars under the line: the rule label keeps off them too (text never sits on marks)
    const barBoxes: LabelBox[] = [];
    D.forEach((_p, i) => {
      if (d.area || i === D.length - 1) return;
      const top = pts[i]![1] + 5;
      if (base - top < 2) return;
      barBoxes.push(rectBox(pts[i]![0] - tkw / 2, top, pts[i]![0] + tkw / 2, base));
      k.piece.bar(k.bg, pts[i]![0] - tkw / 2, top, pts[i]![0] + tkw / 2, base, { tone: 't1', radius: 'xs', grow: 'y', dl: rowDelay(i, D.length) });
    });
    if (d.strip) {
      const sv = d.strip.values;
      const smax = Math.max(...sv);
      const sy = base + 28 + SH;
      k.piece.axisLabel(k.bg, f.x0, base + 22, d.strip.label);
      sv.forEach((v, i) => {
        const th = Math.max(3, (v / smax) * SH);
        k.piece.bar(k.bg, pts[i]![0] - tkw / 2, sy - th, pts[i]![0] + tkw / 2, sy, { tone: i === sv.length - 1 ? 'acc' : 't2', radius: 'xs', grow: 'y', dl: rowDelay(i, sv.length) });
      });
    }
    k.piece.seriesLine(k.bg, curveD(pts));
    const iMax = vs.indexOf(hi);
    const iMin = vs.indexOf(lo);
    const an: ChartNode[] = [];
    // boxes the rule label and the end label keep clear of: the line and its high / low labels
    const taken: LabelBox[] = polyBoxes(pts);
    ([[iMax, 'High', -12], [iMin, 'Low', 20]] as const).forEach(([i, l, dy]) => {
      // the latest point has its own label: no second one on top of it
      if (i === D.length - 1) return;
      const px = x(i);
      const py = f.y(vs[i]!);
      k.piece.point(an, px, py, { tone: 'ink', kind: 'ring' });
      const s1 = `${l} ${ab(vs[i]!)}`;
      const s2 = ` · ${fD(D[i]!.d)}`;
      const wd = measure(s1, TEXT_SIZE.tick, 600) + measure(s2, TEXT_SIZE.tick);
      const tx = Math.max(f.x0, Math.min(w - wd, px - wd / 2));
      k.piece.valueLabel(an, tx, py + dy, s1, { size: 'tick', halo: true, suffix: s2 });
      taken.push(textBox(tx, py + dy, wd, { size: TEXT_SIZE.tick, weight: 600 }));
    });
    k.fg.push({ t: 'g', children: an, fade: true, dl: REVEAL.forecast });
    const L = D.length - 1;
    const rv = d.reference ? d.reference.value ?? vs.reduce((a, b) => a + b, 0) / vs.length : 0;
    // the end label keeps off the limit / average line too
    const ruleBox = rectBox(f.x0, f.y(rv) - 3, f.x1, f.y(rv) + 3);
    if (d.reference) taken.push(ruleBox);
    const endBox = k.latest(pts[L]![0], pts[L]![1], { base, label: ab(vs[L]!), avoid: taken });
    if (endBox) taken.push(endBox);
    // ... and the end marker with its dotted drop line
    taken.push(rectBox(pts[L]![0] - 5, pts[L]![1] - 6, pts[L]![0] + 5, base));
    if (d.reference) {
      // a long name is cut until it finds a spot no line crosses (the full text stays in the legend note and the title)
      // (the rule's own box is not an obstacle for its own label)
      k.rule(f.y(rv), f.x0, f.x1, d.reference.label, { value: ab(rv), avoid: [...taken.filter((b) => b !== ruleBox), ...barBoxes] });
    }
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
    k.piece.crosshair(mt, h - mb);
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
  catAxis(k, D.map((p, i) => ({ cx: x(i), s: MON[p.d.getUTCMonth()]!, strong: i === A - 1 })), h - 6, { slot: (f.x1 - f.x0) / (D.length - 1), W: k.W, keep: A - 1 });
  const lineA = curveD(act);
  k.piece.fillPath(k.bg, `${lineA}L${r2(act[A - 1]![0])},${r2(base)}L${r2(act[0]![0])},${r2(base)}Z`, { fill: k.piece.texture('hatch', 'acc', INK_HATCH), fade: true, dl: REVEAL.area });
  k.piece.seriesLine(k.bg, lineA);
  if (fc.length > 1) {
    const lineF = curveD(fc);
    k.piece.fillPath(k.bg, `${lineF}L${r2(fc[fc.length - 1]![0])},${r2(base)}L${r2(fc[0]![0])},${r2(base)}Z`, { fill: k.piece.texture('hatch', 'acc', { strength: 'soft', look: 'fine' }), fade: true, dl: REVEAL.forecast });
    k.piece.seriesLine(k.bg, lineF, { forecast: true, fade: true, dl: REVEAL.late });
    const dx = Math.round(x(A - 1));
    const tg: ChartNode[] = [];
    k.piece.rule(tg, { kind: 'forecast', x1: dx, y1: mt - 14, x2: dx, y2: base });
    k.piece.axisLabel(tg, dx + 6, mt - 6, y.forecastLabel);
    k.fg.push({ t: 'g', children: tg, fade: true, dl: REVEAL.area });
  }
  const L = pts[A - 1]!;
  k.latest(L[0], L[1], { drop: false, label: ab(D[A - 1]!.v, pre), lx: L[0] - 8, ly: L[1] - 12 });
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
  k.piece.crosshair(mt, h - mb);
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
    { key: 'paid', name: 'Paid social', tone: 'purple', dash: DASH_STYLE.dashed },
    { key: 'ref', name: 'Referral', tone: 'orange', dash: DASH_STYLE.dotted },
    { key: 'par', name: 'Partners', tone: 'green', dash: DASH_STYLE.dashDot },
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
    const lw = Math.max(...S.map((s) => measure(`${s.name} 0.0k`, TEXT_SIZE.tick, 500)));
    const f = k.vframe({ max: nt.hi, fmt: (v) => ab(v), top: mt, bottom: mb, right: Math.ceil(lw) + 22, ticks: nt });
    const x = lin(0, N - 1, f.x0, f.x1);
    k.xLabels(W.map((dd, i) => ({ x: x(i), s: fD(dd) })), h - 6, f.x1 + 10);
    const labs = spread(S.map((s, j) => ({ j, y: f.y(s.values[N - 1]!) })), 15, mt, h - mb);
    S.forEach((s, j) => {
      const pts: P[] = s.values.map((v, i) => [x(i), f.y(v)]);
      if (s.dash) k.piece.seriesLine(k.bg, curveD(pts), { tone: s.tone, dash: s.dash, draw: false, fade: true, dl: stagger(j, { step: 'wide', from: STAGGER.base * 4 }), series: s.key });
      else k.piece.seriesLine(k.bg, curveD(pts), { tone: s.tone, width: 'bold', series: s.key });
      const lb = labs.find((o) => o.j === j)!;
      const lg: ChartNode[] = [];
      k.piece.point(lg, f.x1, pts[N - 1]![1], { tone: s.tone, size: j === 0 ? 'md' : 'sm' });
      if (j === 0) k.piece.valueLabel(lg, f.x1 + 10, lb.y + 4, `${s.name} `, { size: 'tick', suffix: ab(s.values[N - 1]!) });
      else k.piece.axisLabel(lg, f.x1 + 10, lb.y + 4, `${s.name} `, { kind: 'cat', suffix: ab(s.values[N - 1]!) });
      k.fg.push({ t: 'g', children: lg, fade: true, dl: REVEAL.forecast, series: s.key });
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
    k.piece.crosshair(mt, h - mb);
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
  // one legend entry per series, each with its own colour and texture
  legend: (_v, d) => d.regions.map((s) => ({ key: s.key, label: s.name, tone: s.tone, ...(s.texture ? { texture: s.texture } : {}) })),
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
        const fill: ChartMarkFill = s.texture ? k.piece.texture(s.texture, s.tone, { strength: s.texture === 'tick' ? 'soft' : 'strong', look: 'light' }) : s.tone;
        k.piece.fillPath(k.bg, areaD(T_, B_), { fill, opacity: s.texture ? undefined : 'area', grow: 'y', series: s.key });
      } else if (j === 0) {
        k.piece.fillPath(k.bg, areaD(T_, B_), { fill: k.piece.texture('hatch', s.tone, { strength: 'faint', look: 'fine' }), grow: 'y', series: s.key });
      }
    });
    // series that share a colour (more series than tones) differ by dash, so every line reads on its own
    const tones = new Set(R.map((s) => s.tone)).size;
    const lines: P[][] = R.map((_s, j) => top[j]!.map((v, i): P => [x(i), f.y(v)]));
    R.forEach((s, j) => {
      const dash = !stk && R.length > tones ? ([undefined, DASH_STYLE.dashed, DASH_STYLE.dotted] as const)[Math.floor(j / tones) % 3] : undefined;
      k.piece.seriesLine(k.bg, curveD(lines[j]!), { tone: s.tone, dl: stagger(j, { step: 'wide', max: STAGGER.late }), series: s.key, ...(dash ? { dash, draw: false, fade: true } : {}) });
    });
    if (!pct) {
      const jj = stk ? R.length - 1 : 0;
      const Lx = N - 1;
      k.latest(x(Lx), f.y(top[jj]![Lx]!), { base: f.y(0), tone: stk ? 'ink' : R[0]!.tone, label: money(stk ? tot[Lx]! : R[0]!.values[Lx]!), sub: stk ? `Total, ${fMs(M[Lx]!)}` : R[0]!.name, ly: f.y(top[jj]![Lx]!) - 26, drop: false, anchor: 'end', avoid: lines.flatMap((l) => polyBoxes(l)) });
    }
    M.forEach((dd, i) => {
      const rows: ChartTipRow[] = R.map((s) => sw(s.tone, s.name, pct ? `${((s.values[i]! / tot[i]!) * 100).toFixed(1)}%` : money(s.values[i]!)));
      if (stk) rows.push({ label: 'Total', value: money(tot[i]!), total: true });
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
    k.piece.crosshair(mt, h - mb);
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
const step: ChartSpec<StepData> = {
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
    const below = k.piece.fillPath(k.bg, ad, { fill: k.piece.texture('tick', 't2', { strength: 'full', ground: false, look: 'light' }), grow: 'y' });
    below.clip = cA;
    const above = k.piece.fillPath(k.bg, ad, { fill: k.piece.texture('hatch', 'acc', INK_HATCH), grow: 'y' });
    above.clip = cB;
    const rg: ChartNode[] = [];
    k.piece.rule(rg, { kind: 'target', x1: f.x0, y1: ry, x2: f.x1, y2: ry });
    k.piece.axisLabel(rg, f.x0 + 6, ry - 6, `Reserved capacity ${d.reserved}`, { halo: true });
    k.fg.push({ t: 'g', children: rg, fade: true, dl: REVEAL.forecast });
    k.piece.seriesLine(k.bg, dd);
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
    k.piece.crosshair(mt, h - mb);
    k.start = 60;
  },
};

/* ---------- line: one chart, three drawings (a line, several lines, a step line) ---------- */
/** What the line chart draws: the data's shape picks the drawing, the variant picks the sample data. */
export type LineChartData = LineData | MultiLineData | StepData;
const lineFor = (d: LineChartData): ChartSpec<never> => ((('series' in d ? multiLine : 'values' in d ? step : lineSingle) as unknown) as ChartSpec<never>);
export const line: ChartSpec<LineChartData> = {
  id: 'line',
  name: 'Line',
  use: 'Use it for one measure over time with its high and low called out; as several lines to compare a few series (labels at the line ends); or as a step line for values that hold, then jump (capacity, prices, plan limits).',
  accent: 'blue',
  variants: [['line', 'Line'], ['multi', 'Multi-line'], ['step', 'Step']],
  summary: lineSingle.summary,
  variantDemos: {
    multi: { data: multiLine.demo, summary: multiLine.summary },
    step: { data: step.demo, summary: step.summary },
  },
  height: (w, d, v) => (lineFor(d).height as (w: number, d: LineChartData, v: string) => number)(w, d, v),
  legend: (v, d, w) => (lineFor(d).legend as ((v: string, d: LineChartData, w: number) => ChartLegendEntry[]) | undefined)?.(v, d, w) ?? [],
  demo: lineSingle.demo,
  table: (d) => (lineFor(d).table as (d: LineChartData) => ChartTable)(d),
  build: (k, ctx) => (lineFor(ctx.data).build as (k: ChartKit, ctx: ChartBuildContext<LineChartData>) => void)(k, ctx),
};

export const trendCharts = {
  line,
  area,
} as const;
