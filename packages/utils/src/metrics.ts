/**
 * Metric parts: the number and the change, formatted the way the metric
 * blocks show them (compact from 10,000 up, a true minus, direction from the
 * sign and meaning from whether higher is better).
 */

const MINUS = '−';
const trim = (s: string) => s.replace(/\.0+$/, '').replace(/(\.\d*?)0+$/, '$1');

/** 8,412 · 12.5k · 248k · 1.24M: three significant figures from 10,000 up. */
export function compactNumber(n: number): string {
  const a = Math.abs(n);
  const sign = n < 0 ? MINUS : '';
  if (a < 1e4) return sign + Math.round(a).toLocaleString('en-US');
  if (a < 1e6) {
    const k = a / 1e3;
    return `${sign}${k < 100 ? trim(k.toFixed(1)) : Math.round(k)}k`;
  }
  const m = a / 1e6;
  return `${sign}${m < 10 ? trim(m.toFixed(2)) : m < 100 ? trim(m.toFixed(1)) : Math.round(m)}M`;
}

export type MetricChangeIntent = 'success' | 'error' | 'neutral';
export type MetricChangeDirection = 'up' | 'down' | 'flat';

/**
 * The one colour rule for a trend: up is good, down is bad, flat is neutral;
 * `invert` swaps good and bad (latency, churn, cost).
 */
export function trendIntent(direction: MetricChangeDirection, invert = false): MetricChangeIntent {
  if (direction === 'flat') return 'neutral';
  return (direction === 'up') !== invert ? 'success' : 'error';
}

export interface MetricChange {
  /** The figure shown ("+12.4%", "−4.8%", "0.0%"). */
  text: string;
  /** Where the number went. */
  direction: MetricChangeDirection;
  /** Whether that is good: success, error, or neutral. */
  intent: MetricChangeIntent;
  /** Read aloud: "up 12.4%, better". */
  spoken: string;
}

/**
 * The delta chip for a change of `percent`. The glyph follows the number, the
 * colour follows whether that is good: `invert` when lower is better (latency,
 * churn, cost), `neutral` when the change is neither good nor bad (storage).
 * Changes under ±0.05% read 0.0% in neutral.
 */
export function metricChange(percent: number, o: { invert?: boolean; neutral?: boolean; absolute?: string } = {}): MetricChange {
  const flat = o.absolute ? percent === 0 : Math.abs(percent) < 0.05;
  const direction: MetricChangeDirection = flat ? 'flat' : percent > 0 ? 'up' : 'down';
  const intent: MetricChangeIntent = o.neutral ? 'neutral' : trendIntent(direction, o.invert);
  const figure = `${Math.abs(percent).toFixed(1)}%`;
  const text = o.absolute ?? (flat ? figure : `${percent > 0 ? '+' : MINUS}${figure}`);
  const verdict = intent === 'success' ? ', better' : intent === 'error' ? ', worse' : '';
  const spoken = flat ? 'no change' : `${direction} ${o.absolute ?? figure}${verdict}`;
  return { text, direction, intent, spoken };
}

/** One column of rolling digits: the digit strip and where it rests. */
export interface MetricDigit {
  /** The character shown at rest. */
  char: string;
  /** Digits 0 to 9 the column scrolls through; empty for a separator. */
  strip: string[];
}

/** The columns for a figure ("48,210"): digits roll, separators stay. */
export function metricDigits(text: string): MetricDigit[] {
  return [...text].map((char) => (/\d/.test(char) ? { char, strip: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] } : { char, strip: [] }));
}
