import { clsx } from 'clsx';
import { iconClose } from '@orvain/icons';
import type { ButtonHTMLAttributes } from 'react';
import { IconButton } from '../IconButton';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';

/** The close (Skip tour) button in the top corner: a 32px round icon button. */
export interface TourCardCloseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  look?: 'tertiary' | 'soft' | undefined;
}

export function TourCardClose({ look = 'tertiary', className, ...rest }: TourCardCloseProps) {
  return <IconButton size={32} look={look} shape="round" icon={iconClose} className={clsx(styles.close, className)} {...rest} />;
}
