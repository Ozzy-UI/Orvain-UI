import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Text } from '../Text';
import type { StepBulletState } from '../StepBullet';
import styles from '@orvain/styles/components/StepCopy/StepCopy.module.css';

export interface StepCopyProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The step's name. */
  label: string;
  /** A line under the label. Ignored when `summary` is given. */
  description?: string;
  /** A line shown instead of `description`, clamped to two lines (the answer of a finished step). */
  summary?: string;
  /** The step's state: an upcoming label is secondary ink, an error label is the error ink. Default `upcoming`. */
  state?: StepBulletState;
  /** `start` (default) or `center` (a label under its bullet). */
  align?: 'start' | 'center';
}

/** A step's text: the label with a description or a summary under it. */
export const StepCopy = forwardRef<HTMLSpanElement, StepCopyProps>(
  ({ label, description, summary, state = 'upcoming', align = 'start', className, ...rest }, ref) => (
    <span ref={ref} className={clsx(styles.root, align === 'center' && styles.center, className)} {...rest}>
      <Text as="span" size={14} weight="semiBold" leading="snug" tone={state === 'error' ? 'error' : state === 'upcoming' ? 'secondary' : 'primary'}>
        {label}
      </Text>
      {summary != null && summary !== '' ? (
        <Text as="span" size={12} weight="regular" leading="normal" tone="secondary" lines={2}>
          {summary}
        </Text>
      ) : description != null && description !== '' ? (
        <Text as="span" size={12} weight="regular" leading="normal" tone="secondary">
          {description}
        </Text>
      ) : null}
    </span>
  ),
);

StepCopy.displayName = 'StepCopy';
