import {
  forwardRef,
  useCallback,
  useRef,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MutableRefObject,
} from 'react';
import { clsx } from 'clsx';
import { iconClose } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import { applyInputFormat, defaultFieldHeight, enCommon, type InputFormat } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { IconButton } from '../IconButton';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/BareInput/BareInput.module.css';

/** Box height of the host in px, on the text fields' scale: 32 (text 13), 36 / 40 (14),
 *  44 (14.5), 48 (16) or 60 (14, the 60px field's type); the glyph is 16, or 20 at 48 and 60. */
export type BareInputSize = 32 | 36 | 40 | 44 | 48 | 60;

export interface BareInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue'> {
  /** Height of the host that draws the field: `32`–`60`, default 44 as every text field. */
  size?: BareInputSize;
  /** Leading glyph (a definition or an icon name, usually `search`): muted at rest, primary while the host has focus. */
  icon?: IconSource;
  /** Shows a × button while there is text. Esc clears the text first. */
  clearable?: boolean;
  /** Accessible name of the × button. Default `common.clearSearch` ("Clear search"). */
  clearLabel?: string;
  /** Controlled text (pair with `onValueChange`). */
  value?: string;
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  /** Fires with the new text on every edit and when the × button or Esc empties the field. */
  onValueChange?: (value: string) => void;
  /** Called after the × button (or Esc) empties the field. In a controlled field, reset your `value` here. */
  onClear?: () => void;
  /** Rewrites the text after every edit (card number, phone number, amount) and keeps the
   *  caret on the same character. A function, or a ready-made one from `inputFormats`. */
  format?: InputFormat;
  /** Where the text sits in the box. `end` right-aligns digits against a suffix (opacity, angle, position). Default `start`. */
  textAlign?: 'start' | 'center' | 'end';
  /** The field is as wide as its text instead of filling its host: the width follows the characters (at least `minChars`). Pair with `textAlign="end"` and a `suffix`. */
  fitContent?: boolean;
  /** With `fitContent`: the narrowest width in characters (default 1). */
  minChars?: number;
  /** Text after the input, muted and not read out (`%`, `°`, a unit). */
  suffix?: string;
  /** Takes the colour of the host (white on a dark chip) instead of the primary text colour. The placeholder is a softer step of it; a host can set `--bi-placeholder` for another. */
  inheritColor?: boolean;
  /** Takes the font, size and spacing of the host instead of the size's own type (a blank inside running text). */
  inheritFont?: boolean;
  /** Combobox mode: the input itself owns `role="combobox"` (APG combobox with a list popup).
   *  Sets `aria-autocomplete="list"`, `aria-haspopup="listbox"` and `aria-expanded`; Down/Up
   *  open the list, Esc closes it before it clears the text. Drive the rest with `expanded`,
   *  `listboxId` and `activeDescendant`. */
  combobox?: boolean;
  /** Combobox mode: whether the list is open (`aria-expanded`). Default false. */
  expanded?: boolean;
  /** Combobox mode: asks the host to open (Down/Up) or close (Esc) the list. */
  onExpandedChange?: (open: boolean) => void;
  /** Combobox mode: id of the list (`aria-controls`). */
  listboxId?: string;
  /** Combobox mode: id of the highlighted option (`aria-activedescendant`, only while open). */
  activeDescendant?: string;
}

/**
 * BareInput — the text box that lives inside something else: a search menu,
 * a combobox popover, a tag input, a command palette row or an inline edit
 * field. It has no border, background or ring of its own and fills the height
 * of its host, so the host draws the field and its focus ring (it can use
 * `:focus-within`). Pass the combobox attributes (`role="combobox"`,
 * `aria-expanded`, `aria-controls`, `aria-activedescendant`) when it drives a list.
 */
export const BareInput = forwardRef<HTMLInputElement, BareInputProps>(
  (
    {
      size = defaultFieldHeight,
      icon,
      clearable = false,
      clearLabel,
      onClear,
      className,
      type = 'text',
      value: valueProp,
      defaultValue,
      onChange,
      onValueChange,
      onKeyDown,
      disabled,
      format,
      textAlign = 'start',
      fitContent = false,
      minChars = 1,
      suffix,
      inheritColor = false,
      inheritFont = false,
      combobox = false,
      expanded = false,
      onExpandedChange,
      listboxId,
      activeDescendant,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon);
    const inner = useRef<HTMLInputElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLInputElement | null) => {
        inner.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as MutableRefObject<HTMLInputElement | null>).current = node;
      },
      [ref],
    );
    const [value, setValue] = useControllableState<string>({
      value: valueProp,
      defaultValue: defaultValue ?? '',
      onChange: onValueChange,
      name: 'BareInput value',
    });

    const canClear = clearable && !disabled && value !== '';
    const clear = () => {
      setValue('');
      onClear?.();
      inner.current?.focus();
    };
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      applyInputFormat(event.target, format);
      setValue(event.target.value);
      onChange?.(event);
    };
    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (combobox && !event.defaultPrevented) {
        if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !expanded) {
          event.preventDefault();
          onExpandedChange?.(true);
          return;
        }
        if (event.key === 'Escape' && expanded) {
          // Esc closes the list first; a second Esc clears the text.
          event.preventDefault();
          event.stopPropagation();
          onExpandedChange?.(false);
          return;
        }
      }
      if (event.key === 'Escape' && canClear && !event.defaultPrevented) {
        // Esc clears first; only an empty field lets Esc reach the host (to close it).
        event.preventDefault();
        event.stopPropagation();
        setValue('');
        onClear?.();
      }
    };

    return (
      <span
        className={clsx(styles.root, styles[`size${size}`], fitContent && styles.fit, inheritColor && styles.inheritColor, inheritFont && styles.inheritFont, className)}
        style={fitContent ? ({ '--bi-chars': Math.max(minChars, value.length) } as CSSProperties) : undefined}
      >
        {icon !== undefined && (
          <span className={styles.glyph} aria-hidden="true">
            <IconBase icon={icon} size={size === 48 || size === 60 ? 20 : 16} aria-hidden="true" />
          </span>
        )}
        <input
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
          ref={setRefs}
          type={type}
          className={clsx(styles.input, textAlign === 'end' && styles.alignEnd, textAlign === 'center' && styles.alignCenter)}
          value={value}
          disabled={disabled}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
        />
        {suffix ? (
          <span className={styles.suffix} aria-hidden="true">
            {suffix}
          </span>
        ) : null}
        {canClear && (
          <IconButton
            className={styles.clear}
            icon={iconClose}
            size={size === 48 || size === 60 ? 24 : 20}
            shape="round"
            look="tertiary"
            aria-label={clearLabel ?? t('common.clearSearch')}
            onClick={clear}
          />
        )}
      </span>
    );
  },
);

BareInput.displayName = 'BareInput';
