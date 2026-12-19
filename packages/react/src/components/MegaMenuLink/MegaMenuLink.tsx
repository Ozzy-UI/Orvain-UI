import { forwardRef, type CSSProperties, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconMegaChevronRight } from '@orvain/icons';
import { Badge, type BadgeIntent } from '../Badge';
import { IconTile, type IconTileProps } from '../IconTile';
import { Image } from '../Image';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/MegaMenuLink/MegaMenuLink.module.css';


/**
 * Row kinds of the mega-menu panels:
 * - `leftIcon`: tinted icon tile, label, description (product and resource lists)
 * - `brand`: brand logo, name, domain (integrations grid)
 * - `image`: small picture tile over a title and a meta line (Sub List banner rows)
 */
export type MegaMenuLinkType = 'leftIcon' | 'brand' | 'image';

/**
 * Row scale: `lg` (default; 74px rows, 18px titles, 40px tinted tile) or
 * `sm`, the compact scale (the navbar panels: 53px rows, 14px titles, 36px solid tile).
 */
export type MegaMenuSize = 'lg' | 'sm';

/** `leftIcon` tile, drawn by `IconTile`. */
export type MegaMenuLinkTile = Pick<IconTileProps, 'appearance' | 'intent' | 'size' | 'shape' | 'icon'> & {
  /** A custom fill (a brand colour); wins over the intent. */
  color?: string;
  /** A hairline inside the tile, so a dark fill holds on a dark card. */
  ring?: boolean;
  /** Glyph stroke on the 24 grid (`sm` only; default 1.6). */
  strokeWidth?: number;
};

export type MegaMenuLinkBadgeTone = 'brand' | 'success' | 'neutral';

export interface MegaMenuLinkProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick' | 'children'> {
  type?: MegaMenuLinkType;
  /** Row scale. Defaults to `lg`. */
  size?: MegaMenuSize;
  label: string;
  /** Line under the label. */
  description?: string;
  /** Pill badge after the label ("New"). */
  badge?: string;
  badgeTone?: MegaMenuLinkBadgeTone;
  /** Content right after the title, in the title line (a "New" tag). */
  titleEnd?: ReactNode;
  /**
   * `leftIcon`: the tile. Defaults to a 40px solid neutral tile with the chevron
   * (`sm`: a 36px solid brand tile, IconTile `tone`).
   */
  tile?: Partial<MegaMenuLinkTile>;
  /** `brand`: logo image URL (decorative). */
  logoSrc?: string;
  /** `brand`: a logo node (a `Logo`), drawn in the visual box instead of the `logoSrc` image. */
  logo?: ReactNode;
  /** `image`: picture URL (decorative). */
  imageSrc?: string;
  /** `image`: a media node (an `Avatar`, an `Image`), drawn in the picture frame instead of the `imageSrc` image. */
  media?: ReactNode;
  /** Renders a link. */
  href?: string;
  /** Renders a button (when there is no `href`). */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** The element, when it is not given by `href` / `onClick` (a button whose clicks a parent handles). */
  as?: 'a' | 'button' | 'div';
  /** A parent draws one hover highlight for all rows (a glider), so the row itself stays clear on hover. */
  sharedHighlight?: boolean;
  className?: string;
  id?: string;
}

const BADGE_INTENT: Record<MegaMenuLinkBadgeTone, BadgeIntent> = { brand: 'brand', success: 'success', neutral: 'neutral' };

const DEFAULT_TILE: MegaMenuLinkTile = { appearance: 'tone', intent: 'neutral', size: 40, shape: 'rounded', icon: iconMegaChevronRight };
/* Compact: the solid squares of the navbar panels (IconTile `tone`, 36px, 10px corners, 18px glyph). */
const COMPACT_TILE: MegaMenuLinkTile = { appearance: 'tone', intent: 'brand', size: 36, shape: 'rounded', icon: iconMegaChevronRight };

/**
 * MegaMenuLink — one row of a mega-menu panel: a leading visual (icon tile,
 * logo or picture), the label with an optional badge, and a description.
 * `href` renders a link, `onClick` a button (or `as` picks the element);
 * otherwise a static row. Hover washes the row in the lightest grey;
 * focus draws the focus ring. `size="sm"` is the navbar panels' scale.
 * Other attributes (data-*, pointer and focus handlers, tabIndex) reach the row.
 */
export const MegaMenuLink = forwardRef<HTMLElement, MegaMenuLinkProps>(
  (
    { type = 'leftIcon', size = 'lg', label, description, badge, badgeTone = 'brand', titleEnd, tile, logoSrc, logo, imageSrc, media, href, onClick, as, sharedHighlight = false, className, id, ...rest },
    ref,
  ) => {
    const compact = size === 'sm';
    const Tag = as ?? (href !== undefined ? 'a' : onClick !== undefined ? 'button' : 'div');
    const interactive = Tag !== 'div';

    let visual: ReactNode;
    if (type === 'leftIcon') {
      const { color, ring, strokeWidth, ...tileProps } = { ...(compact ? COMPACT_TILE : DEFAULT_TILE), ...tile };
      const tileStyle = color ? ({ '--icon-tile-bg': color } as CSSProperties) : undefined;
      visual = compact ? (
        <IconTile {...tileProps} className={clsx(styles.visual, ring && styles.tileRing)} style={tileStyle}>
          <IconBase icon={tileProps.icon} size={18} strokeWidth={strokeWidth ?? 1.6} />
        </IconTile>
      ) : (
        <IconTile {...tileProps} className={clsx(styles.visual, ring && styles.tileRing)} style={tileStyle} />
      );
    } else {
      visual = (
        <span className={clsx(styles.visual, type === 'image' ? (media ? styles.mediaFrame : styles.imageFrame) : styles.logo)} aria-hidden="true">
          {type === 'image'
            ? (media ?? (imageSrc && <Image src={imageSrc} alt="" loading="eager" />))
            : (logo ?? (logoSrc && <img src={logoSrc} alt="" />))}
        </span>
      );
    }

    const badgeEl = badge && <Badge appearance="soft" intent={BADGE_INTENT[badgeTone]} size="2xs" pill label={badge} />;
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
              {titleEnd}
            </span>
          )}
          {description && <span className={styles.description}>{description}</span>}
        </span>
      </>
    );

    const classes = clsx(styles.root, compact && styles.compact, type === 'image' && styles.image, interactive && styles.interactive, className);
    const data = { 'data-type': type, 'data-shared-highlight': sharedHighlight ? '' : undefined };

    if (Tag === 'a') {
      return (
        <a ref={ref as never} id={id} className={classes} {...data} {...rest} href={href} onClick={onClick}>
          {content}
        </a>
      );
    }
    if (Tag === 'button') {
      return (
        <button ref={ref as never} id={id} type="button" className={classes} {...data} {...rest} onClick={onClick}>
          {content}
        </button>
      );
    }
    return (
      <div ref={ref as never} id={id} className={classes} {...data} {...rest}>
        {content}
      </div>
    );
  },
);

MegaMenuLink.displayName = 'MegaMenuLink';
