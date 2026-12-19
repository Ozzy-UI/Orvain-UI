/**
 * Model for the metric card blocks (blocks/metrics): the demo data, and the pure
 * functions that turn a period and a focused mark into the key figure, the change
 * and the meta pairs. No markup lives here; React and Vue render the same model.
 */
import type { ChartData, LineData } from './charts';

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** `$1,234` for a whole-number amount. */
export const metricMoney = (v: number): string => `$${Math.round(v).toLocaleString('en-US')}`;
/** `$12.4k` for an amount counted in thousands, to `dp` decimals. */
export const metricThousands = (k: number, dp = 1): string => `$${k.toFixed(dp)}k`;
const pct = (cur: number, prev: number) => ((cur - prev) / prev) * 100;
const sum = (a: readonly number[]) => a.reduce((s, v) => s + v, 0);
const isoDay = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);

/* ------------------------------------------------------------------ metric card */

export interface MetricCardMonth {
  /** 0–11. */
  month: number;
  year: number;
  value: number;
}
export interface MetricCardPeriod {
  id: string;
  label: string;
  /** How many of the latest months it shows. */
  months: number;
}
export const METRIC_CARD_PERIODS: MetricCardPeriod[] = [
  { id: '6', label: '6 mo', months: 6 },
  { id: '12', label: '12 mo', months: 12 },
];
/** Thirteen months, so the first month shown still has a month before it to compare with. */
export const METRIC_CARD_DEMO: MetricCardMonth[] = [
  [9, 2025, 21480], [10, 2025, 22140], [11, 2025, 25860], [0, 2026, 21370], [1, 2026, 20915], [2, 2026, 23480], [3, 2026, 22760],
  [4, 2026, 24105], [5, 2026, 23390], [6, 2026, 25720], [7, 2026, 26040], [8, 2026, 24465], [9, 2026, 27496],
].map(([month, year, value]) => ({ month: month!, year: year!, value: value! }));

export interface MetricCardView {
  chart: ChartData<'vertical-bar'>;
  /** The month the key figure shows (the focused one, else the latest). */
  value: number;
  change: number;
  against: string;
  month: string;
  average: number;
  highest: string;
  summary: string;
}
/** The chart data and key figure of the metric card for the latest `count` months and a focused index (or none). */
export function metricCardView(rows: readonly MetricCardMonth[], count: number, active: number | null): MetricCardView {
  const offset = Math.max(0, rows.length - count);
  const shown = rows.slice(offset);
  const k = active != null && active >= 0 && active < shown.length ? active : shown.length - 1;
  const cur = shown[k]!;
  const prev = rows[offset + k - 1] ?? cur;
  const hi = shown.reduce((a, r) => (r.value > a.value ? r : a), shown[0]!);
  const average = sum(shown.map((r) => r.value)) / shown.length;
  const first = shown[0]!;
  const last = shown[shown.length - 1]!;
  return {
    chart: {
      caption: `Monthly spending, ${MONL[first.month]} ${first.year} to ${MONL[last.month]} ${last.year}`,
      measure: 'Spending',
      axis: [0, 15000, 30000],
      items: shown.map((r) => ({ label: MON[r.month]!, name: `${MONL[r.month]} ${r.year}`, value: r.value })),
      reference: { label: `${shown.length}-month average` },
      bare: true,
      prefix: '$',
    },
    value: cur.value,
    change: pct(cur.value, prev.value),
    against: MONL[prev.month]!,
    month: `${MONL[cur.month]} ${cur.year}`,
    average,
    highest: `${MON[hi.month]} ${hi.year}`,
    summary: `Monthly spending, ${MONL[first.month]} ${first.year} to ${MONL[last.month]} ${last.year}. ${MONL[last.month]} was ${metricMoney(last.value)}; the average is ${metricMoney(average)}.`,
  };
}

/* ------------------------------------------------------------------ monthly rows */

