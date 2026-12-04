import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconChevronDown } from '@orvain/icons';
import { SelectOption } from '../SelectOption';
import { FlatButton } from '../FlatButton';
import { Input, type InputProps } from '../Input';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { enFormsColorValueInput } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/ColorValueInput/ColorValueInput.module.css';

/** Figma "Type" axis — the colour-value format the field expects (`HSL` is
 *  offered only when `formats` lists it). */
export type ColorInputFormat = 'Hex' | 'RGB' | 'CSS' | 'HSL';

/** Look of the control. */
export type ColorValueInputLook = 'default' | 'field';

export interface ColorValueInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'value' | 'defaultValue'> {
  /** Controlled field text (Vue `v-model`). */
  value?: string;
  /** Initial field text when uncontrolled; seeds the initially selected format. */
  defaultValue?: string;
  /** Controlled selected format (Figma "Type"). */
  type?: ColorInputFormat;
  /** Initial format when uncontrolled. Defaults to "Hex" (Figma default variant). */
  defaultType?: ColorInputFormat;
  /** Called when the user picks a format from the dropdown. */
  onTypeChange?: (type: ColorInputFormat) => void;
  /** Accessible label for the format-selector trigger. Default `forms.colorValueInput.format` ("Color format"). */
  typeLabel?: string;
  /** Disabled state — locks both the selector and the input. */
  disabled?: boolean;
  /** Error state — the value could not be parsed. Sets `aria-invalid` on the
   *  input and paints the field red (Figma's "Verify" step, role-implied). */
  invalid?: boolean;
  /** Overrides forwarded to every `<Icon>` rendered by this component (2 instances).
   *  @example <ColorValueInput iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Fires with the field's new text on every edit, after the native `onChange`. */
  onValueChange?: (value: string) => void;
  /** `field`: the look of the colour blocks. One field box (the Input field)
   *  with the format picker as a small chip inside it, and room for a swatch
   *  before the text and for controls after it. It fills its container and
   *  shows no sample text. @default 'default' */
  look?: ColorValueInputLook;
  /** Field look only: the field height in px. @default 40 */
  size?: 36 | 40;
  /** The formats the picker offers, in order. @default ['Hex', 'RGB', 'CSS'] */
  formats?: ColorInputFormat[];
  /** Field look only: `false` leaves the format picker out. @default true */
  showFormat?: boolean;
  /** Field look only: the full accessible name of the format button. Default:
   *  the visible format followed by `typeLabel` ("Hex Color format"). */
  formatButtonLabel?: string;
  /** Field look only: drawn before the text (a swatch of the colour, a button). */
  leading?: ReactNode;
  /** Field look only: drawn at the end of the box (an opacity field, a copy button). */
  trailing?: ReactNode;
}

/** Figma symbol order: Hex → RGB → CSS. */
const DEFAULT_FORMATS: ColorInputFormat[] = ['Hex', 'RGB', 'CSS'];

/** Per-format example value (Figma sample text) — used as the placeholder and as
 *  the per-format seed so switching format reflects that format's value. */
const SAMPLE: Record<ColorInputFormat, string> = {
  Hex: '#335CFF',
  RGB: '0',
  CSS: 'rgba (0, 92, 248, 1)',
  HSL: 'hsl(228, 100%, 60%)',
};

