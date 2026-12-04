import { forwardRef, useId, type HTMLAttributes, type MouseEvent } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { Image } from '../Image';
import { iconArrowRightSm, iconLink } from '@orvain/icons';
import { FlatButton } from '../FlatButton';
import { Link } from '../Link';
import { MegaMenuLink } from '../MegaMenuLink';
import styles from '@orvain/styles/components/MegaMenuBanner/MegaMenuBanner.module.css';


/** Figma "🧩 Type" axis of Menu Banners / Contents (7323:83441). */
export type MegaMenuBannerType = 'brandContent' | 'cataloguePreview' | 'blogContent' | 'subList';

/** Catalogue Preview backdrop: the cover photo, or `rings` (brand gradient
 *  with concentric rings, drawn in code). */
export type MegaMenuBannerArtwork = 'photo' | 'rings';

/** Concentric rings around the artwork centre: [radius, stroke opacity]. */
const RINGS: ReadonlyArray<readonly [number, number]> = [[18, 0.34], [40, 0.28], [66, 0.22], [96, 0.16], [130, 0.1]];

/** A text link (Blog Content CTAs, Sub List header / footer links). */
export interface MegaMenuBannerLink {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Blog Content: `neutral` ("Dismiss") or `brand` ("Changelog"). */
  tone?: 'neutral' | 'brand';
}

/** A Sub List row, drawn by `MegaMenuLink type="image"` (Figma "Image Mega Menu Card [1.0]"). */
export interface MegaMenuBannerItem {
  label: string;
  /** Second line under the label ("Migration · 2 weeks"). */
  description?: string;
  imageSrc?: string;
  href?: string;
}

export interface MegaMenuBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Layout. Defaults to the photo banner (Catalogue Preview). */
  type?: MegaMenuBannerType;
  /** Banner heading. Use `\n` to force the two-line treatment shown in Figma. */
  title?: string;
  /** Supporting paragraph under the title. */
  description?: string;
  /** Photo URL (cover photo, Brand Content / Blog Content picture). Falls back to the neutral placeholder fill. */
  imageSrc?: string;
  /** Catalogue Preview backdrop. `rings` replaces the photo (and its dark
   *  gradient) with the brand gradient and concentric rings. Defaults to `photo`. */
  artwork?: MegaMenuBannerArtwork;
  /** Catalogue Preview: dark bottom gradient under the text (default). Turn
   *  off for artwork that already carries its own contrast (website forms). */
  overlay?: boolean;
  /** Brand Content: show the framed photo (default). Figma's Mega Menu
   *  Components v4 panel hides it (title, body and button only). */
  showImage?: boolean;
  /** Brand Content / Catalogue Preview: full-width footer button ("Get started"). Hidden when omitted. */
  actionLabel?: string;
  actionHref?: string;
  onAction?: (event: MouseEvent<HTMLElement>) => void;
  /** Blog Content: CTA links ("Dismiss", "Changelog"). */
  links?: MegaMenuBannerLink[];
  /** Sub List: header label ("Features"). */
  heading?: string;
  /** Sub List: header link with the link icon ("Link Label"). */
  headingLink?: MegaMenuBannerLink;
  /** Sub List: rows. */
  items?: MegaMenuBannerItem[];
  /** Sub List: footer link ("View All Links"). */
  footerLink?: MegaMenuBannerLink;
}

const linkProps = (l: MegaMenuBannerLink) => ({
  ...(l.href !== undefined ? { href: l.href } : {}),
  ...(l.onClick ? { onClick: l.onClick } : {}),
});

/**
 * MegaMenuBanner — Figma "Menu Banners / Contents" (7323:83441), the mega-menu
 * side content. Types: Brand Content (brand card with a framed photo),
 * Catalogue Preview (cover photo + dark gradient, the default), Blog Content
 * (picture, title, Dismiss / Changelog links) and Sub List (header, image
 * rows, "View all" link). Photos are decorative; the text carries the meaning.
 */
