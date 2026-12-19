import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { StepBullet, type StepBulletState } from '../StepBullet';
import { StepConnector } from '../StepConnector';
import { StepCopy } from '../StepCopy';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';

export interface StepRailItem {
  key?: string;
  label: string;
  description?: string;
  summary?: string;
  icon?: IconSource;
  href?: string;
  disabled?: boolean;
}

export interface StepIndicatorRailProps extends HTMLAttributes<HTMLOListElement> {
  steps: StepRailItem[];
  states: StepBulletState[];
  /** Screen-reader words after a done / the current step (", completed", ", current step"). */
  doneWord: string;
  currentWord: string;
  /** Fold into a row of bullets when the surrounding container is under 560px wide. */
  fold?: boolean;
  size?: 'md' | 'sm';
  /** The steps without `href` are buttons; without it they are static. */
  clickable: boolean;
  onStepClick?: ((index: number) => void) | undefined;
}

/**
 * The rail of StepIndicator (variant="rail"): a vertical track of StepBullet, StepConnector and
 * StepCopy, each step a link (`href`) or a button (`onStepClick`). The current step is
 * `aria-current="step"`. Internal part: not exported from the package entries.
 */
export function StepIndicatorRail({ steps, states, doneWord, currentWord, fold, size = 'md', clickable, onStepClick, className, ...rest }: StepIndicatorRailProps) {
  return (
    <ol className={clsx(styles.railList, fold && styles.railFold, className)} {...rest}>
      {steps.map((step, i) => {
        const state = states[i] ?? 'upcoming';
        const done = state === 'done';
        const cur = state === 'current';
        // The current step and a disabled one do nothing when pressed.
        const inert = !!step.disabled || cur;
        const body: ReactNode = (
          <>
            <StepBullet
              as="span"
              className={styles.railBullet}
              number={i + 1}
              state={state}
              size={size}
              {...(step.icon ? { icon: step.icon } : null)}
              data-state={state}
              aria-hidden="true"
              aria-current={undefined}
            />
            {i < steps.length - 1 ? <StepConnector orientation="vertical" className={styles.railLine} /> : null}
            <StepCopy
              className={styles.railCopy}
              label={step.label}
              state={state}
              {...(step.summary ? { summary: step.summary } : step.description ? { description: step.description } : null)}
            />
            <span className={styles.srOnly}>{done ? doneWord : cur ? currentWord : ''}</span>
          </>
        );
        const ariaCurrent = cur ? ('step' as const) : undefined;
        return (
          <li key={step.key ?? i} className={clsx(styles.railStep, done && styles.railDone)}>
            {step.href != null ? (
              <a
                href={step.href}
                className={styles.railButton}
                aria-current={ariaCurrent}
                aria-disabled={step.disabled || undefined}
                onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                  if (step.disabled) {
                    e.preventDefault();
                    return;
                  }
                  onStepClick?.(i);
                }}
              >
                {body}
              </a>
            ) : clickable ? (
              <button
                type="button"
                className={styles.railButton}
                aria-current={ariaCurrent}
                aria-disabled={inert || undefined}
                onClick={() => {
                  if (!inert) onStepClick?.(i);
                }}
              >
                {body}
              </button>
            ) : (
              <div className={clsx(styles.railButton, styles.railStatic)} aria-current={ariaCurrent}>
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
