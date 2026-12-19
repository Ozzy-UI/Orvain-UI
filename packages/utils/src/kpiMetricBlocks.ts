/**
 * Demo data and plain arithmetic for the KPI metric blocks (hour heatmap, KPI row, cash flow,
 * week against week, figure strip, forecast, latency, noise level, score). Nothing here builds
 * markup: the blocks hand these numbers to the chart engine and the metric parts.
 */
import { metricMoneyK, metricNumber } from './metricBlocks';
import type { ForecastData, GroupedBarData, HeatmapData, LimitLineData, NetBarsData, ScaleMeterData, SlotLineData, SlotMeterData, SlotTicksData, TickRingData } from './charts';

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKDAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const hour = (h: number) => `${String(h).padStart(2, '0')}:00`;

/* ---------- hour heatmap ---------- */

export interface HourHeatmapView {
  key: string;
  label: string;
  /** "2–8 Nov" */
  range: string;
  /** What the change is measured against. */
  versus: string;
  total: number;
  previous: number;
  peak: { day: string; hour: string; value: number };
  quietest: { day: string; hour: string };
  data: HeatmapData;
}
function week(seed: number, factor: number, upToHour: number | null): (number | null)[][] {
  const r = seeded(seed);
  const wd = (h: number) => 120 + 3900 * Math.exp(-((h - 10.2) ** 2) / 5) + 3500 * Math.exp(-((h - 15) ** 2) / 6) - 800 * Math.exp(-((h - 12.6) ** 2)) + 700 * Math.exp(-((h - 20.5) ** 2) / 4);
  const we = (h: number) => 90 + 1100 * Math.exp(-((h - 11.5) ** 2) / 9) + 520 * Math.exp(-((h - 20) ** 2) / 6);
  return WEEKDAYS.map((_, i) =>
    Array.from({ length: 24 }, (_x, h) => {
      if (upToHour != null && i === 6 && h > upToHour) return null;
      const v = i < 5 ? wd(h) * [1, 1.07, 1.03, 0.98, 0.86][i]! * (i === 4 && h > 13 ? 0.8 : 1) : we(h) * (i === 5 ? 1 : 0.86);
      return Math.max(40, Math.round(v * factor * (1 + (r() - 0.5) * 0.14)));
    }),
  );
}
const sumWeek = (w: (number | null)[][], toHour = 23) => w.reduce((a, row, i) => a + row.reduce<number>((b, v, h) => b + (v != null && (i < 6 || h <= toHour) ? v : 0), 0), 0);
function heatView(key: string, label: string, range: string, versus: string, w: (number | null)[][], previous: number, now?: HeatmapData['now']): HourHeatmapView {
  let peak = { day: 0, hour: 0, value: -1 };
  let low = { day: 0, hour: 0, value: Infinity };
  w.forEach((row, i) =>
    row.forEach((v, h) => {
      if (v == null) return;
      if (v > peak.value) peak = { day: i, hour: h, value: v };
      if (v < low.value) low = { day: i, hour: h, value: v };
    }),
  );
  return {
    key,
    label,
    range,
    versus,
    total: sumWeek(w),
    previous,
    peak: { day: WEEKDAYS[peak.day]!, hour: hour(peak.hour), value: peak.value },
    quietest: { day: WEEKDAYS[low.day]!, hour: hour(low.hour) },
    data: {
      caption: 'Sessions by weekday and hour',
      measure: 'Sessions',
      rows: WEEKDAYS.map((l, i) => ({ label: l, name: WEEKDAYS_FULL[i]! })),
      columns: Array.from({ length: 24 }, (_, h) => hour(h)),
      // hours still to come show as the lowest value; the heatmap has no gap marker
      values: w.map((row) => row.map((v) => v ?? 0)),
      ...(now ? { now } : {}),
    },
  };
}
export function hourHeatmapViews(): HourHeatmapView[] {
  const thisWeek = week(202, 1, 14);
  const lastWeek = week(77, 0.95, null);
  const prior = week(33, 0.93, null);
  return [
    heatView('this', 'This week', '2–8 Nov', 'vs last week to date', thisWeek, sumWeek(lastWeek, 14), { row: 6, column: 14, label: 'Sun 14:00' }),
    heatView('last', 'Last week', '26 Oct–1 Nov', 'vs the week before', lastWeek, sumWeek(prior)),
  ];
}

