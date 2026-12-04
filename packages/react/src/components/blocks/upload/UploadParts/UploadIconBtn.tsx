import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { IconDefinition } from '@orvain/icons';
import { IconButton } from '../../../IconButton';
import { ListTip } from '../../lists/ListParts/ListTip';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

export interface UploadIconBtnProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> {
  icon: IconDefinition;
  /** Accessible name (also the tooltip unless `tip` says otherwise). */
  label: string;
  tip?: string | false;
  /** `md` 32px, `sm` 28px, `xs` 24px. */
  size?: 'md' | 'sm' | 'xs';
  danger?: boolean;
  /** Marks the button focus returns to after the row changes state. */
  primary?: boolean;
}

/** A round, muted icon button with a delayed tooltip. Internal. */
export const UploadIconBtn = forwardRef<HTMLButtonElement, UploadIconBtnProps>(function UploadIconBtn({ icon, label, tip, size = 'md', danger, primary, className, ...rest }, ref) {
  const btn = (
    <IconButton ref={ref} size={size === 'xs' ? 24 : size === 'sm' ? 28 : 32} shape="round" icon={icon} aria-label={label} {...(primary ? { 'data-primary': '' } : {})} className={clsx(styles.ibx, danger && styles.ibDanger, className)} {...rest} />
  );
  return tip === false ? btn : <ListTip label={tip ?? label}>{btn}</ListTip>;
});
