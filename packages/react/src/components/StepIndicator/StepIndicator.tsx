import {
  forwardRef,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { clsx } from 'clsx';
import { enCommon, enNavigationStepIndicator } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import type { IconSource } from '@orvain/icons';
import { StepBullet, type StepBulletState } from '../StepBullet';
import { StepConnector } from '../StepConnector';
import { StepCopy } from '../StepCopy';
import { SegmentedProgress, type SegmentedProgressSegment } from '../SegmentedProgress';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';
import { StepIndicatorRail } from './StepIndicatorRail';

export interface StepIndicatorStep {
  label: string;
  description?: string;
  /** Shown in the step's bullet instead of its number, while the step is not done. */
  icon?: IconSource;
  /** Stable React key (defaults to the index). */
  key?: string;
  /** variant="rail": the step is a link to this URL. */
  href?: string;
  /** A line shown instead of `description`, in secondary ink and clamped to two lines, such as
   *  the answer of a finished step. */
  summary?: string;
  /** Clickable numbered, ring and rail steps: the step can't be opened yet (`aria-disabled`, presses do nothing). */
  disabled?: boolean;
}

/**
 * Visual variant.
 * - `numbered`: a StepBullet (the step's number, or its `icon`; a check once done), a label and a
 *   description, joined by grey hairlines. Horizontal puts the label under the bullet, vertical
 *   beside it.
 * - `ring`: the same track with the copy beside the bullet in a row.
 * - `rail`: a vertical navigation rail. Each step is a button (`onStepClick`) or a link (`href`);
 *   the current one is `aria-current="step"`. Use `as="nav"` when the rail is the page's step
 *   navigation. `fold` turns it into a row of bullets in a narrow container.
 * - `dot`: step dots, the SegmentedProgress dots; documented under Segmented Progress.
 */
export type StepIndicatorVariant = 'numbered' | 'ring' | 'rail' | 'dot';
export type StepIndicatorOrientation = 'horizontal' | 'vertical';
export type StepIndicatorStepState = 'default' | 'active' | 'completed' | 'error';
/** The bullet's size: `md` 28px (default) or `sm` 24px. */
export type StepIndicatorSize = 'md' | 'sm';

export interface StepIndicatorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  steps: StepIndicatorStep[];
  /** Index of the current step (0-based). */
  activeStep?: number;
  /** Indices of steps that have been completed (rendered with a checkmark). */
  completedSteps?: number[];
  /** Indices of steps that are in an error state (takes priority over completed/active). */
  errorSteps?: number[];
  /** Visual variant. Defaults to `'numbered'`. */
  variant?: StepIndicatorVariant;
  orientation?: StepIndicatorOrientation;
  /** The bullet's size (not for variant="dot"). Default `md`. */
  size?: StepIndicatorSize;
  /** Makes every marker a click target — omit to render static (non-interactive) markers. */
  onStepClick?: (index: number) => void;
  /** The root element. `nav` names the navigation landmark with `aria-label` (the list then
   *  goes unnamed). Defaults to `div`. */
  as?: 'div' | 'nav';
  /** variant="rail": fold into a row of bullets when the surrounding container (the nearest
   *  `container-type: inline-size` ancestor) is under 560px wide. */
  fold?: boolean;
}

function stepState(
  index: number,
  activeStep: number,
  completedSteps: number[],
  errorSteps: number[],
): StepIndicatorStepState {
  if (errorSteps.includes(index)) return 'error';
  if (completedSteps.includes(index)) return 'completed';
  if (index === activeStep) return 'active';
  return 'default';
}

const BULLET_STATE: Record<StepIndicatorStepState, StepBulletState> = {
  default: 'upcoming',
  active: 'current',
  completed: 'done',
  error: 'error',
};

/**
 * StepIndicator — a track of steps: bullets joined by hairlines, each with its label.
 *
 * Role = a labelled ordered list of steps (`<ol>`). The active step
 * carries `aria-current="step"`. When `onStepClick` is supplied, markers
 * render as buttons named "<label>, step N of M[, completed|error]";
 * otherwise they're static and non-interactive. A static dot stepper is a
 * pure progress indicator: the dots are hidden from AT and a polite live
 * region announces "Step N of M" instead. Clickable dots use a roving
 * tabindex (one Tab stop; Arrow keys / Home / End move focus, Enter /
 * Space activate) so long carousels don't need a Tab per dot.
 */
