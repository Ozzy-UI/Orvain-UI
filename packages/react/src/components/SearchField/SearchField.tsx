import {
  type ChangeEvent,
  forwardRef,
  useCallback,
  useId,
  useRef,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconClose, iconFilter, iconSearch } from '@orvain/icons';
import { FieldHintText } from '../FieldHintText';
import { FieldHeader } from '../../internal/FieldHeader';
import { useFieldInteraction } from '../../internal/useFieldInteraction';
import { useFieldFilled } from '../../internal/useFieldFilled';
import { FieldEdgeButton } from '../../internal/FieldEdgeButton';
import styles from '@orvain/styles/components/SearchField/SearchField.module.css';

export type SearchFieldState = 'default' | 'error';
/** `md` = Figma's 60px field; `sm` = the 40px field of filter rows and toolbars. */
export type SearchFieldSize = 'sm' | 'md';

export interface SearchFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'type'> {
  /** Figma "State" axis. */
  state?: SearchFieldState;
  /** Figma "Pill" axis — full-radius field when true. */
  pill?: boolean;
  /** Field height: `md` (60px, default) or `sm` (40px, for filter rows and
   *  toolbars whose other tools are 40px); the filter box scales to 32px. */
  size?: SearchFieldSize;
  /** Figma "Shadow" axis — adds xs drop shadow on the field and switches the
   *  trailing action button to its skeuomorphic style. */
  shadow?: boolean;
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the red asterisk next to the title; suppresses (Optional). */
  required?: boolean;
  /** Renders the muted "(Optional)" suffix when `required` is false. */
  optional?: boolean;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
  labelInfoFancy?: boolean;
  /** Header hint line below the title. */
  hint?: string;
  /** Footer message — left of the info note. Shown when set. */
  message?: string;
  /** Footer info note (right-aligned). */
  infoNote?: string;
  /** Override the leading search icon. */
  leftIcon?: ReactNode;
  /** Override the trailing action icon (default: filter-horizontal). */
  actionIcon?: ReactNode;
  /** Accessible label for the trailing action button. */
  actionLabel?: string;
  /** Show a clear (×) button while the field holds text (website "Search
   *  people"). Clearing empties the field and returns focus to it. Default false. */
  clearable?: boolean;
  /** Accessible label for the clear button. */
  clearLabel?: string;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Content between the search icon and the text, e.g. a filter chip. */
  leading?: ReactNode;
  /** Content at the end of the field, after the clear and action buttons
   *  (e.g. a shortcut hint or a menu button). */
  trailing?: ReactNode;
  /** Hide the trailing action button. */
  hideActionButton?: boolean;
  /** Click handler for the trailing action button (e.g. open filter panel). */
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Disabled state (Figma "State=Disabled"): #F2F2F2 borderless field, no
   *  filter button. */
  disabled?: boolean;
  /** Read-only state (Figma "State=Read Only"): #F2F2F2 borderless field. The text
   *  shows in primary colour and stays focusable/selectable but cannot be edited;
   *  the trailing action button is hidden. */
  readOnly?: boolean;
  /** Overrides forwarded to every `<Icon>` rendered by this component.
   *  @example <SearchField iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Controlled text of the field (pair with `onChange` / `onValueChange`). */
  value?: InputHTMLAttributes<HTMLInputElement>['value'];
  /** Fires with the field's new text on every edit, after the native `onChange`. */
  onValueChange?: (value: string) => void;
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    {
      state = 'default',
      pill = false,
      size = 'md',
      shadow = false,
      label,
      required = false,
      optional = true,
      showLabelInfo = true,
      labelInfoFancy = false,
      hint,
      message,
      infoNote,
      leftIcon,
      actionIcon,
      actionLabel = 'Filter',
      hideActionButton = false,
      clearable = false,
      clearLabel = 'Clear search',
      onClear,
      leading,
      trailing,
      onAction,
      disabled = false,
      readOnly = false,
      placeholder = 'Type or search for anything...',
      id,
      className,
      onFocus,
      onBlur,
      iconProps,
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
    const inputId = id ?? `${generatedId}-sf`;
    const messageId = `${inputId}-msg`;
    const hintId = `${inputId}-hint`;

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLInputElement | null) => {
        inputRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );
    const { interaction, onFieldPointerDown, onInputFocus, onInputBlur } = useFieldInteraction(
      inputRef,
      disabled,
    );

