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

/** Headline deltas, derived from the series above. */
export const conversationsDelta = `+${(((TOTAL - PREV_30) / PREV_30) * 100).toFixed(1)}%`; // +8.2%

export function dateOf(n: number, index: number, long = false): string {
  const t = END - (n - 1 - index) * DAY;
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    ...(long ? { weekday: 'short' as const } : {}),
  }).format(t);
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

// Agents: conversations add up to 12,480 and resolutions to 8,861.
export const agents = [
  { name: 'Refunds', model: 'Fast', conversations: 4_212, resolved: 3_454, live: true, icon: 'receipt' },
  { name: 'Billing', model: 'Fast', conversations: 3_904, resolved: 2_889, live: true, icon: 'card' },
  { name: 'Onboarding', model: 'Deep', conversations: 2_980, resolved: 1_967, live: true, icon: 'rocket' },
  { name: 'Contracts', model: 'Deep', conversations: 1_384, resolved: 551, live: false, icon: 'document' },
] as const;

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

/* ── Overview panel ──────────────────────────────────────────────────── */

/** Resolved in the previous window of the same length, where the data has one. */
export function previousResolved(range: RangeKey): number | null {
  if (range === '30d') return PREV_RESOLVED;
  if (range === '7d') return sum(resolved30.slice(-14, -7));
  return null;
}
export const TARGET_PER_DAY = 300; // resolved conversations a day

export const kpis = [
  { key: 'conv', label: 'Conversations', value: TOTAL, digits: 0, unit: '', delta: conversationsDelta, good: true, note: 'vs prior 30 days', up: true, ticks: totals30.slice(-18) },
  { key: 'median', label: 'First answer, median', value: 1.8, digits: 1, unit: 's', delta: '0.3s', good: true, note: 'faster', up: false, ticks: [2.3, 2.2, 2.25, 2.1, 2.15, 2.0, 2.05, 1.98, 2.0, 1.94, 1.95, 1.9, 1.92, 1.86, 1.88, 1.83, 1.82, 1.8] },
  { key: 'failed', label: 'Failed', value: (FAILED / TOTAL) * 100, digits: 1, unit: '%', delta: '0.4 pts', good: false, note: 'vs prior 30 days', up: true, ticks: [6.4, 6.6, 6.5, 6.7, 6.6, 6.9, 6.8, 7.1, 6.9, 7.0, 7.2, 6.9, 7.1, 7.0, 7.3, 7.0, 6.9, 7.0] },
] as const;

export const satisfaction = { value: 92.4, ratings: 1_204, promoters: 81 };

const liveAgents = agents.filter((a) => a.live);
export const agentsLive = {
  live: liveAgents.length,
  total: agents.length,
  rate: Math.round((sum(liveAgents.map((a) => a.resolved)) / sum(liveAgents.map((a) => a.conversations))) * 100), // 75
};

export const queueStates = [
  { key: 'us', label: 'Waiting on Copilot', value: 107 },
  { key: 'customer', label: 'On customer', value: 73 },
  { key: 'escalated', label: 'Escalated', value: 34 },
] as const; // 214 open

export type QueueItem = {
  id: string;
  priority: 1 | 2 | 3;
  state: 'new' | 'open' | 'waiting';
  channel: 'chat' | 'mail' | 'voice';
  title: string;
  tag: string;
  customer: string;
  sla: string;
  urgent: boolean;
  owner: string;
  escalated?: boolean;
};
export const queue: QueueItem[] = [
  { id: 'NW-4821', priority: 3, state: 'open', channel: 'chat', title: 'Contract renewal asks for a clause Copilot cannot approve', tag: 'Contracts', customer: 'Hanne Lindqvist', sla: '18m', urgent: true, owner: 'Maya Okafor', escalated: true },
  { id: 'NW-4817', priority: 3, state: 'open', channel: 'mail', title: 'Charged twice for the annual plan after an upgrade', tag: 'Billing', customer: 'Tomás Ortega', sla: '42m', urgent: true, owner: 'Jonas Vogel' },
  { id: 'NW-4809', priority: 2, state: 'waiting', channel: 'chat', title: 'Export fails with a timeout on large workspaces', tag: 'Onboarding', customer: 'Kofi Mensah', sla: '1h 20m', urgent: false, owner: 'Aiko Mori' },
  { id: 'NW-4802', priority: 2, state: 'new', channel: 'voice', title: 'Refund for a duplicate order placed from the mobile app', tag: 'Refunds', customer: 'Priya Raman', sla: '2h', urgent: false, owner: 'Maya Okafor' },
  { id: 'NW-4796', priority: 1, state: 'waiting', channel: 'mail', title: 'Invoice address still shows the old office', tag: 'Billing', customer: 'Sara Marchetti', sla: '3h 30m', urgent: false, owner: 'Ravi Kapoor' },
  { id: 'NW-4790', priority: 1, state: 'new', channel: 'chat', title: 'Reset two-factor sign-in after a phone change', tag: 'Onboarding', customer: 'Elena Duarte', sla: '5h', urgent: false, owner: 'Aiko Mori' },
];
export const initials = (name: string) => name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
