import {
  forwardRef,
  useId,
  useRef,
  type ChangeEvent,
  type ClipboardEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconCheck, iconInfoCircle } from '@orvain/icons';
import { useControllableState } from '../../internal/useControllableState';
import { FormValue, useFocusOut, useFormReset, type FormAssociatedProps } from '../../internal/formField';
import styles from '@orvain/styles/components/OtpInput/OtpInput.module.css';

export interface OtpInputProps
  extends FormAssociatedProps,
    Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onBlur' | 'defaultValue'> {
  /** Form field name. Submits the code as one string (the cells joined; empty cells are skipped). */
  name?: string;
  /** Blocks a native form submit until every cell is filled (constraint validation). */
  required?: boolean;
  /** Number of cells. Figma "prop6thField" toggles 5 ↔ 6; default 6. */
  length?: number;
  /**
   * Accepted characters. `'numeric'` (default, matches Figma): digits only, opens the
   * number pad on phones. `'alphanumeric'`: letters + digits (uppercased), text keyboard.
   */
  mode?: 'numeric' | 'alphanumeric';
  /** Controlled value. Characters outside `mode` are stripped; excess is trimmed to `length`. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Fires on every change with the current code string. */
  onValueChange?: (value: string) => void;
  /** Fires once every cell is filled. */
  onComplete?: (value: string) => void;
  /** Figma "Error" states — red borders, red ink, red footer. */
  error?: boolean;
  /** Figma "Valid" state — green borders + a trailing check glyph.
   *  Ignored when `error` is set. */
  valid?: boolean;
  /** Figma "All Fields Disabled" — flat disabled surface, non-interactive. */
  disabled?: boolean;
  /**
   * Read-only state — values are shown and selectable but not editable.
   * Flat locked surface; unlike `disabled` cells stay focusable.
   */
  readOnly?: boolean;
  /** Figma "Pill" axis — rounds each cell to a full pill (9999px radius). */
  pill?: boolean;
  /** Figma "Shadow" axis — xs drop shadow on each cell. */
  shadow?: boolean;
  /** Footer hint line (info icon + footnote). */
  hint?: string;
  /** Shown in place of `hint` while `error` is true, announced as an alert. */
  errorMessage?: string;
  /** Figma "footerHintText" boolean — shows/hides the footer row independently of `hint`. */
  showFooter?: boolean;
  /** Extra class on the root. */
  className?: string;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <OtpInput iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

type OtpMode = NonNullable<OtpInputProps['mode']>;

/** Keep only the characters `mode` allows (uppercased) and clamp to `max` characters. */
function sanitize(raw: string, max: number, mode: OtpMode): string {
  const pattern = mode === 'alphanumeric' ? /[^a-zA-Z0-9]/g : /[^0-9]/g;
  return raw.replace(pattern, '').toUpperCase().slice(0, max);
}

/** Build a fixed-length cell array from a raw string. */
function toChars(raw: string, length: number, mode: OtpMode): string[] {
  const cells = Array<string>(length).fill('');
  const clean = sanitize(raw, length, mode);
  for (let i = 0; i < clean.length; i += 1) cells[i] = clean.charAt(i);
  return cells;
}

/**
 * OtpInput — segmented one-time-code field (Figma "OTP Input Field Component [1.0]").
 *
 * Each cell is an `<input>` holding one character (multi-character input is spread across cells); the focused cell renders the Figma "Active"
 * visual (dark border + native blinking caret). Typing replaces the cell's character
 * and auto-advances, Backspace clears and steps back, ArrowLeft/Right and Home/End move
 * between cells, and pasting distributes across cells (a full-length code always fills
 * from cell 1). The forwarded ref points at the first cell for focus management.
 */
