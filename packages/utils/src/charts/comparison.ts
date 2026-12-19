import { MINUS, ellipsize, fmtInt, fmtK, fmtPct, fmtTrim, measure, niceTicks } from './kit';
import { BADGE, INK_HATCH, INK_PLAIN, STAGGER, STROKE, stagger } from './constants';
import { catAxis, catLabel, fitText, rectBox, segment, tickLabel, track, type LabelBox } from './sceneLabels';
import { aspect, type ChartSpec } from './spec';
import type { ChartMarkFill, ChartNode, ChartTipRow, ChartTone } from './scene';

const sw = (swatch: ChartMarkFill, label: string, value: string): ChartTipRow => ({ swatch, label, value });
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const trim = fmtTrim;
const colGut = (labels: readonly string[], W: number, share: number, size = 12) =>
  Math.min(Math.ceil(Math.max(...labels.map((s) => measure(s, size)))) + 12, W * share);
/** Axis ticks from the data's own `axis`, else round ticks. */
const axisOf = (axis: number[] | undefined, fallback: () => { lo: number; hi: number; t: number[]; step: number }) =>
  axis && axis.length > 1 ? { lo: axis[0]!, hi: axis[axis.length - 1]!, t: axis, step: axis[1]! - axis[0]! } : fallback();
const signed = (v: number, text: string) => `${v >= 0 ? '+' : MINUS}${text}`;

