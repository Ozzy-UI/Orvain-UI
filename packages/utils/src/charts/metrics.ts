import { fmtInt, fmtK, measure, niceTicks } from './kit';
import { type ChartSpec } from './spec';
import type { ChartMarkFill, ChartNode, ChartTipRow, ChartTone } from './scene';
import { MON } from './trendlib';
import { BADGE, CHART_SIZE, DOT, TEXT_SIZE, TICK_SIZE, stagger, type ChartDotSize } from './constants';
import { REVEAL } from './trends';
import { fitText } from './sceneLabels';

/**
 * Charts the metric blocks lean on: ranked bars split by series, a stack of
 * dots per day, and a strip of status slots per service. Same engine, value
 * card, keyboard model and hidden table as the rest of the library.
 */

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const sw = (swatch: ChartMarkFill, label: string, value: string): ChartTipRow => ({ swatch, label, value });
const row = (label: string, value: string): ChartTipRow => ({ label, value });
const hmin = (min: number) => {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return h ? `${h}h${m ? ` ${m}m` : ''}` : m ? `${m} min` : '';
};

/* ====================================================================
 * Ranked bars: a horizontal bar stacked from up to two series
 * ==================================================================== */
export interface RankedBarsData {
  caption: string;
  /** Short unit after a value ("h"). */
  unit: string;
  /** What a row is ("Task"). */
  category: string;
  /** One or two series; the first is solid, the second ticks. */
  series: { key: string; name: string }[];
  rows: { label: string; values: number[] }[];
}
const rankedBars: ChartSpec<RankedBarsData> = {
  id: 'ranked-bars',
  name: 'Ranked bars',
  use: 'Use it for a few categories in order of size, split by up to two series.',
  accent: 'blue',
  summary: 'Hours by task, ranked, split by platform. Design leads with 710 hours, then programming with 730; support has the fewest at 145.',
  height: (w, d) => d.rows.length * (w < 440 ? 44 : 32) + 18,
  legend: (_v, d) => d.series.map((s, i) => ({ key: s.key, label: s.name, tone: i ? ('t3' as const) : ('acc' as const), texture: i ? ('tick' as const) : ('solid' as const) })),
  demo: {
    caption: 'Hours by task, last 30 days',
    unit: 'h',
    category: 'Task',
    series: [{ key: 'win', name: 'Windows' }, { key: 'mac', name: 'macOS' }],
    rows: [['Programming', 386, 344], ['Design', 412, 298], ['Meetings', 240, 188], ['Research', 162, 141], ['Writing', 118, 96], ['Support', 84, 61]].map(([label, a, b]) => ({ label: label as string, values: [a as number, b as number] })),
  },
  table: (d) => ({ caption: d.caption, columns: [d.category, ...d.series.map((s) => s.name), 'Total'], rows: [...d.rows].sort((a, b) => b.values.reduce((x, y) => x + y, 0) - a.values.reduce((x, y) => x + y, 0)).map((r) => [r.label, ...r.values.map((v) => `${fmtInt(v)}${d.unit}`), `${fmtInt(r.values.reduce((x, y) => x + y, 0))}${d.unit}`]) }),
  build(k, { data: d, w }) {
    const tot = (r: { values: number[] }) => r.values.reduce((a, b) => a + b, 0);
    const R = [...d.rows].sort((a, b) => tot(b) - tot(a));
    const narrow = w < 440;
    const rh = narrow ? 44 : 32;
    // the label column fits the longest name up to a third of the chart (longer names are cut with an ellipsis)
    const Lw = narrow ? 0 : clamp(Math.ceil(Math.max(...R.map((r) => measure(r.label, TEXT_SIZE.tick, 500)))) + 12, 96, w * 0.34);
    const Rw = narrow ? 0 : 56;
    const tw = w - Lw - Rw - (narrow ? 0 : 8);
    const bh = 12;
    const mx = Math.max(...R.map(tot));
    const nt = niceTicks(0, mx, narrow ? 3 : 5);
    const sx = (v: number) => (v / nt.hi) * tw;
    const gy1 = R.length * rh;
    // every nth axis label so each has its own gap (long units like "800h" in a narrow card)
    const tickStep = thinStep(nt.t.map((t) => `${fmtK(t)}${d.unit}`), tw / Math.max(1, nt.t.length - 1), TEXT_SIZE.tick, 400);
    nt.t.forEach((t, i) => {
      const gx = Lw + sx(t);
      k.piece.rule(k.bg, { kind: 'grid', x1: gx, y1: 0, x2: gx, y2: gy1 });
      if (i % tickStep === 0) k.piece.axisLabel(k.bg, gx, gy1 + 14, `${fmtK(t)}${d.unit}`, { anchor: i === 0 ? 'start' : gx + 16 > w ? 'end' : 'middle' });
    });
    R.forEach((r, i) => {
      const ry = i * rh;
      const by = narrow ? ry + 22 : ry + (rh - bh) / 2;
      const total = tot(r);
      const ly = narrow ? ry + 14 : by + bh / 2 + 4;
      // the name keeps to its column (one line, ellipsis, full text in the title): a bar never runs over it
      const totalText = `${fmtInt(total)}${d.unit}`;
      const cut = fitText(r.label, (narrow ? w - measure(totalText, TEXT_SIZE.tick, 600) - 12 : Lw - 10), TEXT_SIZE.tick);
      k.piece.axisLabel(k.bg, 0, ly, cut.s, { kind: 'ttl', title: cut.title });
      k.piece.valueLabel(k.bg, w, ly, totalText, { size: 'tick', anchor: 'end' });
      let x = Lw;
      d.series.forEach((s, si) => {
        const bw = sx(r.values[si] ?? 0);
        const gx = x + (si && x > Lw ? 2 : 0);
        const gw = Math.max(2, bw - (si && x > Lw ? 2 : 0));
        const m = k.mark(s.key, { title: `${r.label} · ${s.name}`, rows: [sw(si ? 't3' : 'acc', s.name, `${fmtInt(r.values[si] ?? 0)}${d.unit}`), row('Share of row', `${Math.round(((r.values[si] ?? 0) / total) * 100)}%`), row('Rank', `${i + 1} of ${R.length}`)] }, [gx, by - 3, gw, bh + 6]);
        if (si === 0) k.piece.bar(m.nodes, gx, by, gx + gw, by + bh, { grow: 'x', dl: stagger(i, { step: 'wide' }) });
        else k.piece.bar(m.nodes, gx, by, gx + gw, by + bh, { fill: k.piece.texture('tick', 't3'), fade: true, dl: stagger(i, { step: 'wide' }) });
        x += bw;
      });
    });
    k.columns = d.series.length;
    k.start = 0;
  },
};

