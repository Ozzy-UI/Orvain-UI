import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { BareTextArea } from '../BareTextArea';
import { Divider } from '../Divider';
import { FieldHintText } from '../FieldHintText';
import { FieldLabel } from '../FieldLabel';
import styles from '@orvain/styles/components/TextArea/TextArea.module.css';

export type TextAreaState = 'default' | 'error' | 'success' | 'readonly';

/** Rows an empty field holds by default (about the old 120px box), and the most it grows to. */
const DEFAULT_MIN_ROWS = 4;
const DEFAULT_MAX_ROWS = 10;
/** A compact field starts at one line. */
const COMPACT_MIN_ROWS = 1;
const COMPACT_MAX_ROWS = 6;

/**
 * Figma "Version" axis. Every version now draws the same field and grows with its
 * text; `v1`–`v4` are kept so existing code keeps working (`data-variant` still
 * reflects it).
 */
export type TextAreaVariant = 'v1' | 'v2' | 'v3' | 'v4';
/** Field corner radius in px: `16` (Figma's field, default) or `20` (the composer cards). */
export type TextAreaRadius = 16 | 20;

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'readOnly' | 'value' | 'defaultValue'> {
  /** Figma "State" axis: drives the line colour and which footer message shows.
   *  Hover and focus are CSS-driven on top of it. */
  state?: TextAreaState;
  /** Figma "Version" axis — see `TextAreaVariant`. */
  variant?: TextAreaVariant;
  /** Figma "Pill" axis — 24px corners and the pill start inset. */
  pill?: boolean;
  /** Field corner radius: `16` (default) or `20`, the radius of the prompt and composer cards. `pill` wins. */
  radius?: TextAreaRadius;
  /** A small field that sits inside another surface (a feedback well, a sentence):
   *  it grows from one line, with 10px corners, tighter padding and a toolbar
   *  row without its hairline. */
  compact?: boolean;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field. */
  shadow?: boolean;
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the red asterisk next to the title; suppresses (Optional).
   *  Also sets the native `required` attribute on the textarea. */
  required?: boolean;
  /** Renders the muted "(Optional)" suffix when `required` is false. */
  optional?: boolean;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
  labelInfoFancy?: boolean;
  /** Header hint line below the title. */
  hint?: string;
  /** Neutral text under the field. Shown when `state` is `default` (or `readonly`). */
  helperText?: string;
  /** Error text under the field. Shown when `state` is `error`. */
  errorText?: string;
  /** Success text under the field. Shown when `state` is `success`. */
  successText?: string;
  /** Footer message under the field, in any state; `helperText` / `errorText` /
   *  `successText` win in their own state. */
  message?: string;
  /** Footer info note (right-aligned). */
  infoNote?: string;
  /** Maximum character count: a hard cap, and the limit of the "n / max" counter. */
  maxLength?: number;
  /** Hide the counter even when `maxLength` is set. */
  hideCounter?: boolean;
  /** @deprecated No effect: the field has no drag handle any more, it grows with its text. */
  hideResizeHandle?: boolean;
  /** Disabled state — grey fill, no line, faint text. */
  disabled?: boolean;
  /** Read-only: the value shows and can be selected and copied, not edited. Same as `state="readonly"`. */
  readOnly?: boolean;
  /** Overrides forwarded to every `<Icon>` rendered by this component
   *  (header info + footer icon).
   *  @example <TextArea iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** A row at the bottom of the field, under a hairline (formatting buttons, a count). */
  toolbar?: ReactNode;
  /** A row at the bottom of the field without a hairline, after the toolbar: the
   *  prompt box's tools (attach, model pills, send). Wraps when narrow. */
  footer?: ReactNode;
  /** Text rows the empty field holds; it grows with its text from there. Default 4 (1 when `compact`). */
  minRows?: number;
  /** The most text rows it grows to before it scrolls. Default 10 (6 when `compact`). */
  maxRows?: number;
  /** Controlled text of the field (pair with `onChange` / `onValueChange`). */
  value?: TextareaHTMLAttributes<HTMLTextAreaElement>['value'];
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  /** Fires with the field's new text on every edit, after the native `onChange`. */
  onValueChange?: (value: string) => void;
}

const asText = (v: TextareaHTMLAttributes<HTMLTextAreaElement>['value']) =>
  v == null ? '' : Array.isArray(v) ? v.join(',') : String(v);

