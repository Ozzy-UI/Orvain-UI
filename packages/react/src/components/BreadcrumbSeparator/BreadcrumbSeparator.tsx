import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import {
  iconBreadcrumbSepArrow,
  iconBreadcrumbSepColon,
  iconBreadcrumbSepDot,
  iconBreadcrumbSepHead,
  iconBreadcrumbSepRule,
  iconBreadcrumbSepSlash,
  iconMegaChevronRight,
  iconMoreHorizontalRounded,
  type IconDefinition,
} from '@orvain/icons';
import styles from '@orvain/styles/components/BreadcrumbSeparator/BreadcrumbSeparator.module.css';

/** The breadcrumb page-separator marks. `forwardSlash` draws the same mark as `slash`;
 *  `moreHorizontal` is the `…` mark. */
export type BreadcrumbSeparatorType =
  | 'chevron'
  | 'forwardSlash'
  | 'dot'
  | 'moreHorizontal'
  | 'arrow'
  | 'slash'
  | 'colon'
  | 'head'
  | 'rule';

/** A drawn separator mark. */
type TrailMark = 'chevron' | 'arrow' | 'slash' | 'dot' | 'colon' | 'head' | 'rule';

/** The marks, from the icon set. */
const TRAIL_MARK_ICONS: Record<TrailMark, IconDefinition> = {
  chevron: iconMegaChevronRight,
  arrow: iconBreadcrumbSepArrow,
  slash: iconBreadcrumbSepSlash,
  dot: iconBreadcrumbSepDot,
  colon: iconBreadcrumbSepColon,
  head: iconBreadcrumbSepHead,
  rule: iconBreadcrumbSepRule,
};

/** The mark each type draws. */
const TRAIL_MARK: Record<Exclude<BreadcrumbSeparatorType, 'moreHorizontal'>, TrailMark> = {
  chevron: 'chevron',
  arrow: 'arrow',
  forwardSlash: 'slash',
  slash: 'slash',
  dot: 'dot',
  colon: 'colon',
  head: 'head',
  rule: 'rule',
};

export interface BreadcrumbSeparatorProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Which separator mark to render. Default `chevron`. */
  type?: BreadcrumbSeparatorType;
  className?: string;
}

/** One 16px mark in a 16 by 32 slot, in the darker faint ink. Presentational (aria-hidden):
 *  the breadcrumb that draws it owns the list semantics. */
export const BreadcrumbSeparator = forwardRef<HTMLSpanElement, BreadcrumbSeparatorProps>(
  ({ type = 'chevron', className, ...rest }, ref) => {
    const mark = type === 'moreHorizontal' ? null : TRAIL_MARK[type];
    return (
      <span
        ref={ref}
        className={clsx(
          styles.trail,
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
        />
      </span>
    );
  },
);

BreadcrumbSeparator.displayName = 'BreadcrumbSeparator';
