/**
 * The model behind the tag picker blocks (Overflow tags, Overflow tags tray,
 * Comma tags, Comma tags ghost, Comma tags sorted) and the Stack picker blocks
 * (Stack picker, Stack swatches): matching the typed text
 * against a library, the bold run inside a match, comma lists, the grey
 * completion, the kind order of the sorted tags and the arithmetic of the
 * folded chip row. Pure functions, shared by the React and Vue blocks.
 */

/** The tones a tag or option dot can take (component tokens `tagPicker.tone.*`). */
export type TagPickerTone = 'blue' | 'violet' | 'green' | 'orange' | 'pink' | 'teal';

/** One team in the Overflow tags blocks. */
export interface TagPickerTeam {
  id: string;
  label: string;
  tone: TagPickerTone;
  /** People in the team; the footer adds up the picked teams. */
  people: number;
}

/** One colour in the Stack picker blocks. */
export interface TagPickerColour {
  id: string;
  label: string;
  /** The swatch: any CSS colour (a hex value, a token reference). */
  color: string;
  /** The colour of the check drawn on the swatch; default the on-solid content colour. */
  onColor?: string | undefined;
  /** How many styles carry this colour; the footer adds up the picked ones. */
  count: number;
}

/** One kind of tag in the Sorted block: its label, tone and icon name. */
export interface TagPickerKind {
  id: string;
  label: string;
  tone: TagPickerTone;
}

/** One tag of the library the Comma blocks suggest from. */
export interface TagPickerEntry {
  label: string;
  /** The kind it files under (Sorted block only). */
  kind?: string | undefined;
}

/** Trims and collapses inner whitespace. */
function cleanTag(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ');
}

/** The comparison key of a tag: case-insensitive. */
export const tagKey = (label: string): string => label.trim().toLowerCase();

/** A tag as it is added: the library's spelling when it knows it, else the first letter capitalised. */
export function canonicalTag(raw: string, library: readonly TagPickerEntry[]): string {
  const v = cleanTag(raw);
  if (!v) return '';
  const known = library.find((t) => tagKey(t.label) === tagKey(v));
  return known ? known.label : v.charAt(0).toUpperCase() + v.slice(1);
}

/**
 * Library tags that match the typed text: a word of the tag starts with it
 * (those that start with it as a whole first), without the tags already added.
 * No text lists the whole library.
 */
export function matchTags(library: readonly TagPickerEntry[], query: string, taken: readonly string[]): TagPickerEntry[] {
  const s = tagKey(query);
  const takenKeys = new Set(taken.map(tagKey));
  const hits = s
    ? library
        .filter((t) => {
          const l = tagKey(t.label);
          return l.startsWith(s) || l.split(' ').some((w) => w.startsWith(s));
        })
        .sort((a, b) => Number(!tagKey(a.label).startsWith(s)) - Number(!tagKey(b.label).startsWith(s)))
    : [...library];
  return hits.filter((t) => !takenKeys.has(tagKey(t.label)));
}

/** A piece of a match label: `hit` pieces are the typed run, set in bold ink. */
export interface MatchRun {
  text: string;
  hit: boolean;
}

/** Splits a label into the typed run (the start of any word that begins with it) and the rest. */
export function matchRuns(label: string, query: string): MatchRun[] {
  const s = tagKey(query);
  if (!s) return [{ text: label, hit: false }];
  const runs: MatchRun[] = [];
  label.split(' ').forEach((w, i) => {
    if (i > 0) runs.push({ text: ' ', hit: false });
    if (w.toLowerCase().startsWith(s)) {
      runs.push({ text: w.slice(0, s.length), hit: true });
      if (w.length > s.length) runs.push({ text: w.slice(s.length), hit: false });
    } else runs.push({ text: w, hit: false });
  });
  return runs;
}

/** Splits typed text at its commas: the finished tags and what is still being typed. */
export function splitCommaInput(value: string): { done: string[]; rest: string } {
  if (!value.includes(',')) return { done: [], rest: value };
  const parts = value.split(',');
  const rest = (parts.pop() ?? '').trimStart();
  return { done: parts.map(cleanTag).filter(Boolean), rest };
}

/**
 * The grey completion after the caret: the rest of the active suggestion when
 * it starts with the typed text, else of the first match that does.
 */
export function completionFor(query: string, matches: readonly TagPickerEntry[], active: number): string {
  if (!query.trim()) return '';
  const q = query.toLowerCase();
  const pick = matches[active];
  if (pick && pick.label.toLowerCase().startsWith(q)) return pick.label.slice(query.length);
  const any = matches.find((t) => t.label.toLowerCase().startsWith(q));
  return any ? any.label.slice(query.length) : '';
}

