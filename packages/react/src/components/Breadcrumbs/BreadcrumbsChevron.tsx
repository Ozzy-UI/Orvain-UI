import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { iconArrowDownRounded, type IconSource } from '@orvain/icons';
import { clsx } from 'clsx';
import { IconButton } from '../IconButton';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

export interface BreadcrumbsChevronProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** The glyph. Default the down arrow, which flips while the menu is open; any other glyph stays as drawn. */
  icon?: IconSource;
}

/** A crumb's chevron: its own 28px round menu button inside the crumb's pill; the down arrow turns while the menu is open. */
export const BreadcrumbsChevron = forwardRef<HTMLButtonElement, BreadcrumbsChevronProps>(
  ({ className, icon, ...props }, ref) => (
    <IconButton
      ref={ref}
      size={28}
      shape="round"
      className={clsx(styles.chevronButton, className)}
      data-flip={icon === undefined || icon === iconArrowDownRounded ? '' : undefined}
      {...props}
    >
      <IconBase icon={icon ?? iconArrowDownRounded} size={16} strokeWidth={1.6} />
    </IconButton>
  ),
);

BreadcrumbsChevron.displayName = 'BreadcrumbsChevron';
