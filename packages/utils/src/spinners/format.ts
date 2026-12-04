/** Pure helpers of the spinner and progress blocks: clock text and counts. No DOM. */

export const clampNumber = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

/** Milliseconds as a clock: 0:07, 1:12. */
export function formatJobClock(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** A whole number with thousands separators: 4,812. */
export function formatJobCount(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

/** The 25 / 50 / 75 mark a job crossed between two progress values (0 to 1), or null. */
export function quarterCrossed(before: number, after: number): number | null {
  const b = Math.floor(before * 4);
  const a = Math.floor(after * 4);
  return a > b && a < 4 ? a * 25 : null;
}

/* ── text with live pieces inside ─────────────────────────────────────── */

/** A placeholder value for a translated template: `t('…', { time: slotMark(0) })`, then render the parts. */
export const slotMark = (index: number): string => `\uE000${index}\uE001`;

export type SlotPart = { text: string } | { slot: number };

/** Splits a translated template around its `slotMark`s, so a rolling figure can sit inside a sentence. */
export function splitSpinnerSlots(text: string): SlotPart[] {
  const parts: SlotPart[] = [];
  const re = /\uE000(\d+)\uE001/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) parts.push({ text: text.slice(last, m.index) });
    parts.push({ slot: Number(m[1]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