/** Tags in the order of their kinds (the order of `kinds`); free text and unknown kinds last, in the order added. */
export function sortByKind(tags: readonly string[], kindOf: (tag: string) => string | undefined, kinds: readonly TagPickerKind[]): string[] {
  const rank = (t: string) => {
    const i = kinds.findIndex((k) => k.id === kindOf(t));
    return i < 0 ? kinds.length : i;
  };
  return tags.map((t, i) => ({ t, i })).sort((a, b) => rank(a.t) - rank(b.t) || a.i - b.i).map((x) => x.t);
}

/** How many tags each kind holds, in kind order, then the free text under `other`. */
export function kindCounts(
  tags: readonly string[],
  kindOf: (tag: string) => string | undefined,
  kinds: readonly TagPickerKind[],
): { id: string; count: number }[] {
  const counts = new Map<string, number>();
  tags.forEach((t) => {
    const k = kindOf(t);
    const id = k && kinds.some((x) => x.id === k) ? k : 'other';
    counts.set(id, (counts.get(id) ?? 0) + 1);
  });
  return [...kinds.map((k) => k.id), 'other'].filter((id) => counts.has(id)).map((id) => ({ id, count: counts.get(id) ?? 0 }));
}

/**
 * How many chips of a one-row strip still fit once a counter takes its share:
 * chips are dropped from the end until the rest fit in `available`. At least
 * one chip stays (it shrinks and ellipsises). Returns the number that fit.
 */
export function chipsThatFit(widths: readonly number[], available: number, gap: number, counter: number): number {
  const n = widths.length;
  const total = (k: number) => widths.slice(0, k).reduce((s, w) => s + w, 0) + Math.max(0, k - 1) * gap;
  if (total(n) <= available) return n;
  let k = n;
  while (k > 1 && total(k) + gap + counter > available) k -= 1;
  return k;
}

/** Sum of the people of the picked teams. */
export function teamPeople(teams: readonly TagPickerTeam[], picked: ReadonlySet<string> | readonly string[]): number {
  const set = picked instanceof Set ? picked : new Set(picked);
  return teams.reduce((s, t) => s + (set.has(t.id) ? t.people : 0), 0);
}

/** A message split at its `{name}` slots: plain text, or the slot to fill with a node. */
export function templateParts(template: string): Array<string | { slot: string }> {
  const parts: Array<string | { slot: string }> = [];
  let last = 0;
  for (const m of template.matchAll(/\{(\w+)\}/g)) {
    const at = m.index ?? 0;
    if (at > last) parts.push(template.slice(last, at));
    parts.push({ slot: m[1]! });
    last = at + m[0].length;
  }
  if (last < template.length) parts.push(template.slice(last));
  return parts;
}

/** Sum of the styles of the picked colours. */
export function colourStyles(colours: readonly TagPickerColour[], picked: ReadonlySet<string> | readonly string[]): number {
  const set = picked instanceof Set ? picked : new Set(picked);
  return colours.reduce((s, c) => s + (set.has(c.id) ? c.count : 0), 0);
}

/** The summary of a stack: the first `names` labels, and how many more there are. */
export function stackSummary(labels: readonly string[], names = 2): { names: string; more: number } {
  return { names: labels.slice(0, names).join(', '), more: Math.max(0, labels.length - names) };
}

/**
 * The tile a key lands on in a grid listbox with `columns` columns (←→ one tile,
 * ↑↓ one row, Home and End the ends, Page keys five rows), or null when the key
 * isn't navigation. Nothing active starts at the first tile.
 */
export function gridIndex(key: string, active: number, count: number, columns: number, rtl = false): number | null {
  if (count <= 0) return null;
  const cols = Math.max(1, columns);
  const at = active < 0 ? 0 : active;
  const clamp = (i: number) => Math.max(0, Math.min(count - 1, i));
  switch (key) {
    case 'ArrowRight': return clamp(active < 0 ? 0 : at + (rtl ? -1 : 1));
    case 'ArrowLeft': return clamp(active < 0 ? 0 : at + (rtl ? 1 : -1));
    case 'ArrowDown': return clamp(active < 0 ? 0 : at + cols);
    case 'ArrowUp': return clamp(active < 0 ? count - 1 : at - cols);
    case 'PageDown': return clamp(at + cols * 5);
    case 'PageUp': return clamp(at - cols * 5);
    case 'Home': return 0;
    case 'End': return count - 1;
    default: return null;
  }
}