/* ---------- vertical bar ---------- */
export interface VerticalBarData {
  /** Value-axis ticks (lowest first); omit for round ticks. */
  axis?: number[];
  caption: string;
  measure: string;
  items: { label: string; name: string; value: number }[];
  /** A dotted rule across the bars: the mean unless `value` is set. */
  reference?: { label: string; value?: number } | undefined;
  /** No value axis or grid: only the baseline, the bars and the rule. */
  bare?: boolean | undefined;
  /** Before the callout and rule values ("$"). */
  prefix?: string | undefined;
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_F = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TRIALS = [8240, 8910, 10120, 9680, 10950, 11420, 10810, 11980, 12640, 13270, 14110, 14620];

const verticalBar: ChartSpec<VerticalBarData> = {
  id: 'vertical-bar',
  name: 'Vertical bar',
  use: 'Use it for comparing one measure across a handful of categories or periods.',
  accent: 'blue',
  legend: (_v, d) => (d.reference ? [{ label: d.reference.label, tone: 'ink' as const, texture: 'dash' as const }] : []),
  summary: 'New trials per month in 2026, rising from 8.2k in January to 14.6k in December.',
  height: aspect(0.56),
  demo: {
    axis: [0, 8000, 16000],
    caption: 'New trials per month, 2026',
    measure: 'New trials',
    items: MONTHS.map((label, i) => ({ label, name: MONTHS_F[i]!, value: TRIALS[i]! })),
  },
  table: (d) => ({ caption: d.caption, columns: ['Category', d.measure], rows: d.items.map((i) => [i.name, fmtInt(i.value)]) }),
  build(k, { data: d }) {
    const max = Math.max(...d.items.map((i) => i.value));
    const hi0 = niceTicks(0, max, 2).hi;
    const vt = axisOf(d.axis, () => ({ lo: 0, hi: hi0, t: [0, hi0 / 2, hi0], step: hi0 / 2 }));
    const pre = d.prefix ?? '';
    const f = k.vframe({ max: vt.hi, fmt: (v) => fmtK(v), top: 46, ticks: vt, ...(d.bare ? { bare: true } : {}) });
    const n = d.items.length;
    const last = n - 1;
    const slot = (f.x1 - f.x0) / n;
    const bw = Math.min(30, slot * 0.64);
    const obstacles: LabelBox[] = [];
    const axisY = f.top + f.ph + 17;
    d.items.forEach((it, i) => {
      const cx = f.x0 + slot * (i + 0.5);
      const cur = i === last;
      const prev = i ? d.items[i - 1]! : null;
      const rows: ChartTipRow[] = [sw(cur ? 'acc' : 't3', d.measure, fmtInt(it.value))];
      if (prev) rows.push(row(`vs ${prev.label}`, signed(it.value - prev.value, fmtPct((Math.abs(it.value - prev.value) / prev.value) * 100, 1))));
      const m = k.mark('series', { title: it.name, rows }, [f.x0 + slot * i, f.top - 30, slot, f.yb - f.top + 30]);
      // striped bar: thin ticks up from the zero baseline for a gain and down for a loss
      const neg = it.value < 0;
      const children: ChartNode[] = [];
      k.ticks(children, cx - bw / 2, neg ? f.yb : f.y(it.value), cx + bw / 2, neg ? f.y(it.value) : f.yb, cur ? 'acc' : 't3', { gap: bw > 22 ? 3 : 2 });
      m.nodes.push({ t: 'g', grow: neg ? 'yneg' : 'y', dl: stagger(i), children });
      obstacles.push(rectBox(cx - bw / 2, Math.min(f.y(it.value), f.yb), cx + bw / 2, Math.max(f.y(it.value), f.yb)));
    });
    catAxis(k, d.items.map((it, i) => ({ cx: f.x0 + slot * (i + 0.5), s: it.label, strong: i === last })), axisY, { slot, W: k.W });
    const lx = f.x0 + slot * (last + 0.5);
    const lastItem = d.items[last]!;
    const card = k.callout(lx, 14, (lastItem.value < 0 ? f.yb : f.y(lastItem.value)) - 1, `${pre}${fmtK(lastItem.value)}`, d.bare ? null : lastItem.name, { half: bw / 2 });
    if (d.reference) {
      const rv = d.reference.value ?? d.items.reduce((a, b) => a + b.value, 0) / n;
      k.rule(f.y(rv), f.x0, f.x1, d.bare ? '' : d.reference.label, { value: d.bare ? undefined : `${pre}${fmtK(rv)}`, avoid: [...obstacles, card] });
    }
  },
};

/* ---------- horizontal bar ---------- */
export interface HorizontalBarData {
  /** Value-axis ticks (lowest first); omit for round ticks. */
  axis?: number[];
  caption: string;
  measure: string;
  items: { label: string; value: number }[];
  /** A dotted rule down the plot: the mean unless `value` is set. */
  reference?: { label: string; value?: number } | undefined;
}
const horizontalBar: ChartSpec<HorizontalBarData> = {
  id: 'horizontal-bar',
  name: 'Horizontal bar',
  use: 'Use it for ranking many categories, or when names are too long for a column.',
  accent: 'blue',
  variants: [['rank', 'Ranked'], ['az', 'A–Z'], ['order', 'As listed']],
  legend: (_v, d) => (d.reference ? [{ label: d.reference.label, tone: 'ink' as const, texture: 'dash' as const }] : []),
  summary: 'Weekly active users by feature. Dashboards lead with 48.2k, sandboxes are lowest at 2.6k.',
  height: (_w, d) => d.items.length * 34 + 4,
  demo: {
    axis: [0, 50000],
    caption: 'Weekly active users by feature',
    measure: 'Weekly active users',
    items: [['Dashboards', 48200], ['Reports', 36900], ['Alerts', 29400], ['Exports', 21700], ['Integrations', 17300], ['Forecasts', 9800], ['Audit log', 4100], ['Sandboxes', 2600]].map(([label, value]) => ({ label: label as string, value: value as number })),
  },
  table: (d) => ({ caption: d.caption, columns: ['Category', d.measure], rows: d.items.map((i) => [i.label, fmtInt(i.value)]) }),
  build(k, { data: d, variant }) {
    const listed = variant === 'order';
    const rows = listed ? d.items.slice() : d.items.slice().sort(variant === 'az' ? (a, b) => a.label.localeCompare(b.label) : (a, b) => b.value - a.value);
    const lead = Math.max(...d.items.map((r) => r.value));
    const gut = colGut(d.items.map((r) => r.label), k.W, 0.36);
    const rg = Math.max(...d.items.map((r) => Math.ceil(measure(fmtK(r.value), 11, 600)))) + 12;
    const x0 = gut;
    const x1 = k.W - rg;
    const ax = axisOf(d.axis, () => niceTicks(Math.min(0, ...d.items.map((r) => r.value)), lead, 4));
    const x = (v: number) => x0 + ((v - ax.lo) / (ax.hi - ax.lo)) * (x1 - x0);
    const zero = x(0);
    // a negative axis: the zero baseline splits the bars, the labels stay in their column on the left
    if (ax.lo < 0) k.piece.rule(k.bg, { kind: 'base', x1: Math.round(zero) + 0.5, y1: 0, x2: Math.round(zero) + 0.5, y2: k.H - 4 });
    const rh = (k.H - 4) / rows.length;
    const bh = Math.min(18, rh * 0.56);
    rows.forEach((r, i) => {
      const cy = rh * (i + 0.5);
      const xv = Math.min(x1, Math.max(x0, x(r.value)));
      const top = listed ? i === rows.length - 1 : r.value === lead;
      const m = k.mark('series', { title: r.label, rows: [sw(top ? 'acc' : 't3', d.measure, fmtInt(r.value)), row('Share of leader', fmtPct((r.value / lead) * 100))] }, [0, rh * i, k.W, rh]);
      const g: ChartNode[] = [];
      const cut = fitText(r.label, gut - 12, 12);
      catLabel(k, g, gut - 10, 4, cut.s, { anchor: 'end', title: cut.title });
      // striped bar: ticks across the track, coloured between the zero baseline and the value (left of it for a loss)
      const neg = r.value < 0;
      const lo = neg ? xv : zero;
      const hi = neg ? zero : xv;
      k.ticks(g, x0, -bh / 2, x1, bh / 2, (tx) => (tx + 2 > lo && tx < hi ? (top ? 'acc' : 't3') : 't1'), { center: false, fade: true, dl: () => stagger(i) });
      tickLabel(k, g, k.W, 4, fmtK(r.value), { anchor: 'end', strong: top });
      m.nodes.push({ t: 'g', children: g, ty: cy });
    });
    if (d.reference) {
      const rv = d.reference.value ?? d.items.reduce((a, b) => a + b.value, 0) / d.items.length;
      const rx = Math.round(x(rv)) + 0.5;
      k.piece.rule(k.fg, { kind: 'average', x1: rx, y1: 0, x2: rx, y2: k.H - 4, fade: true, dl: STAGGER.late });
    }
  },
};

/* ---------- grouped, stacked and 100% bar ---------- */
export interface GroupedBarData {
  caption: string;
  /** Prefix and suffix of a value, e.g. `$` and `M`. */
  unit: { prefix: string; suffix: string };
  categories: string[];
  /** The tooltip title adds this after the category ("Q1 2026"). */
  period: string;
  series: { key: string; name: string; values: number[] }[];
  /** Texture and tone of each series, in place of the chart's own (grey ticks, hatch, solid). */
  look?: { fill: ('tick' | 'hatch' | 'solid')[]; tone: ('acc' | 't3')[] } | undefined;
  /** A fixed value axis: the top and the step between lines (0, 60, 120, 180). */
  axis?: { max: number; step: number } | undefined;
  /** Call out one bar: its value over the bar, with `label` under it ("best day"). */
  callout?: { series: number; index: number; label: string } | undefined;
}
/** The look of series j: the data's own `look`, the plan trio for up to three, else a hue per series with a texture per round of four. */
const MANY_TONES = ['acc', 'purple', 'orange', 'green'] as const;
const MANY_FILLS = ['tick', 'hatch', 'solid'] as const;
function groupedLook(d: GroupedBarData, j: number): { fill: 'tick' | 'hatch' | 'solid'; tone: ChartTone } {
  if (d.look) return { fill: d.look.fill[j % d.look.fill.length]!, tone: d.look.tone[j % d.look.tone.length] ?? 't3' };
  if (d.series.length > 3) return { fill: MANY_FILLS[Math.floor(j / 4) % 3]!, tone: MANY_TONES[j % 4]! };
  return { fill: (['tick', 'hatch', 'solid'] as const)[j]!, tone: (['t3', 'acc', 'acc'] as const)[j]! };
}
const groupedBar: ChartSpec<GroupedBarData> = {
  id: 'grouped-bar',
  name: 'Grouped, stacked and 100% bar',
  use: 'Use it for comparing parts across categories: side by side, as totals, or as shares.',
  accent: 'blue',
  variants: [['g', 'Grouped'], ['s', 'Stacked'], ['p', '100%']],
  summary: 'Revenue by plan per quarter in 2026. Enterprise grows from $3.1M to $4.9M and is the largest plan every quarter.',
  height: aspect(0.56),
  demo: {
    caption: 'Revenue by plan per quarter, 2026 ($M)',
    unit: { prefix: '$', suffix: 'M' },
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    period: '2026',
    series: [
      { key: 'starter', name: 'Starter', values: [1.2, 1.4, 1.5, 1.7] },
      { key: 'pro', name: 'Pro', values: [2.6, 2.9, 3.3, 3.6] },
      { key: 'ent', name: 'Enterprise', values: [3.1, 3.4, 4.2, 4.9] },
    ],
  },
  legend: (_v, d) =>
    d.series.length > 3 || d.look
      ? d.series.map((s, j) => {
          const l = groupedLook(d, j);
          return { key: s.key, label: s.name, tone: l.tone, texture: l.fill === 'solid' ? ('solid' as const) : l.fill };
        })
      : [
          { key: 'starter', label: 'Starter', tone: 't3', texture: 'tick' },
          { key: 'pro', label: 'Pro', tone: 'acc', texture: 'hatch' },
          { key: 'ent', label: 'Enterprise', tone: 'acc' },
        ],
  table: (d) => ({
    caption: d.caption,
    columns: ['Category', ...d.series.map((s) => s.name)],
    rows: d.categories.map((c, i) => [c, ...d.series.map((s) => `${d.unit.prefix}${s.values[i]}${d.unit.suffix}`)]),
  }),
  build(k, { data: d, variant: v }) {
    const nS = d.series.length;
    const money = (x: number) => `${x < 0 ? MINUS : ''}${d.unit.prefix}${trim(Math.abs(x).toFixed(1))}${d.unit.suffix}`;
    const sums = d.categories.map((_c, i) => d.series.reduce((a, s) => a + s.values[i]!, 0));
    // shares need magnitudes; grouped and stacked bars keep their sign (a loss draws below the zero baseline)
    const mags = d.categories.map((_c, i) => d.series.reduce((a, s) => a + Math.abs(s.values[i]!), 0));
    const ups = d.categories.map((_c, i) => d.series.reduce((a, s) => a + Math.max(0, s.values[i]!), 0));
    const downs = d.categories.map((_c, i) => d.series.reduce((a, s) => a + Math.min(0, s.values[i]!), 0));
    const mk = (fill: 'tick' | 'hatch' | 'solid', tone: ChartTone): ChartMarkFill => (fill === 'solid' ? tone : k.piece.texture(fill, tone, fill === 'tick' ? INK_PLAIN : INK_HATCH));
    const looks = d.series.map((_s, j) => groupedLook(d, j));
    const fills: ChartMarkFill[] = looks.map((l) => mk(l.fill, l.tone));
    const swc: ChartTone[] = looks.map((l) => l.tone);
    const max = v === 'g' ? Math.max(...d.series.map((s) => Math.max(...s.values))) : v === 's' ? Math.max(...ups) : 100;
    const min = v === 'g' ? Math.min(0, ...d.series.map((s) => Math.min(...s.values))) : v === 's' ? Math.min(0, ...downs) : 0;
    const gMax = d.axis && min >= 0 ? { lo: 0, hi: d.axis.max, t: Array.from({ length: Math.round(d.axis.max / d.axis.step) + 1 }, (_x, q) => q * d.axis!.step), step: d.axis.step } : niceTicks(min, max, 3);
    const f = k.vframe({
      max,
      top: 30,
      n: 3,
      fmt: v === 'p' ? (x) => `${x}%` : (x) => money(x),
      ticks: v === 'p' ? { lo: 0, hi: 100, t: [0, 50, 100], step: 50 } : gMax,
    });
    const slot = (f.x1 - f.x0) / d.categories.length;
    const gw = Math.min(slot * 0.72, nS * 40 + 4);
    let lab: [number, number] | null = null;
    const last = d.categories.length - 1;
    d.categories.forEach((q, i) => {
      const cx = f.x0 + slot * (i + 0.5);
      let cum = 0;
      let cumNeg = 0;
      const lastUp = d.series.reduce((a, s, jj) => (s.values[i]! >= 0 ? jj : a), -1);
      const lastDown = d.series.reduce((a, s, jj) => (s.values[i]! < 0 ? jj : a), -1);
      d.series.forEach((s, j) => {
        const val = s.values[i]!;
        const rows: ChartTipRow[] = d.series.map((p, jj) => sw(swc[jj]!, p.name, v === 'p' ? fmtPct((Math.abs(p.values[i]!) / mags[i]!) * 100, 1) : money(p.values[i]!)));
        rows.push({ ...row('Total', money(sums[i]!)), total: true });
        const m = k.mark(s.key, { title: `${q} ${d.period} · ${s.name}`, rows });
        let x0: number;
        let x1: number;
        let y0: number;
        let y1: number;
        let end: string;
        let neg = val < 0;
        if (v === 'g') {
          const bw = (gw - 2 * (nS - 1)) / nS;
          x0 = cx - gw / 2 + j * (bw + 2);
          x1 = x0 + bw;
          y0 = neg ? f.yb : f.y(val);
          y1 = neg ? f.y(val) : f.yb;
          end = neg ? 'b' : 't';
        } else {
          const bw = Math.min(gw * 0.62, 56);
          neg = v !== 'p' && val < 0;
          const size = v === 'p' ? (Math.abs(val) / mags[i]!) * 100 : val;
          const from = neg ? cumNeg : cum;
          const a = from;
          const b = from + size;
          x0 = cx - bw / 2;
          x1 = cx + bw / 2;
          if (neg) {
            y0 = f.y(a) + (cumNeg < 0 ? 1 : 0);
            y1 = f.y(b);
            end = j === lastDown ? 'b' : 'n';
            cumNeg += size;
          } else {
            y0 = f.y(b) + (v === 'p' ? (j < nS - 1 ? 1 : 0) : j !== lastUp ? 1 : 0);
            y1 = f.y(a) - (a > 0 ? 1 : 0);
            end = (v === 'p' ? j === nS - 1 : j === lastUp) ? 't' : 'n';
            cum += size;
          }
        }
        k.piece.bar(m.nodes, x0, y0, x1, y1, { end, fill: fills[j]!, tone: swc[j], grow: neg ? 'yneg' : 'y', dl: stagger(i * nS + j, { step: 'tight', max: STAGGER.late - 200 }) });
        if (i === (d.callout?.index ?? last) && j === (d.callout?.series ?? nS - 1)) lab = [(x0 + x1) / 2, neg ? f.yb : y0];
      });
      tickLabel(k, k.bg, cx, f.top + f.ph + 17, q, { anchor: 'middle', strong: i === last });
    });
    if (v !== 'p' && lab) {
      const lastS = d.series[nS - 1]!;
      if (d.callout) k.callout(lab[0], 12, lab[1], money(d.series[d.callout.series]!.values[d.callout.index]!), d.callout.label, { noDot: true, dl: STAGGER.late });
      else k.callout(lab[0], 12, lab[1], v === 'g' ? money(lastS.values[last]!) : money(ups[last]!), v === 'g' ? `${lastS.name}, ${d.categories[last]}` : `${d.categories[last]} ${downs[last]! < 0 ? 'before losses' : 'total'}`, { noDot: true, dl: STAGGER.late });
    }
  },
};

/* ---------- diverging bar ---------- */
export interface DivergingBarData {
  caption: string;
  /** Five scale labels, most negative first. */
  scale: [string, string, string, string, string];
  rows: { label: string; values: [number, number, number, number, number] }[];
}
const divergingBar: ChartSpec<DivergingBarData> = {
  id: 'diverging-bar',
  name: 'Diverging bar',
  use: 'Use it for survey scales and anything with a negative and a positive side around a neutral middle.',
  accent: 'blue',
  summary: 'Agreement with five survey statements. Reports are accurate has the most agreement at 75%; pricing feels fair has the most disagreement at 36%.',
  height: (_w, d) => d.rows.length * 50,
  demo: {
    caption: 'Survey responses (% of respondents)',
    scale: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
    rows: [
      { label: 'The product is easy to learn', values: [4, 9, 14, 41, 32] },
      { label: 'Reports are accurate', values: [3, 7, 15, 44, 31] },
      { label: 'Support resolves issues quickly', values: [6, 12, 18, 38, 26] },
      { label: 'I would recommend it to a colleague', values: [5, 10, 17, 36, 32] },
      { label: 'Pricing feels fair', values: [12, 24, 22, 29, 13] },
    ],
  },
  legend: () => [
    { key: 'lk0', label: 'Strongly disagree', tone: 'purple' },
    { key: 'lk1', label: 'Disagree', tone: 'purple', texture: 'hatch' },
    { key: 'lk2', label: 'Neutral', tone: 't2', texture: 'tick' },
    { key: 'lk3', label: 'Agree', tone: 'acc', texture: 'hatch' },
    { key: 'lk4', label: 'Strongly agree', tone: 'acc' },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Statement', ...d.scale], rows: d.rows.map((r) => [r.label, ...r.values.map((v) => `${v}%`)]) }),
  build(k, { data: d }) {
    const Lm = Math.max(...d.rows.map((r) => r.values[0] + r.values[1] + r.values[2] / 2));
    const Rm = Math.max(...d.rows.map((r) => r.values[3] + r.values[4] + r.values[2] / 2));
    const pad = Math.ceil(measure('100%', 12, 600)) + 10;
    const x = (v: number) => pad + ((v + Lm) / (Lm + Rm)) * (k.W - 2 * pad);
    const fills: ChartMarkFill[] = ['purple', k.piece.texture('hatch', 'purple', INK_HATCH), k.piece.texture('tick', 't2', INK_PLAIN), k.piece.texture('hatch', 'acc', INK_HATCH), 'acc'];
    const swc: ChartTone[] = ['purple', 'purple', 't2', 'acc', 'acc'];
    const inks: (ChartTone | null)[] = ['onPurple', null, null, null, 'onAcc'];
    const rh = k.H / d.rows.length;
    const bh = 18;
    const xm = Math.round(x(0)) + 0.5;
    d.rows.forEach((r, i) => {
      const y = rh * i;
      // the zero line runs only across this row's bar band, so it never strikes through the row titles above the bars
      k.piece.rule(k.bg, { kind: 'drop', x1: xm, y1: y + 18, x2: xm, y2: y + 20 + bh + 2 });
      catLabel(k, k.fg, pad, y + 13, ellipsize(r.label, k.W - pad, 12));
      const by = y + 20;
      let a = -(r.values[0] + r.values[1] + r.values[2] / 2);
      const agree = r.values[3] + r.values[4];
      const dis = r.values[0] + r.values[1];
      r.values.forEach((v, j) => {
        const x0 = x(a) + (j > 0 ? 1 : 0);
        const x1 = x(a + v) - (j < 4 ? 1 : 0);
        const rows: ChartTipRow[] = d.scale.map((l, kk) => sw(swc[kk]!, l, `${r.values[kk]}%`));
        const m = k.mark(`lk${j}`, { title: r.label, rows: [...rows, row('Agree overall', `${agree}%`), row('Disagree overall', `${dis}%`)] });
        k.piece.bar(m.nodes, x0, by, x1, by + bh, { end: j === 0 ? 'l' : j === 4 ? 'r' : 'n', fill: fills[j]!, tone: swc[j], grow: j < 2 ? 'xneg' : j === 2 ? 's' : 'x', dl: stagger(i + Math.abs(j - 2), { step: 'wide' }) });
        const lab = `${v}%`;
        const ink = inks[j];
        if (ink && x1 - x0 >= measure(lab, 12, 600) + 10) k.piece.valueLabel(m.nodes, (x0 + x1) / 2, by + 13, lab, { anchor: 'middle', size: 'tick', tone: ink, fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late }) });
        a += v;
      });
      // the totals sit in two fixed columns, one at each end of the plot, so every row reads on one line
      tickLabel(k, k.fg, x(-Lm) - 6, by + 13, `${dis}%`, { anchor: 'end', fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late }) });
      tickLabel(k, k.fg, x(Rm) + 6, by + 13, `${agree}%`, { strong: true, fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late }) });
    });
  },
};

