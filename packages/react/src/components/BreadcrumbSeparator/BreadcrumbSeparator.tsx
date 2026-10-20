import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconArrowRightLong, iconFlatChevronDown, iconMoreHorizontal, iconMoreVertical } from '@orvain/icons';
import styles from '@orvain/styles/components/BreadcrumbSeparator/BreadcrumbSeparator.module.css';

/** Figma "🧩 Type" axis — the eight breadcrumb page-separator glyphs. */
export type BreadcrumbSeparatorType =
  | 'chevron' //         Chevron 01      — thin flat chevron › (website glyph, rotated -90°)
  | 'rightArrowHead' //  Right Arrow Head — full arrow → (website glyph)
  | 'forwardSlash' //    Forward Slash    — `/`
  | 'dot' //             •                — bullet
  | 'doubleDot' //       Double Dot       — vertical `:` of two bullets
  | 'arrowHead' //       Arrow Head       — open `>` chevron, 1px
  | 'moreHorizontal' //  more-Horizontal  — `…`
  | 'moreVertical'; //   more-vertical    — `⋮`

export interface BreadcrumbSeparatorProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Which separator glyph to render. Defaults to the Figma default `Chevron 01`. */
  type?: BreadcrumbSeparatorType;
  className?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (3 instances).
   *  @example <BreadcrumbSeparator iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

/** A `•` bullet rendered as Inter Medium text (Figma `/` `•` `:` separators). */
const Bullet = ({ className }: { className?: string | undefined }) => (
  <span className={clsx(styles.text, className)}>•</span>
);

export const BreadcrumbSeparator = forwardRef<HTMLSpanElement, BreadcrumbSeparatorProps>(
  ({ type = 'chevron', className, iconProps, ...rest }, ref) => {
    let glyph: React.ReactNode;

    switch (type) {
      case 'chevron':
        // Website-blocks fix (design-approved, away from Figma's filled
        // arrow-down-01): the site's thin flat chevron, drawn pointing down
        // and rotated -90° so it points right, 20px artwork in the 14px slot.
        glyph = (
          <IconBase
            icon={iconFlatChevronDown}
            size={20}
            className={styles.chevronGlyph}
            aria-hidden {...iconProps}
          />
        );
        break;
      case 'rightArrowHead':
        // Website-blocks fix (design-approved): the site's full arrow →
        // (shaft + head) instead of Figma's open `>`.
        glyph = <IconBase icon={iconArrowRightLong} size={16} aria-hidden {...iconProps} />;
        break;
      case 'arrowHead':
        // Figma "Arrow Head" is an open `>` chevron (1px), not an arrow with a shaft.
        glyph = (
          <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path
              d="M6.667 4.667 9.529 7.529a.667.667 0 0 1 0 .942L6.667 11.333"
              fill="none"
              stroke="currentColor"
              strokeWidth={1}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
        break;
      case 'moreHorizontal':
        glyph = <IconBase icon={iconMoreHorizontal} size={16} aria-hidden {...iconProps} />;
        break;
      case 'moreVertical':
        glyph = <IconBase icon={iconMoreVertical} size={16} aria-hidden {...iconProps} />;
        break;
      case 'forwardSlash':
        glyph = <span className={styles.text}>/</span>;
        break;
      case 'dot':
        glyph = <Bullet />;
        break;
      case 'doubleDot':
        glyph = (
          <>
            <Bullet className={styles.doubleDotTop} />
            <Bullet className={styles.doubleDotBottom} />
          </>
        );
        break;
    }

    return (
      <span
        ref={ref}
        className={clsx(styles.root, styles[type], className)}
        aria-hidden="true"
        {...rest}
      >
        {glyph}
      </span>
    );
  },
);

BreadcrumbSeparator.displayName = 'BreadcrumbSeparator';