export const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(
  (
    {
      length = 6,
      mode = 'numeric',
      value,
      defaultValue,
      onValueChange,
      onComplete,
      error = false,
      valid = false,
      disabled = false,
      readOnly = false,
      pill = false,
      shadow = false,
      hint,
      errorMessage,
      showFooter = true,
      'aria-label': ariaLabel = 'One-time code',
      iconProps,
      className,
      name,
      form,
      required = false,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const isValid = valid && !error;
    // State is the cell array, so an uncontrolled code keeps its gaps; a
    // controlled `value` string fills the cells from the start. `onValueChange`
    // reports the code string, so a change that keeps the string is silent.
    const [chars, setChars, isControlled] = useControllableState<string[]>({
      value: value !== undefined ? toChars(value, length, mode) : undefined,
      defaultValue: () => toChars(defaultValue ?? '', length, mode),
      onChange: (next) => {
        const str = next.join('');
        if (str !== chars.join('')) onValueChange?.(str);
      },
      name: 'OtpInput value',
    });

    const generatedId = useId();
    const hintId = `${generatedId}-otp-hint`;
    // The error message replaces the hint while `error` is on.
    const message = error && errorMessage ? errorMessage : hint;
    const hasFooter = showFooter && Boolean(message);

    const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const focusOut = useFocusOut(onBlur, rest);
    const setInputRef = (i: number) => (el: HTMLInputElement | null) => {
      inputsRef.current[i] = el;
      if (i === 0) {
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }
    };

    const focusCell = (i: number) => {
      const target = inputsRef.current[Math.max(0, Math.min(i, length - 1))];
      target?.focus();
      target?.select();
    };

    // Fire `onComplete` on the false→true edge only. Without this guard,
    // typing a full code, arrowing back to fix a typo, and retyping one cell
    // fires `onComplete` a second time — double-submission of a one-time code.
    const wasCompleteRef = useRef(false);
    useFormReset(rootRef, form, () => {
      if (isControlled) return;
      const initial = toChars(defaultValue ?? '', length, mode);
      setChars(initial);
      wasCompleteRef.current = initial.every((c) => c !== '');
    });
    const commit = (next: string[]) => {
      setChars(next);
      const str = next.join('');
      const nowComplete = next.every((c) => c !== '');
      if (nowComplete && !wasCompleteRef.current) onComplete?.(str);
      wasCompleteRef.current = nowComplete;
    };

    const setChar = (i: number, char: string) => {
      const next = chars.slice();
      next[i] = char;
      commit(next);
    };

    /** Place `text` starting at `start`, one char per cell, then focus the next gap.
     *  A full-length code (paste / SMS autofill) always starts at cell 1. */
    const distribute = (start: number, text: string) => {
      const from = sanitize(text, length, mode).length >= length ? 0 : start;
      const clean = sanitize(text, length - from, mode);
      if (!clean) return;
      const next = chars.slice();
      let i = from;
      for (const c of clean) {
        next[i] = c;
        i += 1;
      }
      commit(next);
      focusCell(i);
    };

    const handleChange = (i: number) => (e: ChangeEvent<HTMLInputElement>) => {
      let raw = e.target.value;
      const prev = chars[i];
      // A single new key typed next to the old digit (Android "Unidentified" keys) keeps the new one.
      if (prev && raw.length === 2 && (raw.charAt(0) === prev || raw.charAt(1) === prev)) {
        raw = raw.charAt(0) === prev ? raw.charAt(1) : raw.charAt(0);
      }
      const clean = sanitize(raw, length - i, mode);
      if (clean.length > 1) {
        distribute(i, clean);
        return;
      }
      setChar(i, clean);
      if (clean) focusCell(i + 1);
    };

    const handleKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
      if (readOnly && (e.key === 'Backspace' || e.key === 'Delete')) {
        e.preventDefault();
        return;
      }
      // A printable key replaces the cell wherever the caret is, even after an existing digit.
      if (!readOnly && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        const c = sanitize(e.key, 1, mode);
        if (c) {
          setChar(i, c);
          focusCell(i + 1);
        }
        return;
      }
      switch (e.key) {
        case 'Backspace':
          e.preventDefault();
          if (chars[i]) {
            setChar(i, '');
          } else if (i > 0) {
            setChar(i - 1, '');
            focusCell(i - 1);
          }
          break;
        case 'Delete':
          e.preventDefault();
          setChar(i, '');
          break;
        case 'ArrowLeft':
          e.preventDefault();
          focusCell(i - 1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          focusCell(i + 1);
          break;
        case 'Home':
          e.preventDefault();
          focusCell(0);
          break;
        case 'End':
          e.preventDefault();
          focusCell(length - 1);
          break;
        default:
          break;
      }
    };

    const handlePaste = (i: number) => (e: ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      if (readOnly) return;
      distribute(i, e.clipboardData.getData('text'));
    };

    return (
      <div
        {...rest}
        ref={rootRef}
        {...focusOut}
        className={clsx(
          styles.root,
          error && styles.error,
          isValid && styles.valid,
          pill && styles.pill,
          shadow && styles.shadow,
          disabled && styles.disabled,
          readOnly && !disabled && styles.readOnly,
          className,
        )}
        role="group"
        aria-label={ariaLabel}
        data-error={error || undefined}
        data-valid={isValid || undefined}
        data-pill={pill || undefined}
        data-shadow={shadow || undefined}
        data-disabled={disabled || undefined}
      >
        <div className={styles.cells}>
          {chars.map((char, i) => (
            <input
              // Index is the stable identity here — cells never reorder.
              key={i}
              ref={setInputRef(i)}
              className={styles.cell}
              type="text"
              inputMode={mode === 'numeric' ? 'numeric' : 'text'}
              pattern={mode === 'numeric' ? '[0-9]*' : undefined}
              autoCapitalize={mode === 'numeric' ? 'off' : 'characters'}
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              value={char}
              disabled={disabled}
              readOnly={readOnly}
              aria-label={`Character ${i + 1} of ${length}`}
              aria-invalid={error || undefined}
              aria-required={required || undefined}
              aria-describedby={hasFooter ? hintId : undefined}
              onChange={handleChange(i)}
              onKeyDown={handleKeyDown(i)}
              onPaste={handlePaste(i)}
              onMouseDown={(e) => {
                // Typing starts at the first empty cell: a click further right would leave gaps.
                const first = chars.findIndex((c) => c === '');
                if (!disabled && !readOnly && first !== -1 && i > first) {
                  e.preventDefault();
                  focusCell(first);
                }
              }}
              onFocus={(e) => e.target.select()}
            />
          ))}
          {isValid && (
            <span className={styles.validIcon} aria-hidden="true">
              <IconBase icon={iconCheck} size={16} {...iconProps} />
            </span>
          )}
        </div>

        <FormValue
          name={name}
          form={form}
          value={chars.join('')}
          required={required}
          complete={chars.every((c) => c !== '')}
          disabled={disabled}
          onFocusRequest={() => focusCell(Math.max(0, chars.findIndex((c) => c === '')))}
        />

        {hasFooter && (
          <div className={styles.footer}>
            <span className={styles.footerIcon} aria-hidden="true">
              <IconBase icon={iconInfoCircle} size={error ? 20 : 16} {...iconProps} />
            </span>
            {/* `key` mounts a NEW node when error turns on — a live region must be
                inserted with its content for screen readers to announce it. */}
            <p
              key={error ? 'error' : 'hint'}
              id={hintId}
              className={styles.footerText}
              role={error ? 'alert' : undefined}
            >
              {message}
            </p>
          </div>
        )}
      </div>
    );
  },
);

OtpInput.displayName = 'OtpInput';
