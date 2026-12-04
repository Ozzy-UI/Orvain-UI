import type { IconSource } from '@orvain/icons';

/** The data of one vertical navigation row, shared by `SidebarNav` items,
 *  `VerticalTabMenu` entries and `TabMenuStyles` items. */
export interface NavEntryData {
  label: string;
  icon?: IconSource | undefined;
  count?: number | undefined;
  tooltip?: string | undefined;
  href?: string | undefined;
  disabled?: boolean | undefined;
}

export interface NavEntryOptions {
  /** `true`: an entry without `icon` keeps the item's default glyph.
   *  `false`: it gets no glyph. */
  defaultGlyph: boolean;
  /** Page navigation: the item is a link (`href`) with `aria-current`. */
  nav: boolean;
}

/**
 * Maps a navigation entry onto `VerticalTabItem` props, so every vertical nav
 * list in the library (SidebarNav, VerticalTabMenu, TabMenuStyles) draws its
 * rows the same way. The entry's glyph goes in the item's `leadingIcon` slot
 * (rendered by the caller when `entry.icon` is set). Keys are only set when
 * the entry has the value, so the item's own defaults stay in force.
 */
export function navEntryItemAttrs(entry: NavEntryData, options: NavEntryOptions): Record<string, unknown> {
  const attrs: Record<string, unknown> = { label: entry.label };
  if (entry.tooltip !== undefined) attrs.title = entry.tooltip;
  if (entry.count != null) attrs.count = entry.count;
  if (entry.icon == null && !options.defaultGlyph) attrs.leftIcon = false;
  attrs.disabled = entry.disabled;
  if (options.nav) {
    attrs.nav = true;
    if (entry.href != null) attrs.href = entry.href;
  }
  return attrs;
}
