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
import { IconBase } from '../Icon/IconBase';
import { iconAlert, iconCheck, iconTagInputCheck } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';
import { StepIndicatorRing } from './StepIndicatorRing';
import { StepIndicatorRail, type StepRailState } from './StepIndicatorRail';

export interface StepIndicatorStep {
  label: string;
  description?: string;
  icon?: IconSource;
  /** Stable React key (defaults to the index). */
  key?: string;
  /** variant="rail": the step is a link to this URL. */
  href?: string;
  /** variant="rail": a line shown instead of `description`, in secondary ink and clamped to two
   *  lines, such as the answer of a finished step. */
  summary?: string;
  /** variant="rail": the step can't be opened yet (`aria-disabled`, presses do nothing). */
  disabled?: boolean;
}

/**
 * Visual variant.
 * - `ring`: the 28px StepBullet look (a brand ring while current, a brand fill and a check once
 *   done) with a 14/600 label, a description line and a connector; horizontal or vertical.
 *   StepProgress is this look. Error steps draw as upcoming.
 * - `rail`: a vertical navigation rail of 28px ring bullets (the step's `icon`, else its number;
 *   a check once done). Each step is a button (`onStepClick`) or a link (`href`); the current one
 *   is `aria-current="step"`. Use `as="nav"` when the rail is the page's step navigation.
 *   Error steps draw as upcoming.
 * - `dot`: step dots; documented under Segmented Progress.
 */
export type StepIndicatorVariant = 'default' | 'numbered' | 'icon' | 'dot' | 'line' | 'ring' | 'rail';
export type StepIndicatorShape = 'circle' | 'square';
export type StepIndicatorOrientation = 'horizontal' | 'vertical';
export type StepIndicatorStepState = 'default' | 'active' | 'completed' | 'error';
/** Dot size (variant="dot" only) — Figma "Size": Small = 8px dot / 10px gap, X-Small = 4px / 6px. */
export type StepIndicatorDotSize = 'sm' | 'xs';
/**
 * Figma "Size". Markers (default / numbered / icon), "Form Stepper Items":
 * md = Medium 40px, sm = Small 32px, xs = x-Small 24px. Dots: sm / xs (md = sm).
 * Unset: dots are Small, markers stay viewport-driven (24 → 48px).
 */
export type StepIndicatorSize = 'md' | 'sm' | 'xs';
/** Figma "Vertical/Horizontal": label under the marker (No) or beside it (Yes). */
export type StepIndicatorLabelPosition = 'below' | 'beside';

export interface StepIndicatorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  steps: StepIndicatorStep[];
  /** Index of the current step (0-based). */
  activeStep?: number;
  /** Indices of steps that have been completed (rendered with a checkmark). */
  completedSteps?: number[];
  /** Indices of steps that are in an error state (takes priority over completed/active). */
  errorSteps?: number[];
  /** Visual variant. Defaults to `'default'`. */
  variant?: StepIndicatorVariant;
  /** Marker shape. Ignored by variant="dot" — Figma dots are always round. */
  shape?: StepIndicatorShape;
  orientation?: StepIndicatorOrientation;
  /** Adds a glow ring around the active marker. */
  fancy?: boolean;
  /** Figma "Size" — see `StepIndicatorSize`. Ignored by variant="line". */
  size?: StepIndicatorSize;
  /** variant="dot" only, code only: `ink` draws completed dots in the primary text colour and
   *  the rest as hollow rings (a "2 of 4 filled" count rather than a stepper). Default `brand`. */
  dotTone?: 'brand' | 'ink';
  /** Label under (default) or beside the marker — Figma "Vertical/Horizontal".
   *  Horizontal orientation only (vertical steps always put it beside). */
  labelPosition?: StepIndicatorLabelPosition;
  /** Makes every marker a click target — omit to render static (non-interactive) markers. */
  onStepClick?: (index: number) => void;
  /** The root element. `nav` names the navigation landmark with `aria-label` (the list then
   *  goes unnamed). Defaults to `div`. */
  as?: 'div' | 'nav';
  /** variant="rail": fold into a row of bullets when the surrounding container (the nearest
   *  `container-type: inline-size` ancestor) is under 700px wide. */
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

