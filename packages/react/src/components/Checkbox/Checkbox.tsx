import {
  forwardRef,
  useEffect,
  useRef,
  type InputHTMLAttributes,
} from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Checkbox/Checkbox.module.css';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Figma "Brand?=Yes" — recolour Active/Focused states with brand-blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — show the elevated 13×13 inner white tile on Resting. */
  shadow?: boolean;
  /** Figma appearance=Unspecified — render the minus glyph (mixed state).
   *  Overlay-only; supplied to the DOM via input.indeterminate, which lights up
   *  CSS `:indeterminate` and is exposed natively as "mixed" to assistive tech. */
  indeterminate?: boolean;
  /** Error state (e.g. an unticked required consent box): red Resting border +
   *  `aria-invalid`. Pair with a message linked via `aria-describedby`
   *  (CheckboxWithLabel's `errorText` does both). Not in Figma. */
  invalid?: boolean;
  /** Fires with the next checked value when the user toggles the control
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
}

/** Inner 12×12 check glyph — Figma "Checks/Checkboxes/Good". */
function CheckGlyph() {
  // viewBox is 12×12 so the path maps 1:1 to the iconWrapper (12px on every axis).
  // Figma tick geometry (7×6px). Stroke stays 1.6px on purpose: Figma's 0.8px
  // renders as a sub-pixel smear at 1x and fails 3:1 non-text contrast.
  return (
    <svg
      className={styles.iconCheck}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.5 6.6 L5.125 9 L9.5 3"
        stroke="currentColor"
        strokeWidth={1.6} /* checkboxTokens.iconStrokeWidth */
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Inner 12×12 minus glyph — Figma "Add/Minus Icons" (6px horizontal bar). */
function MinusGlyph() {
  return (
    <svg
      className={styles.iconMinus}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <line
        x1={3}
        y1={6}
        x2={9}
        y2={6}
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </svg>
  );
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      brand = false,
      shadow = false,
      indeterminate = false,
      invalid = false,
      disabled,
      className,
      onChange,
      onCheckedChange,
      ...rest
    },
    ref,
  ) => {
    const innerRef = useRef<HTMLInputElement | null>(null);

    // Native indeterminate is a DOM-only property — sync it here so the CSS
    // :indeterminate pseudo-class and assistive-tech state both reflect the prop.
    // No aria-checked: ARIA in HTML disallows it on a native checkbox, and a
    // static attribute goes stale ("mixed") once the user toggles the box.
    useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const setRef = (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <span
        className={clsx(styles.root, className)}
        data-brand={brand || undefined}
        data-shadow={shadow || undefined}
        data-invalid={invalid || undefined}
      >
        <input
          ref={setRef}
          type="checkbox"
          className={styles.input}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          onChange={(event) => {
            onChange?.(event);
            onCheckedChange?.(event.target.checked);
          }}
          {...rest}
        />
        <span className={styles.box} aria-hidden="true" />
        <span className={styles.inner} aria-hidden="true" />
        <span className={styles.iconWrapper} aria-hidden="true">
          <CheckGlyph />
          <MinusGlyph />
        </span>
      </span>
    );
  },
);

Checkbox.displayName = 'Checkbox';
