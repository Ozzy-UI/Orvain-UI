import { createContext, useContext } from 'react';

/** Shared state between CommandMenuBlock and its search, groups and items. */
export interface CommandMenuContextValue {
  /** Current search text (the combobox value). */
  query: string;
  setQuery: (query: string) => void;
  /** Built-in filtering on; items hide themselves when they do not match. */
  filter: boolean;
  /** id of the listbox — undefined when the layout has no list (Default variant). */
  listId: string | undefined;
  /** id of the keyboard-active option (aria-activedescendant). */
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  /** Number of visible options (drives aria-expanded). */
  count: number;
  /** Move the active option; wraps at both ends and scrolls it into view. */
  moveActive: (to: 'next' | 'prev' | 'first' | 'last') => void;
  /** Run the active option. Returns false when there is none. */
  runActive: () => boolean;
  /** Called by an option after it ran — closes the menu when closeOnSelect. */
  onItemSelect: () => void;
  /** id for the tabpanel the tab bar controls (aria-controls ↔ id). */
  panelId: string;
  /** id of the selected tab, reported by CommandMenuTabBar; null without a tab bar. */
  tabsActiveId: string | null;
  setTabsActiveId: (id: string | null) => void;
}

export const CommandMenuContext = createContext<CommandMenuContextValue | null>(null);

export const useCommandMenu = () => useContext(CommandMenuContext);

/** Case-insensitive substring match of every word of the query. */
export function matchesQuery(query: string, fields: ReadonlyArray<string | undefined>): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = fields.filter(Boolean).join(' ').toLowerCase();
  return words.every((w) => haystack.includes(w));
}

/** Visible, enabled options inside a listbox, in DOM order. */
export function getVisibleOptions(list: HTMLElement | null): HTMLElement[] {
  if (!list) return [];
  return Array.from(
    list.querySelectorAll<HTMLElement>('[role="option"]:not([hidden]):not([aria-disabled="true"])'),
  );
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Tab stops inside the dialog, skipping anything under a [hidden] / inert ancestor or visibility:hidden. */
export function getTabStops(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) =>
      !el.closest('[hidden], [inert]') && el.checkVisibility({ visibilityProperty: true }),
  );
}