/** Figma "Form Stepper Items" glyph sizes: [step icon, check / alert]. */
const ICON_PX: Record<StepIndicatorSize, [number, number]> = {
  md: [24, 20],
  sm: [24, 14],
  xs: [16, 12],
};

const sizeClass: Record<StepIndicatorSize, string> = {
  md: styles['size-md']!,
  sm: styles['size-sm']!,
  xs: styles['size-xs']!,
};

const styleClass: Record<StepIndicatorVariant, string | undefined> = {
  default: undefined,
  numbered: styles['style-numbered'],
  icon: styles['style-icon'],
  dot: styles['style-dot'],
  line: styles['style-line'],
  ring: undefined,
  rail: undefined,
};

const shapeClass: Record<StepIndicatorShape, string> = {
  circle: styles['shape-circle']!,
  square: styles['shape-square']!,
};

function MarkerContent({
  step,
  index,
  state,
  style,
  size,
}: {
  step: StepIndicatorStep;
  index: number;
  state: StepIndicatorStepState;
  style: StepIndicatorVariant;
  size: StepIndicatorSize | undefined;
}) {
  if (style === 'dot' || style === 'line') return null;
  const [glyphPx, statusPx] = size ? ICON_PX[size] : [16, 16];
  // numbered / icon follow Figma "Form Stepper Items", whose check is the
  // exact "Icons/check" vector (registry `tag-input-check`).
  const figma = style === 'numbered' || style === 'icon';
  if (state === 'error') {
    return <IconBase icon={iconAlert} size={statusPx} aria-hidden="true" />;
  }
  if (state === 'completed') {
    return <IconBase icon={figma ? iconTagInputCheck : iconCheck} size={statusPx} aria-hidden="true" />;
  }
  if (style === 'icon' && step.icon) {
    // Figma draws the step glyph ("Icons/home") with a 1-unit stroke.
    return <IconBase icon={step.icon} size={glyphPx} strokeWidth={1} aria-hidden="true" />;
  }
  return <span>{index + 1}</span>;
}

