import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { enNavigationSpinner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import type { IconProps } from '../Icon';
import { ProgressBar } from '../ProgressBar';
import { ProgressRing } from '../ProgressRing';
import { SpinnerInline, type SpinnerInlineSize, type SpinnerShape, type SpinnerTone } from './SpinnerInline';
import styles from '@orvain/styles/components/Spinner/Spinner.module.css';

export type { SpinnerShape, SpinnerTone } from './SpinnerInline';

/** Odometer digit pitch (Figma "Countdown" 7123:3380): each digit is a 36.4px
 *  H3 line stacked with mb −7px, so neighbours sit 29.4px apart. The masked
 *  window is 3 digits tall (88.2px) so the previous/next digits show
 *  above/below, faded. */
const ODO_DIGIT_H = 29.4;
/** Digits DECREASING downward (…6,5,4…) so the higher digit sits above and the
 *  lower below — matching Figma — while a count-up rolls the strip downward.
 *  Padded with a leading 0 and trailing 9 so the 9↔0 / tens carry stays seamless. */
const ODO_DIGITS = [0, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 9];
/** Centre the continuous ones digit in the window: H·ones − 9H (strip index 10
 *  holds the ones-0 digit; the window's middle slot is index 1). */
const ODO_OFFSET_BASE = 9 * ODO_DIGIT_H;
/** Count-up of the Percentage Indicator: 700ms, ease-out quartic (the motion rule for counters). */
const COUNT_DURATION = 700;

/**
 * The loader to render.
 *   • Shapes ("busy, no number"; every `size`, `tone`): `line`, `dots`, `ring`, `arc`
 *     (`ring` and `arc` take `track`), `stopwatch` (the timer glyph turning, or `swapIcon`).
 *   • `textLoader`: a pulsing "Please wait" over the `label` (a text shimmer, not a spinner).
 *   • Deprecated aliases of a shape: `spinnerV1` → `line`, `spinnerV2` → `dots`,
 *     `spinnerV3` → `ring` with `track`, `animatedIcon` / `icon` → `stopwatch`. The first four
 *     keep their column with the `footnote` under a 40px shape.
 *   • Deprecated progress types (use ProgressBar / ProgressRing): `progressBar` (ProgressBar),
 *     `progressCircle` (ProgressRing), `progressHybridCircle` (ProgressRing `showValue`),
 *     `percentageIndicator` (a rolling percentage).
 */
export type SpinnerType =
  | SpinnerShape
  | 'textLoader'
  | 'spinnerV1'
  | 'spinnerV2'
  | 'spinnerV3'
  | 'animatedIcon'
  | 'icon'
  | 'progressBar'
  | 'progressCircle'
  | 'progressHybridCircle'
  | 'percentageIndicator';

/** Side of a spinner shape, in px. Dots are a quarter of it. */
export type SpinnerSize = SpinnerInlineSize;
/** @deprecated Use `SpinnerSize`. */
export type SpinnerRingSize = SpinnerSize;

/** The deprecated big loaders: each is now a shape, kept in its column over the footnote. */
const LEGACY: Partial<Record<SpinnerType, SpinnerShape>> = {
  spinnerV1: 'line',
  spinnerV2: 'dots',
  spinnerV3: 'ring',
  animatedIcon: 'stopwatch',
};
/** The legacy big loaders draw their shape at 40px unless `size` is set. */
const LEGACY_SIZE: SpinnerSize = 40;

/** The shapes (and `icon`) render inline, on their own. */
const INLINE: ReadonlySet<SpinnerType> = new Set<SpinnerType>(['line', 'dots', 'ring', 'arc', 'stopwatch', 'icon']);

/** Determinate types read `value` and expose `role="progressbar"`. */
const DETERMINATE: ReadonlySet<SpinnerType> = new Set<SpinnerType>([
  'progressBar',
  'progressCircle',
  'progressHybridCircle',
  'percentageIndicator',
]);

const TYPE_CLASS: Partial<Record<SpinnerType, string>> = {
  progressBar: styles['type-progressBar'],
  percentageIndicator: styles['type-percentageIndicator'],
};

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  /** Which loader to render. Default `line`. */
  type?: SpinnerType;
  /** Side in px of the shape. Default `16` (`40` for the legacy `spinnerV1` / `spinnerV2` /
   *  `spinnerV3` / `animatedIcon`). A shape is inline and a status named by `label` (or
   *  `aria-label`); with `aria-hidden` it is decorative. */
  size?: SpinnerSize;
  /** Colour of the shape: `brand` (default, Brand/Content/Default) or `inherit` (the text colour). */
  tone?: SpinnerTone;
  /** `ring` / `arc`: draw the unlit part as a faint track (`--spinner-track`, the shape's colour
   *  at 30%) with a short head. Default false. */
  track?: boolean;
  /** Names the status. Shown as the footnote by `textLoader` (the big H3), the legacy big
   *  loaders and the progress types when `footnote` is true. */
  label?: string;
  /** Shows `label` under `textLoader`, the legacy big loaders and the progress types. Default true. */
  footnote?: boolean;
  /**
   * Determinate progress, 0–100, for the deprecated progress types. Ignored by the shapes.
   */
  value?: number;
  /** `stopwatch` override — replaces the default timer glyph (Figma Icons/timer). */
  swapIcon?: ReactNode;
  /** Overrides forwarded to the stopwatch's `<Icon>`.
   *  @example <Spinner type="stopwatch" iconProps={{ strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

const clamp = (n: number) => Math.max(0, Math.min(100, n));

/* ── Progress ring (deprecated types) — the library ProgressRing at the loader's
   48px / 6.72 stroke (Figma 4931:52484); `showValue` for progressHybridCircle. */
function LoaderRing({ value, showValue = false }: { value: number; showValue?: boolean }) {
  return <ProgressRing className={styles.ring} value={value} size={48} radius={20.64} strokeWidth={6.72} showValue={showValue} focusable="false" />;
}

/**
 * Count-up animation driving the Percentage Indicator odometer. rAF-driven
 * (700ms, ease-out quartic) so the rolling digit moves continuously; honours
 * `prefers-reduced-motion` by snapping straight to the target.
 */
function useCountUp(target: number) {
  const [displayed, setDisplayed] = useState(0);
  const fromRef = useRef(0);
  const rafRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setDisplayed(target);
      fromRef.current = target;
      return;
    }
    const from = fromRef.current;
    const start = window.performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_DURATION);
      const eased = 1 - Math.pow(1 - t, 4);
      setDisplayed(from + (target - from) * eased);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target]);

  return displayed;
}