export const ColorValueInput = forwardRef<HTMLInputElement, ColorValueInputProps>(
  (
    {
      type,
      defaultType = 'Hex',
      onTypeChange,
      typeLabel: typeLabelProp,
      disabled = false,
      invalid = false,
      id,
      className,
      placeholder,
      'aria-label': ariaLabel,
      value: valueProp,
      defaultValue,
      onChange,
      onValueChange,
      iconProps,
      look = 'default',
      size = 40,
      formats: FORMATS = DEFAULT_FORMATS,
      showFormat = true,
      formatButtonLabel,
      leading,
      trailing,
      ...rest
    },
    ref,
  ) => {
    const fieldLook = look === 'field';
    const t = useMessages(enFormsColorValueInput);
    const typeLabel = typeLabelProp ?? t('forms.colorValueInput.format');
    const generatedId = useId();
    const inputId = id ?? `${generatedId}-cit`;
    const listId = `${inputId}-list`;

    const [activeType, setActiveType] = useControllableState<ColorInputFormat>({
      value: type,
      defaultValue: defaultType,
      onChange: onTypeChange,
      name: 'ColorValueInput type',
    });

    /* Per-format drafts: switching format shows that format's value (the Figma
       sample, or whatever the user has typed for it). `defaultValue` seeds the
       initially-selected format only; a controlled `value` always wins. */
    const [drafts, setDrafts] = useState<Record<ColorInputFormat, string>>(() => {
      const seeded = { ...SAMPLE };
      if (defaultValue !== undefined) seeded[type ?? defaultType] = defaultValue;
      return seeded;
    });
    const fieldValue = valueProp ?? drafts[activeType];

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
      const next = e.target.value;
      setDrafts((prev) => ({ ...prev, [activeType]: next }));
      onChange?.(e);
      onValueChange?.(next);
    };

    const [isOpen, setIsOpen] = useState(false);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const listRef = useRef<HTMLUListElement | null>(null);
    const { present: listPresent } = usePresence(isOpen, listRef);
    const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
    // Roving focus; the option holding focus draws the Select's keyboard-active row.
    const nav = useListNavigation({
      count: FORMATS.length,
      getLabel: (i) => FORMATS[i]!,
    });

    const closeList = useCallback(() => setIsOpen(false), []);

    /* APG listbox popup — focus moves onto the selected option when opened
       (runs on open only; activeType is read through a ref, not tracked). */
    const activeTypeRef = useRef(activeType);
    activeTypeRef.current = activeType;
    const formatsRef = useRef(FORMATS);
    formatsRef.current = FORMATS;
    useEffect(() => {
      if (!isOpen) return;
      optionRefs.current[Math.max(0, formatsRef.current.indexOf(activeTypeRef.current))]?.focus();
    }, [isOpen]);

    // 6px under the type selector; flips above it when there's no room below.
    useFloating({
      open: listPresent,
      anchor: () => triggerRef.current?.parentElement ?? null,
      floating: listRef,
      offset: 6,
    });

    useDismiss({
      open: isOpen,
      ignore: [triggerRef, listRef],
      onDismiss: (reason) => {
        closeList();
        if (reason === 'escape') {
          triggerRef.current?.focus();
          return;
        }
        /* The focused option unmounts with the list: hand focus back to the
           trigger, but only when it fell to <body> (a click on another
           control keeps focus there). */
        requestAnimationFrame(() => {
          if (document.activeElement === document.body) {
            triggerRef.current?.focus({ preventScroll: true });
          }
        });
      },
    });

    const handleTriggerClick = (e: MouseEvent<HTMLButtonElement>) => {
      if (e.defaultPrevented || disabled) return;
      setIsOpen((v) => !v);
    };

    const handleSelect = (format: ColorInputFormat) => {
      setActiveType(format);
      setIsOpen(false);
      triggerRef.current?.focus();
    };

    /* ArrowDown/ArrowUp on the closed trigger open the list (APG). */
    const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (disabled || isOpen) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setIsOpen(true);
      }
    };

    /* Options stay tabIndex -1 (not a roving Tab stop), so Tab leaves the
       list (and closes it) instead of stepping into it. */
    const handleListKeyDown = (e: ReactKeyboardEvent<HTMLUListElement>) => {
      if (nav.onKeyDown(e)) return;
      switch (e.key) {
        case 'Escape':
          // Field look: the field often sits in a popover; Escape closes the list only.
          if (!fieldLook) return;
          e.preventDefault();
          e.stopPropagation();
          closeList();
          triggerRef.current?.focus();
          return;
        case 'Tab':
          closeList();
          return;
        case 'Enter':
        case ' ': {
          const format = FORMATS[nav.activeIndex];
          if (!format) return;
          e.preventDefault();
          handleSelect(format);
          return;
        }
        default:
          return;
      }
    };

    const list = listPresent ? (
      <ul
        ref={listRef}
        id={listId}
        role="listbox"
        aria-label={typeLabel}
        className={clsx(floatingClass, styles.list)}
        onKeyDown={handleListKeyDown}
      >
        {FORMATS.map((format, index) => {
          const item = nav.getItemProps(index);
          return (
            <SelectOption
              key={format}
              ref={(node) => {
                optionRefs.current[index] = node;
                item.ref?.(node);
              }}
              className={styles.listItem}
              value={format}
              label={format}
              selected={format === activeType}
              active={nav.activeIndex === index}
              tabIndex={-1}
              onFocus={item.onFocus}
              onBlur={() => nav.setActiveIndex(-1)}
              onClick={() => handleSelect(format)}
            />
          );
        })}
      </ul>
    ) : null;

    if (fieldLook) {
      const picker = showFormat ? (
        // Its own control: keep the field's press-to-focus off the button and the list.
        <span className={styles.fieldSelector} onPointerDown={(e) => e.stopPropagation()}>
          <FlatButton
            ref={triggerRef}
            variant="soft"
            intent="neutral"
            size="3xs"
            leftIcon={false}
            chevron
            expanded={isOpen}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-controls={isOpen ? listId : undefined}
            aria-label={formatButtonLabel ?? `${activeType} ${typeLabel}`}
            onClick={handleTriggerClick}
            onKeyDown={handleTriggerKeyDown}
          >
            {activeType}
          </FlatButton>
          {list}
        </span>
      ) : null;
      const hasLead = picker != null || (leading != null && leading !== false);
      return (
        <Input
          ref={ref}
          id={inputId}
          size={size}
          textSize="sm"
          state={invalid ? 'error' : 'default'}
          type="text"
          {...(className !== undefined ? { className } : null)}
          {...(hasLead ? { chips: <>{picker}{leading}</> } : null)}
          {...(trailing != null && trailing !== false ? { endAdornment: trailing } : null)}
          value={fieldValue}
          onChange={handleInputChange}
          {...(placeholder !== undefined ? { placeholder } : null)}
          disabled={disabled}
          aria-label={ariaLabel ?? t('forms.colorValueInput.value')}
          {...(rest as Partial<InputProps>)}
        />
      );
    }

    return (
      <div className={clsx(styles.root, disabled && styles.disabled, className)}>
        <div className={styles.selector}>
          <button
            ref={triggerRef}
            type="button"
            className={styles.trigger}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={isOpen ? listId : undefined}
            onClick={handleTriggerClick}
            onKeyDown={handleTriggerKeyDown}
          >
            {/* Name starts with the visible format ("Hex Color format"), WCAG 2.5.3. */}
            <span className={styles.triggerLabel}>{activeType}</span>
            <span className={styles.srOnly}> {typeLabel}</span>
            <span
              className={clsx(styles.chevron, isOpen && styles.chevronOpen)}
              aria-hidden="true"
            >
              {/* Figma 28px chevron frame at a 0.8px stroke (0.7 × 28/24). */}
              <IconBase icon={iconChevronDown} size={28} strokeWidth={0.7} {...iconProps} />
            </span>
          </button>

          {list}
        </div>

        <div className={clsx(styles.field, invalid && styles.fieldInvalid)}>
          <input
            ref={ref}
            id={inputId}
            type="text"
            className={styles.input}
            value={fieldValue}
            onChange={handleInputChange}
            placeholder={placeholder ?? SAMPLE[activeType]}
            disabled={disabled}
            aria-label={ariaLabel ?? t('forms.colorValueInput.value')}
            aria-invalid={invalid || undefined}
            {...rest}
          />
        </div>
      </div>
    );
  },
);

ColorValueInput.displayName = 'ColorValueInput';
