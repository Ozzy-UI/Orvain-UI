// Sample data for the fictional "Northwind Copilot" console. Everything here is
// generated deterministically so the numbers stay consistent across the page.

export type RangeKey = '7d' | '30d' | '90d';

const END = Date.UTC(2026, 11, 2); // last day shown: Dec 2, 2026
const DAY = 86_400_000;

// Daily conversations for the last 30 days. They add up to exactly 12,480.
function last30(): number[] {
  const raw: number[] = [];
  for (let i = 0; i < 30; i++) {
    const weekday = (i + 2) % 7; // 5 and 6 are the quiet weekend days
    const weekly = weekday >= 5 ? 0.62 : 1;
    const wave = 1 + 0.12 * Math.sin(i / 2.3) + 0.06 * Math.cos(i * 1.7);
    const growth = 0.9 + (i / 29) * 0.2;
    raw.push(weekly * wave * growth);
  }
  const sum = raw.reduce((a, b) => a + b, 0);
  const out = raw.map((v) => Math.round((v / sum) * 12480));
  out[out.length - 1] += 12480 - out.reduce((a, b) => a + b, 0);
  return out;
}

const d30 = last30();

// The 60 days before that, a little lower, so 90 days reads as steady growth.
const before: number[] = [];
for (let i = 0; i < 60; i++) {
  const weekday = (i + 2) % 7;
  const weekly = weekday >= 5 ? 0.62 : 1;
  const wave = 1 + 0.1 * Math.sin(i / 2.9 + 1) + 0.05 * Math.cos(i * 1.3);
  const growth = 0.62 + (i / 59) * 0.22;
  before.push(Math.round(weekly * wave * growth * 520));
}

export const series: Record<RangeKey, number[]> = {
  '7d': d30.slice(-7),
  '30d': d30,
  '90d': [...before, ...d30],
};

export const rangeDays: Record<RangeKey, number> = { '7d': 7, '30d': 30, '90d': 90 };

export const total = (range: RangeKey) => series[range].reduce((a, b) => a + b, 0);

export function dateOf(range: RangeKey, index: number, long = false): string {
  const n = series[range].length;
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
  return Math.ceil((max * 1.05) / step) * step;
}

/** Path strings in a 0..100 viewBox (x across, y down). */
export function chartPaths(values: number[], max: number) {
  const n = values.length;
  const pts = values.map((v, i) => [(i / (n - 1)) * 100, 100 - (v / max) * 100] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
  return { line, area: `${line} L100 100 L0 100 Z` };
}

export function xLabelIndexes(n: number): number[] {
  const count = n <= 7 ? 7 : 5;
  return Array.from({ length: count }, (_, i) => Math.round((i / (count - 1)) * (n - 1)));
}

export const fmt = (n: number) => n.toLocaleString('en-US');

// KPI visuals
export const kpiBars = d30.slice(-24);
export const sparkline = [2.6, 2.5, 2.5, 2.3, 2.4, 2.2, 2.3, 2.1, 2.2, 2.0, 2.1, 2.0, 1.9, 2.0, 1.9, 1.8, 1.9, 1.8, 1.7, 1.9, 1.8, 1.7, 1.8, 1.8];

export function polyline(values: number[]): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return values
    .map((v, i) => `${((i / (values.length - 1)) * 100).toFixed(2)},${(100 - ((v - min) / (max - min)) * 100).toFixed(2)}`)
    .join(' ');
}

export const models = [
  { name: 'Fast', share: 46 },
  { name: 'Balanced', share: 38 },
  { name: 'Deep', share: 16 },
];

export type RunStatus = 'Resolved' | 'Handed off' | 'Failed';
export const runs: { title: string; description: string; model: string; status: RunStatus; time: string }[] = [
  { title: 'Refund policy question', description: 'Order 48213 · Chat', model: 'Fast', status: 'Resolved', time: '2 min ago' },
  { title: 'Invoice address change', description: 'Account 7731 · Email', model: 'Balanced', status: 'Resolved', time: '9 min ago' },
  { title: 'Contract clause review', description: 'Account 2208 · Chat', model: 'Deep', status: 'Handed off', time: '24 min ago' },
  { title: 'Export fails with timeout', description: 'Ticket 9120 · Email', model: 'Balanced', status: 'Failed', time: '41 min ago' },
  { title: 'Reset two-factor sign-in', description: 'Account 5547 · Chat', model: 'Fast', status: 'Resolved', time: '1 hr ago' },
];

export const statusIntent = { Resolved: 'success', 'Handed off': 'warning', Failed: 'error' } as const;

export const commandGroups = [
  {
    label: 'Suggested',
    items: [
      { id: 'new', title: 'New conversation', subLabel: 'Start with a blank prompt', keywords: ['chat', 'prompt'] },
      { id: 'eval', title: 'Run an evaluation', subLabel: 'Score answers against a test set', keywords: ['test', 'quality'] },
      { id: 'library', title: 'Open the prompt library', subLabel: 'Saved prompts and templates', keywords: ['templates'] },
    ],
  },
  {
    label: 'Go to',
    items: [
      { id: 'tab-0', title: 'Overview', subLabel: 'Usage and quality at a glance', tab: 0 },
      { id: 'tab-1', title: 'Conversations', subLabel: 'Every thread, searchable', tab: 1 },
      { id: 'tab-2', title: 'Evaluations', subLabel: 'Test sets and scores', tab: 2 },
      { id: 'tab-3', title: 'Settings', subLabel: 'Models, limits and members', tab: 3 },
    ],
  },
] as const;

export const cannedReply =
  'Done. I checked the 38 open tickets tagged "billing" and 29 of them can be closed with the standard refund answer. The other 9 mention a chargeback, so I kept them for a person to review.';