/* ---------- lollipop ---------- */
export interface LollipopData {
  caption: string;
  measure: string;
  unit: string;
  items: { label: string; value: number }[];
}
export const lollipop: ChartSpec<LollipopData> = {
  id: 'lollipop',
  name: 'Lollipop',
  use: 'Use it for ranking many similar values where heavy bars would crowd the page.',
  accent: 'red',
  summary: 'Conversion rate by landing page. Pricing converts best at 7.8%, docs lowest at 1.2%.',
  height: (_w, d) => d.items.length * 30 + 8,
  demo: {
    caption: 'Conversion rate by landing page',
    measure: 'Conversion rate',
    unit: '%',
    items: [['Pricing', 7.8], ['Home', 5.6], ['Templates', 4.9], ['Integrations', 4.2], ['Guides', 3.1], ['Customers', 2.7], ['Changelog', 1.6], ['Docs', 1.2]].map(([label, value]) => ({ label: label as string, value: value as number })),
  },
  table: (d) => ({ caption: d.caption, columns: ['Category', d.measure], rows: d.items.map((r) => [r.label, `${r.value}${d.unit}`]) }),
  build(k, { data: d }) {
    const best = Math.max(...d.items.map((r) => r.value));
    const gut = colGut(d.items.map((r) => r.label), k.W, 0.36);
    const rg = Math.max(...d.items.map((r) => Math.ceil(measure(`${r.value}${d.unit}`, 12, 600)))) + 12;
    const min = Math.floor(Math.min(0, ...d.items.map((r) => r.value)));
    const x0 = gut + (min < 0 ? 12 : 0);
    const x1 = k.W - rg;
    const max = Math.ceil(best);
    // the label column stays on the left; a negative value runs left from the zero baseline inside the plot
    const x = (v: number) => x0 + ((v - min) / (max - min)) * (x1 - x0);
    const zero = x(0);
    const rh = (k.H - 8) / d.items.length;
    k.piece.rule(k.bg, { kind: 'base', x1: Math.round(zero) + 0.5, y1: 4, x2: Math.round(zero) + 0.5, y2: k.H - 4 });
    d.items.forEach((r, i) => {
      const cy = rh * (i + 0.5) + 4;
      const xv = x(r.value);
      const top = i === 0;
      const cut = fitText(r.label, gut - 12, 12);
      catLabel(k, k.bg, gut - 10, cy + 4, cut.s, { anchor: 'end', strong: top, title: cut.title });
      const neg = r.value < 0;
      const m = k.mark('series', { title: r.label, rows: [sw(top ? 'acc' : 'ink', d.measure, `${r.value}${d.unit}`), row('vs best', top ? 'Best' : `${MINUS}${trim((best - r.value).toFixed(1))} pts`)] }, [0, rh * i + 4, k.W, rh]);
      if (!neg && xv + 10 < x1) track(k, m.nodes, xv + 10, cy, x1, cy);
      if (neg && xv - 10 > x0) track(k, m.nodes, xv - 10, cy, x0, cy);
      k.piece.bar(m.nodes, neg ? xv : zero + 0.5, cy - (top ? 1 : 0.75), neg ? zero : xv, cy + (top ? 1 : 0.75), { end: 'n', tone: top ? 'acc' : 't3', grow: neg ? 'xneg' : 'x', dl: stagger(i) });
      k.piece.point(m.nodes, xv, cy, { tone: top ? 'acc' : 'ink', size: top ? 'lg' : 'hover', grow: 's', dl: stagger(i, { from: STAGGER.late / 2 }) });
      tickLabel(k, m.nodes, k.W, cy + 4, `${r.value}${d.unit}`, { anchor: 'end', strong: top, fade: true, dl: stagger(i, { from: STAGGER.late / 2 }) });
    });
  },
};

