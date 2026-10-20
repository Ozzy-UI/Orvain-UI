import { forwardRef, type MouseEvent } from 'react';
import { clsx } from 'clsx';
import { iconMegaChevronRight } from '@orvain/icons';
import { IconTile, type IconTileProps } from '../IconTile';
import styles from '@orvain/styles/components/MegaMenuLink/MegaMenuLink.module.css';


/**
 * Row kinds of the mega-menu panels:
 * - `leftIcon`: tinted icon tile, label, description (product and resource lists)
 * - `brand`: brand logo, name, domain (integrations grid)
 * - `image`: small picture tile over a title and a meta line (Sub List banner rows)
 */
export type MegaMenuLinkType = 'leftIcon' | 'brand' | 'image';

/** `leftIcon` tile, drawn by `IconTile`. */
export type MegaMenuLinkTile = Pick<IconTileProps, 'appearance' | 'intent' | 'size' | 'shape' | 'icon'>;

export type MegaMenuLinkBadgeTone = 'brand' | 'success' | 'neutral';

export interface MegaMenuLinkProps {
  type?: MegaMenuLinkType;
  label: string;
  /** Line under the label. */
  description?: string;
  /** Pill badge after the label ("New"). */
  badge?: string;
  badgeTone?: MegaMenuLinkBadgeTone;
  /** `leftIcon`: the tile. Defaults to a 40px neutral ghost tile with the chevron. */
  tile?: Partial<MegaMenuLinkTile>;
  /** `brand`: logo image URL (decorative). */
  logoSrc?: string;
  /** `image`: picture URL (decorative). */
  imageSrc?: string;
  /** Renders a link. */
  href?: string;
  /** Renders a button (when there is no `href`). */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  className?: string;
  id?: string;
}

const BADGE_CLASS: Record<MegaMenuLinkBadgeTone, string> = {
  brand: styles.badgeBrand,
  success: styles.badgeSuccess,
  neutral: styles.badgeNeutral,
};

const DEFAULT_TILE: MegaMenuLinkTile = { appearance: 'ghost', intent: 'neutral', size: 40, shape: 'rounded', icon: iconMegaChevronRight };

/**
 * MegaMenuLink — one row of a mega-menu panel: a leading visual (icon tile,
 * logo or picture), the label with an optional badge, and a description.
 * `href` renders a link, `onClick` a button; otherwise a static row. Hover
 * washes the row and grows its visual a little; focus draws the #1A6EF8 ring.
 */
export const MegaMenuLink = forwardRef<HTMLElement, MegaMenuLinkProps>(
  ({ type = 'leftIcon', label, description, badge, badgeTone = 'success', tile, logoSrc, imageSrc, href, onClick, className, id }, ref) => {
    const isLink = href !== undefined;
    const isButton = !isLink && onClick !== undefined;

    const visual =
      type === 'leftIcon' ? (
        <IconTile {...DEFAULT_TILE} {...tile} className={styles.visual} />
      ) : (
        <span className={clsx(styles.visual, type === 'image' ? styles.imageFrame : styles.logo)} aria-hidden="true">
          {(type === 'image' ? imageSrc : logoSrc) && <img src={type === 'image' ? imageSrc : logoSrc} alt="" />}
        </span>
      );

    const badgeEl = badge && <span className={clsx(styles.badge, BADGE_CLASS[badgeTone])}>{badge}</span>;
    const content = (
      <>
        {visual}
        <span className={styles.text}>
          {type === 'image' ? (
            <>
              {badgeEl}
              <span className={styles.label}>{label}</span>
            </>
          ) : (
            <span className={styles.title}>
              <span className={styles.label}>{label}</span>
              {badgeEl}
            </span>
          )}
          {description && <span className={styles.description}>{description}</span>}
        </span>
      </>
    );

    const classes = clsx(styles.root, type === 'image' && styles.image, (isLink || isButton) && styles.interactive, className);
    const data = { 'data-type': type };

    if (isLink) {
      return (
        <a ref={ref as never} id={id} className={classes} {...data} href={href} onClick={onClick}>
          {content}
        </a>
      );
    }
    if (isButton) {
      return (
        <button ref={ref as never} id={id} type="button" className={classes} {...data} onClick={onClick}>
          {content}
        </button>
      );
    }
    return (
      <div ref={ref as never} id={id} className={classes} {...data}>
        {content}
      </div>
    );
  },
);

MegaMenuLink.displayName = 'MegaMenuLink';
