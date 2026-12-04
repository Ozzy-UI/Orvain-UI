/* RollText helpers: the cells a rolling figure is drawn from. One set for
   every block (the digit strip, the changed-character roll and the mark a
   sentence uses to say where its rolling number goes). */

/** Where a rolling number goes inside a translated sentence: give the sentence to RollText as `sentence`. */
export const ROLL_TEXT_MARK = '\u0001';

/** One place of a digit-by-digit figure: a digit (drawn as a 0 to 9 strip) or a plain character. */
export interface RollTextDigitCell {
  /** Stable from the right, so only the places that changed move. */
  key: string;
  digit: number | null;
  char: string;
}

/** The places of `text`, keyed from the right: digits get a strip, other characters stay put. */
export function rollTextDigits(text: string): RollTextDigitCell[] {
  const chars = Array.from(text);
  let fromRight = 0;
  const cells: RollTextDigitCell[] = [];
  for (let i = chars.length - 1; i >= 0; i--) {
    const ch = chars[i] as string;
    if (/\d/.test(ch)) cells.unshift({ key: `d${fromRight++}`, digit: Number(ch), char: ch });
    else cells.unshift({ key: `c${i}-${ch}`, digit: null, char: ch });
  }
  return cells;
}

/** The shape of a figure: every digit as 0 ("$1,204" -> "$0,000"). A new shape rolls up from zero. */
export const rollTextShape = (text: string): string => text.replace(/\d/g, '0');

/** One character of a changed-character roll. */
export interface RollTextChar {
  ch: string;
  /** `up` rolls in from below, `down` from above, null stays put. */
  move: 'up' | 'down' | null;
}

/**
 * The characters of `next`, each marked when it differs from the character in
 * the same place (from the right) of `prev`. Only those roll, in the direction
 * of travel. Nothing rolls on the first show (`prev` null) or when `animate` is off.
 */
export function rollTextChars(prev: string | null | undefined, next: string, dir: 1 | -1 = 1, animate = true): RollTextChar[] {
  const nc = [...next];
  const oc = prev == null ? [] : [...prev];
  const off = oc.length - nc.length;
  return nc.map((ch, i) => ({
    ch,
    move: animate && prev != null && oc[i + off] !== ch ? (dir > 0 ? 'up' : 'down') : null,
  }));
}

/** The direction a figure travels from `prev` to `next`: down when the number got smaller, else up. */
export function rollTextDirection(prev: string | number | null | undefined, next: string | number): 1 | -1 {
  if (prev == null) return 1;
  const a = Number.parseFloat(String(prev).replace(/[^\d.-]/g, ''));
  const b = Number.parseFloat(String(next).replace(/[^\d.-]/g, ''));
  return Number.isFinite(a) && Number.isFinite(b) && b < a ? -1 : 1;
}