/* ---------- KPI row ---------- */

export type KpiPeriod = '7d' | '30d' | '90d';
export const KPI_PERIODS: { value: KpiPeriod; label: string; vs: string }[] = [
  { value: '7d', label: '7d', vs: 'vs previous 7 days' },
  { value: '30d', label: '30d', vs: 'vs previous 30 days' },
  { value: '90d', label: '90d', vs: 'vs previous 90 days' },
];
const KPI_POINTS: Record<KpiPeriod, number> = { '7d': 7, '30d': 30, '90d': 45 };
const KPI_DAYS: Record<KpiPeriod, number> = { '7d': 7, '30d': 30, '90d': 90 };
function dayLabel(index: number, count: number, days: number): string {
  const d = new Date(Date.UTC(2026, 10, 8));
  d.setUTCDate(d.getUTCDate() - Math.round(((count - 1 - index) * days) / count));
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}
function trendSeries(seed: number, n: number, base: number, amp: number, trend: number): number[] {
  const r = seeded(seed);
  return Array.from({ length: n }, (_, i) => base * (1 + (trend * i) / n) + amp * (Math.sin(i / 2.3) * 0.5 + (r() - 0.5)));
}
export interface KpiFigure {
  key: string;
  title: string;
  /** A number, or text for figures that need their decimals ("2.1"). */
  value: number | string;
  unit?: string;
  currency?: string;
  /** Percent, or points for churn. */
  change: number;
  invert?: boolean;
  absolute?: string;
  chart: { kind: 'slot-ticks'; data: SlotTicksData } | { kind: 'slot-line'; data: SlotLineData } | { kind: 'slot-meter'; data: SlotMeterData };
}
export function kpiFigures(period: KpiPeriod): KpiFigure[] {
  const i = period === '7d' ? 0 : period === '30d' ? 1 : 2;
  const n = KPI_POINTS[period];
  const days = KPI_DAYS[period];
  const rev = trendSeries(11 + i, n, 1, 0.35, 0.25);
  const revSum = rev.reduce((a, b) => a + b, 0);
  const revTotal = [11890, 48210, 139640][i]!;
  const users = trendSeries(21 + i, n, 1, 0.18, -0.04);
  const usersBase = [1812, 2524, 4106][i]! / [2.3, 4.1, 6][i]!;
  const churn = [1.9, 2.1, 2.4][i]!;
  const r = seeded(41 + i);
  const sessions = Array.from({ length: Math.min(n, 30) }, () => 190 + r() * 130);
  const figures: KpiFigure[] = [
    {
      key: 'revenue',
      title: 'Revenue',
      value: (revTotal / 1000).toFixed(1),
      unit: 'k',
      currency: '$',
      change: [4.2, 12.4, 9.1][i]!,
      chart: { kind: 'slot-ticks', data: { caption: `Daily revenue over the last ${days} days`, series: 'Revenue', format: 'usd', values: rev.map((v, k) => ({ label: dayLabel(k, n, days), value: Math.round((v / revSum) * revTotal) })) } },
    },
    {
      key: 'users',
      title: 'Active users',
      value: [1812, 2524, 4106][i]!,
      change: [-2.0, -1.3, 6.5][i]!,
      chart: { kind: 'slot-line', data: { caption: `Daily active users over the last ${days} days`, series: 'Active users', format: 'number', points: users.map((v, k) => ({ label: dayLabel(k, n, days), value: Math.round(usersBase * v) })) } },
    },
    {
      key: 'churn',
      title: 'Churn',
      value: churn.toFixed(1),
      unit: '%',
      change: [-0.3, -0.4, 0.2][i]!,
      invert: true,
      absolute: `${[-0.3, -0.4, 0.2][i]! > 0 ? '+' : '−'}${Math.abs([-0.3, -0.4, 0.2][i]!).toFixed(1)} pt`,
      chart: { kind: 'slot-meter', data: { caption: `Churn ${churn.toFixed(1)}% against a 3% limit, on a 0 to 5% scale`, value: Math.round((churn / 5) * 100), target: 60, targetLabel: 'limit 3%', ends: ['0%', '5%'], used: 'Churned', free: 'Retained', measure: 'Of the 5% scale' } },
    },
    {
      key: 'session',
      title: 'Avg. session',
      value: [263, 248, 236][i]!,
      unit: 's',
      change: [6.0, 1.5, -2.1][i]!,
      chart: { kind: 'slot-ticks', data: { caption: `Average session length over the last ${Math.min(days, 30)} days`, series: 'Session', format: 'number', values: sessions.map((v, k) => ({ label: dayLabel(k, sessions.length, Math.min(days, 30)), value: Math.round(v) })) } },
    },
  ];
  return figures;
}
/** 263 s → "4m 23s" for the key value. */
export function minutesAndSeconds(total: number): string {
  const s = Math.round(total);
  return `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`;
}

