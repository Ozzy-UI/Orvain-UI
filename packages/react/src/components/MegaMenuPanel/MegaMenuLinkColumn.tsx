import { forwardRef, useId, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { MegaMenuLink, type MegaMenuLinkBadgeTone } from '../MegaMenuLink';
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
  /** Defaults to `success`. */
  badgeTone?: MegaMenuLinkBadgeTone;
  /** Brand logo (integrations grid); the row then shows the logo instead of a tile. */
  logoSrc?: string;
  /** Glyph in the row's tile (defaults to the chevron). */
  icon?: IconSource;
  /** Tint of the tile. Defaults to `neutral`. */
  tone?: MegaMenuPanelTone;
}

export interface MegaMenuLinkColumnProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'onSelect'> {
  /** Column header ("Why teams switch"). Names the list. */
  title?: string;
  /** Keep an empty header row when there is no title (an untitled column next to a titled one). */
  keepHeader?: boolean;
  links: MegaMenuLinkItem[];
  /** Tile box in px: 40 (grid panels, default) or 48 (list panels). */
  tileSize?: 40 | 48;
  /** Called after a row's own `onSelect` (a parent panel uses it to close). */
  onSelect?: (link: MegaMenuLinkItem) => void;
}

/**
 * MegaMenuLinkColumn — one column of a mega-menu panel: an optional header and a
 * list of `MegaMenuLink` links (`<ul>` named by its header; WAI-ARIA disclosure
 * navigation, so no menu roles).
 */
export const MegaMenuLinkColumn = forwardRef<HTMLDivElement, MegaMenuLinkColumnProps>(
  ({ title, keepHeader = false, links, tileSize = 40, onSelect, className, ...rest }, ref) => {
    const headingId = useId();
    return (
      <div ref={ref} className={clsx(styles.column, className)} {...rest}>
        {title ? (
          <p id={headingId} className={styles.heading}>
            {title}
          </p>
        ) : (
          keepHeader && <span className={clsx(styles.heading, styles.headingSpacer)} aria-hidden="true" />
        )}
        <ul className={styles.list} aria-labelledby={title ? headingId : undefined}>
          {links.map((l) => (
            <li key={l.label}>
              <MegaMenuLink
                type={l.logoSrc ? 'brand' : 'leftIcon'}
                tile={{ intent: l.tone ?? 'neutral', size: tileSize, ...(l.icon && { icon: l.icon }) }}
                label={l.label}
                {...(l.description !== undefined && { description: l.description })}
                {...(l.badge !== undefined && { badge: l.badge, badgeTone: l.badgeTone ?? 'success' })}
                {...(l.logoSrc !== undefined && { logoSrc: l.logoSrc })}
                {...(l.href !== undefined && { href: l.href })}
                onClick={() => {
                  l.onSelect?.();
                  onSelect?.(l);
                }}
              />
            </li>
          ))}
        </ul>
      </div>
    );
  },
);

MegaMenuLinkColumn.displayName = 'MegaMenuLinkColumn';
