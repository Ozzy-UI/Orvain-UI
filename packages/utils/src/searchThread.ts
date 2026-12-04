/**
 * Framework-free model of the search thread blocks (orvain.dev Tree view
 * family): Search thread (a stepped line with a sliding brand dash), Search
 * branches (a tree that grows from the search box and forks) and Search
 * history (a dot rail under a sliding ink lens). React and Vue only render
 * and measure; the text parts, recency, ordering, the tree walk and the
 * connector geometry live here.
 */

/** One search of a thread. */
export interface SearchThreadEntry {
  id: string;
  /** The search as typed, in sentence case: "Row selection and bulk actions". */
  text: string;
  /** The words this search added, boxed in the row ("selection"). The first
   *  match in `text` is boxed; omit it to box nothing. */
  keyword?: string | undefined;
  /** How many results it found. */
  results?: number | undefined;
  /** How long ago it ran, in minutes (0 = now). */
  minutesAgo?: number | undefined;
  /** Search thread: how far the line steps in (0 = a new topic, 1 = narrows
   *  the search above, 2 = narrows that one). */
  level?: number | undefined;
  /** Search branches: the search it was refined from (`null` or omitted = a root). */
  parentId?: string | null | undefined;
}

export interface SearchTextPart {
  text: string;
  /** The boxed key words. */
  keyword: boolean;
}

/** Splits a search into plain text and its boxed key words. */
export function searchTextParts(text: string, keyword?: string): SearchTextPart[] {
  const k = keyword?.trim();
  const at = k ? text.toLowerCase().indexOf(k.toLowerCase()) : -1;
  if (!k || at < 0) return [{ text, keyword: false }];
  const parts: SearchTextPart[] = [];
  if (at > 0) parts.push({ text: text.slice(0, at), keyword: false });
  parts.push({ text: text.slice(at, at + k.length), keyword: true });
  if (at + k.length < text.length) parts.push({ text: text.slice(at + k.length), keyword: false });
  return parts;
}

/** The words a search shows in "N results for “…”": its key words, else the whole search. */
export const searchFocusWords = (entry: Pick<SearchThreadEntry, 'text' | 'keyword'>): string =>
  entry.keyword?.trim() || entry.text;

export type SearchAgoUnit = 'now' | 'minutes' | 'hours' | 'days';

/** Recency as a unit and a count: 0 → now, 9 → 9m, 70 → 1h, 1500 → 1d. */
export function searchAgo(minutes: number): { unit: SearchAgoUnit; count: number } {
  if (minutes <= 0) return { unit: 'now', count: 0 };
  if (minutes < 60) return { unit: 'minutes', count: Math.round(minutes) };
  if (minutes < 1440) return { unit: 'hours', count: Math.round(minutes / 60) };
  return { unit: 'days', count: Math.round(minutes / 1440) };
}

/** The words a new search adds to the one it came from, as one run of the
 *  new text ("Async options with [no results]"); undefined when it adds none. */
export function searchAddedWords(text: string, parentText: string): string | undefined {
  const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const have = new Set(parentText.split(/\s+/).map(norm));
  const words = text.trim().split(/\s+/);
  const added = words.map((w, i) => (!have.has(norm(w)) && norm(w).length > 1 ? i : -1)).filter((i) => i >= 0);
  if (!added.length) return undefined;
  return words.slice(added[0], added[added.length - 1]! + 1).join(' ');
}

/* ─── Search thread: the stepped line ─────────────────────────────── */

/** Where the line runs past a row: its x, and the row's box in the thread. */
export interface SearchRailRow {
  x: number;
  top: number;
  height: number;
}

/** Line x for a step level (the row's indent follows the same step). */
export const searchRailX = (level: number, narrow: boolean): number => (narrow ? 18 + level * 9 : 20 + level * 12);

/** The stepped connector: straight down a level, a soft S-bend in the gap
 *  between two rows where the level changes, to the bottom of the thread. */
export function searchRailPath(rows: readonly SearchRailRow[], height: number): string {
  if (!rows.length) return '';
  let d = `M ${rows[0]!.x} 0`;
  for (let i = 1; i < rows.length; i++) {
    const a = rows[i - 1]!, b = rows[i]!;
    if (a.x === b.x) continue;
    const mid = (a.top + a.height + b.top) / 2;
    d += ` L ${a.x} ${mid - 9} C ${a.x} ${mid - 1} ${b.x} ${mid + 1} ${b.x} ${mid + 9}`;
  }
  return `${d} L ${rows[rows.length - 1]!.x} ${height}`;
}

/** Minimal path surface the dash needs (an SVGPathElement). */
export interface SearchRailMeasure {
  getTotalLength(): number;
  getPointAtLength(length: number): { y: number };
}

/** The brand dash over the line between two heights: a dash array and offset
 *  for the one path, so moving it slides the dash along the line. */