    const isError = state === 'error';
    const showHeader = !!label;
    const { filled, track } = useFieldFilled(rest.value, rest.defaultValue);
    const clear = () => {
      const el = inputRef.current;
      if (!el) return;
      // Native setter + input event so a controlled parent's onChange fires too.
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(el, '');
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.focus();
      onClear?.();
    };

    const describedBy =
      [showHeader && hint ? hintId : null, message ? messageId : null]
        .filter(Boolean)
        .join(' ') || undefined;

    return (
      <div
        className={clsx(
          styles.root,
          isError && styles.error,
          pill && styles.pill,
          size === 'sm' && styles.sizeSm,
          shadow && styles.shadow,
          disabled && styles.disabled,
          readOnly && !disabled && styles.readonly,
          className,
        )}
        aria-disabled={disabled || undefined}
        data-state={state}
        data-pill={pill || undefined}
        data-size={size}
        data-shadow={shadow || undefined}
        data-readonly={readOnly || undefined}
        data-interaction={interaction}
      >
        {showHeader && (
          <FieldHeader
            label={label}
            htmlFor={inputId}
            required={required}
            optional={optional}
            showLabelInfo={showLabelInfo}
            labelInfoFancy={labelInfoFancy}
            hint={hint}
            hintId={hintId}
            iconProps={iconProps}
          />
        )}

        <div
          className={clsx(
            styles.field,
            interaction === 'active' && styles.active,
            interaction === 'focused' && styles.focusedRing,
          )}
          onPointerDown={onFieldPointerDown}
        >
          <span className={styles.leftIcon} aria-hidden="true">
            {leftIcon ??
              (size === 'sm' ? (
                /* Figma Icons/search 16px: 1px stroke = 1.5 on the 24-unit glyph. */
                <IconBase icon={iconSearch} size={16} strokeWidth={1.5} {...iconProps} />
              ) : (
                <IconBase icon={iconSearch} size={20} {...iconProps} />
              ))}
          </span>

          {leading}

          <input
            ref={setRefs}
            id={inputId}
            type="search"
            className={styles.input}
            placeholder={placeholder}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={isError || undefined}
            aria-required={required || undefined}
            aria-describedby={describedBy}
            onFocus={(e) => {
              onInputFocus(e);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              onInputBlur(e);
              onBlur?.(e);
            }}
            {...rest}
            onChange={handleChange}
            onInput={(e) => {
              track(e);
              rest.onInput?.(e);
            }}
          />

          {clearable && filled && !disabled && !readOnly && (
            <FieldEdgeButton
              variant="inline"
              className={styles.clearButton}
              onClick={clear}
              aria-label={clearLabel}
            >
              <IconBase icon={iconClose} size={16} {...iconProps} />
            </FieldEdgeButton>
          )}

          {!hideActionButton && !disabled && !readOnly && (
            <FieldEdgeButton variant="inline" className={styles.actionButton} onClick={onAction} aria-label={actionLabel}>
              <span className={styles.actionBox} data-edge-box="">
                {/* Figma Icons/filter 12px, 0.8px stroke (1.6 on the 24-unit glyph). */}
                {actionIcon ?? <IconBase icon={iconFilter} size={16} strokeWidth={1.6} {...iconProps} />}
              </span>
            </FieldEdgeButton>
          )}

          {trailing}
        </div>

        {/* Figma "Footer Hint Text" — always rendered so it acts as a polite
            live region: a message that appears later is announced. */}
        <FieldHintText
          className={styles.footer}
          state={disabled ? 'disabled' : state}
          hint={message}
          info={infoNote}
          id={messageId}
          iconProps={iconProps}
        />
      </div>
    );
  },
);

SearchField.displayName = 'SearchField';