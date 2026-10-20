/**
 * Framework-free tree helpers for the TreeView component (React + Vue).
 *
 * They implement the data side of the WAI-ARIA APG Tree View pattern
 * (https://www.w3.org/WAI/ARIA/apg/patterns/treeview/): the list of visible
 * rows with their aria-level / aria-setsize / aria-posinset, and the
 * keyboard model (arrows, Home/End, `*`, typeahead). The components only
 * render and apply the returned actions.
 */

export interface TreeNodeLike<T> {
  id: string;
  label: string;
  children?: T[];
}

/** One visible row. `kind: 'add'` is the optional trailing "add child" row of an open branch. */
export interface VisibleTreeRow<T> {
  kind: 'node' | 'add';
  /** Node id, or `<parentId>::add` for an add row. */
  id: string;
  /** The node (for an add row: its parent). */
  node: T;
  parentId: string | null;
  /** aria-level, 1-based. */
  level: number;
  /** aria-posinset, 1-based. */
  posinset: number;
  /** aria-setsize. */
  setsize: number;
  expandable: boolean;
  expanded: boolean;
  /** `aria-disabled`: the row is skipped by the keyboard and cannot be activated or toggled. */
  disabled?: boolean;
}

export interface FlattenTreeOptions<T> {
  /** Whether a node can be expanded (renders `aria-expanded`). */
  isExpandable: (node: T) => boolean;
  /** Whether an open branch ends with an "add child" row. */
  hasAddRow?: (node: T) => boolean;
  /** Whether a node is disabled (skipped by the keyboard). */
  isDisabled?: (node: T) => boolean;
}

/** Visible rows, depth-first, skipping the children of collapsed branches. */
export function flattenVisibleTree<T extends TreeNodeLike<T>>(
  nodes: readonly T[],
  expanded: ReadonlySet<string>,
  options: FlattenTreeOptions<T>,
): VisibleTreeRow<T>[] {
  const rows: VisibleTreeRow<T>[] = [];
  const walk = (list: readonly T[], level: number, parent: T | null) => {
    const withAdd = parent !== null && Boolean(options.hasAddRow?.(parent));
    const setsize = list.length + (withAdd ? 1 : 0);
    list.forEach((node, i) => {
      const expandable = options.isExpandable(node);
      const open = expandable && expanded.has(node.id);
      rows.push({
        kind: 'node',
        id: node.id,
        node,
        parentId: parent ? parent.id : null,
        level,
        posinset: i + 1,
        setsize,
        expandable,
        expanded: open,
        disabled: Boolean(options.isDisabled?.(node)),
      });
      if (open) walk(node.children ?? [], level + 1, node);
    });
    if (withAdd && parent) {
      rows.push({
        kind: 'add',
        id: `${parent.id}::add`,
        node: parent,
        parentId: parent.id,
        level,
        posinset: setsize,
        setsize,
        expandable: false,
        expanded: false,
      });
    }
  };
  walk(nodes, 1, null);
  return rows;
}

/** Every node id in the tree, depth-first (used for stable DOM ids). */
export function collectTreeIds<T extends TreeNodeLike<T>>(nodes: readonly T[]): string[] {
  const ids: string[] = [];
  const walk = (list: readonly T[]) => {
    for (const n of list) {
      ids.push(n.id);
      if (n.children) walk(n.children);
    }
  };
  walk(nodes);
  return ids;
}

/** What a key press asks the tree to do. */
export interface TreeKeyAction {
  /** Move focus to this row id. */
  focus?: string;
  /** Expand these node ids. */
  expand?: string[];
  /** Collapse this node id. */
  collapse?: string;
  /** Activate this row (select a node, or trigger an add row). */
  activate?: string;
}

/**
 * APG Tree View keyboard model. Returns `null` when the key is not handled
 * (let it through). Typeahead is handled separately by `createTreeTypeahead`.
 * Disabled rows (`row.disabled`) are skipped: focus never lands on them and
 * they are never expanded, collapsed or activated.
 */
export function treeKeyAction<T>(
  key: string,
  focusedId: string,
  rows: readonly VisibleTreeRow<T>[],
): TreeKeyAction | null {
  const enabled = (r: VisibleTreeRow<T> | undefined) => r !== undefined && !r.disabled;
  const first = rows.find(enabled);
  const index = rows.findIndex((r) => r.id === focusedId);
  if (index < 0) return first ? { focus: first.id } : null;
  const row = rows[index]!;
  const nextEnabled = (from: number, step: 1 | -1) => {
    for (let i = from + step; i >= 0 && i < rows.length; i += step) {
      if (enabled(rows[i])) return rows[i]!.id;
    }
    return undefined;
  };
  const focus = (id: string | undefined): TreeKeyAction => (id !== undefined ? { focus: id } : {});
  switch (key) {
    case 'ArrowDown':
      return focus(nextEnabled(index, 1));
    case 'ArrowUp':
      return focus(nextEnabled(index, -1));
    case 'Home':
      return focus(first?.id);
    case 'End':
      return focus(nextEnabled(rows.length, -1));
    case 'ArrowRight':
      if (!row.expandable || row.disabled) return {};
      if (!row.expanded) return { expand: [row.id] };
      {
        const next = rows[index + 1];
        return next && next.parentId === row.id && enabled(next) ? { focus: next.id } : {};
      }
    case 'ArrowLeft': {
      if (row.expandable && row.expanded && !row.disabled) return { collapse: row.id };
      const parent = rows.find((r) => r.id === row.parentId);
      return enabled(parent) ? { focus: parent!.id } : {};
    }
    case 'Enter':
    case ' ':
      return row.disabled ? {} : { activate: row.id };
    case '*': {
      const siblings = rows
        .filter(
          (r) =>
            r.kind === 'node' &&
            r.parentId === row.parentId &&
            r.expandable &&
            !r.expanded &&
            !r.disabled,
        )
        .map((r) => r.id);
      return { expand: siblings };
    }
    default:
      return null;
  }
}

/**
 * Typeahead: returns a function that takes a printable character and the
 * current rows, and returns the id of the next row whose label starts with
 * the typed string (searching after the focused row, wrapping), or null.
 */
export function createTreeTypeahead(timeout = 500) {
  let buffer = '';
  let last = 0;
  return function find<T extends { label: string }>(
    char: string,
    focusedId: string,
    rows: readonly VisibleTreeRow<T>[],
    labelOf: (row: VisibleTreeRow<T>) => string = (r) => r.node.label,
  ): string | null {
    const now = Date.now();
    buffer = now - last > timeout ? char : buffer + char;
    last = now;
    const query = buffer.toLowerCase();
    const start = rows.findIndex((r) => r.id === focusedId);
    // A repeated single letter cycles; a longer buffer may match the current row.
    const offset = buffer.length === 1 ? 1 : 0;
    for (let i = 0; i < rows.length; i++) {
      const row = rows[(start + offset + i + rows.length) % rows.length]!;
      if (!row.disabled && labelOf(row).toLowerCase().startsWith(query)) return row.id;
    }
    return null;
  };
}

/** True for a key that should feed typeahead (one printable char, no modifier). */
export function isTypeaheadKey(e: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}): boolean {
  return (
    e.key.length === 1 && e.key !== ' ' && e.key !== '*' && !e.ctrlKey && !e.metaKey && !e.altKey
  );
}