/* ---------- dot plot ---------- */
export interface DotPlotData {
  caption: string;
  /** Series names; the first is drawn in the accent, the second solid ink, the third as an open ring. */
  series: [string, string, string];
  domain: [number, number];
  ticks: number[];
  rows: { label: string; values: [number, number, number] }[];
}
const dotPlot: ChartSpec<DotPlotData> = {
  id: 'dot-plot',
  name: 'Dot plot',
  use: 'Use it for comparing several series per category on a shared scale that need not start at zero.',
  accent: 'blue',
  summary: 'Customer satisfaction score by region and support channel. Chat scores highest in every region, peaking at 90 in Asia Pacific.',
  height: (_w, d) => d.rows.length * 36 + 48,
  demo: {
    caption: 'Customer satisfaction score (0–100)',
    series: ['Chat', 'Email', 'Phone'],
    domain: [70, 95],
    ticks: [70, 80, 90],
    rows: [
      { label: 'North America', values: [88, 79, 84] },
      { label: 'Europe', values: [86, 81, 77] },
      { label: 'Asia Pacific', values: [90, 83, 79] },
      { label: 'Middle East', values: [84, 76, 81] },
      { label: 'Latin America', values: [82, 74, 80] },
      { label: 'Africa', values: [80, 72, 75] },
    ],
  },
  legend: (_v) => [
    { key: 's0', label: 'Chat', tone: 'acc' },
    { key: 's1', label: 'Email', tone: 'ink' },
    { key: 's2', label: 'Phone', tone: 'ink', texture: 'ring' },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Category', ...d.series], rows: d.rows.map((r) => [r.label, ...r.values.map(String)]) }),
  build(k, { data: d }) {
    const gut = colGut(d.rows.map((r) => r.label), k.W, 0.38);
    const top = 22;
    const bot = k.H - 26;
    const rh = (bot - top) / d.rows.length;
    const s = k.hscale(gut, k.W - 8, d.domain[0], d.domain[1], (v) => String(v), top, bot, { noBase: true, ticks: { lo: d.domain[0], hi: d.domain[1], t: d.ticks, step: 10 } });
    const SC: ChartTone[] = ['acc', 'ink', 't3'];
    let best: [number, number, number] | null = null;
    d.rows.forEach((r, i) => {
      const cy = top + rh * (i + 0.5);
      catLabel(k, k.bg, gut - 10, cy + 4, ellipsize(r.label, gut - 12, 12), { anchor: 'end' });
      k.piece.rule(k.bg, { kind: 'grid', x1: gut, y1: Math.round(cy) + 0.5, x2: k.W - 8, y2: Math.round(cy) + 0.5 });
      const lo = Math.min(...r.values);
      const hi = Math.max(...r.values);
      segment(k, k.bg, s.x(lo), cy, s.x(hi), cy, 't2', 'line', { fade: true, dl: stagger(i, { step: 'wide' }) });
      const rows = d.series.map((n, kk) => sw(SC[kk]!, n, String(r.values[kk])));
      d.series.forEach((n, kk) => {
        const x = s.x(r.values[kk]!);
        const m = k.mark(`s${kk}`, { title: `${r.label} · ${n}`, rows }, [x - 12, cy - 12, 24, 24]);
        const dl = stagger(i * 3 + kk, { step: 'wide' });
        if (kk === 2) k.piece.point(m.nodes, x, cy, { kind: 'hollow', tone: 'ink', size: 'hover', grow: 's', dl });
        else k.piece.point(m.nodes, x, cy, { kind: 'ring', tone: SC[kk]!, size: kk === 0 ? 'lg' : 'hover', grow: 's', dl });
        if (kk === 0 && (!best || r.values[0] > best[2])) best = [x, cy, r.values[0]];
      });
    });
    if (best) k.callout((best as [number, number, number])[0], 10, (best as [number, number, number])[1], String((best as [number, number, number])[2]), null, { dl: STAGGER.late, series: 's0' });
  },
};

/* ---------- dumbbell ---------- */
export interface DumbbellData {
  caption: string;
  unit: string;
  before: string;
  after: string;
  /** A rise is the good change (default: a fall is, as for days, cost or churn): sets the colour of the change pill. */
  higherIsBetter?: boolean | undefined;
  rows: { label: string; before: number; after: number }[];
}
export const dumbbell: ChartSpec<DumbbellData> = {
  id: 'dumbbell',
  name: 'Dumbbell',
  use: 'Use it for showing the change between two states, such as before and after, for each category.',
  accent: 'green',
  summary: 'Days to first value before and after the onboarding redesign. Every plan improved; Enterprise dropped most, from 18.5 to 9.7 days.',
  height: (_w, d) => d.rows.length * 36 + 30,
  demo: {
    caption: 'Days to first value, before and after the onboarding redesign',
    unit: 'days',
    before: 'Before redesign',
    after: 'After redesign',
    rows: [['Enterprise', 18.5, 9.7], ['Business', 11.2, 5.9], ['Starter', 9.4, 4.1], ['Education', 8.1, 5.2], ['Pro', 7.8, 3.6], ['Nonprofit', 6.9, 4.8]].map(([label, before, after]) => ({ label: label as string, before: before as number, after: after as number })),
  },
  legend: (_v) => [
    { key: 'before', label: 'Before redesign', tone: 'ink', texture: 'ring' },
    { key: 'after', label: 'After redesign', tone: 'acc' },
  ],
  table: (d) => ({
    caption: d.caption,
    columns: ['Category', 'Before', 'After', 'Change'],
    rows: d.rows.map((r) => [r.label, `${r.before} ${d.unit}`, `${r.after} ${d.unit}`, fmtPct(((r.after - r.before) / r.before) * 100)]),
  }),
  build(k, { data: d }) {
    const gut = colGut(d.rows.map((r) => r.label), k.W, 0.34);
    const chg = (r: { before: number; after: number }) => `${r.after < r.before ? MINUS : '+'}${fmtPct(Math.abs(((r.after - r.before) / r.before) * 100))}`;
    // the change is the shared trend pill (the Badge soft pill), so the right column is as wide as the widest pill
    const rg = Math.max(...d.rows.map((r) => Math.ceil(measure(chg(r), 12, 500)) + 16 + BADGE.glyph + BADGE.gap)) + 10;
    const bot = k.H - 26;
    const rh = bot / d.rows.length;
    const hiV = Math.max(...d.rows.map((r) => Math.max(r.before, r.after)));
    const t = niceTicks(0, hiV, 4);
    const s = k.hscale(gut, k.W - rg, 0, t.hi, (v) => `${v}d`, 0, bot, { noBase: true, ticks: t });
    d.rows.forEach((r, i) => {
      const cy = rh * (i + 0.5);
      const hi = i === 0;
      catLabel(k, k.bg, gut - 10, cy + 4, r.label, { anchor: 'end', strong: hi });
      const ch = ((r.after - r.before) / r.before) * 100;
      const m = k.mark('row', { title: r.label, rows: [sw('t3', 'Before', `${r.before} ${d.unit}`), sw('acc', 'After', `${r.after} ${d.unit}`), row('Change', `${MINUS}${trim(Math.abs(r.after - r.before).toFixed(1))} ${d.unit} (${MINUS}${fmtPct(Math.abs(ch))})`)] }, [gut, rh * i, k.W - gut, rh]);
      const xa = s.x(r.after);
      const xb = s.x(r.before);
      k.piece.rule(m.nodes, { kind: 'link', tone: hi ? 'acc' : 't3', x1: xa + 8, y1: cy, x2: xb - 7, y2: cy, series: 'before', fade: true, dl: stagger(i, { step: 'wide' }) });
      k.piece.point(m.nodes, xb, cy, { kind: 'hollow', tone: 'ink', size: 'hover', grow: 's', dl: stagger(i, { step: 'wide' }), series: 'before' });
      k.piece.point(m.nodes, xa, cy, { tone: 'acc', size: 'lg', grow: 's', dl: stagger(i, { step: 'wide' }), series: 'after' });
      const good = d.higherIsBetter ? r.after > r.before : r.after < r.before;
      k.piece.badge(m.nodes, k.W, cy, chg(r), { anchor: 'end', tone: r.after === r.before ? 'neutral' : good ? 'success' : 'error', ...(r.after === r.before ? {} : { trend: r.after > r.before ? 'up' as const : 'down' as const }), fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late }) });
    });
  },
};

