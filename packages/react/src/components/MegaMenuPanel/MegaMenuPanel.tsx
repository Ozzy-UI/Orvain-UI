import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { MegaMenuBanner, type MegaMenuBannerProps } from '../MegaMenuBanner';
import type { MegaMenuSize } from '../MegaMenuLink';
import { MegaMenuFooterBar, type MegaMenuFooterBarProps } from './MegaMenuFooterBar';
import { MegaMenuLinkColumn, type MegaMenuLinkItem } from './MegaMenuLinkColumn';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';


/** One column: an optional header over its rows. */
export interface MegaMenuPanelColumn {
  title?: string;
  links: MegaMenuLinkItem[];
}

/** What a panel shows; `Navbar` mega items take the same shape. */
export interface MegaMenuPanelContent {
  columns: MegaMenuPanelColumn[];
  /** Tile box of the rows in px: 40 (grid panels, default) or 48 (list panels). */
  tileSize?: 40 | 48;
  /** Banner beside the lists: Blog Content (flush, right) or Sub List (boxed). */
  aside?: MegaMenuBannerProps;
  footer?: MegaMenuFooterBarProps;
}

export interface MegaMenuPanelProps extends Omit<MegaMenuPanelContent, 'columns'>, Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  /** The columns (leave out when `children` draws the body). */
  columns?: MegaMenuPanelColumn[];
  /**
   * Scale. `sm` (compact): the navbar panels (780px, compact columns 6px apart with
   * no dividers, a hairline footer strip). Defaults to `lg`.
   */
  size?: MegaMenuSize;
  /** No card (border, fill, radius, shadow, padding, enter motion): for a panel inside a nav popover that draws the card. */
  bare?: boolean;
  /** A body of the host's own (columns laid out with other content); replaces the columns and the banner. */
  children?: ReactNode;
  /** Called after a row's own `onSelect` (the Navbar closes the panel with it). */
  onSelect?: (link: MegaMenuLinkItem) => void;
}

/**
 * MegaMenuPanel — the mega-menu panel of the Navbar (orvain.dev navbar blocks): a
 * 32px-radius card of `MegaMenuLinkColumn` columns split by dividers, an optional
 * `MegaMenuBanner` and a `MegaMenuFooterBar`. The Navbar renders its panels with it,
 * so a standalone MegaMenuPanel is the same panel. It is panel content for a
 * WAI-ARIA disclosure navigation: links in labelled lists, no menu roles.
 *
 * `size="sm"` is the navbar panels' scale; `bare` drops the card for a
 * panel inside a nav popover, and `children` can draw the body.
 *
 * Narrow layouts follow the nearest `orvain-mega-menu` size container (the
 * Navbar is one): below 760px the columns wrap and the banner moves under them.
 */
export const MegaMenuPanel = forwardRef<HTMLDivElement, MegaMenuPanelProps>(
  ({ columns = [], size = 'lg', bare = false, children, tileSize, aside, footer, onSelect, className, ...rest }, ref) => {
    const compact = size === 'sm';
    const titled = columns.some((c) => c.title);
    const logos = columns.length > 0 && columns.every((c) => c.links.every((l) => l.logoSrc || l.logo));
    return (
      <div
        ref={ref}
        className={clsx(
          styles.menu,
          compact && styles.menuCompact,
          bare && styles.bare,
          logos && styles.logos,
          aside && styles.withAside,
          aside?.type === 'blogContent' && styles.flushAside,
          className,
        )}
        {...rest}
      >
        {children ?? (
          <div className={styles.body}>
            <div className={styles.columns}>
              {columns.map((col, i) => (
                <MegaMenuLinkColumn
                  key={col.title ?? i}
                  {...(col.title !== undefined && { title: col.title })}
                  keepHeader={titled}
                  links={col.links}
                  size={size}
                  {...(tileSize !== undefined && { tileSize })}
                  {...(onSelect && { onSelect })}
                />
              ))}
            </div>
            {aside && (
              <div className={styles.aside}>
                <MegaMenuBanner {...aside} />
              </div>
            )}
          </div>
        )}
        {footer && <MegaMenuFooterBar size={size} {...footer} />}
      </div>
    );
  },
);

MegaMenuPanel.displayName = 'MegaMenuPanel';
