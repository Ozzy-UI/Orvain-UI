import { forwardRef, type HTMLAttributes, type ReactNode, type MouseEvent } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { Image } from '../Image';
import { iconLink } from '@orvain/icons';
import { Link } from '../Link';
import { MegaMenuLink } from '../MegaMenuLink';
import styles from '@orvain/styles/components/MegaMenuBanner/MegaMenuBanner.module.css';

/** Figma "🧩 Type" axis of Menu Banners / Contents (7323:83441). */
export type MegaMenuBannerType = 'blogContent' | 'subList';

/** A text link (Blog Content CTAs, Sub List header / footer links). */
export interface MegaMenuBannerLink {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Blog Content: `neutral` ("Dismiss", quiet) or `brand` ("Changelog", the emphasised ink link). */
  tone?: 'neutral' | 'brand';
}

/** A Sub List row, drawn by `MegaMenuLink type="image"` (Figma "Image Mega Menu Card [1.0]"). */
export interface MegaMenuBannerItem {
  label: string;
  /** Second line under the label ("Migration · 2 weeks"). */
  description?: string;
  imageSrc?: string;
  /** A node in the picture frame (an `Avatar`), in place of `imageSrc`. */
  media?: ReactNode;
  href?: string;
}

export interface MegaMenuBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Layout. Defaults to Blog Content. */
  type?: MegaMenuBannerType;
  /** Banner heading. Use `\n` to force the two-line treatment shown in Figma. */
  title?: string;
  /** Supporting paragraph under the title. */
  description?: string;
  /** Photo URL (Blog Content picture). Falls back to the neutral placeholder fill. */
  imageSrc?: string;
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
 * side content. Types: Blog Content (picture, title, Dismiss / Changelog
 * links, the default) and Sub List (header, image rows, "View all" link). Photos are decorative; the text carries the meaning.
 */
export const MegaMenuBanner = forwardRef<HTMLDivElement, MegaMenuBannerProps>(
  (
    {
      type = 'blogContent',
      title,
      description,
      imageSrc,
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
    const picture = (
      <span className={styles.image}>
        {imageSrc && (
          <Image className={styles.imageImg} src={imageSrc} alt="" fill loading="eager" />
        )}
      </span>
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
                  leadingIcon={<IconBase icon={iconLink} size={16} />}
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
                    {...(item.media !== undefined ? { media: item.media } : {})}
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
              tone="ink"
              leadingIcon="none"
              trailingIcon="arrow"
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
                tone={l.tone === 'brand' ? 'ink' : 'muted'}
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
  },
);

MegaMenuBanner.displayName = 'MegaMenuBanner';