/* ---------- bullet ---------- */
export interface BulletData {
  caption: string;
  rows: { label: string; unit?: string; actual: number; target: number; bands: [number, number, number]; format: 'usd' | 'compact' | 'percent' | 'decimal' }[];
}
const bulletFmt = (f: BulletData['rows'][number]['format'], v: number): string =>
  f === 'usd' ? `$${trim(v.toFixed(1))}M` : f === 'compact' ? fmtK(v, 2) : f === 'percent' ? fmtPct(v) : trim(v.toFixed(1));
/** Bullet rows stack (label and % over a full-width bar) below this drawing width. */
const BULLET_STACK = 440;
const BULLET_ZONES = ['Poor', 'Fair', 'Good'] as const;
const BULLET_BAND: readonly ChartTone[] = ['band1', 'band2', 'band3'];
const bulletZone = (b: BulletData['rows'][number]): number => (b.actual < b.bands[0] ? 0 : b.actual < b.bands[1] ? 1 : 2);
const bulletRaw = (b: BulletData['rows'][number]): string => `${bulletFmt(b.format, b.actual)} of ${bulletFmt(b.format, b.target)}`;
export const bullet: ChartSpec<BulletData> = {
  id: 'bullet',
  name: 'Bullet chart',
  use: 'Use it for one measure against a target, read on qualitative bands from poor to good.',
  accent: 'blue',
  summary: 'Five quarter metrics against target. New customers and net revenue retention beat target; revenue, gross margin and satisfaction fall short.',
  height: (w, d) => d.rows.length * (w < BULLET_STACK ? 76 : 56),
  demo: {
    caption: 'Quarter metrics against target',
    rows: [
      { label: 'Revenue', unit: '$M', actual: 4.2, target: 4.5, bands: [3, 4, 5.5], format: 'usd' },
      { label: 'New customers', actual: 1240, target: 1100, bands: [800, 1100, 1500], format: 'compact' },
      { label: 'Gross margin', unit: '%', actual: 71, target: 75, bands: [60, 72, 85], format: 'percent' },
      { label: 'Net revenue retention', unit: '%', actual: 112, target: 110, bands: [95, 105, 125], format: 'percent' },
      { label: 'Customer satisfaction', unit: 'of 5', actual: 4.4, target: 4.5, bands: [3.5, 4.2, 5], format: 'decimal' },
    ],
  },
  legend: () => [
    { key: 'actual', label: 'Actual', tone: 'acc' },
    { key: 'target', label: 'Target', tone: 'ink', texture: 'target' },
    ...BULLET_ZONES.map((label, i) => ({ label, tone: BULLET_BAND[i]! })),
  ],
  table: (d) => ({
    caption: d.caption,
    columns: ['Metric', 'Actual', 'Target', 'Of target', 'Zone', 'Poor below', 'Good above'],
    rows: d.rows.map((b) => [b.label + (b.unit ? ` (${b.unit})` : ''), bulletFmt(b.format, b.actual), bulletFmt(b.format, b.target), fmtPct((b.actual / b.target) * 100), BULLET_ZONES[bulletZone(b)]!, bulletFmt(b.format, b.bands[0]), bulletFmt(b.format, b.bands[1])]),
  }),
  build(k, { data: d }) {
    /* Split ruler: one row per metric. The bar fills a lightest-grey pill track; the three
       qualitative bands sit under it as a thin ruler (darkest = Poor); a short ink target
       crosses both. The headline is % of target, the raw pair under it. */
    const stack = k.W < BULLET_STACK;
    const rh = k.H / d.rows.length;
    const pad = 12;
    const pctW = Math.ceil(Math.max(...d.rows.map((b) => Math.max(measure(fmtPct((b.actual / b.target) * 100), 14, 600), measure(bulletRaw(b), 12)))));
    const gut = stack ? 0 : Math.min(colGut(d.rows.map((b) => b.label), k.W, 0.3) + 4, 176);
    const x0 = stack ? pad : pad + gut + 16;
    const x1 = stack ? k.W - pad : k.W - pad - pctW - 16;
    const labMax = stack ? k.W - 2 * pad - pctW - 12 : gut;
    d.rows.forEach((b, i) => {
      const y = rh * i;
      const max = b.bands[2];
      const x = (v: number) => x0 + (Math.min(Math.max(v, 0), max) / max) * (x1 - x0);
      const pct = fmtPct((b.actual / b.target) * 100);
      const z = bulletZone(b);
      const m = k.mark('row', { title: b.label, rows: [sw('acc', 'Actual', bulletFmt(b.format, b.actual)), sw('text', 'Target', bulletFmt(b.format, b.target)), sw(BULLET_BAND[z]!, 'Zone', BULLET_ZONES[z]!), row('Of target', pct)] }, [4, y + 2, k.W - 8, rh - 4]);
      m.wash = true;
      const dl = stagger(i, { step: 'wide' });
      // text: label (+ unit under it) left; % of target (+ raw pair under it) right
      const ty = stack ? y + 22 : y + rh / 2 - 3;
      catLabel(k, m.nodes, pad, b.unit || stack ? ty : ty + 8, ellipsize(b.label, labMax, 12), { strong: true, title: b.label });
      if (b.unit) tickLabel(k, m.nodes, pad, ty + 16, b.unit);
      k.piece.valueLabel(m.nodes, k.W - pad, ty, pct, { anchor: 'end' });
      tickLabel(k, m.nodes, k.W - pad, ty + 16, bulletRaw(b), { anchor: 'end' });
      // the bar on its track
      const by = stack ? y + rh - 26 : y + rh / 2 - 8;
      k.piece.bar(m.nodes, x0, by, x1, by + 10, { role: 'fill', tone: 'wash', radius: 'md' });
      k.piece.bar(m.nodes, x0, by, x(b.actual), by + 10, { tone: 'acc', radius: 'md', grow: 'x', dl, series: 'actual' });
      // the band ruler: three steps with 2px gaps, pill ends
      const edges = [x0, x(b.bands[0]), x(b.bands[1]), x1];
      BULLET_BAND.forEach((tone, j) => {
        const a = edges[j]! + (j > 0 ? 1 : 0);
        const e = edges[j + 1]! - (j < 2 ? 1 : 0);
        if (e - a > 0.5) k.piece.bar(m.nodes, a, by + 14, e, by + 18, { tone, radius: 'md', fade: true, dl });
      });
      // the target: a short ink rule across bar and ruler
      const tx = Math.round(x(b.target)) + 0.5;
      segment(k, m.nodes, tx, by - 4, tx, by + 22, 'ink', 'line', { fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late / 2 }), series: 'target' });
    });
  },
};

