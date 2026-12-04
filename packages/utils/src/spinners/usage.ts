/** Plan-usage helpers shared by the Progress circle blocks: percentages, thresholds, figures. No DOM. */

export type UsageLevel = 'ok' | 'warn' | 'full';

/** A limit that is almost reached. */
const USAGE_WARN_AT = 80;

export interface UsageLimit {
  id: string;
  name: string;
  used: number;
  total: number;
  /** A unit written after the total and the amount left ("GB"). */
  unit?: string | undefined;
  /** Figures are in thousands and shown as 6.2k. */
  short?: boolean | undefined;
  /** A noun for the total in the tick dial ("seats"). */
  noun?: string | undefined;
  /** What the row says at 100% ("Full, new invites are paused"). */
  fullText: string;
}

export const usagePercent = (used: number, total: number): number => (total > 0 ? Math.max(0, Math.min(100, Math.round((used / total) * 100))) : 0);

export const usageLevel = (percent: number): UsageLevel => (percent >= 100 ? 'full' : percent >= USAGE_WARN_AT ? 'warn' : 'ok');

const short = (n: number): string => `${(Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '')}k`;

export interface UsageFigures {
  /** The amount used ("12", "6.2k"). */
  used: string;
  /** The total with its unit ("20", "100 GB", "50k"). */
  of: string;
  /** The total with its noun ("20 seats"). */
  ofNoun: string;
  /** What is left, with its unit ("8", "52 GB", "43.8k"). */
  left: string;
}

export function usageFigures(l: UsageLimit): UsageFigures {
  const unit = l.unit ? ` ${l.unit}` : '';
  const f = (n: number) => (l.short ? short(n) : String(Math.round(n * 10) / 10));
  const of = `${f(l.total)}${unit}`;
  return { used: f(l.used), of, ofNoun: l.noun ? `${of} ${l.noun}` : of, left: `${f(l.total - l.used)}${unit}` };
}

/** How many of `count` ticks are lit at `percent`. */
export const litTicks = (percent: number, count: number): number => Math.round((percent * count) / 100);
