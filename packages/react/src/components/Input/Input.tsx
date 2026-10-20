import {
  type ChangeEvent,
  forwardRef,
  useId,
  useCallback,
  useRef,
  useState,
  type FocusEvent,
  type InputHTMLAttributes,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle } from '@orvain/icons';
import { FieldHintText } from '../FieldHintText';
import styles from '@orvain/styles/components/Input/Input.module.css';

export type InputState = 'default' | 'error' | 'success';

export interface InputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the red asterisk next to the title; suppresses (Optional).
   *  Also sets the native `required` attribute on the input. */
  required?: boolean;
  /**
   * Renders the muted "(Optional)" suffix when `required` is false.
   * Figma "showOptional" axis — alias kept as `optional` to match the
   * existing header API used across TextArea/OtpInput.
   */
  optional?: boolean;
  /** Figma "State" axis — drives the border color and which footer
   *  message (`errorText` / `successText` / `helperText`) is shown. */
  state?: InputState;
  /** Figma "Pill" axis — rounds the field to a full pill (9999px radius). */
  pill?: boolean;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field. */
  shadow?: boolean;
  /** Disabled state — flat surface, no border, suppressed focus. */
  disabled?: boolean;
  /**
   * Read-only state — value is shown and selectable but not editable.
   * Flat locked surface; unlike `disabled` it stays focusable and submits.
   */
  readOnly?: boolean;
  /** Neutral hint text below the field. Shown when `state` is `default`. */
  helperText?: string;
  /** Error message below the field. Shown when `state` is `error`. */
  errorText?: string;
  /** Success message below the field. Shown when `state` is `success`. */
  successText?: string;
  /** Header hint line below the title (Figma "Hint Text"). Linked to the
   *  input via `aria-describedby`. */
  hint?: string;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
  labelInfoFancy?: boolean;
  /** Figma "Leading Icon" — 20px glyph before the value (decorative). */
  leadingIcon?: ReactNode;
  /** Figma "Trailing Icon" — 18px glyph after the value (decorative). */
  trailingIcon?: ReactNode;
  /** Figma "Action" — interactive content at the end of the field, e.g. a
   *  "Verify" `<Button>`. Unlike the icon slots it is not aria-hidden. */
  endAdornment?: ReactNode;
  /** Figma footer right text ("Info Here") — e.g. a character count. */
  infoNote?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component
   *  (header info + footer icon). */
  iconProps?: Partial<IconProps>;
  /** Controlled text of the field (pair with `onChange` / `onValueChange`). */
  value?: InputHTMLAttributes<HTMLInputElement>['value'];
  /** Fires with the field's new text on every edit, after the native `onChange`. */
  onValueChange?: (value: string) => void;
}

