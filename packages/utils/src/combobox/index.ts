/**
 * Framework-free model for the combobox blocks: which letters of a label match
 * what was typed, how the highlighted row moves, what a Backspace in an empty
 * field does to the tokens, how many tokens fit on one folded row, and the
 * audience-reach maths. It draws nothing; React and Vue render from it.
 */

export interface ComboRun {
  text: string;
  /** True for the letters that match the typed text. */
  hit: boolean;
}

/**
 * Splits a label into runs, marking the first occurrence of `term`
 * (case-insensitive), or every occurrence with `all`. Highlight's `query`
 * mode uses it with `all`.
 */
export function comboMatchRuns(text: string, term: string, all = false): ComboRun[] {
  const t = term.trim().toLowerCase();
  if (!t) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const runs: ComboRun[] = [];
  let from = 0;
  let at = lower.indexOf(t);
  while (at >= 0) {
    if (at > from) runs.push({ text: text.slice(from, at), hit: false });
    runs.push({ text: text.slice(at, at + t.length), hit: true });
    from = at + t.length;
    if (!all) break;
    at = lower.indexOf(t, from);
  }
  if (from < text.length) runs.push({ text: text.slice(from), hit: false });
  return runs;
}

/** Case-insensitive "contains" over a label and optional keywords. */
export function comboMatches(label: string, term: string, keywords = ''): boolean {
  const t = term.trim().toLowerCase();
  if (!t) return true;
  return label.toLowerCase().includes(t) || keywords.toLowerCase().includes(t);
}

/**
 * The next enabled row from `current` in direction `dir`, `steps` rows at a
 * time (PageUp and PageDown use 6). From -1 a step down lands on the first
 * row, a step up on the last. Stops at the ends; returns `current` when there
 * is nowhere to go.
 */
export function comboNextIndex(disabled: readonly boolean[], current: number, dir: 1 | -1, steps = 1): number {
  const n = disabled.length;
  if (!n) return -1;
  let at = current < 0 ? (dir > 0 ? -1 : n) : current;
  let landed = current;
  for (let s = 0; s < steps; s++) {
    let k = at + dir;
    while (k >= 0 && k < n && disabled[k]) k += dir;
    if (k < 0 || k >= n) break;
    at = k;
    landed = k;
  }
  return landed;
}

/** The first enabled row at or after `from`, or -1. */
export function comboFirstEnabled(disabled: readonly boolean[], from = 0): number {
  for (let k = Math.max(0, from); k < disabled.length; k++) if (!disabled[k]) return k;
  return -1;
}

export type ComboBackspace = { type: 'mark'; value: string } | { type: 'remove'; value: string } | { type: 'none' };

/**
 * Backspace in an empty field: the first press marks the last token, the
 * second removes it. Anything else the field's text is not empty for is `none`.
 */
export function comboBackspace(values: readonly string[], marked: string | null, textEmpty: boolean): ComboBackspace {
  if (!textEmpty || !values.length) return { type: 'none' };
  const last = values[values.length - 1] as string;
  return marked === last ? { type: 'remove', value: last } : { type: 'mark', value: last };
}

/**
 * How many tokens stay on the single folded row, given each token's width, the
 * row's width, the "+N" chip's width (measured for the largest N) and the gap.
 * Always at least one, and all of them when they fit.
 */
export function comboFoldCount(widths: readonly number[], rowWidth: number, moreWidth: number, gap = 4): number {
  if (!widths.length) return 0;
  const total = widths.reduce((a, w, i) => a + w + (i ? gap : 0), 0);
  if (total <= rowWidth) return widths.length;
  let used = moreWidth;
  let n = 0;
  for (let i = 0; i < widths.length; i++) {
    const next = used + gap + (widths[i] as number);
    if (next > rowWidth) break;
    used = next;
    n++;
  }
  return Math.max(1, n);
}

export interface AudienceReachInput {
  /** Everyone: the figure the percentage is of. */
  total: number;
  /** The size of each picked tag. */
  sizes: readonly number[];
  /** Any tag (true) or every tag (false). */
  any: boolean;
  /** How many countries are picked; none means everywhere. */
  countries: number;
}

/**
 * Contacts reached by the picks. "Any" is the overlap-aware union (one minus
 * the product of what each tag misses); "all" is the smallest tag thinned by
 * how much tags overlap. Countries keep a share that grows with each one.
 */
export function audienceReach({ total, sizes, any, countries }: AudienceReachInput): number {
  if (!sizes.length || total <= 0) return 0;
  let n = any
    ? Math.round(total * (1 - sizes.reduce((a, s) => a * (1 - s / total), 1)))
    : Math.round(Math.min(...sizes) * Math.pow(0.7, sizes.length - 1));
  if (countries) n = Math.round(n * (1 - Math.pow(0.69, countries)));
  return n;
}

/** 0 to 100, rounded. */
export function audiencePercent(n: number, total: number): number {
  return total > 0 ? Math.round((n / total) * 100) : 0;
}

/** Lit segments of the reach bar: at least one whenever anything is reached. */
export function audienceSegments(n: number, total: number, segments: number): number {
  if (n <= 0) return 0;
  return Math.max(1, Math.round((audiencePercent(n, total) / 100) * segments));
}

/** Groups items by their `group`, keeping first-seen order; items without one share a `''` group. */
export function comboGroups<T extends { group?: string }>(items: readonly T[]): { group: string; items: T[] }[] {
  const out: { group: string; items: T[] }[] = [];
  for (const it of items) {
    const g = it.group ?? '';
    const at = out[out.length - 1];
    if (at && at.group === g) at.items.push(it);
    else out.push({ group: g, items: [it] });
  }
  return out;
}

export type ComboTone = 'blue' | 'violet' | 'pink' | 'green' | 'orange' | 'teal' | 'gray';

/** What leads a row or a token: a colour dot, a round country flag or a person's avatar (a photo, or initials from the name) or a team's overlapping faces. */
export type ComboLead = { kind: 'dot'; tone: ComboTone } | { kind: 'flag'; code: string } | { kind: 'avatar'; name: string; src?: string } | { kind: 'globe' } | { kind: 'stack'; people: { name: string; src?: string }[] };

export interface ComboOption {
  value: string;
  label: string;
  /** Small uppercase group label above the first row of the group. */
  group?: string;
  lead?: ComboLead;
  /** Quiet text at the row's end: a contact count, a region. */
  end?: string;
  /** What a token in the field says when it differs from the row's label ("Design · 3" for the row "Design team"). */
  tokenLabel?: string;
  /** Extra words the typed text also matches. */
  keywords?: string;
  /** A quiet second line under the label (an email address); the typed text is inked there too. */
  meta?: string;
  /** Shown but not pickable (someone who already has access); `end` says why. */
  disabled?: boolean;
  /**
   * A row that stands for a whole set (a region): it draws a checkbox in the given state, reads as selected
   * only when `'on'`, and a press fires the field's pick event instead of ticking its own value.
   */
  check?: 'on' | 'part' | 'off';
  /** The row's accessible name when it says more than the label ("Europe, 3 of 16 selected"). */
  aria?: string;
  /** Quiet text after the label inside its token ("16" beside a region). */
  tokenEnd?: string;
}

export * from './share';
export * from './select';
export * from './regions';
export * from './places';