/* ---------- cash flow (money in against money out) ---------- */

export interface CashFlowYear {
  key: string;
  label: string;
  net: number;
  previousNet: number;
  versus: string;
  moneyIn: number;
  moneyOut: number;
  monthsAtLoss: number;
  data: NetBarsData;
}
const FLOW = {
  2025: { i: [98, 102, 110, 108, 115, 121, 117, 124, 126, 131, 129, 140], o: [92, 99, 104, 111, 108, 113, 119, 115, 117, 121, 124, 128] },
  2026: { i: [118, 124, 131, 127, 139, 142, 136, 148, 151, 157], o: [104, 109, 121, 133, 126, 128, 141, 132, 135, 138] },
} as const;
export function cashFlowYears(): CashFlowYear[] {
  const sum = (a: readonly number[], n = a.length) => a.slice(0, n).reduce((s, v) => s + v, 0);
  return ([2026, 2025] as const).map((y) => {
    const d = FLOW[y];
    const net = sum(d.i) - sum(d.o);
    const previousNet = y === 2026 ? sum(FLOW[2025].i, 10) - sum(FLOW[2025].o, 10) : 64;
    return {
      key: String(y),
      label: String(y),
      net,
      previousNet,
      versus: y === 2026 ? 'vs Jan–Oct 2025' : 'vs 2024',
      moneyIn: sum(d.i),
      moneyOut: sum(d.o),
      monthsAtLoss: d.i.filter((v, k) => v < d.o[k]!).length,
      data: {
        caption: `Money in and out per month, ${y}`,
        unit: { prefix: '$', suffix: 'k' },
        categories: MONTHS,
        period: String(y),
        upLabel: 'Money in',
        downLabel: 'Money out',
        netLabel: 'Net',
        max: 160,
        up: MONTHS.map((_m, k) => d.i[k] ?? null),
        down: MONTHS.map((_m, k) => d.o[k] ?? null),
      },
    };
  });
}

/* ---------- this week against last week ---------- */

export interface WeekMeasure {
  key: string;
  label: string;
  title: string;
  unit?: string;
  currency?: string;
  total: number;
  previous: number;
  shown: string;
  previousShown: string;
  data: GroupedBarData;
}
export function weekMeasures(): WeekMeasure[] {
  const sets = [
    { key: 'orders', label: 'Orders', title: 'Orders this week', unit: 'orders', t: [118, 132, 127, 141, 156, 92, 62], l: [104, 121, 119, 128, 137, 83, 45], u: { prefix: '', suffix: '' } },
    { key: 'revenue', label: 'Revenue', title: 'Revenue this week', currency: '$', t: [4.4, 4.9, 4.8, 5.3, 5.9, 3.5, 2.3], l: [3.9, 4.6, 4.4, 4.8, 5.1, 3.1, 1.7], u: { prefix: '$', suffix: 'k' } },
  ];
  return sets.map((m) => {
    const total = m.t.reduce((a, b) => a + b, 0);
    const previous = m.l.reduce((a, b) => a + b, 0);
    return {
      key: m.key,
      label: m.label,
      title: m.title,
      ...(m.unit ? { unit: m.unit } : {}),
      ...(m.currency ? { currency: m.currency } : {}),
      total: m.key === 'revenue' ? Math.round(total * 10) / 10 : total,
      previous: m.key === 'revenue' ? Math.round(previous * 10) / 10 : previous,
      shown: m.key === 'revenue' ? `$${total.toFixed(1)}k` : total.toLocaleString('en-US'),
      previousShown: m.key === 'revenue' ? `$${previous.toFixed(1)}k` : previous.toLocaleString('en-US'),
      data: {
        caption: `${m.label} per day, this week against last week`,
        unit: m.u,
        categories: WEEKDAYS_FULL.map((d) => d.slice(0, 3)),
        period: '',
        series: [
          { key: 'last', name: 'Last week', values: [...m.l] },
          { key: 'this', name: 'This week', values: [...m.t] },
        ],
        look: { fill: ['hatch', 'tick'], tone: ['t3', 'acc'] },
        axis: m.key === 'revenue' ? { max: 6, step: 2 } : { max: 180, step: 60 },
        callout: { series: 1, index: m.t.indexOf(Math.max(...m.t)), label: 'best day' },
      },
    };
  });
}

