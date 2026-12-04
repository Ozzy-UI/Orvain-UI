import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import {
  iconArrowRightLong,
  iconBreadcrumbSepArrow,
  iconBreadcrumbSepColon,
  iconBreadcrumbSepDot,
  iconBreadcrumbSepHead,
  iconBreadcrumbSepRule,
  iconBreadcrumbSepSlash,
  iconChevronRight,
  iconFlatChevronDown,
  iconMegaChevronRight,
  iconMoreHorizontal,
  iconMoreHorizontalRounded,
  iconMoreVertical,
  type IconDefinition,
} from '@orvain/icons';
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
  | 'moreVertical' //   more-vertical    — `⋮`
  // The trail look's names (the breadcrumb blocks' marks); each also maps onto a Figma glyph above.
  | 'arrow' //           = rightArrowHead
  | 'slash' //           = forwardSlash
  | 'colon' //           = doubleDot
  | 'head' //            = arrowHead
  | 'rule'; //           = moreVertical

/** `figma` draws the Figma "Page Separator Icons"; `trail` the drawn marks of the trail
 *  look (Breadcrumbs' default): one 16px glyph in a 16×32 slot, in the darker faint ink. */
export type BreadcrumbSeparatorVariant = 'figma' | 'trail';

/** A drawn separator mark of the trail look. */
type TrailMark = 'chevron' | 'arrow' | 'slash' | 'dot' | 'colon' | 'head' | 'rule';

/** The trail marks, from the icon set (stroke 1.6, 2 for the arrow head). */
const TRAIL_MARK_ICONS: Record<TrailMark, IconDefinition> = {
  chevron: iconMegaChevronRight,
  arrow: iconBreadcrumbSepArrow,
  slash: iconBreadcrumbSepSlash,
  dot: iconBreadcrumbSepDot,
  colon: iconBreadcrumbSepColon,
  head: iconBreadcrumbSepHead,
  rule: iconBreadcrumbSepRule,
};

/** The trail mark each type draws. */
const TRAIL_MARK: Record<Exclude<BreadcrumbSeparatorType, 'moreHorizontal'>, TrailMark> = {
  chevron: 'chevron',
  rightArrowHead: 'arrow',
  arrow: 'arrow',
  forwardSlash: 'slash',
  slash: 'slash',
  dot: 'dot',
  doubleDot: 'colon',
  colon: 'colon',
  arrowHead: 'head',
  head: 'head',
  moreVertical: 'rule',
  rule: 'rule',
};

/** The Figma glyph each trail name draws in the `figma` variant. */
const FIGMA_TYPE: Partial<Record<BreadcrumbSeparatorType, BreadcrumbSeparatorType>> = {
  arrow: 'rightArrowHead',
  slash: 'forwardSlash',
  colon: 'doubleDot',
  head: 'arrowHead',
  rule: 'moreVertical',
};

export interface BreadcrumbSeparatorProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Which separator glyph to render. Defaults to the Figma default `Chevron 01`. */
  type?: BreadcrumbSeparatorType;
  /** Which glyph set draws it. Default `figma`; Breadcrumbs passes its own look. */
  variant?: BreadcrumbSeparatorVariant;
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
  ({ type: typeProp = 'chevron', variant = 'figma', className, iconProps, ...rest }, ref) => {
    if (variant === 'trail') {
      const mark = typeProp === 'moreHorizontal' ? null : TRAIL_MARK[typeProp];
      return (
        <span
          ref={ref}
          className={clsx(
            styles.trail,
            mark === 'dot' && styles.trailDot,
            mark === 'colon' && styles.trailColon,
            mark === 'rule' && styles.trailRule,
            className,
          )}
          aria-hidden="true"
          {...rest}
        >
          <IconBase
            icon={mark ? TRAIL_MARK_ICONS[mark] : iconMoreHorizontalRounded}
            size={16}
            strokeWidth={mark === 'head' ? 2 : 1.6}
            {...iconProps}
          />
        </span>
      );
    }
    const type = FIGMA_TYPE[typeProp] ?? typeProp;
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
        glyph = <IconBase icon={iconChevronRight} size={12} strokeWidth={2} aria-hidden {...iconProps} />;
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
        className={clsx(styles.root, styles[type as keyof typeof styles], className)}
        aria-hidden="true"
        {...rest}
      >
        {glyph}
      </span>
    );
  },
);

BreadcrumbSeparator.displayName = 'BreadcrumbSeparator';
