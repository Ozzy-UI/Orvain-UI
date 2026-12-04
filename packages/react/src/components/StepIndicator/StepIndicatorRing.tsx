import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { StepBullet, type StepBulletState } from '../StepBullet';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';

export interface StepRingItem {
  key?: string;
  label: string;
  description?: string;
}

export interface StepIndicatorRingProps extends HTMLAttributes<HTMLOListElement> {
  steps: StepRingItem[];
  /** The state of each step, by index. */
  states: StepBulletState[];
  /** The accessible name of each bullet, by index. */
  names: string[];
  orientation: 'horizontal' | 'vertical';
  /** Makes the bullets actionable; without it they are disabled buttons. */
  clickable: boolean;
  onStepClick?: ((index: number) => void) | undefined;
}

/**
 * The ring look of StepIndicator (variant="ring"): a 28px StepBullet, a 14/600 label with a
 * description line and a connector that fills once the step is done, in a row or a column.
 * StepProgress renders this list on its own; StepIndicator renders it inside its root.
 * Internal part: not exported from the package entries.
 */
export const StepIndicatorRing = forwardRef<HTMLOListElement, StepIndicatorRingProps>(
  ({ steps, states, names, orientation, clickable, onStepClick, className, ...rest }, ref) => (
    <ol
      ref={ref}
      className={clsx(styles.ringRoot, orientation === 'vertical' ? styles.ringVertical : styles.ringHorizontal, className)}
      {...rest}
    >
      {steps.map((step, i) => {
        const state = states[i] ?? 'upcoming';
        return (
          <li key={step.key ?? i} className={clsx(styles.ringStep, state === 'done' && styles.ringDone)}>
            <StepBullet
              number={i + 1}
              state={state}
              onClick={() => onStepClick?.(i)}
              disabled={!clickable}
              aria-label={names[i]}
            />
            <div className={styles.ringCopy}>
              <span className={styles.ringLabel}>{step.label}</span>
              {step.description ? <span className={styles.ringDesc}>{step.description}</span> : null}
            </div>
            {i !== steps.length - 1 ? <span className={styles.ringConnector} aria-hidden="true" /> : null}
          </li>
        );
      })}
    </ol>
  ),
);
StepIndicatorRing.displayName = 'StepIndicatorRing';