/**
 * StepIndicator — unified step / progress indicator.
 * Consolidates the visuals previously split across FormStepsIndicator,
 * StepProgress and StepNav into a single component covering every
 * state (default/active/completed/error) × style (default/numbered/icon/
 * dot/line) × shape (circle/square) × orientation (horizontal/vertical)
 * combination. Marker sizing is viewport-driven via CSS media queries,
 * except variant="dot", which follows Figma's fixed `size` property.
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
      variant: style = 'default',
      shape = 'circle',
      orientation = 'horizontal',
      fancy = false,
      size,
      dotTone = 'brand',
      labelPosition = 'below',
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
    const isDot = style === 'dot';
    // Static dots = progress indicator: one sentence for AT, dots hidden.
    const dotSummary = isDot && !clickable;
    // Figma dots are always round — `shape` doesn't apply to them.
    const effectiveShape: StepIndicatorShape = isDot ? 'circle' : shape;
    const hasMarker = !isDot && style !== 'line';
    const markerSize = hasMarker ? size : undefined;
    const dotSize: StepIndicatorDotSize = size === 'xs' ? 'xs' : 'sm';

    // Roving tabindex for clickable dots: the tab stop is the focused dot
    // while focus is inside the list, otherwise the active step.
    const roving = isDot && clickable;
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

    // ── ring / rail: the StepBullet looks ──
    if (style === 'ring' || style === 'rail') {
      const states = steps.map((_, i) => {
        const s = stepState(i, activeStep, completedSteps, errorSteps);
        return s === 'completed' ? 'done' : s === 'active' ? 'current' : 'upcoming';
      }) satisfies StepRailState[];
      const listLabel = Root === 'nav' ? undefined : ariaLabel;
      return (
        <Root
          ref={ref as never}
          className={clsx(styles.root, className)}
          data-style={style}
          data-orientation={style === 'rail' ? 'vertical' : orientation}
          aria-label={Root === 'nav' ? ariaLabel : undefined}
          {...rest}
        >
          {style === 'ring' ? (
            <StepIndicatorRing
              steps={steps}
              states={states}
              orientation={orientation}
              clickable={clickable}
              onStepClick={onStepClick}
              aria-label={listLabel}
              names={steps.map((step, i) =>
                t(
                  states[i] === 'done' ? 'navigation.stepIndicator.markerCompleted' : 'navigation.stepIndicator.marker',
                  { label: step.label, current: i + 1, total: steps.length },
                ),
              )}
            />
          ) : (
            <StepIndicatorRail
              steps={steps}
              states={states}
              fold={fold}
              clickable={clickable}
              onStepClick={onStepClick}
              aria-label={listLabel}
              doneWord={t('navigation.stepIndicator.srCompleted')}
              currentWord={t('navigation.stepIndicator.srCurrent')}
            />
          )}
        </Root>
      );
    }

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          styleClass[style],
          shapeClass[effectiveShape],
          orientation === 'vertical' && styles.orientationVertical,
          markerSize && sizeClass[markerSize],
          hasMarker && labelPosition === 'beside' && styles.labelBeside,
          fancy && styles.fancy,
          className,
        )}
        data-style={style}
        data-shape={effectiveShape}
        data-orientation={orientation}
        data-size={isDot ? dotSize : markerSize}
        data-dot-tone={isDot && dotTone === 'ink' ? 'ink' : undefined}
        role={dotSummary ? 'group' : undefined}
        aria-label={dotSummary ? ariaLabel : undefined}
        {...rest}
      >
        {dotSummary && (
          <span className={styles.srOnly} aria-live="polite">
            {t('common.stepOf', { current: activeStep + 1, total: steps.length })}
          </span>
        )}
        <ol
          className={styles.list}
          aria-label={dotSummary ? undefined : ariaLabel}
          aria-hidden={dotSummary || undefined}
          onBlur={roving ? onListBlur : undefined}
        >
          {steps.map((step, i) => {
            const state = stepState(i, activeStep, completedSteps, errorSteps);
            const isLast = i === steps.length - 1;
            const markerLabel = t(
              state === 'completed'
                ? 'navigation.stepIndicator.markerCompleted'
                : state === 'error'
                  ? 'navigation.stepIndicator.markerError'
                  : 'navigation.stepIndicator.marker',
              { label: step.label, current: i + 1, total: steps.length },
            );

            return (
              <li
                key={i}
                className={clsx(styles.step, styles[`state-${state}`])}
              >
                <span className={styles.markerSlot}>
                  {style === 'line' ? (
                    <span
                      className={styles.lineBar}
                      role={clickable ? 'button' : undefined}
                      tabIndex={clickable ? 0 : undefined}
                      aria-label={clickable ? markerLabel : undefined}
                      aria-current={state === 'active' ? 'step' : undefined}
                      onClick={clickable ? () => onStepClick(i) : undefined}
                      onKeyDown={
                        clickable
                          ? (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                onStepClick(i);
                              }
                            }
                          : undefined
                      }
                    />
                  ) : clickable ? (
                    <button
                      ref={(el) => {
                        markerRefs.current[i] = el;
                      }}
                      type="button"
                      className={styles.marker}
                      tabIndex={roving ? (i === tabStop ? 0 : -1) : undefined}
                      onFocus={roving ? () => setFocusIndex(i) : undefined}
                      onKeyDown={roving ? (e) => onRovingKeyDown(e, i) : undefined}
                      onClick={() => onStepClick(i)}
                      aria-current={state === 'active' ? 'step' : undefined}
                      aria-label={markerLabel}
                    >
                      <MarkerContent step={step} index={i} state={state} style={style} size={markerSize} />
                    </button>
                  ) : (
                    <span
                      className={styles.marker}
                      aria-current={state === 'active' ? 'step' : undefined}
                    >
                      <MarkerContent step={step} index={i} state={state} style={style} size={markerSize} />
                    </span>
                  )}
                  {/* Dots have no connector — Figma spaces them with a plain gap. */}
                  {!isLast && !isDot && <span className={styles.connector} aria-hidden="true" />}
                </span>

                {!isDot && (
                  <span className={styles.copy}>
                    <span className={styles.label}>{step.label}</span>
                    {step.description && (
                      <span className={styles.description}>{step.description}</span>
                    )}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    );
  },
);

StepIndicator.displayName = 'StepIndicator';
