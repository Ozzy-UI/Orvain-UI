import {
  type ChangeEvent,
  type FormEvent,
  forwardRef,
  useCallback,
  useRef,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconClose, iconFilter, iconSearch } from '@orvain/icons';
import { shortcutAria, shortcutLabel, type FieldHeight } from '@orvain/utils';
import { KbdKey } from '../KbdKey';
import { useShortcut } from '../../internal/useShortcut';
import { Input } from '../Input';
import { useFieldFilled } from '../../internal/useFieldFilled';
import { FieldEdgeButton } from '../../internal/FieldEdgeButton';
import { enCommon, enFormsSearchField } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/SearchField/SearchField.module.css';

export type SearchFieldState = 'default' | 'error';
/**
 * @deprecated Use a pixel height ({@link FieldHeight}): `md` = `60`, `sm` = `40`.
 */
export type SearchFieldSize = 'sm' | 'md';

export interface SearchFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'children' | 'type'> {
  /** Figma "State" axis. */
  state?: SearchFieldState;
  /** Figma "Pill" axis — full-radius field when true. */
  pill?: boolean;
  /** @deprecated Use `size` (`36`, `40`, `44`, `48`), which draws the same field. */
  fieldSize?: 36 | 40 | 44 | 48;
  /** Field height in px: `32`, `36`, `40`, `44` (default), `48` or `60`, as Input.
   *  The names `sm` (40) and `md` (60) still work but are deprecated. */
  size?: FieldHeight | SearchFieldSize;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field (as Input). */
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
  /** @deprecated Use `message`. The hint is drawn under the box (one field anatomy);
   *  `hint` shows there when `message` is not set. */
  hint?: string;
  /** Hint line under the box (an error message when `state="error"`), left of the info note. */
  message?: string;
  /** Trailing note at the end of the hint line under the box (right-aligned). */
  infoNote?: string;
  /** Override the leading search icon. */
  leftIcon?: ReactNode;
  /** Override the trailing action icon (default: filter-horizontal). */
  actionIcon?: ReactNode;
  /** Accessible label for the trailing action button. Default `common.filter` ("Filter"). */
  actionLabel?: string;
  /** Show a clear (×) button while the field holds text (website "Search
   *  people"). Clearing empties the field and returns focus to it. Default false. */
  clearable?: boolean;
  /** Accessible label for the clear button. Default `common.clearSearch` ("Clear search"). */
  clearLabel?: string;
  /** Called after the clear button empties the field. */
  onClear?: () => void;
  /** Content between the search icon and the text, e.g. a filter chip (Input's `chips` row). */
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
  /** Page-wide keyboard shortcut, written the `aria-keyshortcuts` way
   *  (`"Mod+K"`, `"/"`; `Mod` is ⌘ or Ctrl). Shows as a keycap at the end of
   *  the field, is announced through `aria-keyshortcuts`, and focuses the
   *  field (or presses the `trigger`). */
  shortcut?: string;
  /** Launcher face: the field is drawn as a `<button>` showing the
   *  placeholder, which opens something (a command palette) through
   *  `onClick` instead of taking text. The clear and action buttons are left out. */
  trigger?: boolean;
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  (
    {
      state = 'default',
      pill = false,
      fieldSize,
      size,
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
      actionLabel: actionLabelProp,
      hideActionButton = false,
      clearable = false,
      clearLabel: clearLabelProp,
      onClear,
      leading,
      trailing,
      onAction,
      disabled = false,
      readOnly = false,
      /** Default `forms.searchField.placeholder` ("Type or search for anything..."). */
      placeholder: placeholderProp,
      className,
      iconProps,
      onChange,
      onValueChange,
      shortcut,
      trigger = false,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enFormsSearchField);
    const actionLabel = actionLabelProp ?? t('common.filter');
    const clearLabel = clearLabelProp ?? t('common.clearSearch');
    const placeholder = placeholderProp ?? t('forms.searchField.placeholder');
    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e);
      onValueChange?.(e.target.value);
    };

    const inputRef = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (el: HTMLInputElement | null) => {
        inputRef.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );

    useShortcut(disabled ? undefined : shortcut, () => {
      if (trigger) inputRef.current?.click();
      else inputRef.current?.focus();
    });
    const keys = shortcut ? shortcutAria(shortcut) : undefined;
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
    const footer = message ?? hint;
    const interactive = !trigger && !disabled && !readOnly;
    const hasLeading = leading != null && leading !== false;

    return (
      <Input
        ref={setRefs}
        {...rest}
        /* Launcher face: an <input type="button"> showing the placeholder (role button). */
        {...(trigger
          ? { type: 'button', value: placeholder, 'aria-haspopup': 'dialog' as const, readOnly: false }
          : { type: 'search', placeholder, readOnly, onInput: (e: FormEvent<HTMLInputElement>) => { track(e); rest.onInput?.(e); } })}
        className={clsx(styles.root, trigger && styles.triggerMode, className)}
        state={state}
        pill={pill}
        {...(fieldSize ? { fieldSize } : {})}
        {...(size !== undefined ? { size } : {})}
        shadow={shadow}
        {...(label !== undefined ? { label } : {})}
        required={required}
        optional={optional}
        showLabelInfo={showLabelInfo}
        labelInfoFancy={labelInfoFancy}
        {...(footer !== undefined ? { helperText: footer, errorText: footer } : {})}
        {...(infoNote !== undefined ? { infoNote } : {})}
        disabled={disabled}
        {...(iconProps ? { iconProps } : {})}
        {...(keys ? { 'aria-keyshortcuts': keys } : {})}
        data-trigger={trigger || undefined}
        onChange={handleChange}
        leadingIcon={leftIcon ?? <IconBase icon={iconSearch} size={20} strokeWidth={1.5} {...iconProps} />}
        {...(hasLeading ? { chips: leading } : {})}
        endAdornment={
          <>
            {clearable && filled && interactive && (
              <FieldEdgeButton variant="inline" className={styles.clearButton} onClick={clear} aria-label={clearLabel}>
                <IconBase icon={iconClose} size={16} {...iconProps} />
              </FieldEdgeButton>
            )}
            {!hideActionButton && interactive && (
              <FieldEdgeButton variant="inline" className={styles.actionButton} onClick={onAction} aria-label={actionLabel}>
                {actionIcon ?? <IconBase icon={iconFilter} size={16} strokeWidth={1.6} {...iconProps} />}
              </FieldEdgeButton>
            )}
            {shortcut ? <KbdKey className={styles.shortcut} label={shortcutLabel(shortcut)} aria-hidden="true" /> : null}
            {trailing}
          </>
        }
      />
    );
  },
);

SearchField.displayName = 'SearchField';