export const StepIndicator = forwardRef<HTMLDivElement, StepIndicatorProps>(
  (
    {
      steps,
      activeStep = 0,
      completedSteps = [],
      errorSteps = [],
      variant = 'numbered',
      orientation = 'horizontal',
      size = 'md',
      onStepClick,
      as: Root = 'div',
      fold = false,
      'aria-label': ariaLabelProp,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enNavigationStepIndicator);
    const ariaLabel = ariaLabelProp ?? t('common.progress');
    const clickable = !!onStepClick;
    const isDot = variant === 'dot';
    // Static dots = progress indicator: one sentence for AT, dots hidden.
    const dotSummary = isDot && !clickable;

    // Roving tabindex for clickable dots: the tab stop is the focused dot
    // while focus is inside the list, otherwise the active step.
    const markerRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const [focusIndex, setFocusIndex] = useState<number | null>(null);
    const tabStop = focusIndex ?? Math.min(Math.max(activeStep, 0), steps.length - 1);

    const onRovingKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
      const last = steps.length - 1;
      let next: number | null = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = i === last ? 0 : i + 1;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = i === 0 ? last : i - 1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = last;
      if (next === null) return;
      e.preventDefault();
      markerRefs.current[next]?.focus();
    };

    const onListBlur = (e: FocusEvent<HTMLOListElement>) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusIndex(null);
    };

    const states = steps.map((_, i) => stepState(i, activeStep, completedSteps, errorSteps));
    const markerName = (i: number) =>
      t(
        states[i] === 'completed'
          ? 'navigation.stepIndicator.markerCompleted'
          : states[i] === 'error'
            ? 'navigation.stepIndicator.markerError'
            : 'navigation.stepIndicator.marker',
        { label: steps[i]!.label, current: i + 1, total: steps.length },
      );

    // ── dot ──
    if (isDot) {
      const segments: SegmentedProgressSegment[] = states.map((s, i) => ({
        key: String(i),
        status: s === 'completed' ? 'done' : s === 'active' ? 'running' : 'pending',
      }));
      return (
        <div
          ref={ref}
          className={clsx(styles.root, className)}
          data-style="dot"
          data-orientation={orientation}
          role={dotSummary ? 'group' : undefined}
          aria-label={dotSummary ? ariaLabel : undefined}
          {...rest}
        >
          {dotSummary ? (
            <>
              <span className={styles.srOnly} aria-live="polite">
                {t('common.stepOf', { current: activeStep + 1, total: steps.length })}
              </span>
              <SegmentedProgress appearance="dots" segments={segments} aria-hidden="true" />
            </>
          ) : (
            <ol className={styles.dotList} aria-label={ariaLabel} onBlur={onListBlur}>
              {steps.map((step, i) => (
                <li key={step.key ?? i} className={styles.dotStep}>
                  <button
                    ref={(el) => {
                      markerRefs.current[i] = el;
                    }}
                    type="button"
                    className={clsx(styles.dotButton, states[i] === 'active' && styles.dotCurrent, states[i] === 'completed' && styles.dotDone)}
                    tabIndex={i === tabStop ? 0 : -1}
                    onFocus={() => setFocusIndex(i)}
                    onKeyDown={(e) => onRovingKeyDown(e, i)}
                    onClick={() => onStepClick?.(i)}
                    aria-current={states[i] === 'active' ? 'step' : undefined}
                    aria-label={markerName(i)}
                  />
                </li>
              ))}
            </ol>
          )}
        </div>
      );
    }

    const bulletStates = states.map((s) => BULLET_STATE[s]);
    const listLabel = Root === 'nav' ? undefined : ariaLabel;

    // ── rail ──
    if (variant === 'rail') {
      return (
        <Root
          ref={ref as never}
          className={clsx(styles.root, className)}
          data-style="rail"
          data-orientation="vertical"
          data-size={size}
          aria-label={Root === 'nav' ? ariaLabel : undefined}
          {...rest}
        >
          <StepIndicatorRail
            steps={steps}
            states={bulletStates}
            fold={fold}
            size={size}
            clickable={clickable}
            onStepClick={onStepClick}
            aria-label={listLabel}
            doneWord={t('navigation.stepIndicator.srCompleted')}
            currentWord={t('navigation.stepIndicator.srCurrent')}
          />
        </Root>
      );
    }

    // ── numbered / ring ──
    const vertical = orientation === 'vertical';
    const lineOrientation = vertical ? 'vertical' : 'horizontal';
    return (
      <Root
        ref={ref as never}
        className={clsx(styles.root, variant === 'ring' && styles.ring, vertical && styles.vertical, className)}
        data-style={variant}
        data-orientation={orientation}
        data-size={size}
        aria-label={Root === 'nav' ? ariaLabel : undefined}
        {...rest}
      >
        <ol className={styles.list} aria-label={listLabel}>
          {steps.map((step, i) => {
            const last = i === steps.length - 1;
            return (
              <li key={step.key ?? i} className={styles.step}>
                {i > 0 ? <StepConnector orientation={lineOrientation} className={styles.before} /> : null}
                <StepBullet
                  as={clickable ? 'button' : 'span'}
                  className={styles.bullet}
                  number={i + 1}
                  state={bulletStates[i]!}
                  size={size}
                  {...(step.icon ? { icon: step.icon } : null)}
                  {...(clickable ? { onClick: () => { if (!step.disabled) onStepClick(i); }, 'aria-label': markerName(i), 'aria-disabled': step.disabled || undefined } : null)}
                />
                <StepCopy
                  className={styles.copy}
                  label={step.label}
                  state={bulletStates[i]!}
                  align={variant === 'ring' || vertical ? 'start' : 'center'}
                  {...(step.summary ? { summary: step.summary } : step.description ? { description: step.description } : null)}
                />
                {!last ? <StepConnector orientation={lineOrientation} className={styles.after} /> : null}
              </li>
            );
          })}
        </ol>
      </Root>
    );
  },
);

StepIndicator.displayName = 'StepIndicator';