export interface MonthlyRowsPeriod {
  id: string;
  label: string;
  /** Revenue per month, in $k, oldest first. */
  values: number[];
  /** Index (0–11) of the first month. */
  firstMonth: number;
  year: number;
  /** The same months a year earlier, in $k, for the comparison. */
  previousTotal: number;
}
export const MONTHLY_ROWS_DEMO: MonthlyRowsPeriod[] = [
  { id: '2025', label: '2025', values: [236, 241, 252, 260, 271, 284], firstMonth: 4, year: 2025, previousTotal: 1371 },
  { id: '2026', label: '2026', values: [284, 297, 305, 318, 331, 347], firstMonth: 4, year: 2026, previousTotal: 1544 },
];
export interface MonthlyRowsView {
  chart: ChartData<'horizontal-bar'>;
  totalMillions: string;
  change: number;
  range: string;
  average: number;
  best: string;
  summary: string;
}
export function monthlyRowsView(p: MonthlyRowsPeriod): MonthlyRowsView {
  const total = sum(p.values);
  const best = p.values.indexOf(Math.max(...p.values));
  const a = MONL[p.firstMonth]!.slice(0, 3);
  const b = MON[(p.firstMonth + p.values.length - 1) % 12]!;
  return {
    chart: {
      axis: [0, 100000, 200000, 300000, 400000],
      caption: `Subscription revenue by month, ${a} to ${b} ${p.year}`,
      measure: 'Revenue',
      items: p.values.map((value, i) => ({ label: MON[(p.firstMonth + i) % 12]!, value: value * 1000 })),
    },
    totalMillions: (total / 1000).toFixed(2),
    change: pct(total, p.previousTotal),
    range: `${a}–${b} ${p.year}`,
    average: total / p.values.length,
    best: MON[(p.firstMonth + best) % 12]!,
    summary: `Subscription revenue by month, ${a} to ${b} ${p.year}.`,
  };
}

/* ------------------------------------------------------------------ area trend */

export interface AreaTrendPeriod {
  id: string;
  label: string;
  year: number;
  /** Earnings per month in $k, actual first, then the forecast months. */
  values: number[];
  /** How many months are actual (the rest are forecast). */
  actual: number;
  /** The actual total to compare with ($k). */
  previous: number;
  against: string;
}
export const AREA_TREND_DEMO: AreaTrendPeriod[] = [
  { id: '2025', label: '2025', year: 2025, values: [11.8, 12.4, 13.9, 13.1, 15.2, 16.0, 15.4, 17.6, 18.3, 19.1, 20.4, 21.9], actual: 12, previous: 160.3, against: '2024' },
  { id: '2026', label: '2026', year: 2026, values: [14.2, 15.8, 17.1, 16.4, 19.2, 20.6, 19.8, 22.4, 23.1, 24.9, 25.6, 27.2], actual: 10, previous: 152.8, against: 'Jan–Oct 2025' },
];
export interface AreaTrendView {
  chart: LineData;
  earned: number;
  /** The forecast months after the last actual one, in $k. */
  forecastRest: number;
  forecastTotal: number;
  change: number;
  best: string;
  /** "Jan–Oct 2026", or "Full year 2025" when nothing is forecast. */
  range: string;
  forecastLabel: string;
  summary: string;
}
export function areaTrendView(p: AreaTrendPeriod): AreaTrendView {
  const A = p.values.slice(0, p.actual);
  const last = A[A.length - 1]!;
  const best = A.indexOf(Math.max(...A));
  const earned = sum(A);
  const partial = p.actual < 12;
  return {
    chart: {
      caption: `Earnings per month in ${p.year}`,
      measure: 'Earnings',
      points: p.values.map((v, i) => ({ date: isoDay(p.year, i, 1), value: Math.round(v * 1000) })),
      year: { actual: p.actual, axis: [0, 10000, 20000, 30000], forecastLabel: 'Forecast', prefix: '$' },
    },
    earned,
    forecastRest: sum(p.values.slice(p.actual)),
    forecastTotal: sum(p.values),
    change: pct(earned, p.previous),
    best: `${MON[best]}, $${A[best]!.toFixed(1)}k`,
    range: partial ? `${MON[0]}\u2013${MON[p.actual - 1]} ${p.year}` : `Full year ${p.year}`,
    forecastLabel: partial ? `Forecast, ${MON[p.actual]}\u2013${MON[11]}` : '',
    summary: `Earnings per month in ${p.year}: $${p.values[0]}k in January to $${last}k in ${MON[A.length - 1]}${partial ? `, forecast to reach $${p.values[11]}k in December` : ''}.`,
  };
}

