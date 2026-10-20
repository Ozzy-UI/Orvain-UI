import {
  forwardRef,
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
import { useControllableState } from '../../internal/useControllableState';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle } from '@orvain/icons';
import { FieldHintText } from '../FieldHintText';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/TextArea/TextArea.module.css';

export type TextAreaState = 'default' | 'error' | 'readonly';

/** Figma field height — the floor for the drag-to-resize handle. */
const MIN_FIELD_HEIGHT = 120;

/**
 * Figma "Version" axis — v1 is the current single-line-height field
 * (Figma "Text Area [1.0]"). v4 ("Text Area [4.0]") adds a live
 * character counter, auto-resize-to-content, and a bottom toolbar slot.
 * v2/v3 are reserved for their own Figma frames and currently render
 * identically to v1 until those frames are specified.
 */
export type TextAreaVariant = 'v1' | 'v2' | 'v3' | 'v4';

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'readOnly'> {
  /** Figma "State" axis — runtime variants. Visual hover/active/focused
   *  states are CSS-driven on top of this. */
  state?: TextAreaState;
  /** Figma "Version" axis — see `TextAreaVariant`. */
  variant?: TextAreaVariant;
  /** Figma "Pill" axis — bumps the field radius to 24px (--lg) and the
   *  left padding to 23px. */
  pill?: boolean;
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
  /** Header hint line below the title. */
  hint?: string;
  /** Footer message — left of the info note. Shown when set. */
  message?: string;
  /** Footer info note (right-aligned). */
  infoNote?: string;
  /** Maximum character count — used to render the "{used}/{max}" counter. */
  maxLength?: number;
  /** Hide the counter even when `maxLength` is set. */
  hideCounter?: boolean;
  /** Hide the resize handle in the Count row. When shown, the Figma glyph
   *  is a real drag handle: dragging it resizes the field vertically
   *  (minimum 120px). */
  hideResizeHandle?: boolean;
  /** Disabled state. */
  disabled?: boolean;
  /** Overrides forwarded to every `<Icon>` rendered by this component
   *  (header info + footer icon).
   *  @example <TextArea iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** v4 only — content rendered in the bottom toolbar row. */
  toolbar?: ReactNode;
  /** Controlled text of the field (pair with `onChange` / `onValueChange`). */
  value?: TextareaHTMLAttributes<HTMLTextAreaElement>['value'];
  /** Fires with the field's new text on every edit, after the native `onChange`. */
  onValueChange?: (value: string) => void;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  (
    {
      state = 'default',
      variant = 'v1',
      pill = false,
      shadow = false,
      label,
      required = false,
      optional = true,
      showLabelInfo = true,
      hint,
      message,
      infoNote,
      maxLength,
      hideCounter = false,
      hideResizeHandle = false,
      disabled = false,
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
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-ta`;
    const messageId = `${inputId}-msg`;
    const hintId = `${inputId}-hint`;
    const countId = `${inputId}-count`;

    const isError = state === 'error';
    const isReadOnly = state === 'readonly';
    const isV4 = variant === 'v4';
    const showHeader = !!label;

    // Tracks the text for the counter and auto-resize; the native textarea
    // still receives `value` / `defaultValue` and reports through `onChange`.
    const [currentValueString, setCurrentValue] = useControllableState<string>({
      value: value === undefined ? undefined : typeof value === 'string' ? value : String(value ?? ''),
      defaultValue: typeof defaultValue === 'string' ? defaultValue : '',
      name: 'TextArea value',
    });
    const currentLength = currentValueString.length;

    // v4 auto-resize: grow the field to fit content. Only a DOM measurement
    // (scrollHeight), so a layout effect is warranted here.
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);
    const setTextareaRef = (el: HTMLTextAreaElement | null) => {
      textareaRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    };
    useIsomorphicLayoutEffect(() => {
      if (!isV4) return;
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }, [isV4, currentValueString]);

    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
      setCurrentValue(e.target.value);
      onChange?.(e);
      onValueChange?.(e.target.value);
    };

    /**
     * Figma ships two distinct focus visuals — "Active" (muted wash, no
     * ring) and "Focused" (white surface, full ring) — that a plain
     * `:focus-visible` can't distinguish, since browsers treat text fields
     * as focus-visible on click as well as keyboard. Active = focused via
     * pointer (Figma "Active" and "Typing" share the same look: bg .02,
     * #070707 border, no ring); Focused = focus arrived via keyboard
     * (ring — kept while typing so keyboard users always see focus).
     * `pointerDownRef` captures the input modality right before `focus`
     * fires.
     */
    const pointerDownRef = useRef(false);
    const [isFocused, setIsFocused] = useState(false);
    const [focusedViaPointer, setFocusedViaPointer] = useState(false);

    const handlePointerDown = (e: PointerEvent<HTMLTextAreaElement>) => {
      pointerDownRef.current = true;
      onPointerDown?.(e);
    };
    /** The field is taller than the text box: a click on its padding or the counter
     *  row should still focus the textarea (as a pointer focus, not Tab). The resize
     *  handle keeps its drag. */
    const handleFieldPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      const t = e.target as HTMLElement;
      if (disabled || t === textareaRef.current || t.closest('button, a, .' + styles.resizeHandle)) return;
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
    const showCount = showCounter || !hideResizeHandle;
    const atLimit = showCounter && currentLength >= (maxLength as number);

    // The counter is described (read with the field, so the limit is
    // announced) instead of a live region that speaks every keystroke.
    const describedBy =
      [
        showHeader && hint ? hintId : null,
        message ? messageId : null,
        showCounter ? countId : null,
      ]
        .filter(Boolean)
        .join(' ') || undefined;

    /**
     * Resize handle — Figma draws a 12px glyph in the corner of every
     * state; here it is a real vertical drag handle (min 120px). Native
     * `resize: vertical` would put the browser's own grip in the very
     * corner (and Firefox draws its own glyph on top), so the Figma glyph
     * drives the height instead. Width always comes from the layout.
     */
    const fieldRef = useRef<HTMLDivElement | null>(null);
    const handleResizePointerDown = (e: PointerEvent<HTMLSpanElement>) => {
      const field = fieldRef.current;
      // v4 sizes itself to its content, so the handle only resizes v1–v3.
      if (disabled || isV4 || !field || e.button !== 0) return;
      e.preventDefault();
      const handle = e.currentTarget;
      const startY = e.clientY;
      const startHeight = field.offsetHeight;
      handle.setPointerCapture(e.pointerId);
      const onMove = (ev: globalThis.PointerEvent) => {
        const next = Math.max(MIN_FIELD_HEIGHT, startHeight + ev.clientY - startY);
        field.style.height = `${next}px`;
      };
      const onEnd = () => {
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onEnd);
        handle.removeEventListener('pointercancel', onEnd);
      };
      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onEnd);
      handle.addEventListener('pointercancel', onEnd);
    };

    return (
      <div
        className={clsx(
          styles.root,
          isError && styles.error,
          isReadOnly && styles.readOnly,
          pill && styles.pill,
          shadow && styles.shadow,
          disabled && styles.disabled,
          isV4 && styles.v4,
          className,
        )}
        aria-disabled={disabled || undefined}
        data-state={state}
        data-variant={variant}
        data-pill={pill || undefined}
        data-shadow={shadow || undefined}
        data-interaction={isActiveState ? 'active' : isFocusedState ? 'focused' : undefined}
      >
        {showHeader && (
          <div className={styles.header}>
            <div className={styles.headerRow}>
              <label htmlFor={inputId} className={styles.title}>
                {label}
              </label>
              {required && (
                <span className={styles.required} aria-hidden="true">
                  *
                </span>
              )}
              {!required && optional && <span className={styles.optional}>(Optional)</span>}
              {showLabelInfo && (
                <span className={styles.headerInfo} aria-hidden="true">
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
          ref={fieldRef}
          className={clsx(
            styles.field,
            isActiveState && styles.active,
            isFocusedState && styles.focusedRing,
          )}
          onPointerDown={handleFieldPointerDown}
        >
          <textarea
            ref={setTextareaRef}
            id={inputId}
            className={clsx(styles.textarea, isV4 && styles.autoResize)}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={isReadOnly}
            value={value}
            defaultValue={defaultValue}
            maxLength={maxLength}
            required={required}
            aria-invalid={isError || undefined}
            aria-describedby={describedBy}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onPointerDown={handlePointerDown}
            {...rest}
          />

          {showCount && (
            <div className={styles.count}>
              {showCounter && (
                <p
                  id={countId}
                  className={clsx(styles.counter, atLimit && styles.counterLimit)}
                >
                  {currentLength}/{maxLength}
                </p>
              )}
              {!hideResizeHandle && (
                // Pointer-only affordance: keyboard users scroll the field.
                <span
                  className={styles.resizeHandle}
                  aria-hidden="true"
                  onPointerDown={handleResizePointerDown}
                >
                  {/* Figma "Resize" glyph — two 1px diagonal lines, butt caps. */}
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" focusable="false">
                    <path d="M9.11 2L2 9.11M10 6.44L6.44 10" stroke="currentColor" />
                  </svg>
                </span>
              )}
            </div>
          )}

          {isV4 && toolbar && <div className={styles.toolbar}>{toolbar}</div>}
        </div>

        {/* Figma "Footer Hint Text" — always rendered so it acts as a polite
            live region: an error that appears later is announced. */}
        <FieldHintText
          className={styles.footer}
          state={disabled ? 'disabled' : isError ? 'error' : 'default'}
          hint={message}
          info={infoNote}
          id={messageId}
          iconProps={iconProps}
        />
      </div>
    );
  },
);

TextArea.displayName = 'TextArea';
