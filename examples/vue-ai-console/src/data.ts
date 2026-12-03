// Sample data for "Northwind Copilot", a fictional AI support product. It is
// generated deterministically and every total on the page is derived from it,
// so the numbers agree with each other (12,480 conversations everywhere).

export type RangeKey = '7d' | '30d' | '90d';

const END = Date.UTC(2026, 11, 2); // last day shown: Wed, Dec 2, 2026
const DAY = 86_400_000;
export const TOTAL = 12_480;

/** Scales raw weights to integers that add up to exactly `total`. */
function apportion(weights: number[], total: number): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const exact = weights.map((w) => (w / sum) * total);
  const out = exact.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  const order = exact.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (left-- <= 0) break;
    out[i] += 1;
  }
  return out;
}

// Weekday of day i of a run that ends on END (0 = Monday ... 6 = Sunday).
const weekday = (daysBeforeEnd: number) => (((2 - daysBeforeEnd) % 7) + 7) % 7;
const quiet = (wd: number) => (wd === 5 ? 0.6 : wd === 6 ? 0.52 : 1);

// Last 30 days: 12,480 conversations, of which 71% (8,861) resolved by Copilot.
const totals30 = apportion(
  Array.from({ length: 30 }, (_, i) => quiet(weekday(29 - i)) * (1 + 0.1 * Math.sin(i / 2.4) + 0.05 * Math.cos(i * 1.7)) * (0.9 + (i / 29) * 0.2)),
  TOTAL,
);
export const RESOLVED = 8_861;
export const HANDED_OFF = 2_746;
export const FAILED = TOTAL - RESOLVED - HANDED_OFF; // 873
const resolved30 = apportion(
  totals30.map((t, i) => t * (0.69 + (i / 29) * 0.04 + 0.012 * Math.sin(i * 1.3))),
  RESOLVED,
);

// The 60 days before, a little lower, so 90 days reads as steady growth.
export const PREV_30 = 11_534; // the 30 days before the current window
const totalsBefore = [
  ...apportion(Array.from({ length: 30 }, (_, i) => quiet(weekday(89 - i)) * (1 + 0.08 * Math.sin(i / 2.9 + 1)) * (0.92 + (i / 29) * 0.08)), 10_870),
  ...apportion(Array.from({ length: 30 }, (_, i) => quiet(weekday(59 - i)) * (1 + 0.09 * Math.sin(i / 2.6 + 2)) * (0.95 + (i / 29) * 0.07)), PREV_30),
];
const PREV_RESOLVED = 7_833; // 67.9% of the previous 30 days
const resolvedBefore = [
  ...apportion(totalsBefore.slice(0, 30).map((t, i) => t * (0.65 + (i / 29) * 0.02)), 7_175),
  ...apportion(totalsBefore.slice(30).map((t, i) => t * (0.67 + (i / 29) * 0.02)), PREV_RESOLVED),
];

export interface Series {
  total: number[];
  resolved: number[];
}
export const series: Record<RangeKey, Series> = {
  '7d': { total: totals30.slice(-7), resolved: resolved30.slice(-7) },
  '30d': { total: totals30, resolved: resolved30 },
  '90d': { total: [...totalsBefore, ...totals30], resolved: [...resolvedBefore, ...resolved30] },
};

export const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
export const fmt = (n: number) => n.toLocaleString('en-US');
export const pct = (part: number, whole: number, digits = 0) => `${((part / whole) * 100).toFixed(digits)}%`;

/** Headline deltas, derived from the series above. */
export const conversationsDelta = `+${(((TOTAL - PREV_30) / PREV_30) * 100).toFixed(1)}%`; // +8.2%
export const resolutionDelta = `+${(((RESOLVED / TOTAL) - PREV_RESOLVED / PREV_30) * 100).toFixed(1)} pts`; // +3.1 pts

export function dateOf(n: number, index: number, long = false): string {
  const t = END - (n - 1 - index) * DAY;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    ...(long ? { weekday: 'short' as const } : {}),
  }).format(t);
}

export function niceMax(max: number): number {
  const step = max > 1000 ? 200 : max > 400 ? 100 : 50;
  return Math.ceil((max * 1.04) / step) * step;
}

export function xLabelIndexes(n: number, width = 800): number[] {
  const count = width < 420 ? (n <= 7 ? 4 : 3) : n <= 7 ? 7 : 5;
  return Array.from({ length: count }, (_, i) => Math.round((i / (count - 1)) * (n - 1)));
}