export function searchRailDash(path: SearchRailMeasure, top: number, bottom: number): { dasharray: string; dashoffset: string } {
  const total = path.getTotalLength();
  const at = (y: number) => {
    let lo = 0;
    let hi = total;
    for (let k = 0; k < 24; k++) {
      const mid = (lo + hi) / 2;
      if (path.getPointAtLength(mid).y < y) lo = mid;
      else hi = mid;
    }
    return lo;
  };
  const a = at(top);
  const b = at(bottom);
  return { dasharray: `${Math.max(0, b - a)} ${total + 40}`, dashoffset: `${-a}` };
}

/* ─── Search branches: the tree ───────────────────────────────────── */

export interface SearchBranchRow {
  entry: SearchThreadEntry;
  /** 0-based depth. */
  level: number;
  posinset: number;
  setsize: number;
  hasChildren: boolean;
  open: boolean;
  /** Searches a folded branch hides. */
  hidden: number;
}

const childrenOf = (entries: readonly SearchThreadEntry[], id: string | null) =>
  entries.filter((e) => (e.parentId ?? null) === id);

/** Every search under `id`, at any depth. */
function searchDescendantCount(entries: readonly SearchThreadEntry[], id: string): number {
  return childrenOf(entries, id).reduce((n, k) => n + 1 + searchDescendantCount(entries, k.id), 0);
}

/** The visible rows, depth first, skipping folded branches' children. */
export function searchBranchRows(entries: readonly SearchThreadEntry[], folded: ReadonlySet<string>): SearchBranchRow[] {
  const out: SearchBranchRow[] = [];
  const walk = (parent: string | null, level: number) => {
    const kids = childrenOf(entries, parent);
    kids.forEach((entry, i) => {
      const hasChildren = childrenOf(entries, entry.id).length > 0;
      const open = hasChildren && !folded.has(entry.id);
      out.push({
        entry,
        level,
        posinset: i + 1,
        setsize: kids.length,
        hasChildren,
        open,
        hidden: hasChildren && !open ? searchDescendantCount(entries, entry.id) : 0,
      });
      if (open) walk(entry.id, level + 1);
    });
  };
  walk(null, 0);
  return out;
}

/** The ids from the root down to `id` (the path drawn in ink). */
export function searchLineage(entries: readonly SearchThreadEntry[], id: string | undefined): Set<string> {
  const out = new Set<string>();
  let at = entries.find((e) => e.id === id);
  while (at && !out.has(at.id)) {
    out.add(at.id);
    const parent = at.parentId;
    at = parent ? entries.find((e) => e.id === parent) : undefined;
  }
  return out;
}

/** Searches that fork (more than one refinement). */
export const searchForkCount = (entries: readonly SearchThreadEntry[]): number =>
  entries.filter((e) => childrenOf(entries, e.id).length > 1).length;

/** Whether a search already has refinements (adding under it forks). */
export const searchHasChildren = (entries: readonly SearchThreadEntry[], id: string | undefined): boolean =>
  !!id && entries.some((e) => e.parentId === id);

/** Connector x for a depth. */
export const searchBranchX = (level: number, narrow: boolean): number => 38 + level * (narrow ? 16 : 22);

export interface SearchBranchPoint {
  id: string;
  parentId: string | null;
  x: number;
  y: number;
}

export interface SearchBranchLink {
  id: string;
  d: string;
  /** On the path from the root to the current search. */
  ink: boolean;
}

/** One link per visible row: from the top (a root) or down its parent's spine
 *  and round a soft corner into the row's dot. Grey links first, ink last, so
 *  the path paints over the rest. */
export function searchBranchLinks(points: readonly SearchBranchPoint[], lineage: ReadonlySet<string>): SearchBranchLink[] {
  const at = new Map(points.map((p) => [p.id, p]));
  const links = points.map((c) => {
    const p = c.parentId ? at.get(c.parentId) : undefined;
    const d = p
      ? `M ${p.x} ${p.y + 5} V ${c.y - 10} Q ${p.x} ${c.y} ${p.x + 10} ${c.y} H ${c.x - 5.5}`
      : `M ${c.x} 0 V ${c.y - 5}`;
    return { id: c.id, d, ink: lineage.has(c.id) };
  });
  return [...links.filter((l) => !l.ink), ...links.filter((l) => l.ink)];
}

/* ─── Search history: Recent / Top ────────────────────────────────── */

export type SearchHistorySort = 'recent' | 'top';

/** Recent: newest first. Top: most results first (ties keep their order). */
export function sortSearchHistory<T extends SearchThreadEntry>(entries: readonly T[], sort: SearchHistorySort): T[] {
  return [...entries].sort(
    sort === 'recent' ? (a, b) => (a.minutesAgo ?? 0) - (b.minutesAgo ?? 0) : (a, b) => (b.results ?? 0) - (a.results ?? 0),
  );
}

/** After a search runs again: it is "now", anything else that was "now" becomes a minute old. */
export function markSearchRun<T extends SearchThreadEntry>(entries: readonly T[], id: string, results?: number): T[] {
  return entries.map((e) =>
    e.id === id
      ? { ...e, minutesAgo: 0, results: results ?? e.results }
      : (e.minutesAgo ?? 0) <= 0
        ? { ...e, minutesAgo: 1 }
        : e,
  );
}