/* ====================================================================
 * Dot stack: a column of dots per day
 * ==================================================================== */
export interface DotStackData {
  caption: string;
  /** What one dot stands for, in minutes. */
  unitMinutes: number;
  series: { key: string; name: string }[];
  /** Per day, how many dots each series fills. */
  days: { label: string; title: string; values: number[]; today?: boolean }[];
  /** A day's goal in dots, drawn as a rule. */
  target?: { dots: number; label: string } | undefined;
}
/** Room at the right for the target pill, so it never covers a column of dots. */
const targetPill = (d: DotStackData, w: number): string => {
  if (!d.target) return '';
  const full = d.target.label;
  const gut = (t: string) => Math.ceil(measure(t, BADGE.fontSize, 500)) + BADGE.paddingInline * 2 + 10;
  // a compact pill (the last word, "8h") when the full one would take over a fifth of the plot; the legend keeps the full name
  return gut(full) > w * 0.2 ? full.split(' ').slice(-1)[0]! : full;
};
const targetGutter = (d: DotStackData, w: number): number => (d.target ? Math.ceil(measure(targetPill(d, w), BADGE.fontSize, 500)) + BADGE.paddingInline * 2 + 10 : 0);
/** Every nth label so each shown one has its own `band`-wide slot. */
const thinStep = (labels: string[], band: number, size: number, weight: number): number => {
  const widest = Math.max(0, ...labels.map((l) => measure(l, size, weight))) + 10;
  return Math.max(1, Math.ceil(widest / band));
};
const dotStack: ChartSpec<DotStackData> = {
  id: 'dot-stack',
  name: 'Dot stack',
  use: 'Use it for a week split into what filled each day, counted in units.',
  accent: 'blue',
  summary: 'Tracked time per day, each dot half an hour: Monday 8.5 hours, Tuesday 8.5, Wednesday 8, Thursday 9, Friday 7, Saturday 30 minutes, Sunday nothing.',
  height: (w, d) => Math.round(Math.min(12, (w - targetGutter(d, w)) / 7 / 3.2) * 10 + 48),
  legend: (_v, d) => [
    ...d.series.map((s, i) => ({ key: s.key, label: s.name, tone: i ? ('t3' as const) : ('acc' as const), texture: 'solid' as const })),
    { label: `Each dot ${d.unitMinutes} min`, tone: 't1', texture: 'solid' },
    ...(d.target ? [{ label: d.target.label, tone: 'ink' as const, texture: 'dash' as const }] : []),
  ],
  demo: {
    caption: 'Tracked time, 2 to 8 November',
    unitMinutes: 30,
    series: [{ key: 'billable', name: 'Billable' }, { key: 'internal', name: 'Internal' }],
    target: { dots: 16, label: 'Day target 8h' },
    days: [['Mon', 'Monday 2 Nov', 14, 3], ['Tue', 'Tuesday 3 Nov', 15, 2], ['Wed', 'Wednesday 4 Nov', 12, 4], ['Thu', 'Thursday 5 Nov', 16, 2], ['Fri', 'Friday 6 Nov', 11, 3], ['Sat', 'Saturday 7 Nov', 1, 0], ['Today', 'Sunday 8 Nov', 0, 0]].map(([label, title, a, b], i) => ({ label: label as string, title: title as string, values: [a as number, b as number], today: i === 6 })),
  },
  table: (d) => ({ caption: d.caption, columns: ['Day', ...d.series.map((s) => s.name), 'Total'], rows: d.days.map((day) => [day.title, ...day.values.map((v) => hmin(v * d.unitMinutes) || '0 min'), hmin(day.values.reduce((a, b) => a + b, 0) * d.unitMinutes) || '0 min']) }),
  build(k, { data: d, w, h }) {
    const n = d.days.length;
    const gut = targetGutter(d, w);
    const band = (w - gut) / n;
    const p = Math.min(12, band / 3.2);
    // the dot size on the marker ladder nearest to a third of the pitch
    const dot = (Object.keys(DOT) as ChartDotSize[]).reduce((a, b) => (Math.abs(DOT[b] - p * 0.34) < Math.abs(DOT[a] - p * 0.34) ? b : a));
    const base = 24 + p * 10;
    if (d.target) {
      const ty = Math.round(base - (d.target.dots / 2) * p) + 0.5;
      const tg: ChartNode[] = [];
      k.piece.rule(tg, { kind: 'target', x1: 0, y1: ty, x2: w - gut + 6, y2: ty });
      k.piece.badge(tg, w, ty, targetPill(d, w), { tone: 'neutral', anchor: 'end' });
      k.fg.push({ t: 'g', children: tg, fade: true, dl: REVEAL.forecast });
    }
    const tones: ChartTone[] = ['acc', 't3'];
    const vStep = thinStep(d.days.map((day) => fmtHalf(day.values.reduce((a, b) => a + b, 0) * d.unitMinutes)), band, TICK_SIZE, 600);
    const lStep = thinStep(d.days.map((day) => day.label), band, TICK_SIZE, 600);
    d.days.forEach((day, i) => {
      const cx = band * (i + 0.5);
      const total = day.values.reduce((a, b) => a + b, 0);
      const rows: ChartTipRow[] = [...d.series.map((s, si) => sw(tones[si] ?? 't3', s.name, hmin((day.values[si] ?? 0) * d.unitMinutes) || '0 min')), { ...row('Total', total ? hmin(total * d.unitMinutes) : 'Nothing tracked'), total: true }];
      const m = k.mark('day', { title: day.title, rows }, [cx - p, base - p * 10, p * 2, p * 10 + 4]);
      for (let q = 0; q < 20; q++) {
        const rr = Math.floor(q / 2);
        const cc = q % 2;
        let acc = 0;
        let tone: ChartTone = 't1';
        d.series.forEach((_s, si) => {
          if (q >= acc && q < acc + (day.values[si] ?? 0)) tone = tones[si] ?? 't3';
          acc += day.values[si] ?? 0;
        });
        k.piece.point(m.nodes, cx + (cc - 0.5) * p, base - rr * p - p / 2, { tone, size: dot, grow: 's', dl: stagger(i * 2 + rr, { step: 'tight' }) });
      }
      if (i % vStep === 0) {
        if (total) k.piece.valueLabel(m.nodes, cx, 12, fmtHalf(total * d.unitMinutes), { size: 'tick', anchor: 'middle' });
        else k.piece.axisLabel(m.nodes, cx, 12, '–', { anchor: 'middle' });
      }
      if (i % lStep !== 0) return;
      if (day.today) k.piece.valueLabel(k.bg, cx, h - 4, day.label, { size: 'tick', anchor: 'middle' });
      else k.piece.axisLabel(k.bg, cx, h - 4, day.label, { anchor: 'middle' });
    });
    k.start = 0;
  },
};
const fmtHalf = (min: number) => `${Math.round((min / 60) * 10) / 10}h`;

