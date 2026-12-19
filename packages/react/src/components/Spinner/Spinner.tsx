import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { enNavigationSpinner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import type { IconProps } from '../Icon';
import { SpinnerInline, type SpinnerInlineSize, type SpinnerShape, type SpinnerTone } from './SpinnerInline';
import styles from '@orvain/styles/components/Spinner/Spinner.module.css';

export type { SpinnerShape, SpinnerTone } from './SpinnerInline';

/**
 * The loader to render.
 *   • Shapes ("busy, no number"; every `size`, `tone`): `line`, `dots`, `ring`, `arc`
 *     (`ring` and `arc` take `track`), `stopwatch` (the timer glyph turning, or `swapIcon`).
 *   • `icon`: the stopwatch glyph slot, inline.
 *   • `textLoader`: a pulsing "Please wait" over the `label` (a text shimmer, not a spinner).
 * For a known amount use ProgressBar or ProgressRing.
 */
export type SpinnerType = SpinnerShape | 'textLoader' | 'icon';

/** Side of a spinner shape, in px. Dots are a quarter of it. */
export type SpinnerSize = SpinnerInlineSize;
/** @deprecated Use `SpinnerSize`. */
export type SpinnerRingSize = SpinnerSize;

/** The shapes (and `icon`) render inline, on their own. */
const INLINE: ReadonlySet<SpinnerType> = new Set<SpinnerType>(['line', 'dots', 'ring', 'arc', 'stopwatch', 'icon']);

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  /** Which loader to render. Default `line`. */
  type?: SpinnerType;
  /** Side in px of the shape. Default `16`. A shape is inline and a status named by `label` (or
   *  `aria-label`); with `aria-hidden` it is decorative. */
  size?: SpinnerSize;
  /** Colour of the shape: `brand` (default, Brand/Content/Default) or `inherit` (the text colour). */
  tone?: SpinnerTone;
  /** `ring` / `arc`: draw the unlit part as a faint track (`--spinner-track`, the shape's colour
   *  at 30%) with a short head. Default false. */
  track?: boolean;
  /** Names the status. Shown as the big hint by `textLoader` when `footnote` is true. */
  label?: string;
  /** Shows `label` under `textLoader`. Default true. */
  footnote?: boolean;
  /** `stopwatch` override — replaces the default timer glyph (Figma Icons/timer). */
  swapIcon?: ReactNode;
  /** Overrides forwarded to the stopwatch's `<Icon>`.
   *  @example <Spinner type="stopwatch" iconProps={{ strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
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
      swapIcon,
      className,
      'aria-label': ariaLabel,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enNavigationSpinner);
    const rootClass = clsx(styles.root, className);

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

    // Text Loader — distinct layout: small eyebrow above, big H3 hint below.
    return (
      <div
        ref={ref}
        className={clsx(rootClass, styles.pulse)}
        role="status"
        aria-live="polite"
        aria-label={ariaLabel ?? (footnote ? undefined : label)}
        {...rest}
      >
        <p className={styles.eyebrow}>{t('navigation.spinner.pleaseWait')}</p>
        {footnote && <p className={styles.heading}>{label}</p>}
      </div>
    );
  },
);

Spinner.displayName = 'Spinner';
