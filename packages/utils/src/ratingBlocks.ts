/**
 * The rating blocks' shared model: how much of each glyph a score fills, counts
 * written out in full, the five faces and the words they carry, reasons by mood,
 * the star distribution, period data and comparison sorting. Pure functions on
 * plain data, so React and Vue draw the same blocks.
 */

/** How much of glyph `index` (0-based) a score fills, 0..1: 4.6 fills four stars and 60% of the fifth. */
export const ratingFill = (value: number, index: number): number => Math.min(1, Math.max(0, value - index));

/** A count written out in full ("1,284"), never abbreviated. */
export const ratingCount = (n: number): string => Math.round(n).toLocaleString('en-US');

/** The sentence a score is named by: "Rated 4.6 out of 5 from 1,284 ratings". */
export const ratingSentence = (value: number, count: number, noun = 'ratings'): string =>
  `Rated ${value} out of 5 from ${ratingCount(count)} ${noun}`;

/** The five faces, in order, with the mood that picks the question and the reasons. */
export type FaceMood = 0 | 1 | 2;
export interface RatingFace {
  /** Name of the emoji in the design system's set. */
  emoji: 'angry' | 'frowning' | 'neutral' | 'smiling' | 'grinning-smiling-eyes';
  mood: FaceMood;
}
export const RATING_FACES: readonly RatingFace[] = [
  { emoji: 'angry', mood: 0 },
  { emoji: 'frowning', mood: 0 },
  { emoji: 'neutral', mood: 1 },
  { emoji: 'smiling', mood: 2 },
  { emoji: 'grinning-smiling-eyes', mood: 2 },
];

/** The index an APG radio group moves to for a key (arrows wrap, Home and End jump), or null. */
export function ratingRadioTarget(key: string, index: number, length: number): number | null {
  if (key === 'ArrowRight' || key === 'ArrowDown') return (index + 1) % length;
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (index + length - 1) % length;
  if (key === 'Home') return 0;
  if (key === 'End') return length - 1;
  return null;
}

/** The tab stop of a radio group: the checked one, else the first. */
export const radioTabIndex = (checked: number, index: number): 0 | -1 => ((checked < 0 ? index === 0 : index === checked) ? 0 : -1);

/** The stop (0..count-1) nearest to a pointer on a track, for press and drag. */
export function nearestStop(clientX: number, left: number, width: number, inset: number, count: number): number {
  const span = Math.max(1, width - inset * 2);
  return Math.min(count - 1, Math.max(0, Math.round(((clientX - left - inset) / span) * (count - 1))));
}

/** Counts of 5, 4, 3, 2, 1 stars (the demo's 1,284 ratings, mean 4.59). */
export const RATING_DISTRIBUTION: readonly number[] = [950, 220, 62, 28, 24];
/** Counts of the same split among the written reviews. */
export const REVIEW_DISTRIBUTION: readonly number[] = [228, 52, 16, 9, 7];

export interface DistributionRow {
  /** Stars, 5..1. */
  stars: number;
  /** Share of all ratings, a whole percent. */
  percent: number;
  /** Ratings with this many stars, scaled to `total`. */
  count: number;
}
/** The rows under a score: stars, whole percent and the count scaled to the real total. */
export function distributionRows(counts: readonly number[], total: number): DistributionRow[] {
  const sum = counts.reduce((a, b) => a + b, 0) || 1;
  return counts.map((c, i) => ({ stars: counts.length - i, percent: Math.round((c / sum) * 100), count: Math.round((c * total) / sum) }));
}

/** Scales a bucket of `counts` to `total` ("Showing 228 five-star reviews"). */
export function scaledCount(counts: readonly number[], stars: number, total: number): number {
  const sum = counts.reduce((a, b) => a + b, 0) || 1;
  return Math.round(((counts[counts.length - stars] ?? 0) * total) / sum);
}

export const STAR_WORDS = ['one', 'two', 'three', 'four', 'five'] as const;

/** A sorted copy for the comparison column: top rated by score, most reviewed by count. */
export function sortComparison<T extends { score: number; count: number }>(items: readonly T[], mode: 'top' | 'most'): T[] {
  return [...items].sort((a, b) => (mode === 'top' ? b.score - a.score : b.count - a.count));
}

/** Where a heart filled to `value` of 5 is cut, as a percent from the top of the glyph. */
export const heartLevelTop = (value: number): number => 15.4 + (1 - Math.min(1, Math.max(0, value / 5))) * 72.1;

/** The note's limit, and when its counter shows and warns. */
export const NOTE_LIMIT = 500;

/** A copy of a set with `key` added, or removed when it was there (reason chips). */
export const toggleKey = (set: ReadonlySet<number>, key: number): Set<number> => {
  const next = new Set(set);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
};