/* ---------- figure strip ---------- */

export type StripPeriod = 'today' | '7d' | '30d';
export const STRIP_PERIODS: { value: StripPeriod; label: string; vs: string; now: string; before: string }[] = [
  { value: 'today', label: 'Today', vs: 'vs yesterday', now: 'Today', before: 'Yesterday' },
  { value: '7d', label: '7 days', vs: 'vs previous 7 days', now: 'Last 7 days', before: 'Previous 7 days' },
  { value: '30d', label: '30 days', vs: 'vs previous 30 days', now: 'Last 30 days', before: 'Previous 30 days' },
];
export interface StripFigure {
  key: string;
  label: string;
  now: number;
  previous: number;
  currency?: string;
  decimals: number;
  /** Lower is better (refunds). */
  invert?: boolean;
  /** Show the change as a count instead of a percent. */
  count?: boolean;
  /** One value per interval of the period, adding up to `now`. */
  series: number[];
  /** The previous period's value for one interval. */
  previousPerInterval: number;
}
/** A strip figure as text: its currency, grouped digits and its own decimals. */
export const stripFigureShown = (f: StripFigure, v: number): string => `${f.currency ?? ''}${metricNumber(v, f.decimals)}`;
export function stripFigures(period: StripPeriod): StripFigure[] {
  const i = period === 'today' ? 0 : period === '7d' ? 1 : 2;
  const n = [12, 7, 15][i]!;
  const build = (seed: number, now: number, previous: number, extra: Omit<StripFigure, 'now' | 'previous' | 'series' | 'previousPerInterval'>): StripFigure => {
    const r = seeded(seed + i);
    const raw = Array.from({ length: n }, () => 0.7 + r() * 0.6);
    const sum = raw.reduce((a, b) => a + b, 0);
    return { ...extra, now, previous, series: raw.map((v) => (v / sum) * now), previousPerInterval: previous / n };
  };
  return [
    build(1, [1642.3, 11870, 48210][i]!, [1512.8, 11020, 42890][i]!, { key: 'revenue', label: 'Revenue', currency: '$', decimals: 0 }),
    build(2, [46, 318, 1284][i]!, [44, 297, 1151][i]!, { key: 'orders', label: 'Orders', decimals: 0 }),
    build(3, [35.7, 37.33, 37.55][i]!, [34.38, 37.1, 37.26][i]!, { key: 'aov', label: 'Average order', currency: '$', decimals: 2 }),
    build(4, [1, 3, 12][i]!, [2, 3, 15][i]!, { key: 'refunds', label: 'Refunds', decimals: 0, invert: true, count: true }),
  ];
}

/* ---------- forecast with a target ---------- */

