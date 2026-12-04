/**
 * The "@" context picker of a composer: finds the
 * query being typed after "@", filters the grouped items by it, and swaps the
 * query out of the text once an item is picked. Shared by React and Vue.
 */

/** The "@query" being typed: where its "@" sits and the text after it. */
export interface MentionQuery {
  /** Index of the "@" in the text. */
  start: number;
  /** Text between the "@" and the caret (may be empty). */
  query: string;
}

/**
 * The "@query" that ends at `caret`, or null. The "@" must start the text or
 * follow whitespace (so "ann@example.com" does not open the picker), and the
 * query holds no whitespace and at most `maxLength` characters.
 */
export function findMentionQuery(text: string, caret: number, maxLength = 40): MentionQuery | null {
  const before = text.slice(0, Math.max(0, caret));
  const match = /(^|\s)@([^\s@]*)$/.exec(before);
  if (!match) return null;
  const query = match[2] ?? '';
  if (query.length > maxLength) return null;
  return { start: before.length - query.length - 1, query };
}

/** The fields a mention item is matched on. */
export interface MentionMatchable {
  label: string;
  description?: string | undefined;
}

/** A group of mention items (People, Folders…). */
export interface MentionSectionLike<T extends MentionMatchable> {
  key: string;
  items: readonly T[];
}

/**
 * Sections whose items' label or description contains `query` (case- and
 * accent-insensitive), in their order; sections left empty are dropped.
 */
export function filterMentionSections<T extends MentionMatchable, S extends MentionSectionLike<T>>(
  sections: readonly S[],
  query: string,
): S[] {
  const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const q = fold(query.trim());
  return sections
    .map((section) => ({
      ...section,
      items: q === '' ? section.items : section.items.filter((item) => fold(`${item.label} ${item.description ?? ''}`).includes(q)),
    }))
    .filter((section) => section.items.length > 0);
}

/** The text with the "@query" (from `query.start` to `caret`) taken out, and
 *  the caret position where it was. */
export function removeMentionQuery(text: string, query: MentionQuery, caret: number): { text: string; caret: number } {
  return { text: text.slice(0, query.start) + text.slice(caret), caret: query.start };
}
