import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import styles from '@orvain/styles/internal/NavTrack.module.css';

/** One link of a nav row (see NavTrack.vue). */
export interface NavTrackItem {
  label: string;
  icon?: IconSource | undefined;
  /** Count after the label (0 keeps its place and hides it; leave out for none). */
  count?: number | undefined;
  /** Where the link points. Default `#`. */
  href?: string | undefined;
  /** Greys the link out; it leaves the Tab order and the arrow keys skip it. */
  disabled?: boolean | undefined;
  /** Heading of the group the link sits in (vertical navs). */
  group?: string | undefined;
}

/** What a host's own More popup gets (the `more` slot): the More link, the folded links, the
 *  current index, `close(restoreFocus)` and `pick(index)`. */
export interface NavTrackMore {
  anchor: HTMLButtonElement | null;
  items: { item: NavTrackItem; index: number }[];
  current: number;
  close: (restoreFocus: boolean) => void;
  pick: (index: number) => void;
}

/** The look of the links: `subtle` (40px links, radius 12, a grey pill slides), `pill` (radius
 *  20, padding 10/16), `underline` (52px links on a rule, a bar under the current one) or
 *  `dashboard` (full-width vertical rows). */
export type NavTrackLook = 'subtle' | 'pill' | 'underline' | 'dashboard';
/** The shape of the current link's indicator: `fill`, `line` (inset 10px), `lineFull`, `tick` or `dash`. */
export type NavTrackIndicator = 'fill' | 'line' | 'lineFull' | 'tick' | 'dash';
/** How counts are drawn: a grey `pill`, a `brand` pill, a `dot` or a pill `stack`ed on the icon. */
export type NavTrackCountLook = 'pill' | 'brand' | 'dot' | 'stack';

export type NavTrackCx = (...keys: (string | false | null | undefined)[]) => string;

/** The class names of the given parts: the component's own and the host's `partClasses`. */
export function navTrackCx(partClasses: () => Readonly<Record<string, string>> | undefined): NavTrackCx {
  return (...keys) =>
    clsx(keys.map((k) => (k ? clsx((styles as Record<string, string>)[k], partClasses()?.[k]) : undefined)));
}

export const navTrackReduced = (): boolean =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