/**
 * TextArea — the text-field frame (label, box, hint) around a `BareTextArea`. The
 * text starts at the top and the box grows with it between `minRows` and `maxRows`;
 * the "n / max" counter sits bottom-right. Every state (hover, focus, error, success,
 * read-only, disabled) uses the tokens `Input` uses.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      state = 'default',
      variant = 'v1',
      pill = false,
      radius = 16,
      compact = false,
      shadow = false,
      label,
      required = false,
      optional = true,
      showLabelInfo = true,
      labelInfoFancy = false,
      hint,
      helperText,
      errorText,
      successText,
      message,
      infoNote,
      maxLength,
      hideCounter = false,
      hideResizeHandle: _hideResizeHandle,
      disabled = false,
      readOnly = false,
      placeholder,
      id,
      className,
      value,
      defaultValue,
      onChange,
      onValueChange,
      onFocus,
      onBlur,
      onPointerDown,
      iconProps,
      toolbar,
      footer,
      minRows,
      maxRows,
      rows,
      'aria-describedby': describedByProp,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-ta`;
    const messageId = `${inputId}-msg`;
    const hintId = `${inputId}-hint`;

    const isError = state === 'error';
    const isSuccess = state === 'success';
    const isReadOnly = state === 'readonly' || readOnly;
    const showHeader = !!label;
    const footerText = isError
      ? (errorText ?? message)
      : isSuccess
        ? (successText ?? message)
        : (helperText ?? message);

    const lo = minRows ?? rows ?? Math.min(compact ? COMPACT_MIN_ROWS : DEFAULT_MIN_ROWS, maxRows ?? Infinity);
    const hi = Math.max(maxRows ?? (compact ? COMPACT_MAX_ROWS : DEFAULT_MAX_ROWS), lo);

    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLTextAreaElement | null) => {
        textareaRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
      onChange?.(e);
      onValueChange?.(e.target.value);
    };

    /**
     * Pointer focus and keyboard focus draw the same ring; `.active` (pointer) and
     * `.focusedRing` (keyboard) are the JS hooks, and `data-interaction` tells them
     * apart for hosts. `pointerDownRef` captures the modality right before `focus`.
     */
    const pointerDownRef = useRef(false);
    const [isFocused, setIsFocused] = useState(false);
    const [focusedViaPointer, setFocusedViaPointer] = useState(false);

    const handlePointerDown = (e: PointerEvent<HTMLTextAreaElement>) => {
      pointerDownRef.current = true;
      onPointerDown?.(e);
    };
    /** The box is taller than the text: a click on its padding, the counter or a
     *  row's empty space still focuses the textarea (as a pointer focus). */
    const handleFieldPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      const t = e.target as HTMLElement;
      if (disabled || t === textareaRef.current || t.closest('button, a, input, select, textarea, [tabindex]')) return;
      e.preventDefault();
      pointerDownRef.current = true;
      textareaRef.current?.focus();
    };
    const handleFocus = (e: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(true);
      setFocusedViaPointer(pointerDownRef.current);
      pointerDownRef.current = false;
      onFocus?.(e);
    };
    const handleBlur = (e: FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      setFocusedViaPointer(false);
      onBlur?.(e);
    };

    const isActiveState = isFocused && focusedViaPointer;
    const isFocusedState = isFocused && !isActiveState;
    const showCounter = !hideCounter && typeof maxLength === 'number';

    const describedBy =
      [describedByProp, showHeader && hint ? hintId : null, footerText ? messageId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    const hasToolbar = toolbar != null && toolbar !== false;
    const hasFooter = footer != null && footer !== false;

    return (
      <div
        className={clsx(
          styles.root,
          isError && styles.error,
          isSuccess && styles.success,
          isReadOnly && !disabled && styles.readOnly,
          pill && styles.pill,
          radius === 20 && styles.radius20,
          compact && styles.compact,
          shadow && styles.shadow,
          disabled && styles.disabled,
          className,
        )}
        aria-disabled={disabled || undefined}
        data-state={state}
        data-variant={variant}
        data-pill={pill || undefined}
        data-radius={radius === 16 ? undefined : radius}
        data-compact={compact || undefined}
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
            hint={hint}
            hintId={hintId}
            iconProps={iconProps}
          />
        )}

        <div
          className={clsx(styles.field, isActiveState && styles.active, isFocusedState && styles.focusedRing)}
          data-field-box=""
          onPointerDown={handleFieldPointerDown}
        >
          <BareTextArea
            {...rest}
            ref={setRefs}
            className={styles.box}
            id={inputId}
            minRows={lo}
            maxRows={hi}
            maxLength={maxLength}
            counter={showCounter}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={isReadOnly}
            required={required}
            {...(value !== undefined ? { value: asText(value) } : {})}
            {...(defaultValue !== undefined ? { defaultValue } : {})}
            aria-invalid={isError || undefined}
            aria-describedby={describedBy}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onPointerDown={handlePointerDown}
          />

          {hasToolbar && !compact && <Divider tone="default" />}
          {hasToolbar && <div className={styles.toolbar}>{toolbar}</div>}
          {hasFooter && <div className={styles.footerRow}>{footer}</div>}
        </div>

        {/* Figma "Footer Hint Text" — always rendered so it acts as a polite
            live region: a message that appears later is announced. */}
        <FieldHintText
          className={styles.footer}
          state={disabled ? 'disabled' : isError ? 'error' : isSuccess ? 'success' : 'default'}
          hint={footerText}
          info={infoNote}
          id={messageId}
          iconProps={iconProps}
        />
      </div>
    );
  },
);

TextArea.displayName = 'TextArea';