/* ====================================================================
 * Service uptime: a strip of status slots per service
 * ==================================================================== */
export interface UptimeData {
  caption: string;
  /** Label of each slot, oldest first ("Mon 2 Nov"). */
  slots: string[];
  /** Ends of the time axis. */
  ends: [string, string];
  services: {
    name: string;
    /** The state right now. */
    status: 'ok' | 'degraded' | 'outage';
    /** Share of time up, 0 to 100. */
    uptime: number;
    /** Per slot: nothing, or the incident in it. */
    incidents: ({ kind: 'degraded' | 'outage'; title: string; minutes: number; open?: boolean | undefined } | null)[];
  }[];
}
const KIND_TONE: Record<'degraded' | 'outage', ChartTone> = { degraded: 'orange', outage: 'red' };
const KIND_LABEL: Record<'degraded' | 'outage', string> = { degraded: 'Degraded', outage: 'Outage' };
const STATUS_LABEL = { ok: 'Operational', degraded: 'Degraded', outage: 'Outage' } as const;
/** The soft badge tone of each service status. */
const STATUS_TONE = { ok: 'success', degraded: 'warning', outage: 'error' } as const;
/** Height of a service: the header (name, status badge, uptime), then the strip. */
const SERVICE_ROW = CHART_SIZE.serviceRow;