/* ------------------------------------------------------------------ launch plan */

export interface LaunchPlanTask {
  id: string;
  name: string;
  group: string;
  /** Day numbers from the plan's first day; `end` is the last day of the task. */
  start: number;
  end: number;
  /** Percent done. */
  done: number;
}
export interface LaunchPlanData {
  /** ISO date of day 0. */
  first: string;
  /** Day number of today. */
  today: number;
  groups: string[];
  tasks: LaunchPlanTask[];
  milestones: { name: string; day: number }[];
}
export const LAUNCH_PLAN_DEMO: LaunchPlanData = {
  first: '2026-10-05',
  today: 34,
  groups: ['Design', 'Build', 'Launch'],
  tasks: [
    { id: 'research', name: 'Research synthesis', group: 'Design', start: 0, end: 9, done: 100 },
    { id: 'wire', name: 'Wireframes', group: 'Design', start: 7, end: 19, done: 100 },
    { id: 'visual', name: 'Visual design', group: 'Design', start: 14, end: 33, done: 100 },
    { id: 'api', name: 'API foundations', group: 'Build', start: 9, end: 31, done: 100 },
    { id: 'web', name: 'Web app', group: 'Build', start: 21, end: 47, done: 54 },
    { id: 'mobile', name: 'Mobile app', group: 'Build', start: 28, end: 51, done: 12 },
    { id: 'qa', name: 'QA and hardening', group: 'Build', start: 42, end: 53, done: 0 },
    { id: 'press', name: 'Press kit', group: 'Launch', start: 21, end: 33, done: 80 },
    { id: 'help', name: 'Help center', group: 'Launch', start: 30, end: 50, done: 30 },
    { id: 'site', name: 'Launch site', group: 'Launch', start: 35, end: 51, done: 0 },
  ],
  milestones: [{ name: 'Design review', day: 18 }, { name: 'Beta', day: 39 }, { name: 'Public launch', day: 53 }],
};
export const LAUNCH_PLAN_PERIODS = [
  { id: '8', label: '8 weeks', from: 0, to: 56 },
  { id: '4', label: '4 weeks', from: 21, to: 49 },
];
export type LaunchPlanStatus = 'Done' | 'Late' | 'At risk' | 'On track' | 'Not started';
/** One row of the launch plan as the Gantt chart draws it: a bar from `start` to `end`, or a milestone (no `end`). */
export interface LaunchPlanRow {
  label: string;
  /** ISO date. */
  start: string;
  /** ISO date of the last day; left out for a milestone. */
  end?: string;
  /** Done part of the bar, 0 to 100. */
  progress?: number;
  status?: 'on-track' | 'at-risk' | 'late';
  group?: string;
}
export interface LaunchPlanView {
  /** The rows, milestones first, then the tasks by group. */
  rows: LaunchPlanRow[];
  /** First and last day shown (ISO). */
  from: string;
  to: string;
  /** Today (ISO). */
  today: string;
  percentDone: number;
  /** Points ahead (positive) or behind (negative) the plan for today. */
  ahead: number;
  tasksDone: string;
  /** The last milestone's date ("27 Nov"). */
  launchDate: string;
  summary: string;
}
export function launchPlanView(plan: LaunchPlanData, win: { from: number; to: number }): LaunchPlanView {
  const at = (n: number) => {
    const [y, m, d] = plan.first.split('-').map(Number);
    return isoDay(y!, m! - 1, d! + n);
  };
  let done = 0;
  let expected = 0;
  let total = 0;
  let finished = 0;
  plan.tasks.forEach((t) => {
    const len = t.end - t.start;
    total += len;
    done += (len * t.done) / 100;
    expected += len * Math.min(1, Math.max(0, (plan.today - t.start) / len));
    if (t.done >= 100) finished++;
  });
  const percentDone = (done / total) * 100;
  return {
    rows: [
      ...plan.milestones.map((m): LaunchPlanRow => ({ label: m.name, start: at(m.day), group: 'Milestones' })),
      ...plan.tasks.map((t): LaunchPlanRow => {
        const len = t.end - t.start;
        const behind = Math.min(1, Math.max(0, (plan.today - t.start) / len)) * 100 - t.done;
        const late = t.done < 100 && plan.today > t.end;
        return {
          label: t.name,
          start: at(t.start),
          end: at(t.end),
          progress: t.done,
          status: late ? 'late' : behind > 15 ? 'at-risk' : 'on-track',
          group: t.group,
        };
      }),
    ],
    from: at(win.from),
    to: at(win.to),
    today: at(plan.today),
    percentDone,
    ahead: percentDone - (expected / total) * 100,
    tasksDone: `${finished} of ${plan.tasks.length}`,
    launchDate: (() => {
      const m = plan.milestones[plan.milestones.length - 1];
      if (!m) return '';
      const [y, mo, d] = plan.first.split('-').map(Number);
      const t = new Date(Date.UTC(y!, mo! - 1, d! + m.day));
      return `${t.getUTCDate()} ${MON[t.getUTCMonth()]}`;
    })(),
    summary: `Launch plan: ${Math.round(percentDone)}% done, ${finished} of ${plan.tasks.length} tasks finished.`,
  };
}