/* ---------- waterfall ---------- */
export interface WaterfallData {
  /** Value-axis ticks (lowest first); omit for round ticks. */
  axis?: number[];
  caption: string;
  unit: { prefix: string; suffix: string };
  start: string;
  end: string;
  items: { label: string; short: string; value: number; total?: boolean }[];
}
export const waterfall: ChartSpec<WaterfallData> = {
  id: 'waterfall',
  name: 'Waterfall',
  use: 'Use it for explaining how a starting total becomes an ending total through gains and losses.',
  accent: 'blue',
  summary: 'Revenue bridge from $12.4M in Q2 to $15.0M in Q3: new business adds $2.1M, expansion $1.3M and pricing $0.5M; contraction removes $0.4M and churn $0.9M.',
  height: aspect(0.6),
  demo: {
    axis: [0, 8, 16],
    caption: 'Revenue bridge, Q2 to Q3 ($M)',
    unit: { prefix: '$', suffix: 'M' },
    start: 'Q2 total',
    end: 'Q3 total',
    items: [
      { label: 'Q2 revenue', short: 'Q2', value: 12.4, total: true },
      { label: 'New business', short: 'New', value: 2.1 },
      { label: 'Expansion', short: 'Expand', value: 1.3 },
      { label: 'Price change', short: 'Price', value: 0.5 },
      { label: 'Contraction', short: 'Contract', value: -0.4 },
      { label: 'Churn', short: 'Churn', value: -0.9 },
      { label: 'Q3 revenue', short: 'Q3', value: 15.0, total: true },
    ],
  },
  legend: (_v) => [
    { key: 'start', label: 'Q2 total', tone: 't3', texture: 'tick' },
    { key: 'up', label: 'Increase', tone: 't3' },
    { key: 'down', label: 'Decrease', tone: 't3', texture: 'hatch' },
    { key: 'total', label: 'Q3 total', tone: 'acc' },
  ],
  table: (d) => ({
    caption: d.caption,
    columns: ['Step', 'Change'],
    rows: d.items.map((b) => [b.label, b.total ? `${d.unit.prefix}${trim(b.value.toFixed(1))}${d.unit.suffix}` : `${b.value > 0 ? '+' : MINUS}${d.unit.prefix}${trim(Math.abs(b.value).toFixed(1))}${d.unit.suffix}`]),
  }),
  build(k, { data: d }) {
    const money = (v: number) => `${d.unit.prefix}${trim(Math.abs(v).toFixed(1))}${d.unit.suffix}`;
    const signedMoney = (v: number) => `${v > 0 ? '+' : MINUS}${money(v)}`;
    let acc = 0;
    let peak = 0;
    d.items.forEach((b) => {
      acc = b.total ? b.value : acc + b.value;
      peak = Math.max(peak, acc);
    });
    const t = axisOf(d.axis, () => niceTicks(0, peak * 1.04, 4));
    const f = k.vframe({ max: t.hi, fmt: (v) => `${d.unit.prefix}${v}${d.unit.suffix}`, top: 22, ticks: t });
    const n = d.items.length;
    const slot = (f.x1 - f.x0) / n;
    const bw = Math.min(44, slot - Math.max(4, slot * 0.3));
    const fills: Record<string, ChartMarkFill> = { start: k.piece.texture('tick', 't3', INK_PLAIN), up: 't3', down: k.piece.texture('hatch', 't3', { strength: 'full', ground: false, look: 'light' }), total: 'acc' };
    const swc: Record<string, ChartTone> = { start: 't3', up: 't3', down: 't3', total: 'acc' };
    let run = 0;
    d.items.forEach((b, i) => {
      const cx = f.x0 + slot * (i + 0.5);
      let a: number;
      let z: number;
      let kind: string;
      if (b.total) {
        a = 0;
        z = b.value;
        run = b.value;
        kind = i === 0 ? 'start' : 'total';
      } else {
        a = run;
        z = run + b.value;
        run = z;
        kind = b.value > 0 ? 'up' : 'down';
      }
      const lab = b.total ? money(b.value) : `${b.value > 0 ? '+' : MINUS}${trim(Math.abs(b.value).toFixed(1))}`;
      const m = k.mark(kind, { title: b.label, rows: [sw(swc[kind]!, b.total ? 'Total' : kind === 'up' ? 'Increase' : 'Decrease', b.total ? money(b.value) : signedMoney(b.value)), row('Running total', money(run))] }, [f.x0 + slot * i, f.top - 16, slot, f.yb - f.top + 16]);
      const y0 = f.y(Math.max(a, z));
      const y1 = f.y(Math.min(a, z));
      k.piece.bar(m.nodes, cx - bw / 2, y0, cx + bw / 2, y1, { end: kind === 'down' ? 'b' : 't', fill: fills[kind]!, tone: swc[kind], grow: kind === 'down' ? 'yneg' : 'y', dl: stagger(i, { step: 'wide' }) });
      // each change shows its own short label ("+2.1") when that label fits its slot; the totals always show
      if (b.total || measure(lab, 12) + 4 <= slot) {
        if (kind === 'total') k.piece.valueLabel(m.nodes, cx, y0 - 7, lab, { anchor: 'middle', size: 'label', fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late / 2 }) });
        else tickLabel(k, m.nodes, cx, y0 - 7, lab, { anchor: 'middle', fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late / 2 }) });
      }
      if (i < n - 1) {
        const yy = Math.round(f.y(run)) + 0.5;
        k.piece.rule(k.bg, { kind: 'drop', x1: cx + bw / 2 + 2, y1: yy, x2: cx + slot - bw / 2 - 2, y2: yy, fade: true, dl: stagger(i, { step: 'wide', from: STAGGER.late / 2 }) });
      }
    });
    catAxis(k, d.items.map((b, i) => ({ cx: f.x0 + slot * (i + 0.5), s: b.short, strong: !!b.total && i > 0 })), f.yb + 17, { slot, W: k.W });
  },
};