export interface ForecastMeasure {
  key: string;
  label: string;
  /** Forecast at the end of the year. */
  end: number;
  target: number;
  low: number;
  high: number;
  toDate: number;
  unit?: string;
  currency?: string;
  suffix?: string;
  shown: (v: number) => string;
  data: ForecastData;
}
export function forecastMeasures(): ForecastMeasure[] {
  const sets = [
    { key: 'revenue', label: 'Revenue', a: [28, 58, 91, 122, 157, 191, 227, 265, 302, 338], fc: [338, 375, 412], lo: [338, 362, 386], hi: [338, 388, 438], tg: 400, currency: '$', suffix: 'k', cap: 'Revenue running total, $k' },
    { key: 'orders', label: 'Orders', a: [880, 1790, 2800, 3760, 4840, 5880, 6990, 8160, 9310, 10430], fc: [10430, 11560, 12740], lo: [10430, 11290, 12150], hi: [10430, 11820, 13330], tg: 12500, unit: 'orders', cap: 'Orders running total' },
  ];
  return sets.map((m) => {
    const months = Array.from({ length: 12 }, (_, k) => new Date(Date.UTC(2026, k, 1)).toISOString().slice(0, 10));
    const sd = (k: number) => (m.hi[k]! - m.lo[k]!) / 2 / 1.28;
    return {
      key: m.key,
      label: m.label,
      end: m.fc[2]!,
      target: m.tg,
      low: m.lo[2]!,
      high: m.hi[2]!,
      toDate: m.a[9]!,
      ...(m.unit ? { unit: m.unit } : {}),
      ...(m.currency ? { currency: m.currency } : {}),
      ...(m.suffix ? { suffix: m.suffix } : {}),
      shown: (v: number) => (m.key === 'revenue' ? metricMoneyK(v) : metricNumber(v)),
      data: {
        caption: `${m.cap}, Jan to Dec 2026, forecast from October`,
        months,
        actual: [...m.a],
        forecast: m.fc.map((v, k) => ({ v, l80: m.lo[k]!, h80: m.hi[k]!, l95: v - 1.96 * sd(k), h95: v + 1.96 * sd(k) })),
        target: { value: m.tg, label: 'Target' },
      },
    };
  });
}

/* ---------- latency ---------- */

export interface LatencyView {
  key: string;
  label: string;
  average: number;
  p95: number;
  p99: number;
  /** Seconds against the comparison. */
  change: number;
  versus: string;
  data: LimitLineData;
}
export function latencyViews(): LatencyView[] {
  const make = (key: string, label: string, n: number, avg: number, p95: number, p99: number, change: number, versus: string, seed: number): LatencyView => {
    const r = seeded(seed);
    const lat = Array.from({ length: n }, (_, i) => avg * (0.82 + 0.18 * Math.sin((i / (n - 1)) * Math.PI * (n === 24 ? 2 : 7) - 1) + (r() - 0.5) * 0.22));
    if (n === 24) {
      lat[21] = 2.3;
      lat[22] = 2.05;
    }
    lat[n - 1] = avg;
    const req = Array.from({ length: n }, (_, i) => (n === 24 ? 2 + 3.2 * Math.exp(-(((i - 8) / 5) ** 2)) + 3.6 * Math.exp(-(((i - 20) / 4) ** 2)) : 3 + 2.4 * Math.sin(i / 3) ** 2 + r() * 0.8));
    const label2 = (i: number) => {
      if (i === n - 1) return 'Now';
      if (n === 24) return hour((15 + i) % 24);
      const d = new Date(Date.UTC(2026, 10, 8, 14));
      d.setUTCHours(d.getUTCHours() - (n - 1 - i) * 4);
      return `${WEEKDAYS[(d.getUTCDay() + 6) % 7]!} ${hour(d.getUTCHours())}`;
    };
    return {
      key,
      label,
      average: avg,
      p95,
      p99,
      change,
      versus,
      data: {
        caption: `Average latency over the last ${n === 24 ? '24 hours' : '7 days'}, against a 2 second limit`,
        series: 'Avg latency',
        axis: 'Seconds',
        unit: 's',
        max: 3,
        limit: { value: 2, label: '2s' },
        overLabel: 'Over limit',
        points: lat.map((value, i) => ({ label: label2(i), value, requests: req[i]! })),
        requests: { label: 'Requests', unit: 'k' },
        ends: [n === 24 ? '15:00' : 'Mon 2 Nov', 'Now'],
      },
    };
  };
  return [make('24h', '24h', 24, 1.8, 3.6, 5.9, 0.3, 'vs yesterday', 9), make('7d', '7d', 42, 1.6, 3.2, 5.4, -0.1, 'vs previous 7 days', 19)];
}

