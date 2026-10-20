import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle } from '@orvain/icons';
import styles from '@orvain/styles/components/FieldHintText/FieldHintText.module.css';

/** Figma "State" axis. `success` is code-only (used by Input). */
export type FieldHintTextState = 'default' | 'error' | 'disabled' | 'success';

export interface FieldHintTextProps extends Omit<HTMLAttributes<HTMLDivElement>, 'id' | 'children'> {
  /** Figma "State" axis — glyph size and colours. */
  state?: FieldHintTextState;
  /** Figma "hintText" — the message next to the glyph. */
  hint?: ReactNode | undefined;
  /** Figma "infoText" — right-aligned text, e.g. "Info Here" or a count. Hidden when unset. */
  info?: ReactNode | undefined;
  /** Figma "showLeftIcon" — renders the glyph before the hint text. */
  showIcon?: boolean;
  /** Figma "swapLeftIcon" — replaces the info-circle glyph (decorative). */
  icon?: ReactNode | undefined;
  /** Overrides forwarded to the default info-circle `<Icon>`. */
  iconProps?: Partial<IconProps> | undefined;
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

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          state === 'error' && styles.error,
          state === 'disabled' && styles.disabled,
          state === 'success' && styles.success,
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
                icon={iconInfoCircle}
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
        {hasInfo && (
          <p className={styles.info} aria-live={announce ? 'off' : undefined}>
            {info}
          </p>
        )}
      </div>
    );
  },
);

FieldHintText.displayName = 'FieldHintText';