/* ---------- pareto ---------- */
export interface ParetoData {
  /** Value-axis ticks (lowest first); omit for round ticks. */
  axis?: number[];
  caption: string;
  measure: string;
  items: { label: string; short: string; value: number }[];
}
export const pareto: ChartSpec<ParetoData> = {
  id: 'pareto',
  name: 'Pareto',
  use: 'Use it for finding the few causes behind most of the volume, with a running share on the right.',
  accent: 'orange',
  summary: 'Support tickets by reason over the last 30 days. Login, billing, sync and slow reports make up 81% of 1,350 tickets.',
  height: aspect(0.6),
  demo: {
    axis: [0, 225, 450],
    caption: 'Support tickets by reason, last 30 days',
    measure: 'Tickets',
    items: [['Login issues', 'Login', 412], ['Billing questions', 'Billing', 298], ['Sync errors', 'Sync', 221], ['Slow reports', 'Reports', 164], ['Export failures', 'Export', 97], ['Mobile crashes', 'Mobile', 71], ['API limits', 'API', 48], ['Other', 'Other', 39]].map(([label, short, value]) => ({ label: label as string, short: short as string, value: value as number })),
  },
  legend: () => [
    { key: 'tickets', label: 'Tickets, top causes solid (left axis)', tone: 'acc' },
    { key: 'cum', label: 'Cumulative share (right axis)', tone: 'ink', texture: 'line' },
  ],
  table: (d) => {
    let c = 0;
    const tot = d.items.reduce((a, t) => a + t.value, 0);
    return { caption: d.caption, columns: ['Category', d.measure, 'Cumulative share'], rows: d.items.map((t) => { c += t.value; return [t.label, fmtInt(t.value), fmtPct((c / tot) * 100, 1)]; }) };
  },
  build(k, { data: d }) {
    const tot = d.items.reduce((a, t) => a + t.value, 0);
    const rgut = Math.ceil(measure('100%')) + 14;
    const t = axisOf(d.axis, () => niceTicks(0, Math.max(...d.items.map((i) => i.value)), 3));
    // Narrow plots: the short names would be cut to a few letters, so they take two rows (every other one lower) and show whole.
    const roughSlot = (k.W - (Math.ceil(measure(fmtK(t.hi))) + 14) - rgut) / d.items.length;
    const twoRows = Math.max(...d.items.map((i) => measure(i.short))) + 10 > roughSlot;
    const f = k.vframe({ max: t.hi, fmt: (v) => fmtK(v), right: rgut, top: 30, bottom: twoRows ? 42 : 26, ticks: { lo: 0, hi: t.hi, t: [0, t.hi / 2, t.hi], step: t.hi / 2 } });
    const y2 = (v: number) => f.y((v / 100) * t.hi);
    [0, 50, 100].forEach((p) => tickLabel(k, k.bg, k.W, Math.round(y2(p)) + 4, `${p}%`, { anchor: 'end' }));
    const ry = Math.round(y2(80)) + 0.5;
    k.piece.rule(k.bg, { kind: 'target', x1: f.x0, y1: ry, x2: f.x1, y2: ry });
    const n = d.items.length;
    const slot = (f.x1 - f.x0) / n;
    const bw = Math.min(40, slot - Math.max(4, slot * 0.28));
    const tp = k.piece.texture('tick', 't3', INK_PLAIN);
    let c = 0;
    const pts: [number, number][] = [];
    let idx80 = -1;
    d.items.forEach((it, i) => {
      c += it.value;
      const p = (c / tot) * 100;
      if (idx80 < 0 && p >= 80) idx80 = i;
    });
    c = 0;
    d.items.forEach((it, i) => {
      c += it.value;
      const cx = f.x0 + slot * (i + 0.5);
      const p = (c / tot) * 100;
      const few = i <= idx80;
      pts.push([cx, y2(p)]);
      const m = k.mark('cat', { title: it.label, rows: [sw(few ? 'acc' : 't3', d.measure, fmtInt(it.value)), row('Share', fmtPct((it.value / tot) * 100, 1)), sw('ink', 'Cumulative', fmtPct(p, 1))] }, [f.x0 + slot * i, f.top, slot, f.yb - f.top]);
      k.piece.bar(m.nodes, cx - bw / 2, f.y(it.value), cx + bw / 2, f.yb, { end: 't', tone: few ? 'acc' : 't3', ...(few ? {} : { fill: tp }), grow: 'y', dl: stagger(i), series: 'tickets' });
      const pt = pts[i]!;
      const prev = i > 0 ? pts[i - 1]! : null;
      if (prev) k.piece.seriesLine(m.nodes, `M${prev[0].toFixed(1)},${prev[1].toFixed(1)} L${pt[0].toFixed(1)},${pt[1].toFixed(1)}`, { tone: 'ink', width: 'mark', draw: true, dl: stagger(i, { step: 'wide' }), series: 'cum' });
      k.piece.point(m.nodes, pt[0], pt[1], { tone: i === idx80 ? 'acc' : 'ink', size: i === idx80 ? 'hover' : 'md', dl: stagger(i, { step: 'wide' }), series: 'cum' });
    });
    if (twoRows) {
      d.items.forEach((it, i) => {
        const per = 2 * slot - 6;
        const cut = fitText(it.short, per, 12);
        const w = Math.min(measure(it.short), per);
        tickLabel(k, k.bg, Math.min(k.W - w / 2, Math.max(w / 2, f.x0 + slot * (i + 0.5))), f.yb + 17 + (i % 2) * 14, cut.s, { anchor: 'middle', title: cut.title });
      });
    } else catAxis(k, d.items.map((it, i) => ({ cx: f.x0 + slot * (i + 0.5), s: it.short })), f.yb + 17, { slot, W: k.W });
    if (idx80 >= 0) k.callout(pts[idx80]![0], 12, pts[idx80]![1], fmtPct((d.items.slice(0, idx80 + 1).reduce((a, t) => a + t.value, 0) / tot) * 100), `top ${idx80 + 1} reasons`, { dl: STAGGER.late, series: 'cum' });
  },
};