/** Smooth path through points (monotone cubic, so it never overshoots). */
export function smoothPath(pts: [number, number][]): string {
  const n = pts.length;
  if (n < 2) return '';
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    m.push((pts[i + 1][1] - pts[i][1]) / dx[i]);
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]));
  t.push(m[n - 2]);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = dx[i] / 3;
    d += ` C${(x0 + h).toFixed(1)} ${(y0 + t[i] * h).toFixed(1)} ${(x1 - h).toFixed(1)} ${(y1 - t[i + 1] * h).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
}

// KPI visuals
export const kpiBars = totals30.slice(-14);
export const answerTimes = [2.1, 2.1, 2.0, 2.05, 1.98, 2.0, 1.94, 1.95, 1.9, 1.92, 1.86, 1.88, 1.83, 1.8];

// Outcome split for the hero card.
export const outcomes = [
  { key: 'resolved', label: 'Resolved', value: RESOLVED },
  { key: 'handed', label: 'Handed off', value: HANDED_OFF },
  { key: 'failed', label: 'Failed', value: FAILED },
] as const;

// Channels donut: 60 / 27 / 13.
export const channels = [
  { key: 'chat', label: 'Chat', value: 7_488 },
  { key: 'email', label: 'Email', value: 3_370 },
  { key: 'voice', label: 'Voice', value: 1_622 },
] as const;

// Busy hours: 7 days x 12 two-hour slots, adding up to the 30-day total.
export const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const slots = Array.from({ length: 12 }, (_, i) => i * 2);
const slotShape = [0.08, 0.05, 0.1, 0.42, 0.92, 1, 0.86, 0.94, 0.72, 0.5, 0.34, 0.18];
const dayShape = [1, 1.04, 0.98, 1.02, 0.9, 0.5, 0.42];
export const heat: number[][] = (() => {
  const flat = apportion(
    dayShape.flatMap((d, di) => slotShape.map((s, si) => d * s * (1 + 0.08 * Math.sin(di * 3 + si * 1.3)))),
    TOTAL,
  );
  return weekdays.map((_, d) => flat.slice(d * 12, d * 12 + 12));
})();
export const heatMax = Math.max(...heat.flat());
export const heatLevel = (v: number) => Math.min(4, Math.floor((v / heatMax) * 5));
export const slotLabel = (h: number) => `${String(h).padStart(2, '0')}:00`;

// Agents: conversations add up to 12,480 and resolutions to 8,861.
export const agents = [
  { name: 'Refunds', model: 'Fast', conversations: 4_212, resolved: 3_454, live: true, icon: 'receipt' },
  { name: 'Billing', model: 'Fast', conversations: 3_904, resolved: 2_889, live: true, icon: 'card' },
  { name: 'Onboarding', model: 'Deep', conversations: 2_980, resolved: 1_967, live: true, icon: 'rocket' },
  { name: 'Contracts', model: 'Deep', conversations: 1_384, resolved: 551, live: false, icon: 'document' },
] as const;

export type Status = 'Resolved' | 'Handed off' | 'Failed';
export const statusIntent = { Resolved: 'success', 'Handed off': 'warning', Failed: 'error' } as const;

export const conversations: {
  name: string;
  email: string;
  topic: string;
  agent: string;
  status: Status;
  rating: number | null;
  time: string;
}[] = [
  { name: 'Priya Raman', email: 'priya.raman@example.com', topic: 'Refund for a duplicate order', agent: 'Refunds', status: 'Resolved', rating: 5, time: '2 min ago' },
  { name: 'Tomás Ortega', email: 'tomas.ortega@example.com', topic: 'Change the invoice address', agent: 'Billing', status: 'Resolved', rating: 4.5, time: '9 min ago' },
  { name: 'Hanne Lindqvist', email: 'hanne.l@example.com', topic: 'Review a contract clause', agent: 'Contracts', status: 'Handed off', rating: null, time: '24 min ago' },
  { name: 'Kofi Mensah', email: 'kofi.mensah@example.com', topic: 'Export fails with a timeout', agent: 'Onboarding', status: 'Failed', rating: 2, time: '41 min ago' },
  { name: 'Sara Marchetti', email: 'sara.m@example.com', topic: 'Reset two-factor sign-in', agent: 'Onboarding', status: 'Resolved', rating: 5, time: '1 hr ago' },
];

export const team = [
  { name: 'Maya Okafor' },
  { name: 'Jonas Vogel' },
  { name: 'Aiko Mori' },
  { name: 'Ravi Kapoor' },
  { name: 'Elena Duarte' },
  { name: 'Leo Brandt' },
];

export const rolloutSteps = [
  { label: 'Draft', description: 'Prompt v14' },
  { label: 'Evaluate', description: '412 test cases' },
  { label: 'Canary 10%', description: '1,248 conversations' },
  { label: 'Everyone', description: 'Not started' },
];

export const commandGroups = [
  {
    label: 'Suggested',
    items: [
      { id: 'new', title: 'New agent', subLabel: 'Start from a blank prompt', keywords: ['create', 'prompt'] },
      { id: 'eval', title: 'Run an evaluation', subLabel: 'Score answers against a test set', keywords: ['test', 'quality'] },
      { id: 'library', title: 'Open the prompt library', subLabel: 'Saved prompts and templates', keywords: ['templates'] },
    ],
  },
  {
    label: 'Go to',
    items: [
      { id: 'nav-0', title: 'Overview', subLabel: 'Usage and quality at a glance', nav: 0 },
      { id: 'nav-1', title: 'Conversations', subLabel: 'Every thread, searchable', nav: 1 },
      { id: 'nav-2', title: 'Agents', subLabel: 'Refunds, Billing, Onboarding, Contracts', nav: 2 },
      { id: 'nav-3', title: 'Evaluations', subLabel: 'Test sets and scores', nav: 3 },
      { id: 'nav-5', title: 'Settings', subLabel: 'Models, limits and members', nav: 5 },
    ],
  },
] as const;

export const cannedReply =
  'Done. I checked the 38 open tickets tagged "billing" and 29 of them can be closed with the standard refund answer. The other 9 mention a chargeback, so I kept them for a person to review.';
