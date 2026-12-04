/**
 * Shared model of the accordion item blocks (AccordionItemsBlock, AccordionPartBlock,
 * AccordionRailBlock): one item in five variants, drawn in three dresses. React and
 * Vue render the same data and use these helpers for open state, the APG arrow-key
 * movement between headers, the joined-group flags of the Part dress and the inline
 * code in an answer.
 */

/** The five anatomies of an item. */
export type AccordionItemsVariant = 'bordered' | 'numbered' | 'split' | 'badge' | 'minimal';

/** How the items join: Refined (each its own surface), Part (the open one parts from the group), Rail (a node and a drawn line). */
export type AccordionItemsDress = 'refined' | 'part' | 'rail';

/** The disclosure mark of a Bordered list: a chevron that turns over, or a plus that folds into a minus. */
export type AccordionItemsMark = 'chevron' | 'plus';

/** The status colour of a dot tag. Only a real status is green. */
export type AccordionItemTagTone = 'ink' | 'success' | 'neutral';

export interface AccordionItemTag {
  label: string;
  tone?: AccordionItemTagTone | undefined;
}

export interface AccordionItem {
  id: string;
  /** The question or step: the header's text. */
  title: string;
  /** The answer, one string per paragraph. `code` between backticks is set as inline code. */
  body: string[];
  /** A command shown in a code card under the answer (Split cards). */
  command?: string | undefined;
  /** Bordered: a leading info mark. */
  info?: boolean | undefined;
  /** The item stays closed, shows a lock and its `note` says why. */
  disabled?: boolean | undefined;
  /** Why the item is disabled ("Enterprise plan"). */
  note?: string | undefined;
  /** Badge: the dot tag in the header. */
  tag?: AccordionItemTag | undefined;
  /** Badge: a value worth copying, shown in a field under the answer. */
  value?: string | undefined;
}

/** How long the copy button says "Copied". */
export const ACCORDION_COPIED_MS = 1600;

/** The ids open after toggling `id`: one open at a time (`single`) or any number (`multiple`). */
export function toggleAccordionOpen(open: readonly string[], id: string, multiple: boolean): string[] {
  if (open.includes(id)) return open.filter((o) => o !== id);
  return multiple ? [...open, id] : [id];
}

/**
 * The header index an arrow key lands on (APG accordion): Down / Up wrap around,
 * Home / End jump to the ends. Anything else is null and keeps its meaning.
 */
export function accordionKeyTarget(key: string, index: number, count: number): number | null {
  if (count <= 0) return null;
  if (key === 'ArrowDown') return (index + 1) % count;
  if (key === 'ArrowUp') return (index - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}

export interface AccordionJoin {
  /** Rounds the top corners: the first item, the open one, or the one below an open one. */
  top: boolean;
  /** Rounds the bottom corners: the last item, the open one, or the one above an open one. */
  bottom: boolean;
}

/** The Part dress's corner flags: the list is one joined surface until an item opens and parts from it. */
export function accordionJoin(ids: readonly string[], open: readonly string[]): AccordionJoin[] {
  const isOpen = (i: number) => i >= 0 && i < ids.length && open.includes(ids[i]!);
  return ids.map((_, i) => ({
    top: i === 0 || isOpen(i) || isOpen(i - 1),
    bottom: i === ids.length - 1 || isOpen(i) || isOpen(i + 1),
  }));
}

export interface AccordionTextPart {
  text: string;
  code: boolean;
}

/** Splits a paragraph at its `backtick` pairs into plain and inline-code parts. */
export function accordionTextParts(text: string): AccordionTextPart[] {
  const parts: AccordionTextPart[] = [];
  text.split(/`([^`]+)`/).forEach((chunk, i) => {
    if (chunk !== '') parts.push({ text: chunk, code: i % 2 === 1 });
  });
  return parts;
}

/** "01", "02", … for the number column. */
export function accordionNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}
