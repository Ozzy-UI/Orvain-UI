import type { VNodeChild } from 'vue';

/** A person on a board: a photo or persona, else the initials of the name. */
export interface KanbanPerson {
  name: string;
  src?: string | undefined;
  persona?: string | undefined;
}

export interface KanbanMenuItem {
  key: string;
  /** `separator` splits two groups of rows with the Menu's group gap (no rule). Default `item`. */
  kind?: 'item' | 'separator' | undefined;
  label?: string | undefined;
  /** Second line (two-line row). */
  description?: string | undefined;
  /** In front of the label: an icon or a face (Kanban Face 24). A vnode, or a function returning one. */
  leading?: VNodeChild | (() => VNodeChild) | undefined;
  /** After the label: a value, a count or any small node. */
  trailing?: VNodeChild | (() => VNodeChild) | undefined;
  /** A row that toggles and keeps the menu open (filters, assignees): the selected tick shows when `checked`. */
  checkbox?: boolean | undefined;
  checked?: boolean | undefined;
  /** One choice of a set: the selected tick shows on the chosen row. */
  selected?: boolean | undefined;
  /** Return false to keep focus where the action put it (instead of the trigger). */
  onSelect?: (() => void | false) | undefined;
}
