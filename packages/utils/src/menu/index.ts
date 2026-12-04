/* ── Menus: type-ahead and matched letters ───────────────────────────────────
   Framework-free helpers every menu shares (DropdownMenuItem rows in a Menu
   card, the context menus, command palettes). Type-ahead is the WAI-ARIA menu
   pattern: printable keys typed within half a second add up, and focus jumps
   to the next item whose name starts with them. An item's name is its
   `data-label` (DropdownMenuItem writes it from a string `label`, or from
   `typeaheadLabel`), else its text. Nothing here builds markup. */

export interface MenuTypeahead {
  buf: string;
  timer: ReturnType<typeof setTimeout> | undefined;
}

/** A fresh type-ahead buffer: keep one per menu (a ref / a plain object). */
export const menuTypeahead = (): MenuTypeahead => ({ buf: '', timer: undefined });

/** How long typed letters add up, in milliseconds. */
export const MENU_TYPEAHEAD_MS = 500;

/** Whether a key is a printable letter for type-ahead (no modifier, not a space). */
export const menuIsTypeaheadKey = (e: { key: string; metaKey?: boolean; ctrlKey?: boolean; altKey?: boolean }) =>
  e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey && /\S/.test(e.key);

/** The name type-ahead matches for an item: `data-label`, else its text, trimmed and lower-cased. */
export const menuItemName = (el: HTMLElement) => (el.dataset.label ?? el.textContent ?? '').trim().toLowerCase();

/**
 * Adds `key` to the buffer and returns the item to focus: the first one after
 * `current` (wrapping round) whose name starts with what was typed, or
 * undefined. The same letter typed again steps on to the next such item. The
 * buffer clears itself after `MENU_TYPEAHEAD_MS`.
 */
export function menuTypeaheadMatch(state: MenuTypeahead, key: string, items: readonly HTMLElement[], current: HTMLElement | null): HTMLElement | undefined {
  clearTimeout(state.timer);
  state.buf += key.toLowerCase();
  state.timer = setTimeout(() => {
    state.buf = '';
  }, MENU_TYPEAHEAD_MS);
  const i = current ? items.indexOf(current) : -1;
  const ord = items.slice(i + 1).concat(items.slice(0, i + 1));
  // The same letter typed again steps to the next item that starts with it.
  const q = [...state.buf].every((c) => c === state.buf[0]) ? state.buf[0]! : state.buf;
  return ord.find((it) => menuItemName(it).startsWith(q));
}

export interface MenuMatchPart {
  text: string;
  match: boolean;
}

/** Cuts `text` around the first case-insensitive match of `query` (trimmed); no query or no match is one plain part. */
export function menuMatchParts(text: string, query: string | undefined | null): MenuMatchPart[] {
  const q = (query ?? '').trim();
  if (!q) return [{ text, match: false }];
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return [{ text, match: false }];
  return [
    { text: text.slice(0, i), match: false },
    { text: text.slice(i, i + q.length), match: true },
    { text: text.slice(i + q.length), match: false },
  ].filter((p) => p.text);
}
