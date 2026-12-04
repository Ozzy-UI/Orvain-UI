import type { IconSource } from '@orvain/icons';
import type { IconProps } from '../components/Icon';
import { IconBase } from '../components/Icon/IconBase';
import type { VerticalTabItemProps } from '../components/VerticalTabItem';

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
  /** Class of the leading glyph. */
  iconClassName?: string | undefined;
  iconProps?: Partial<IconProps> | undefined;
  /** `true`: an entry without `icon` keeps the item's default glyph.
   *  `false`: it gets no glyph. */
  defaultGlyph: boolean;
  /** Page navigation: the item is a link (`href`) with `aria-current`. */
  nav: boolean;
}

/**
 * Maps a navigation entry onto `VerticalTabItem` props, so every vertical nav
 * list in the library (SidebarNav, VerticalTabMenu, TabMenuStyles) draws its
 * rows the same way. Keys are only set when the entry has the value, so the
 * item's own defaults stay in force.
 */
export function navEntryItemProps(entry: NavEntryData, options: NavEntryOptions): Partial<VerticalTabItemProps> {
  const props: Partial<VerticalTabItemProps> = { label: entry.label };
  if (entry.tooltip !== undefined) props.title = entry.tooltip;
  if (entry.count != null) props.count = entry.count;
  if (entry.icon != null) {
    props.leadingIcon = (
      <IconBase icon={entry.icon} size={20} strokeWidth={1.5} className={options.iconClassName} {...options.iconProps} />
    );
  } else if (!options.defaultGlyph) {
    props.leftIcon = false;
  }
  props.disabled = entry.disabled;
  if (options.nav) {
    props.nav = true;
    if (entry.href != null) props.href = entry.href;
  }
  return props;
}
