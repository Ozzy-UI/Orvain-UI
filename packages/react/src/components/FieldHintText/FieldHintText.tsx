import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle, iconWarning } from '@orvain/icons';
import { taCounter } from '@orvain/utils';
import styles from '@orvain/styles/components/FieldHintText/FieldHintText.module.css';

/** Figma "State" axis. `success` and `warning` are code-only (Input; the password blocks' Caps Lock note). */
export type FieldHintTextState = 'default' | 'error' | 'disabled' | 'success' | 'warning';

export interface FieldHintTextProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'children'> {
  /** Figma "State" axis — glyph size and colours. */
  state?: FieldHintTextState;
  /** Figma "hintText" — the message next to the glyph. */
  hint?: ReactNode | undefined;
  /** Figma "infoText" — right-aligned text, e.g. "Info Here" or a count. Hidden when unset. */
  info?: ReactNode | undefined;
  /** Figma "showLeftIcon" — renders the glyph before the hint text. */
  showIcon?: boolean;
  /** Figma "swapLeftIcon" — replaces the default glyph (info circle; warning sign in `state="warning"`). Decorative. */
  icon?: ReactNode | undefined;
  /** Overrides forwarded to the default glyph `<Icon>`. */
  iconProps?: Partial<IconProps> | undefined;
  /**
   * Counter (code only): with `countMax` the info slot shows "212 / 280". It turns amber from 90% of the
   * limit and red with "12 over" past it (read out politely once over the limit).
   */
  count?: number | undefined;
  /** The limit of the counter. */
  countMax?: number | undefined;
  /** Share of the limit (0 to 1) below which the counter stays hidden; it keeps its place. Default 0: always shown. */
  countFrom?: number | undefined;
  /** The words shown past the limit in place of "12 over" (for a translated label). */
  countOverText?: string | undefined;
  /** Id of the counter text, for the field's `aria-describedby`. */
  countId?: string | undefined;
  /** Id of the hint text, for the field's `aria-describedby`. */
  id?: string | undefined;
  /**
   * The row is a polite live region, so a hint or error that appears or
   * changes while it is mounted is read out. Set `false` when the Hint sits
   * inside a container that is already a live region (no double announcement).
   */
  announce?: boolean;
}

/**
 * Hint — Figma "Footer Hint Text [1.0]" (4991:29510). The helper / error row
 * below a form field: info glyph + hint text, optional right-aligned info text.
 * Plain text: reference it from the field with `aria-describedby={id}`.
 */
export const FieldHintText = forwardRef<HTMLDivElement, FieldHintTextProps>(
  (
    {
      state = 'default',
      hint,
      info,
      showIcon = true,
      icon,
      iconProps,
      count,
      countMax,
      countFrom = 0,
      countOverText,
      countId,
      id,
      announce = true,
      className,
      ...rest
    },
    ref,
  ) => {
    const bigIcon = state === 'error' || state === 'disabled';
    const hasHint = hint != null && hint !== false && hint !== '';
    const hasInfo = info != null && info !== false && info !== '';
    const counter = typeof count === 'number' && typeof countMax === 'number' ? taCounter(count, countMax, countFrom) : null;

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          state === 'error' && styles.error,
          state === 'disabled' && styles.disabled,
          state === 'success' && styles.success,
          state === 'warning' && styles.warning,
          className,
        )}
        aria-disabled={state === 'disabled' || undefined}
        data-state={state}
        aria-live={announce ? 'polite' : undefined}
        {...rest}
      >
        {hasHint && showIcon && (
          <span className={styles.icon} aria-hidden="true">
            {icon ?? (
              <IconBase
                icon={state === 'warning' ? iconWarning : iconInfoCircle}
                size={bigIcon ? 20 : 16}
                // 24-unit viewBox: 1.2 × 20/24 = 1.5 × 16/24 = 1px (Button/Icon/Icon Weight)
                strokeWidth={bigIcon ? 1.2 : 1.5}
                {...iconProps}
              />
            )}
          </span>
        )}
        {hasHint && (
          <p id={id} className={styles.text}>
            {hint}
          </p>
        )}
        {/* A live count here must not speak on every keystroke. */}
        {counter ? (
          <p
            id={countId}
            dir="auto"
            className={clsx(styles.info, styles.count, counter.warn && styles.countWarn, counter.over && styles.countOver, counter.hidden && styles.countHidden)}
            aria-live={counter.over ? 'polite' : 'off'}
          >
            {counter.over && countOverText ? countOverText : counter.text}
          </p>
        ) : hasInfo ? (
          <p className={styles.info} aria-live={announce ? 'off' : undefined}>
            {info}
          </p>
        ) : null}
      </div>
    );
  },
);

FieldHintText.displayName = 'FieldHintText';
