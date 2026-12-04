import {
  type ChangeEvent,
  forwardRef,
  useId,
  useCallback,
  useRef,
  useState,
  type FocusEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { FieldHintText } from '../FieldHintText';
import { FieldLabel } from '../FieldLabel';
import { applyInputFormat, fieldHeightOf, resolveFieldSize, type FieldHeight, type InputFormat } from '@orvain/utils';
import styles from '@orvain/styles/components/Input/Input.module.css';

export type InputState = 'default' | 'error' | 'success';
/**
 * @deprecated Use a pixel height ({@link FieldHeight}): `xs` = `32`, `md` = `60`.
 * `sm` draws the plain 40.
 */
export type InputSize = 'xs' | 'sm' | 'md';
/** `outline` (default): white with the field border. `filled`: grey fill, no border.
 *  `ghost`: no fill, no border (a field inside a row or a toolbar). */
export type InputAppearance = 'outline' | 'filled' | 'ghost';
/** Text size of the value: `md` follows the height, `sm` is 13px (colour and code fields). */
export type InputTextSize = 'sm' | 'md';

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
  /** @deprecated Use `size` (`36`, `40`, `44`, `48`), which draws the same field. */
  fieldSize?: 36 | 40 | 44 | 48;
  /** Field height in px: `32`, `36`, `40`, `44` (default), `48` or `60`.
   *  Radius, padding, text and the icons scale with it. The names `xs` (32), `sm`
   *  (40) and `md` (60) still work but are deprecated. */
  size?: FieldHeight | InputSize;
  /** Field look: `outline` (default), `filled` (grey, no border) or `ghost` (no fill, no border). */
  appearance?: InputAppearance;
  /** Value text size: `md` (default, follows the height) or `sm` (13px). */
  textSize?: InputTextSize;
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
  /**
   * @deprecated Use `helperText`. Every text field shows its hint under the box
   * (one field anatomy: label, box, hint). `hint` is now drawn there too, as the
   * neutral footer text when `helperText` is not set.
   */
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
  /** The end adornment is plain text (a count, a unit), not a button: the end padding matches the
   *  start padding instead of the shorter button-side inset. */
  endText?: boolean;
  /** A divided segment at the end of the field (a Copy or a menu button): a 1px
   *  divider, then the content flush to the field's edge. Pass a button that fills it. */
  endSegment?: ReactNode;
  /** A divided segment at the start of the field (a protocol, a currency or a
   *  scope picker): the content flush to the field's start edge, then a 1px divider. */
  startSegment?: ReactNode;
  /** Tokens (chips) before the text, in one wrapping row with it: the field grows
   *  a line at a time. Pass `Tag`s or your own 28px chips. */
  chips?: ReactNode;
  /** Combobox mode: the input owns `role="combobox"` (APG combobox with a list popup):
   *  `aria-autocomplete="list"`, `aria-haspopup="listbox"`, `aria-expanded`. Down/Up
   *  open the list, Esc closes it. Drive it with `expanded`, `listboxId`, `activeDescendant`. */
  combobox?: boolean;
  /** Combobox mode: whether the list is open (`aria-expanded`). Default false. */
  expanded?: boolean;
  /** Combobox mode: asks the host to open (Down/Up) or close (Esc) the list. */
  onExpandedChange?: (open: boolean) => void;
  /** Combobox mode: id of the list (`aria-controls`). */
  listboxId?: string;
  /** Combobox mode: id of the highlighted option (`aria-activedescendant`, only while open). */
  activeDescendant?: string;
  /** Trailing note at the end of the hint line under the box (Figma "Info Here"), e.g. a
   *  character count. Every text field has it (FieldHintText `info`). */
  infoNote?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component
   *  (header info + footer icon). */
  iconProps?: Partial<IconProps>;
  /** Controlled text of the field (pair with `onChange` / `onValueChange`). */
  value?: InputHTMLAttributes<HTMLInputElement>['value'];
  /** Fires with the field's new text on every edit, after the native `onChange`. */
  onValueChange?: (value: string) => void;
  /** Rewrites the text after every edit (card number, phone number, amount) and keeps the
   *  caret on the same character. A function, or a ready-made one from `inputFormats`. */
  format?: InputFormat;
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
      fieldSize,
      size,
      appearance = 'outline',
      textSize = 'md',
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
      endText = false,
      endSegment,
      startSegment,
      chips,
      combobox = false,
      expanded = false,
      onExpandedChange,
      listboxId,
      activeDescendant,
      onKeyDown,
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
      format,
      ...rest
    },
    ref,
  ) => {
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      applyInputFormat(e.target, format);
      onChange?.(e);
      onValueChange?.(e.target.value);
    };
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-ti`;
    const showHeader = !!label;

    const isError = state === 'error';
    const isSuccess = state === 'success';
    const footerText = isError ? errorText : isSuccess ? successText : (helperText ?? hint);
    const footerId = `${inputId}-footer`;
    const describedBy = footerText ? footerId : undefined;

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
    const sizeRule = resolveFieldSize(size, fieldSize);

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e);
      if (!combobox || e.defaultPrevented) return;
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !expanded) {
        e.preventDefault();
        onExpandedChange?.(true);
      } else if (e.key === 'Escape' && expanded) {
        e.preventDefault();
        e.stopPropagation();
        onExpandedChange?.(false);
      }
    };

    const input = (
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
        {...(combobox
          ? {
              role: 'combobox',
              'aria-autocomplete': 'list' as const,
              'aria-haspopup': 'listbox' as const,
              'aria-expanded': expanded,
              'aria-controls': listboxId,
              'aria-activedescendant': expanded ? activeDescendant : undefined,
            }
          : {})}
        {...rest}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
      />
    );

    return (
      <div
        className={clsx(
          styles.root,
          isError && styles.error,
          isSuccess && styles.success,
          pill && styles.pill,
          sizeRule === 36 && styles.size36,
          sizeRule === 40 && styles.size40,
          sizeRule === 44 && styles.size44,
          sizeRule === 48 && styles.size48,
          sizeRule === 'xs' && styles.sizeXs,
          appearance === 'filled' && styles.filled,
          appearance === 'ghost' && styles.ghost,
          textSize === 'sm' && styles.textSm,
          shadow && styles.shadow,
          disabled && styles.disabled,
          readOnly && !disabled && styles.readonly,
          className,
        )}
        data-size={fieldHeightOf(sizeRule)}
        data-appearance={appearance === 'outline' ? undefined : appearance}
        aria-disabled={disabled || undefined}
        data-state={state}
        data-pill={pill || undefined}
        data-field-size={fieldSize ?? (typeof sizeRule === 'number' ? sizeRule : undefined)}
        data-shadow={shadow || undefined}
        data-interaction={isActiveState ? 'active' : isFocusedState ? 'focused' : undefined}
      >
        {showHeader && (
          <FieldLabel
            className={styles.label}
            label={label}
            htmlFor={inputId}
            required={required}
            optional={optional}
            showInfo={showLabelInfo}
            infoFancy={labelInfoFancy}
            iconProps={iconProps}
          />
        )}

        <div
          className={clsx(
            styles.field,
            isActiveState && styles.active,
            isFocusedState && styles.focusedRing,
            chips != null && chips !== false && styles.hasChips,
            endText && styles.endText,
            endSegment != null && endSegment !== false && styles.hasEndSegment,
            startSegment != null && startSegment !== false && styles.hasStartSegment,
          )}
          data-field-box=""
          onPointerDown={handleFieldPointerDown}
        >
          {startSegment != null && startSegment !== false && <div className={styles.startSegment}>{startSegment}</div>}
          {leadingIcon && (
            <span className={styles.leadingIcon} aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          {chips != null && chips !== false ? (
            <div className={styles.chips}>
              {chips}
              {input}
            </div>
          ) : (
            input
          )}
          {trailingIcon && (
            <span className={styles.trailingIcon} aria-hidden="true">
              {trailingIcon}
            </span>
          )}
          {endAdornment != null && endAdornment !== false && chips != null && chips !== false ? (
            /* chips: the action sits on the first 28px row, so it never makes the box taller */
            <span className={styles.chipsEnd}>{endAdornment}</span>
          ) : (
            endAdornment
          )}
          {endSegment != null && endSegment !== false && <div className={styles.endSegment}>{endSegment}</div>}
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
