import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconAlert, iconCheck, type IconSource } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/StepBullet/StepBullet.module.css';

export type StepBulletState = 'upcoming' | 'current' | 'done' | 'error';
export type StepBulletSize = 'md' | 'sm';

export interface StepBulletProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** The step's number, shown in an upcoming or current bullet. A done bullet shows a check instead. */
  number: number;
  /** Where the step is in the track. Default `upcoming`. `current` is exposed as `aria-current="step"`. */
  state?: StepBulletState;
  /** Shown instead of the number while the step is not done or in error. */
  icon?: IconSource;
  /** `md` 28px (default) or `sm` 24px. */
  size?: StepBulletSize;
  /** `button` (default) or a static `span` for a read-only list. */
  as?: 'button' | 'span';
}

/**
 * The round bullet of a step track: a number (or `icon`), a brand ring while current, a brand
 * fill and a check once done, an alert glyph on error. By default it is a button, so the track can
 * let people go back to a step; `as="span"` draws it static. The name is yours (`aria-label`):
 * start it with the number the bullet shows (WCAG 2.5.3) and, for a done step, say it is completed
 * ("1 of 4: Account", "Account, completed (step 1 of 4)").
 */
export const StepBullet = forwardRef<HTMLElement, StepBulletProps>(
  ({ number, state = 'upcoming', icon, size = 'md', as = 'button', className, ...rest }, ref) => {
    const swapped = state === 'done' || state === 'error';
    const classes = clsx(
      styles.root,
      size === 'sm' && styles.sm,
      state === 'current' && styles.current,
      state === 'done' && styles.done,
      state === 'error' && styles.error,
      as === 'span' && styles.static,
      className,
    );
    const glyph = size === 'sm' ? 12 : 14;
    const body = (
      <>
        <span className={clsx(styles.layer, styles.layerBase)} aria-hidden={swapped || undefined}>
          {icon ? <IconBase icon={icon} size={glyph} aria-hidden="true" /> : number}
        </span>
        <span className={clsx(styles.layer, styles.layerCheck)} aria-hidden="true">
          <IconBase icon={iconCheck} size={size === 'sm' ? 10 : 12} strokeWidth={4} />
        </span>
        <span className={clsx(styles.layer, styles.layerAlert)} aria-hidden="true">
          <IconBase icon={iconAlert} size={glyph} />
        </span>
        {swapped ? <span className={styles.sr}>{number}</span> : null}
      </>
    );
    const ariaCurrent = state === 'current' ? ('step' as const) : undefined;
    if (as === 'span') {
      const { disabled: _d, onClick: _o, ...spanRest } = rest;
      return (
        <span ref={ref as never} className={classes} aria-current={ariaCurrent} {...(spanRest as object)}>
          {body}
        </span>
      );
    }
    return (
      <button ref={ref as never} type="button" className={classes} aria-current={ariaCurrent} {...rest}>
        {body}
      </button>
    );
  },
);

StepBullet.displayName = 'StepBullet';
