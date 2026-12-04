import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/StepBullet/StepBullet.module.css';

export type StepBulletState = 'upcoming' | 'current' | 'done';

export interface StepBulletProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** The step's number, shown in an upcoming or current bullet. A done bullet shows a check instead. */
  number: number;
  /** Where the step is in the track. Default `upcoming`. `current` is exposed as `aria-current="step"`. */
  state?: StepBulletState;
}

/**
 * The 28px round bullet of a step track: a number, a brand ring while current, a brand fill and a
 * check once done. It is a button, so the track can let people go back to a step. The name is yours
 * (`aria-label`): start it with the number the bullet shows (WCAG 2.5.3) and, for a done step,
 * say it is completed ("1 of 4: Account", "Account, completed (step 1 of 4)").
 */
export const StepBullet = forwardRef<HTMLButtonElement, StepBulletProps>(
  ({ number, state = 'upcoming', className, ...rest }, ref) => (
    <button
      ref={ref}
      type="button"
      className={clsx(
        styles.root,
        state === 'current' && styles.current,
        state === 'done' && styles.done,
        className,
      )}
      aria-current={state === 'current' ? 'step' : undefined}
      {...rest}
    >
      {state === 'done' ? (
        <>
          <IconBase icon={iconCheck} size={12} strokeWidth={4} className={styles.check} />
          <span className={styles.sr}>{number}</span>
        </>
      ) : (
        number
      )}
    </button>
  ),
);

StepBullet.displayName = 'StepBullet';
