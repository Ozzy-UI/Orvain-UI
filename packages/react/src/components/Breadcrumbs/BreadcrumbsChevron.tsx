import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { iconArrowDownRounded } from '@orvain/icons';
import { clsx } from 'clsx';
import { IconButton } from '../IconButton';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';

/** A crumb's chevron: its own 24px menu button after the crumb; it turns while the menu is open. */
export const BreadcrumbsChevron = forwardRef<
  HTMLButtonElement,
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>
>(({ className, ...props }, ref) => (
  <IconButton ref={ref} size={24} className={clsx(styles.chevronButton, className)} {...props}>
    <IconBase icon={iconArrowDownRounded} size={16} strokeWidth={1.6} />
  </IconButton>
));

BreadcrumbsChevron.displayName = 'BreadcrumbsChevron';