/* ------------------------------------------------------------------ shared */

const hmin = (m: number): string => {
  const r = Math.round(m);
  const h = Math.floor(r / 60);
  const rest = r % 60;
  return h ? `${h}h${rest ? ` ${rest < 10 ? '0' : ''}${rest}m` : ''}` : `${rest} min`;
};
/** Minutes as "6h 40m" for the key figure. */
export const metricDuration = hmin;
export const metricSigned = (n: number, dp = 1): string => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(dp)}`;
/** 1,234 or 1,234.50: grouped, with a fixed number of decimals. */
export const metricNumber = (v: number, decimals = 0): string => v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
/** `$1,234k` for an amount in thousands; `signed` adds the direction (`+$12k`, `−$12k`). */
export const metricMoneyK = (v: number, signed = false): string => {
  const amount = `$${metricNumber(Math.abs(v))}k`;
  return signed ? `${v < 0 ? '−' : '+'}${amount}` : `${v < 0 ? '−' : ''}${amount}`;
};
const metricCompact = (v: number): string => `$${v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : `${(v / 1000).toFixed(v >= 1e5 ? 0 : 1)}k`}`;

/* ------------------------------------------------------------------ ranked bars */

export interface RankedBarsPeriod {
  id: string;
  label: string;
  /** Per task: name, then hours on each of the two series. */
  rows: [string, number, number][];
  previousTotal: number;
  days: number;
  /** How many people the hours come from. */
  people: number;
}
export const RANKED_BARS_SERIES = ['Windows', 'macOS'];
export const RANKED_BARS_DEMO: RankedBarsPeriod[] = [
  { id: '30', label: '30 days', days: 30, people: 14, previousTotal: 2404, rows: [['Programming', 386, 344], ['Design', 412, 298], ['Meetings', 240, 188], ['Research', 162, 141], ['Writing', 118, 96], ['Support', 84, 61]] },
  { id: '90', label: '90 days', days: 90, people: 16, previousTotal: 7012, rows: [['Programming', 1121, 987], ['Design', 1148, 866], ['Meetings', 731, 560], ['Research', 455, 402], ['Writing', 361, 268], ['Support', 259, 182]] },
];
export interface RankedBarsView {
  chart: ChartData<'ranked-bars'>;
  total: number;
  /** Percent against the previous period; null while a series is hidden. */
  change: number | null;
  top: string;
  perPerson: number;
  totals: [number, number];
  summary: string;
}
/** `visible` says which of the two series are shown (at least one). */
export function rankedBarsView(p: RankedBarsPeriod, visible: [boolean, boolean], people = p.people): RankedBarsView {
  const idx = [0, 1].filter((k) => visible[k as 0 | 1]);
  const rows = p.rows.map(([label, a, b]) => ({ label, values: idx.map((k) => (k === 0 ? a : b)) }));
  const total = sum(rows.map((r) => sum(r.values)));
  const all = sum(p.rows.map((r) => r[1] + r[2]));
  const top = rows.slice().sort((a, b) => sum(b.values) - sum(a.values))[0]!.label;
  return {
    chart: {
      caption: `Hours by task, last ${p.days} days`,
      unit: 'h',
      category: 'Task',
      series: idx.map((k) => ({ key: k === 0 ? 'win' : 'mac', name: RANKED_BARS_SERIES[k]! })),
      rows,
    },
    total,
    change: visible[0] && visible[1] ? pct(all, p.previousTotal) : null,
    top,
    perPerson: total / people,
    totals: [sum(p.rows.map((r) => r[1])), sum(p.rows.map((r) => r[2]))],
    summary: `Hours by task, ranked: ${rows.slice().sort((a, b) => sum(b.values) - sum(a.values)).map((r) => `${r.label} ${Math.round(sum(r.values))} hours`).join(', ')}.`,
  };
}

/* ------------------------------------------------------------------ day stack */

export interface DayStackWeek {
  id: string;
  label: string;
  /** ISO date of the first day. */
  start: string;
  /** Per day: billable and internal half hours. */
  days: [number, number][];
  /** The week before, in half hours. */
  previous: number;
  /** The last day is today. */
  current?: boolean;
}
export const DAY_STACK_DEMO: DayStackWeek[] = [
  { id: 'this', label: 'This week', start: '2026-11-02', previous: 80, current: true, days: [[14, 3], [15, 2], [12, 4], [16, 2], [11, 3], [1, 0], [0, 0]] },
  { id: 'last', label: 'Last week', start: '2026-10-26', previous: 79, days: [[13, 4], [14, 3], [15, 2], [12, 5], [10, 2], [0, 0], [0, 0]] },
];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DOWL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const addDays = (iso: string, n: number) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y!, m! - 1, d! + n));
};
export interface DayStackView {
  chart: ChartData<'dot-stack'>;
  minutes: number;
  billable: number;
  internal: number;
  change: number;
  range: string;
  summary: string;
}
export function dayStackView(w: DayStackWeek): DayStackView {
  const bill = sum(w.days.map((d) => d[0]));
  const int = sum(w.days.map((d) => d[1]));
  const end = addDays(w.start, 6);
  const first = addDays(w.start, 0);
  return {
    chart: {
      caption: `Tracked time, ${first.getUTCDate()} to ${end.getUTCDate()} ${MON[end.getUTCMonth()]}`,
      unitMinutes: 30,
      series: [{ key: 'billable', name: 'Billable' }, { key: 'internal', name: 'Internal' }],
      target: { dots: 16, label: 'Day target 8h' },
      days: w.days.map((v, i) => {
        const d = addDays(w.start, i);
        return { label: DOW[d.getUTCDay()]!, title: `${DOWL[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`, values: [v[0], v[1]], ...(w.current && i === 6 ? { today: true } : {}) };
      }),
    },
    minutes: (bill + int) * 30,
    billable: bill * 30,
    internal: int * 30,
    change: pct(bill + int, w.previous),
    range: `${first.getUTCDate()} ${MON[first.getUTCMonth()]}–${end.getUTCDate()} ${MON[end.getUTCMonth()]}`,
    summary: `Tracked time per day, each dot half an hour: ${w.days.map((v, i) => `${DOW[addDays(w.start, i).getUTCDay()]} ${(v[0] + v[1]) / 2} hours`).join(', ')}.`,
  };
}

/* ------------------------------------------------------------------ donut */

export interface DonutPeriod {
  id: string;
  label: string;
  items: [string, number][];
  previousTotal: number;
  against: string;
  range: string;
}
export const DONUT_DEMO: DonutPeriod[] = [
  { id: 'month', label: 'October', range: 'October 2026', against: 'September', previousTotal: 94600, items: [['Cloud infrastructure', 41800], ['Software licences', 19600], ['Contractors', 17200], ['Marketing', 12900], ['Travel', 4100], ['Other', 3400]] },
  { id: 'year', label: '2026', range: '2026 to date', against: 'Jan–Oct 2025', previousTotal: 968000, items: [['Cloud infrastructure', 412000], ['Software licences', 236000], ['Contractors', 198000], ['Marketing', 154000], ['Travel', 62000], ['Other', 38000]] },
];
/** The greys of the donut, darkest first: ink at these opacities. */
const DONUT_SHADES = [0.64, 0.44, 0.27, 0.14];
export interface DonutView {
  chart: ChartData<'pie'>;
  total: number;
  change: number;
  legend: { key: string; label: string; value: string; share: string; tone?: 'n1' | 'n2' | 'n3' | 'n4' }[];
  largest: string;
  summary: string;
}
export function donutView(p: DonutPeriod): DonutView {
  const total = sum(p.items.map((i) => i[1]));
  const tones = ['acc', 'n1', 'n2', 'n3', 'n4', 'n4'] as const;
  const last = p.items.length - 1;
  return {
    chart: {
      caption: 'Spend by category',
      measure: 'Spend',
      centre: p.items[0]![0],
      centreValue: `${Math.round((p.items[0]![1] / total) * 100)}%`,
      labels: false,
      items: p.items.map(([label, value], i) => ({ label, value, tone: tones[i] ?? 'n4', ...(i && i !== last ? { shade: DONUT_SHADES[i - 1] ?? 0.14 } : {}), ...(i === last ? { hatch: true } : {}) })),
    },
    total,
    change: pct(total, p.previousTotal),
    legend: p.items.map(([label, value], i) => ({ key: label, label, value: metricCompact(value), share: `${Math.round((value / total) * 100)}%`, ...(i && i !== last ? { tone: (tones[i] ?? 'n4') as 'n1' | 'n2' | 'n3' | 'n4' } : {}) })),
    largest: `${p.items[0]![0].split(' ')[0]}, ${Math.round((p.items[0]![1] / total) * 100)}%`,
    summary: `Spend by category: ${p.items.map(([l, v]) => `${l} ${metricMoney(v)} (${Math.round((v / total) * 100)}%)`).join(', ')}.`,
  };
}

/* ------------------------------------------------------------------ funnel */

export interface FunnelPeriod {
  id: string;
  label: string;
  values: number[];
  /** Visitor-to-paid rate of the period before, in percent. */
  previousRate: number;
  days: number;
}
const FUNNEL_STEPS = ['Visited pricing', 'Started sign-up', 'Verified email', 'Created a workspace', 'Invited a teammate', 'Subscribed'];
export const FUNNEL_DEMO: FunnelPeriod[] = [
  { id: '7', label: '7d', days: 7, previousRate: 3.61, values: [5860, 2240, 1690, 1180, 505, 204] },
  { id: '30', label: '30d', days: 30, previousRate: 3.08, values: [24800, 9420, 7160, 4980, 2140, 860] },
  { id: '90', label: '90d', days: 90, previousRate: 3.22, values: [76300, 28100, 21600, 15200, 6620, 2720] },
];
export interface FunnelView {
  /** The steps, first to last, as the Funnel chart takes them. */
  steps: { label: string; value: number }[];
  rate: number;
  /** Points against the period before. */
  change: number;
  visitors: number;
  subscribed: number;
  summary: string;
}
export function funnelView(p: FunnelPeriod): FunnelView {
  const v = p.values;
  const rate = (v[v.length - 1]! / v[0]!) * 100;
  return {
    steps: v.map((value, i) => ({ label: FUNNEL_STEPS[i]!, value })),
    rate,
    change: rate - p.previousRate,
    visitors: v[0]!,
    subscribed: v[v.length - 1]!,
    summary: `Sign-up funnel, last ${p.days} days: ${v[0]!.toLocaleString('en-US')} visited pricing and ${v[v.length - 1]!.toLocaleString('en-US')} subscribed, ${rate.toFixed(1)}% overall.`,
  };
}

/* ------------------------------------------------------------------ uptime */

export interface UptimeIncident {
  service: number;
  /** Days before today. */
  daysAgo: number;
  kind: 'degraded' | 'outage';
  title: string;
  minutes: number;
  open?: boolean;
}
export interface UptimeSource {
  services: string[];
  incidents: UptimeIncident[];
}
export const UPTIME_DEMO: UptimeSource = {
  services: ['API', 'Dashboard', 'Webhooks', 'Auth', 'Payments'],
  incidents: [
    { service: 2, daysAgo: 0, kind: 'degraded', title: 'Delayed deliveries', minutes: 46, open: true },
    { service: 4, daysAgo: 2, kind: 'outage', title: 'Card payments failing for some EU customers', minutes: 9 },
    { service: 2, daysAgo: 18, kind: 'degraded', title: 'Delayed deliveries', minutes: 38 },
    { service: 0, daysAgo: 36, kind: 'outage', title: 'Elevated error rate', minutes: 12 },
    { service: 1, daysAgo: 55, kind: 'degraded', title: 'Slow page loads', minutes: 65 },
    { service: 3, daysAgo: 70, kind: 'degraded', title: 'Sign-in delays', minutes: 22 },
  ],
};
export const UPTIME_PERIODS = [{ id: '30', label: '30d', days: 30, previous: 99.989 }, { id: '90', label: '90d', days: 90, previous: 99.991 }];
export interface UptimeView {
  chart: ChartData<'uptime'>;
  up: number;
  change: number;
  incidents: number;
  affected: number;
  degradedNow: number;
  recent: { id: string; date: string; title: string; detail: string; open: boolean }[];
  summary: string;
}
export function uptimeView(d: UptimeSource, days: number, previous: number, today = '2026-11-08'): UptimeView {
  const inWindow = d.incidents.filter((i) => i.daysAgo < days);
  const services = d.services.map((name, si) => {
    const mine = inWindow.filter((i) => i.service === si);
    const down = sum(mine.map((i) => (i.kind === 'outage' ? i.minutes : i.minutes / 2)));
    const incidents = Array.from({ length: days }, (_, k) => {
      const hit = mine.find((i) => i.daysAgo === days - 1 - k);
      return hit ? { kind: hit.kind, title: hit.title, minutes: hit.minutes, ...(hit.open ? { open: true } : {}) } : null;
    });
    const open = mine.some((i) => i.open);
    return { name, status: (open ? 'degraded' : 'ok') as 'ok' | 'degraded', uptime: 100 * (1 - down / (days * 1440)), incidents };
  });
  const slots = Array.from({ length: days }, (_, k) => {
    const t = addDays(today, -(days - 1 - k));
    return `${DOW[t.getUTCDay()]} ${t.getUTCDate()} ${MON[t.getUTCMonth()]}`;
  });
  const up = sum(services.map((s) => s.uptime)) / services.length;
  return {
    chart: { caption: `Service uptime, last ${days} days`, slots, ends: [`${days} days ago`, 'Today'], services },
    up,
    change: up - previous,
    incidents: inWindow.length,
    affected: sum(inWindow.map((i) => i.minutes)),
    degradedNow: services.filter((s) => s.status === 'degraded').length,
    recent: inWindow.slice(0, 3).map((i, k) => {
      const t = addDays(today, -i.daysAgo);
      return { id: `${k}`, date: `${t.getUTCDate()} ${MON[t.getUTCMonth()]}`, title: i.title, detail: `${d.services[i.service]} · ${i.kind === 'outage' ? 'outage' : 'degraded'} · ${hmin(i.minutes)}${i.open ? ' so far' : ''}`, open: !!i.open };
    }),
    summary: `Service uptime over ${days} days: ${services.map((s) => `${s.name} ${s.uptime.toFixed(2)}%`).join(', ')}.`,
  };
}