function uptimeDemo(): UptimeData {
  const n = 90;
  const today = Date.UTC(2026, 10, 8);
  const slots = Array.from({ length: n }, (_, i) => {
    const dt = new Date(today - (n - 1 - i) * 864e5);
    return `${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][dt.getUTCDay()]} ${dt.getUTCDate()} ${MON[dt.getUTCMonth()]}`;
  });
  const names = ['API', 'Dashboard', 'Webhooks', 'Auth', 'Payments'];
  const inc: { s: number; ago: number; kind: 'degraded' | 'outage'; title: string; m: number; open?: boolean }[] = [
    { s: 2, ago: 0, kind: 'degraded', title: 'Delayed deliveries', m: 46, open: true },
    { s: 4, ago: 2, kind: 'outage', title: 'Card payments failing for some EU customers', m: 9 },
    { s: 2, ago: 18, kind: 'degraded', title: 'Delayed deliveries', m: 38 },
    { s: 0, ago: 36, kind: 'outage', title: 'Elevated error rate', m: 12 },
    { s: 1, ago: 55, kind: 'degraded', title: 'Slow page loads', m: 65 },
    { s: 3, ago: 70, kind: 'degraded', title: 'Sign-in delays', m: 22 },
  ];
  return {
    caption: 'Service uptime, last 90 days',
    slots,
    ends: ['90 days ago', 'Today'],
    services: names.map((name, si) => {
      const incidents: UptimeData['services'][number]['incidents'] = Array.from({ length: n }, () => null);
      let down = 0;
      inc.filter((c) => c.s === si).forEach((c) => {
        incidents[n - 1 - c.ago] = { kind: c.kind, title: c.title, minutes: c.m, open: c.open };
        down += c.kind === 'outage' ? c.m : c.m / 2;
      });
      const now = incidents[n - 1];
      return { name, status: now?.open ? 'degraded' : 'ok', uptime: 100 * (1 - down / (n * 1440)), incidents };
    }),
  };
}
export const uptime: ChartSpec<UptimeData> = {
  id: 'uptime',
  name: 'Service uptime',
  use: 'Use it for the health of a few services day by day, with the incidents behind it.',
  accent: 'green',
  summary: 'Service uptime over 90 days: API 99.99%, Dashboard 99.95%, Webhooks 99.97%, Auth 99.99%, Payments 99.99%. Webhooks is degraded now.',
  height: (_w, d) => d.services.length * SERVICE_ROW + 14,
  legend: () => [
    { label: 'No incidents', tone: 't2', texture: 'box' },
    { label: 'Degraded', tone: 'orange', texture: 'box' },
    { label: 'Outage', tone: 'red', texture: 'box' },
  ],
  demo: uptimeDemo(),
  table: (d) => ({
    caption: d.caption,
    columns: ['Date', 'Service', 'Incident', 'Kind', 'Duration'],
    rows: d.services.flatMap((s) => s.incidents.flatMap((c, i) => (c ? [[d.slots[i]!, s.name, c.title, KIND_LABEL[c.kind], `${hmin(c.minutes)}${c.open ? ' so far' : ''}`]] : []))),
  }),
  build(k, { data: d, w }) {
    const n = d.slots.length;
    const pitch = w / n;
    const tw = clamp(pitch * 0.62, 1.5, 6);
    const th = 24;
    d.services.forEach((s, si) => {
      const ry = si * SERVICE_ROW;
      const ty = ry + 30;
      k.piece.valueLabel(k.bg, 0, ry + 17, s.name);
      k.piece.badge(k.bg, measure(s.name, TEXT_SIZE.label, 600) + 14, ry + 12, STATUS_LABEL[s.status], { tone: STATUS_TONE[s.status], anchor: 'start', fade: false });
      k.piece.valueLabel(k.bg, w, ry + 17, `${s.uptime.toFixed(2)}%`, { size: 'tick', anchor: 'end' });
      s.incidents.forEach((c, i) => {
        const x = i * pitch + (pitch - tw) / 2;
        const rows: ChartTipRow[] = c ? [sw(KIND_TONE[c.kind], KIND_LABEL[c.kind], `${hmin(c.minutes)}${c.open ? ' so far' : ''}`), row(c.title, '')] : [sw('t2', 'No incidents', '')];
        const m = k.mark(s.name, { title: `${s.name} · ${d.slots[i]!}`, rows }, [x - (pitch - tw) / 2, ty - 4, pitch, th + 8]);
        // calm motion: the strip fades in as one, in place (no staggered grow that leaves bars half drawn)
        k.piece.bar(m.nodes, x, ty, x + tw, ty + th, { tone: c ? KIND_TONE[c.kind] : 't2', radius: 'xs', fade: true });
      });
    });
    const ay = d.services.length * SERVICE_ROW + 8;
    k.piece.axisLabel(k.bg, 0, ay, d.ends[0]);
    k.piece.axisLabel(k.bg, w, ay, d.ends[1], { anchor: 'end' });
    k.columns = n;
    k.start = d.services.length * n - 1;
  },
};

export const metricCharts = {
  'ranked-bars': rankedBars,
  'dot-stack': dotStack,
  uptime,
} as const;