export const MegaMenuBanner = forwardRef<HTMLDivElement, MegaMenuBannerProps>(
  (
    {
      type = 'cataloguePreview',
      title,
      description,
      imageSrc,
      artwork = 'photo',
      showImage = true,
      overlay = true,
      actionLabel,
      actionHref,
      onAction,
      links = [],
      heading,
      headingLink,
      items = [],
      footerLink,
      className,
      ...rest
    },
    ref,
  ) => {
    // Per-instance gradient id: several banners can share a page.
    const glowId = `ods-menu-banner-glow-${useId()}`;
    const picture = (
      <span className={styles.image}>{imageSrc && <Image className={styles.imageImg} src={imageSrc} alt="" fill loading="eager" />}</span>
    );

    // White Flat Button (Inverse On Dark primary) at Figma's 52px scale.
    const action = actionLabel && (
      <FlatButton
        className={styles.action}
        variant="primary"
        intent="inverseOnDark"
        size="md"
        leftIcon={false}
        rightIcon={false}
        {...(actionHref !== undefined ? { href: actionHref } : {})}
        onClick={onAction}
      >
        {actionLabel}
      </FlatButton>
    );

    if (type === 'subList') {
      return (
        <div ref={ref} className={clsx(styles.root, styles.subList, className)} {...rest}>
          {(heading || headingLink) && (
            <div className={styles.header}>
              {heading && <p className={styles.heading}>{heading}</p>}
              {headingLink && (
                <Link
                  variant="standalone"
                  {...linkProps(headingLink)}
                  /* Figma Icons/link 16px: 12-unit glyph, 0.8 stroke → 1.07px; registry `link` is 24-unit. */
                  leadingIcon={<IconBase icon={iconLink} size={16} strokeWidth={1.6} />}
                  trailingIcon="none"
                  className={clsx(styles.link, styles.linkNeutral, styles.headerLink)}
                >
                  {headingLink.label}
                </Link>
              )}
            </div>
          )}
          {items.length > 0 && (
            <ul className={styles.items}>
              {items.map((item, i) => (
                <li key={`${item.label}-${i}`}>
                  <MegaMenuLink
                    type="image"
                    label={item.label}
                    {...(item.description !== undefined ? { description: item.description } : {})}
                    {...(item.imageSrc !== undefined ? { imageSrc: item.imageSrc } : {})}
                    {...(item.href !== undefined ? { href: item.href } : {})}
                  />
                </li>
              ))}
            </ul>
          )}
          {footerLink && (
            <Link
              variant="standalone"
              {...linkProps(footerLink)}
              tone="success"
              leadingIcon="none"
              /* Figma Icons/arrow-right 24px: 12-unit glyph, 0.8 stroke → 1.6px (= 1.07 in the 16-grid glyph). */
              trailingIcon={<IconBase icon={iconArrowRightSm} size={24} strokeWidth={1.067} />}
              className={clsx(styles.link, styles.footerLink)}
            >
              {footerLink.label}
            </Link>
          )}
        </div>
      );
    }

    const text = (
      <>
        {title && <p className={styles.title}>{title}</p>}
        {description && <p className={styles.description}>{description}</p>}
      </>
    );

    if (type === 'blogContent') {
      return (
        <div ref={ref} className={clsx(styles.root, styles.blogContent, className)} {...rest}>
          <span className={styles.figure} aria-hidden="true">
            {picture}
          </span>
          <div className={styles.content}>{text}</div>
          {links.length > 0 && (
            <div className={styles.links}>
              {links.map((l) => (
                <Link
                  variant="standalone"
                  key={l.label}
                  {...linkProps(l)}
                  tone={l.tone === 'brand' ? 'brand' : 'muted'}
                  leadingIcon="none"
                  trailingIcon="none"
                  className={clsx(styles.link, l.tone !== 'brand' && styles.linkNeutral)}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (type === 'brandContent') {
      return (
        <div ref={ref} className={clsx(styles.root, styles.brandContent, className)} {...rest}>
          <span className={styles.circleTop} aria-hidden="true" />
          <span className={styles.circleBottom} aria-hidden="true" />
          <div className={styles.content}>
            {title && <p className={styles.title}>{title}</p>}
            {showImage && (
              <span className={styles.figure} aria-hidden="true">
                {picture}
              </span>
            )}
            {description && <p className={styles.description}>{description}</p>}
          </div>
          {action}
        </div>
      );
    }

    return (
      <div ref={ref} className={clsx(styles.root, styles.cataloguePreview, className)} {...rest}>
        {artwork === 'rings' ? (
          <div className={clsx(styles.media, styles.mediaRings)} aria-hidden="true">
            {/* Rings centred in the top 54% of the banner; the outer ones run off the edges. */}
            <svg className={styles.rings} viewBox="108 14 192 124" preserveAspectRatio="xMidYMid meet">
              <defs>
                <radialGradient id={glowId}>
                  <stop offset="0" stopColor="currentColor" stopOpacity="0.16" />
                  <stop offset="1" stopColor="currentColor" stopOpacity="0" />
                </radialGradient>
              </defs>
              <circle cx="204" cy="76" r="76" fill={`url(#${glowId})`} />
              {RINGS.map(([r, opacity]) => (
                <circle key={r} cx="204" cy="76" r={r} fill="none" stroke="currentColor" strokeOpacity={opacity} strokeWidth="0.75" />
              ))}
              <circle cx="204" cy="76" r="3" fill="currentColor" />
            </svg>
          </div>
        ) : (
          <div className={styles.media} aria-hidden="true">
            {picture}
            {overlay && <div className={styles.overlay} />}
          </div>
        )}
        {text}
        {action}
      </div>
    );
  },
);

MegaMenuBanner.displayName = 'MegaMenuBanner';