/**
 * Input — Figma "Text Input [1.0]" (InputField Container 4818:7159 /
 * shadowed 4828:4393). A label header + single-line bordered field. Mirrors
 * the field geometry, interaction states, and disabled treatment of TextArea.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      required = false,
      optional = true,
      state = 'default',
      pill = false,
      shadow = false,
      disabled = false,
      readOnly = false,
      helperText,
      errorText,
      successText,
      hint,
      showLabelInfo = false,
      labelInfoFancy = false,
      leadingIcon,
      trailingIcon,
      endAdornment,
      infoNote,
      iconProps,
      placeholder,
      id,
      className,
      onFocus,
      onBlur,
      onPointerDown,
      onChange,
      onValueChange,
      ...rest
    },
    ref,
  ) => {
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e);
      onValueChange?.(e.target.value);
    };
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-ti`;
    const showHeader = !!label;

    const isError = state === 'error';
    const isSuccess = state === 'success';
    const footerText = isError ? errorText : isSuccess ? successText : helperText;
    const footerId = `${inputId}-footer`;
    const hintId = `${inputId}-hint`;
    const describedBy =
      [showHeader && hint ? hintId : null, footerText ? footerId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    /**
     * Figma ships two distinct focus visuals — "Active" (muted wash, no
     * ring) and "Focused" (white surface, full ring) — that a plain
     * `:focus-visible` can't distinguish, since browsers treat text
     * fields as focus-visible on click as well as keyboard. Active =
     * focused via pointer (Figma "Active" and "Typing" share the same
     * look: bg .02, #070707 border, no ring); Focused = focus arrived via
     * keyboard (ring).
     */
    const pointerDownRef = useRef(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLInputElement | null) => {
        inputRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );
    const [isFocused, setIsFocused] = useState(false);
    const [focusedViaPointer, setFocusedViaPointer] = useState(false);

    const handlePointerDown = (e: PointerEvent<HTMLInputElement>) => {
      pointerDownRef.current = true;
      onPointerDown?.(e);
    };
    /** The field is taller than the 20px text line: a click on its padding or a
     *  decorative icon should still focus the input (as a pointer focus, not Tab). */
    const handleFieldPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (disabled || target === inputRef.current || target.closest('button, a')) return;
      e.preventDefault(); // keep the caret where it is, no text-selection drag
      pointerDownRef.current = true;
      inputRef.current?.focus();
    };
    const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      setFocusedViaPointer(pointerDownRef.current);
      pointerDownRef.current = false;
      onFocus?.(e);
    };
    const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      setFocusedViaPointer(false);
      onBlur?.(e);
    };

    const isActiveState = isFocused && focusedViaPointer;
    const isFocusedState = isFocused && !isActiveState;

    return (
      <div
        className={clsx(
          styles.root,
          isError && styles.error,
          isSuccess && styles.success,
          pill && styles.pill,
          shadow && styles.shadow,
          disabled && styles.disabled,
          readOnly && !disabled && styles.readonly,
          className,
        )}
        aria-disabled={disabled || undefined}
        data-state={state}
        data-pill={pill || undefined}
        data-shadow={shadow || undefined}
        data-interaction={isActiveState ? 'active' : isFocusedState ? 'focused' : undefined}
      >
        {showHeader && (
          <div className={styles.header}>
            <div className={styles.headerRow}>
              {/* "(Optional)" sits inside the label so it is part of the
                  input's accessible name. */}
              <label htmlFor={inputId} className={styles.title}>
                {label}
                {!required && optional && <span className={styles.optional}>(Optional)</span>}
              </label>
              {required && (
                <span className={styles.required} aria-hidden="true">
                  *
                </span>
              )}
              {showLabelInfo && (
                <span className={clsx(styles.headerInfo, labelInfoFancy && styles.headerInfoFancy)} aria-hidden="true">
                  <IconBase icon={iconInfoCircle} size={16} {...iconProps} />
                </span>
              )}
            </div>
            {hint && (
              <p id={hintId} className={styles.hint}>
                {hint}
              </p>
            )}
          </div>
        )}

        <div
          className={clsx(
            styles.field,
            isActiveState && styles.active,
            isFocusedState && styles.focusedRing,
          )}
          onPointerDown={handleFieldPointerDown}
        >
          {leadingIcon && (
            <span className={styles.leadingIcon} aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <input
            ref={setRefs}
            id={inputId}
            className={styles.input}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onPointerDown={handlePointerDown}
            aria-invalid={isError || undefined}
            aria-describedby={describedBy}
            {...rest}
            onChange={handleChange}
          />
          {trailingIcon && (
            <span className={styles.trailingIcon} aria-hidden="true">
              {trailingIcon}
            </span>
          )}
          {endAdornment}
        </div>

        {/* Figma "Footer Hint Text" — always rendered so it acts as a polite
            live region: a message that appears later is announced. */}
        <FieldHintText
          className={styles.footer}
          state={disabled ? 'disabled' : state}
          hint={footerText}
          info={infoNote}
          id={footerId}
          iconProps={iconProps}
        />
      </div>
    );
  },
);

Input.displayName = 'Input';
