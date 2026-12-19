import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { MegaMenuLink, type MegaMenuLinkBadgeTone, type MegaMenuSize } from '../MegaMenuLink';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';


/** Tile tints: the panels colour-code their columns. */
export type MegaMenuPanelTone = 'neutral' | 'brand' | 'purple' | 'success';

/** One row of a mega-menu column, drawn by `MegaMenuLink`. */
export interface MegaMenuLinkItem {
  label: string;
  description?: string;
  href?: string;
  onSelect?: () => void;
  /** Pill after the label ("New"). */
  badge?: string;
  /** Defaults to `brand`. */
  badgeTone?: MegaMenuLinkBadgeTone;
  /** Brand logo (integrations grid); the row then shows the logo instead of a tile. */
  logoSrc?: string;
  /** A logo node (a `Logo`) for the brand row, in place of `logoSrc`. */
  logo?: ReactNode;
  /** Glyph in the row's tile (defaults to the chevron). */
  icon?: IconSource;
  /** Tint of the tile. Defaults to `neutral` (`sm` columns: `brand`). */
  tone?: MegaMenuPanelTone;
}

export interface MegaMenuLinkColumnProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onSelect'> {
  /** Column header ("Why teams switch"). Names the list. */
  title?: string;
  /** Keep an empty header row when there is no title (an untitled column next to a titled one). */
  keepHeader?: boolean;
  links: MegaMenuLinkItem[];
  /** Row scale. `sm` (compact): the navbar panels (heading, 53px rows, 2px apart). Defaults to `lg`. */
  size?: MegaMenuSize;
  /** Tile box in px: 40 (grid panels, default) or 48 (list panels). `lg` only. */
  tileSize?: 40 | 48;
  /** Called after a row's own `onSelect` (a parent panel uses it to close). */
  onSelect?: (link: MegaMenuLinkItem) => void;
  /**
   * Draws each row instead of the default `MegaMenuLink` (inside the column's
   * `<li>`): for rows that need their own handlers, data attributes or slots.
   */
  renderLink?: (link: MegaMenuLinkItem, index: number) => ReactNode;
}

/**
 * MegaMenuLinkColumn — one column of a mega-menu panel: an optional header and a
 * list of `MegaMenuLink` links (`<ul>` named by its header; WAI-ARIA disclosure
 * navigation, so no menu roles). `size="sm"` is the navbar panels' column:
 * a quiet heading over compact rows.
 */
export const MegaMenuLinkColumn = forwardRef<HTMLDivElement, MegaMenuLinkColumnProps>(
  ({ title, keepHeader = false, links, size = 'lg', tileSize = 40, onSelect, renderLink, className, ...rest }, ref) => {
    const headingId = useId();
    const compact = size === 'sm';
    return (
      <div ref={ref} className={clsx(styles.column, compact && styles.columnCompact, className)} {...rest}>
        {title ? (
          <p id={headingId} className={styles.heading}>
            {title}
          </p>
        ) : (
          keepHeader && <span className={clsx(styles.heading, styles.headingSpacer)} aria-hidden="true" />
        )}
        <ul className={styles.list} aria-labelledby={title ? headingId : undefined}>
          {links.map((l, i) => (
            <li key={l.label}>
              {renderLink ? renderLink(l, i) : (
                <MegaMenuLink
                  type={l.logoSrc || l.logo ? 'brand' : 'leftIcon'}
                  size={size}
                  tile={compact ? { ...(l.tone && { intent: l.tone }), ...(l.icon && { icon: l.icon }) } : { intent: l.tone ?? 'neutral', size: tileSize, ...(l.icon && { icon: l.icon }) }}
                  label={l.label}
                  {...(l.description !== undefined && { description: l.description })}
                  {...(l.badge !== undefined && { badge: l.badge, badgeTone: l.badgeTone ?? 'brand' })}
                  {...(l.logoSrc !== undefined && { logoSrc: l.logoSrc })}
                  {...(l.logo !== undefined && { logo: l.logo })}
                  {...(l.href !== undefined && { href: l.href })}
                  onClick={() => {
                    l.onSelect?.();
                    onSelect?.(l);
                  }}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  },
);

MegaMenuLinkColumn.displayName = 'MegaMenuLinkColumn';
