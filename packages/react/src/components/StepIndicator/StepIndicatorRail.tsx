import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconCheck } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';

export type StepRailState = 'upcoming' | 'current' | 'done';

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
  states: StepRailState[];
  /** Screen-reader words after a done / the current step (", completed", ", current step"). */
  doneWord: string;
  currentWord: string;
  /** Fold into a row of bullets when the surrounding container is under 700px wide. */
  fold?: boolean;
  /** The steps without `href` are buttons; without it they are static. */
  clickable: boolean;
  onStepClick?: ((index: number) => void) | undefined;
}

/**
 * The rail of StepIndicator (variant="rail"): a vertical navigation rail of 28px ring bullets
 * (a step's icon or its number; a check once done), each step a link (`href`) or a button
 * (`onStepClick`) with its label and a description or summary line. The current step is
 * `aria-current="step"`. Internal part: not exported from the package entries.
 */
export function StepIndicatorRail({ steps, states, doneWord, currentWord, fold, clickable, onStepClick, className, ...rest }: StepIndicatorRailProps) {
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
            <span className={styles.railBullet} aria-hidden="true">
              {step.icon ? (
                <IconBase icon={step.icon} size={14} className={styles.railGlyph} />
              ) : (
                <span className={clsx(styles.railGlyph, styles.railNum)}>{i + 1}</span>
              )}
              <IconBase icon={iconCheck} size={13} strokeWidth={2.4} className={styles.railCheck} />
            </span>
            <span className={styles.railText}>
              <b className={styles.railLabel}>{step.label}</b>
              {step.summary ? (
                <span className={clsx(styles.railLine, styles.railSummary)}>{step.summary}</span>
              ) : step.description ? (
                <span className={styles.railLine}>{step.description}</span>
              ) : null}
            </span>
            <span className={styles.srOnly}>{done ? doneWord : cur ? currentWord : ''}</span>
          </>
        );
        const ariaCurrent = cur ? ('step' as const) : undefined;
        return (
          <li key={step.key ?? i} className={clsx(styles.railStep, done && styles.railDone, cur && styles.railCurrent)}>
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
