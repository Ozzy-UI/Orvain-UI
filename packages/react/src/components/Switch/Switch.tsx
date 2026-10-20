import { forwardRef, type ButtonHTMLAttributes, type MouseEvent } from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Switch/Switch.module.css';

/** Figma "✅ Active" axis — colour treatment when checked. */
export type SwitchIntent = 'grey' | 'brand';

/** Figma "Size" axis — md = Medium 44×24, sm = Small 37×20, xs = x-Small 29×16. */
export type SwitchSize = 'md' | 'sm' | 'xs';

export interface SwitchProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'onChange' | 'type' | 'role' | 'aria-checked'
  > {
  /** Controlled checked state. Use with `onCheckedChange`. */
  checked?: boolean;
  /** Uncontrolled initial checked state. Ignored when `checked` is provided. */
  defaultChecked?: boolean;
  /** Figma "✅ Active" — colour treatment when checked (default 'grey'). */
  intent?: SwitchIntent;
  /** Figma "Size" — md (44×24, default) | sm (37×20) | xs (29×16). */
  size?: SwitchSize;
  /** Figma "☄️ Icon" — render the ×/✓ glyph inside the thumb. */
  icon?: boolean;
  /** Figma "Rings" variant — halo around the track (same look as focus). */
  rings?: boolean;
  /** Off track in a light brand tint instead of grey (website settings
   *  rows). Only changes the unchecked, enabled look.
   *  @default false */
  offTint?: boolean;
  /** Read-only: looks disabled (Figma "Read-Only") but stays focusable and
   *  announces its state; click / Space / Enter don't toggle. */
  readOnly?: boolean;
  /** Fires with the next checked value on click / Enter / Space. */
  onCheckedChange?: (checked: boolean) => void;
}

const INTENT_CLASS: Record<SwitchIntent, string | undefined> = {
  grey:  styles.intentGrey,
  brand: styles.intentBrand,
};

/** Inner ✓ glyph — Figma export (Icons/check, viewBox 8×8, 0.533 line). */
const CHECK_PATHS = ['M1.66667 4.4L3.41667 6L6.33333 2'];

/** Inner × glyph — Figma export (Icons/close, viewBox 8×8, 0.533 line). */
const X_PATHS = ['M5.5 2.5L2.5 5.5', 'M5.5 5.5L2.5 2.5'];

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      intent = 'grey',
      size = 'md',
      icon = false,
      rings = false,
      offTint = false,
      readOnly = false,
      disabled = false,
      'aria-label': ariaLabel,
      onCheckedChange,
      onClick,
      className,
      ...rest
    },
    ref,
  ) => {
    const [isChecked, setChecked] = useControllableState({
      value: checked,
      defaultValue: defaultChecked,
      onChange: onCheckedChange,
      name: 'Switch checked',
    });

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      /* Read-only stays in the tab order but never toggles. */
      if (readOnly) {
        event.preventDefault();
        return;
      }
      if (event.defaultPrevented || disabled) return;
      setChecked(!isChecked);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={isChecked}
        aria-label={ariaLabel}
        aria-readonly={readOnly || undefined}
        disabled={disabled}
        data-state={isChecked ? 'on' : 'off'}
        data-intent={intent}
        data-size={size}
        data-icon={icon || undefined}
        data-readonly={readOnly || undefined}
        className={clsx(
          styles.root,
          isChecked && styles.checked,
          isChecked && INTENT_CLASS[intent],
          disabled && styles.disabled,
          readOnly && styles.readOnly,
          rings && styles.rings,
          offTint && styles.offTint,
          className,
        )}
        onClick={handleClick}
        {...rest}
      >
        <span className={styles.thumb} aria-hidden="true">
          {icon && (
            <svg
              className={styles.glyph}
              viewBox="0 0 8 8"
              fill="none"
              stroke="currentColor"
              strokeWidth={0.533333}
              strokeLinecap="round"
              strokeLinejoin="round"
              focusable="false"
              aria-hidden="true"
            >
              {(isChecked ? CHECK_PATHS : X_PATHS).map((d) => (
                <path key={d} d={d} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
          )}
        </span>
      </button>
    );
  },
);

Switch.displayName = 'Switch';