/* ---------- range bar ---------- */
export interface RangeBarData {
  /** Value-axis ticks (lowest first); omit for round ticks. */
  axis?: number[];
  caption: string;
  unit: string;
  context: string;
  rows: { label: string; low: number; high: number }[];
}
export const rangeBar: ChartSpec<RangeBarData> = {
  id: 'range-bar',
  name: 'Range bar',
  use: 'Use it for showing the spread between a low and a high value for each category.',
  accent: 'orange',
  variants: [['hi', 'By high'], ['sp', 'By spread']],
  summary: 'Average July low and high temperatures by city. Dubai is hottest at 30 to 42 °C; Sydney, in winter, is coolest at 8 to 17 °C.',
  height: (_w, d) => d.rows.length * 36 + 30,
  demo: {
    axis: [0, 15, 30, 45],
    caption: 'Average July temperature by city (°C)',
    unit: '°C',
    context: 'in July',
    rows: [['Reykjavik', 9, 14], ['London', 14, 24], ['Paris', 15, 26], ['Madrid', 19, 33], ['Cairo', 23, 35], ['Dubai', 30, 42], ['Singapore', 25, 31], ['Tokyo', 23, 30], ['Sydney', 8, 17]].map(([label, low, high]) => ({ label: label as string, low: low as number, high: high as number })),
  },
  legend: () => [
    { key: 'low', label: 'Low', tone: 'ink', texture: 'ring' },
    { key: 'high', label: 'High', tone: 'ink' },
  ],
  table: (d) => ({ caption: d.caption, columns: ['Category', 'Low', 'High', 'Spread'], rows: d.rows.map((r) => [r.label, `${r.low} ${d.unit}`, `${r.high} ${d.unit}`, `${r.high - r.low} ${d.unit}`]) }),
  build(k, { data: d, variant }) {
    /* Endpoints (the Dumbbell's marks): a hairline rule per row, a 2px link from a hollow Low
       to a solid High. The sort leader is the one accent row and shows its values; any other
       row shows them while hovered or focused (pins), on the surface-softer row wash. */
    const rows = d.rows.slice().sort(variant === 'sp' ? (a, b) => b.high - b.low - (a.high - a.low) : (a, b) => b.high - a.high);
    const gut = colGut(d.rows.map((r) => r.label), k.W, 0.34);
    const room = Math.ceil(Math.max(...d.rows.map((r) => Math.max(measure(`${r.low}°`, 12, 600), measure(`${r.high}°`, 12, 600))))) + 12;
    const bot = k.H - 26;
    const rh = bot / rows.length;
    const t = axisOf(d.axis, () => niceTicks(Math.min(0, ...d.rows.map((r) => r.low)), Math.max(...d.rows.map((r) => r.high)), 3));
    const x0 = gut + room;
    const x1 = k.W - room;
    const s = k.hscale(x0, x1, t.lo, t.hi, (v) => `${v}°`, 0, bot, { noBase: true, ticks: t });
    rows.forEach((r, i) => {
      const cy = rh * (i + 0.5);
      const lead = i === 0;
      const tone: ChartTone = lead ? 'acc' : 't3';
      const xl = s.x(r.low);
      const xh = s.x(r.high);
      const dl = stagger(i);
      const m = k.mark('t', { title: `${r.label} ${d.context}`, rows: [sw(tone, 'Low', `${r.low} ${d.unit}`), sw(tone, 'High', `${r.high} ${d.unit}`), row('Spread', `${r.high - r.low} ${d.unit}`)] }, [4, rh * i + 2, k.W - 8, rh - 4]);
      m.wash = true;
      // label and hairline ride with the mark, so they sit on top of its hover wash
      catLabel(k, m.nodes, gut - 10, cy + 4, r.label, { anchor: 'end', strong: lead });
      k.piece.rule(m.nodes, { kind: 'grid', x1: x0, y1: Math.round(cy) + 0.5, x2: x1, y2: Math.round(cy) + 0.5 });
      k.piece.rule(m.nodes, { kind: 'link', tone: lead ? 'acc' : 't2', sw: STROKE.line, x1: xl, y1: cy, x2: xh, y2: cy, fade: true, dl, series: 'high' });
      k.piece.point(m.nodes, xl, cy, { kind: 'hollow', tone, size: 'lg', grow: 's', dl, series: 'low' });
      k.piece.point(m.nodes, xh, cy, { tone, size: 'lg', grow: 's', dl, series: 'high' });
      const ends: ChartNode[] = [];
      tickLabel(k, ends, xl - 10, cy + 4, `${r.low}°`, { anchor: 'end', strong: true });
      tickLabel(k, ends, xh + 10, cy + 4, `${r.high}°`, { strong: true });
      if (lead) m.nodes.push({ t: 'g', children: ends, fade: true, dl: STAGGER.late });
      else m.pins = ends;
    });
  },
};

/* ---------- small multiples ---------- */
export interface SmallMultiplesData {
  /** Value-axis ticks (lowest first); omit for round ticks. */
  axis?: number[];
  caption: string;
  measure: string;
  unit: string;
  categories: string[];
  groups: { label: string; values: number[] }[];
}
const smallMultiples: ChartSpec<SmallMultiplesData> = {
  id: 'small-multiples',
  name: 'Small multiples',
  use: 'Use it for comparing the same shape across many groups without stacking them in one crowded chart.',
  accent: 'purple',
  summary: 'Orders by weekday in six regions, on one shared scale. North America peaks on Saturday at 61k; the Middle East is busiest midweek.',
  height: (w, d) => {
    const cols = w >= 520 ? 3 : 2;
    const rows = Math.ceil(d.groups.length / cols);
    return rows * 132 + (rows - 1) * 16;
  },
  demo: {
    axis: [0, 75],
    caption: 'Orders by weekday per region (thousands)',
    measure: 'Orders',
    unit: 'k',
    categories: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    groups: [
      { label: 'North America', values: [42, 45, 47, 46, 52, 61, 38] },
      { label: 'Europe', values: [38, 40, 41, 43, 47, 44, 29] },
      { label: 'Asia Pacific', values: [33, 34, 36, 35, 39, 48, 44] },
      { label: 'Latin America', values: [18, 19, 21, 22, 26, 31, 24] },
      { label: 'Middle East', values: [12, 14, 15, 16, 13, 9, 11] },
      { label: 'Africa', values: [8, 9, 9, 10, 12, 14, 11] },
    ],
  },
  table: (d) => ({ caption: d.caption, columns: ['Category', ...d.categories], rows: d.groups.map((g) => [g.label, ...g.values.map((v) => `${v}${d.unit}`)]) }),
  build(k, { data: d }) {
    const cols = k.W >= 520 ? 3 : 2;
    const gx = 16;
    const gy = 16;
    const ph = 132;
    const hi = axisOf(d.axis, () => niceTicks(0, Math.max(...d.groups.flatMap((g) => g.values)), 2)).hi;
    const gut = Math.ceil(Math.max(measure(`${hi}${d.unit}`), measure('0'))) + 12;
    const pw = (k.W - gut - gx * (cols - 1)) / cols;
    const nCat = d.categories.length;
    d.groups.forEach((g, ri) => {
      const col = ri % cols;
      const rw = Math.floor(ri / cols);
      const px = gut + col * (pw + gx);
      const py = rw * (ph + gy);
      const cut = fitText(g.label, pw, 12);
      k.piece.axisLabel(k.bg, px, py + 12, cut.s, { kind: 'ttl', title: cut.title });
      const top = py + 40;
      const yb = py + ph - 20;
      const y = (v: number) => yb - (v / hi) * (yb - top);
      [0, hi].forEach((v) => {
        k.hgrid(px, px + pw, y(v), v === 0);
        if (col === 0) tickLabel(k, k.bg, gut - 8, Math.round(y(v)) + 4, v ? `${v}${d.unit}` : '0', { anchor: 'end' });
      });
      const slot = pw / nCat;
      const bw = Math.max(4, Math.min(18, slot - Math.max(3, slot * 0.34)));
      const pk = g.values.indexOf(Math.max(...g.values));
      g.values.forEach((v, i) => {
        const cx = px + slot * (i + 0.5);
        const peak = i === pk;
        const m = k.mark('o', { title: `${g.label} · ${d.categories[i]}`, rows: [sw(peak ? 'acc' : 't3', d.measure, `${v}${d.unit}`), ...(peak ? [row('Busiest', 'Yes')] : [])] }, [px + slot * i, top - 16, slot, yb - top + 16]);
        // striped bar; the draw-in is capped, so a panel far down a long grid is never caught half drawn
        const kids: ChartNode[] = [];
        k.ticks(kids, cx - bw / 2, y(v), cx + bw / 2, yb, peak ? 'acc' : 't3', { gap: 2 });
        m.nodes.push({ t: 'g', grow: 'y', dl: stagger(ri * nCat + i, { step: 'tight', max: STAGGER.late / 2 }), children: kids });
        if (peak) tickLabel(k, m.nodes, cx, y(v) - 6, `${v}${d.unit}`, { anchor: 'middle', strong: true, fade: true, dl: stagger(ri, { step: 'wide', from: STAGGER.late }) });
        tickLabel(k, k.bg, cx, yb + 14, d.categories[i]!.charAt(0), { anchor: 'middle', strong: peak });
      });
    });
  },
};

export const comparisonCharts = {
  'vertical-bar': verticalBar,
  'horizontal-bar': horizontalBar,
  'grouped-bar': groupedBar,
  'diverging-bar': divergingBar,
  lollipop,
  'dot-plot': dotPlot,
  dumbbell,
  bullet,
  waterfall,
  pareto,
  'range-bar': rangeBar,
  'small-multiples': smallMultiples,
} as const;