/* ── Percentage Indicator — static prefix + rolling ones digit + "%". ──────
   Mirrors Figma "Countdown" (7123:3380): the ones place scrolls vertically
   inside a fade-masked window while the higher digits stay static. */
function PercentageNumber({ value }: { value: number }) {
  const displayed = useCountUp(value);
  const ones = displayed % 10; // continuous 0–10
  const tens = Math.floor(displayed / 10);
  const prefix = tens > 0 ? String(tens) : '';
  // Centre the continuous ones position in the 3-digit window (digit 36px).
  const offset = ODO_DIGIT_H * ones - ODO_OFFSET_BASE;

  return (
    <div className={styles.numberRow} aria-hidden="true">
      {prefix && <span className={styles.heading}>{prefix}</span>}
      <span className={styles.odoWindow}>
        <span className={styles.odoStrip} style={{ transform: `translateY(${offset}px)` }}>
          {ODO_DIGITS.map((d, i) => (
            <span key={i} className={styles.odoDigit}>
              {d}
            </span>
          ))}
        </span>
      </span>
      <span className={styles.heading}>%</span>
    </div>
  );
}

export const Spinner = forwardRef<HTMLDivElement, SpinnerProps>(
  (
    {
      type = 'line',
      size,
      tone = 'brand',
      track = false,
      label,
      footnote = true,
      value = 60,
      swapIcon,
      className,
      'aria-label': ariaLabel,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enNavigationSpinner);
    const v = clamp(value);
    const determinate = DETERMINATE.has(type);

    // a11y: determinate → progressbar (named, with valuenow); indeterminate →
    // status/live region. A name is always present (visible label, or the
    // `label` fallback when the footnote is hidden / for progressbar).
    const a11y = determinate
      ? {
          role: 'progressbar' as const,
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuenow': v,
          'aria-label': ariaLabel ?? label,
        }
      : {
          role: 'status' as const,
          'aria-live': 'polite' as const,
          'aria-label': ariaLabel ?? (footnote ? undefined : label),
        };

    const rootClass = clsx(styles.root, TYPE_CLASS[type], className);

    // The shapes — inline, no footnote; `label` names the status, `aria-hidden` makes it decorative.
    if (INLINE.has(type)) {
      return (
        <SpinnerInline
          ref={ref as unknown as Ref<HTMLSpanElement>}
          type={type as SpinnerShape | 'icon'}
          size={size ?? 16}
          tone={tone}
          track={track}
          label={label}
          swapIcon={swapIcon}
          iconProps={iconProps}
          className={className}
          aria-label={ariaLabel}
          {...(rest as HTMLAttributes<HTMLSpanElement>)}
        />
      );
    }

    // Deprecated big loaders — their shape at 40px, in the column over the footnote.
    const legacy = LEGACY[type];
    if (legacy) {
      return (
        <div ref={ref} className={rootClass} data-type={type} {...a11y} {...rest}>
          <SpinnerInline
            type={legacy}
            size={size ?? LEGACY_SIZE}
            tone={tone}
            track={type === 'spinnerV3' || track}
            swapIcon={swapIcon}
            iconProps={iconProps}
            aria-hidden="true"
          />
          {footnote && <p className={styles.footnote}>{label}</p>}
        </div>
      );
    }

    // Text Loader — distinct layout: small eyebrow above, big H3 hint below.
    if (type === 'textLoader') {
      return (
        <div ref={ref} className={clsx(rootClass, styles.pulse)} {...a11y} {...rest}>
          <p className={styles.eyebrow}>{t('navigation.spinner.pleaseWait')}</p>
          {footnote && <p className={styles.heading}>{label}</p>}
        </div>
      );
    }

    // Deprecated progressBar: the library ProgressBar is the named progressbar.
    if (type === 'progressBar') {
      return (
        <div ref={ref} className={rootClass} {...rest}>
          <ProgressBar value={v} aria-label={ariaLabel ?? label} />
          {footnote && <p className={styles.footnote}>{label}</p>}
        </div>
      );
    }

    let visual: ReactNode;
    switch (type) {
      case 'progressCircle':
        visual = <LoaderRing value={v} />;
        break;
      case 'progressHybridCircle':
        visual = <LoaderRing value={v} showValue />;
        break;
      case 'percentageIndicator':
        visual = <PercentageNumber value={v} />;
        break;
    }

    return (
      <div ref={ref} className={rootClass} {...a11y} {...rest}>
        {visual}
        {footnote && <p className={styles.footnote}>{label}</p>}
      </div>
    );
  },
);

Spinner.displayName = 'Spinner';