/* ---------- noise level ---------- */

const NOISE_SCALE = { low: 30, high: 120, limit: 85 } as const;
export type NoiseZone = 'Quiet' | 'Moderate' | 'Loud';
export interface NoiseRoom {
  key: string;
  label: string;
  level: number;
  peak: number;
  peakAt: string;
  average: number;
  zone: string;
  accent: 'green' | 'orange' | 'red';
  meter: ScaleMeterData;
  hour: SlotTicksData;
}
export function noiseRooms(): NoiseRoom[] {
  const rooms = [
    { key: 'office', label: 'Open office', level: 40, peak: 58, peakAt: '11:20', average: 43, zone: 'Quiet', seed: 17, pi: 22 },
    { key: 'workshop', label: 'Workshop', level: 78, peak: 91, peakAt: '10:05', average: 74, zone: 'Moderate, near the limit', seed: 61, pi: 12 },
  ];
  return rooms.map((room) => {
    const r = seeded(room.seed);
    const vals = Array.from({ length: 36 }, (_, i) => Math.round(room.average + (r() - 0.5) * 14 + 4 * Math.sin(i / 4)));
    vals[35] = room.level;
    vals[room.pi] = room.peak;
    return {
      key: room.key,
      label: room.label,
      level: room.level,
      peak: room.peak,
      peakAt: room.peakAt,
      average: room.average,
      zone: room.zone,
      accent: room.level < 55 ? 'green' : room.level < NOISE_SCALE.limit ? 'orange' : 'red',
      meter: {
        caption: `${room.label}: ${room.level} dB on a ${NOISE_SCALE.low} to ${NOISE_SCALE.high} dB scale, peak ${room.peak} dB, limit ${NOISE_SCALE.limit} dB`,
        name: room.label,
        unit: 'dB',
        low: NOISE_SCALE.low,
        high: NOISE_SCALE.high,
        value: room.level,
        peak: { value: room.peak, at: room.peakAt },
        limit: NOISE_SCALE.limit,
        zones: [{ label: 'Quiet', from: 30, to: 55 }, { label: 'Moderate', from: 55, to: 85 }, { label: 'Loud', from: 85, to: 120 }],
        marks: [55, NOISE_SCALE.limit],
        ends: ['Low', 'High'],
      },
      hour: { caption: `${room.label}, noise over the last hour`, series: 'Level (dB)', format: 'number', max: NOISE_SCALE.high, values: vals.map((value, i) => ({ label: i === 35 ? 'Now' : `${Math.round(((35 - i) * 5) / 3)} min ago`, value })) },
    } as NoiseRoom;
  });
}

/* ---------- score ---------- */

export interface ScoreQuarter {
  key: string;
  label: string;
  caption: string;
  parts: { key: string; label: string; got: number; of: number }[];
  total: number;
  previous: number;
  versus: string;
  ring: TickRingData;
}
export function scoreQuarters(): ScoreQuarter[] {
  const q = (key: string, label: string, got: number[], previous: number, versus: string): ScoreQuarter => {
    const of = [30, 25, 20, 25];
    const names = ['Quality', 'Delivery', 'Communication', 'Reliability'];
    return { key, label: key.toUpperCase(), caption: label, parts: names.map((n, i) => ({ key: n.toLowerCase(), label: n, got: got[i]!, of: of[i]! })), total: got.reduce((a, b) => a + b, 0), previous, versus, ring: { caption: `Supplier score ${got.reduce((a, b) => a + b, 0)} out of 100, ${label}`, parts: names.map((n, i) => ({ key: n.toLowerCase(), name: n, got: got[i]!, of: of[i]! })), sub: label, suffix: '/100' } };
  };
  return [q('q4', 'Q4 2026 to date', [26, 21, 18, 15], 74, 'vs Q3'), q('q3', 'Q3 2026', [24, 19, 17, 14], 71, 'vs Q2')];
}
