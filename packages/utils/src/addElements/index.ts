/* ── Add elements: the data side of the node pickers ─────────────────────────
   Framework-free helpers for the add-elements blocks (a flow canvas whose plus
   opens a picker): flatten the categories, search them, split a name into the
   letters that matched, and group categories under their headings. The icon of
   a node is whatever the caller draws with, so this file stays generic. Nothing
   here builds markup. */

export type AeHue = 'blue' | 'purple' | 'ink';

export interface AeNode<I = unknown> {
  name: string;
  icon: I;
  /** One line under the name. */
  desc: string;
}

export interface AeCategory<I = unknown> {
  key: string;
  label: string;
  /** The heading it sits under (Data, AI, Flow). */
  group: string;
  icon: I;
  hue: AeHue;
  nodes: readonly AeNode<I>[];
}

export interface AeRef<I = unknown> extends AeNode<I> {
  cat: AeCategory<I>;
  /** Position in the flattened list, the id a row carries. */
  index: number;
}

/** Every node of every category, in order, each pointing back to its category. */
export function aeFlat<I>(cats: readonly AeCategory<I>[]): AeRef<I>[] {
  const out: AeRef<I>[] = [];
  for (const cat of cats) for (const n of cat.nodes) out.push({ ...n, cat, index: out.length });
  return out;
}

export interface AeSearchOptions {
  /** At most this many hits. Default no limit. */
  limit?: number;
  /** Match the category label as well as the name. Default true. */
  byCategory?: boolean;
}

/** Nodes whose name (or category) contains the text, ignoring case. An empty text matches nothing. */
export function aeSearch<I>(flat: readonly AeRef<I>[], q: string, { limit, byCategory = true }: AeSearchOptions = {}): AeRef<I>[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const hits = flat.filter((n) => n.name.toLowerCase().includes(s) || (byCategory && n.cat.label.toLowerCase().includes(s)));
  return limit ? hits.slice(0, limit) : hits;
}

export interface AeSegment {
  text: string;
  hit: boolean;
}

/** The text split around the first match of `q`, so the matched letters can be drawn in ink. */
export function aeSegments(text: string, q: string): AeSegment[] {
  const s = q.trim();
  const i = s ? text.toLowerCase().indexOf(s.toLowerCase()) : -1;
  if (i < 0) return [{ text, hit: false }];
  return [
    { text: text.slice(0, i), hit: false },
    { text: text.slice(i, i + s.length), hit: true },
    { text: text.slice(i + s.length), hit: false },
  ].filter((p) => p.text);
}

/** The categories under their headings, in the order the headings first appear. */
export function aeGroups<I>(cats: readonly AeCategory<I>[]): { group: string; cats: AeCategory<I>[] }[] {
  const out: { group: string; cats: AeCategory<I>[] }[] = [];
  for (const c of cats) {
    let g = out.find((x) => x.group === c.group);
    if (!g) {
      g = { group: c.group, cats: [] };
      out.push(g);
    }
    g.cats.push(c);
  }
  return out;
}

/** The part of a flow node's name before " · " (the start node is “Webhook · New order”). */
export const aeShortName = (name: string): string => name.split(' · ')[0] ?? name;
