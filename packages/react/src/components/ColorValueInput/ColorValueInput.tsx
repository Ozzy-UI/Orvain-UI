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
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconChevronDown } from '@orvain/icons';
import { SelectOption } from '../SelectOption';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/ColorValueInput/ColorValueInput.module.css';

/** Figma "Type" axis — the colour-value format the field expects. */
export type ColorInputFormat = 'Hex' | 'RGB' | 'CSS';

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
  /** Accessible label for the format-selector trigger. */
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
}

/** Figma symbol order: Hex → RGB → CSS. */
const FORMATS: ColorInputFormat[] = ['Hex', 'RGB', 'CSS'];

/** Per-format example value (Figma sample text) — used as the placeholder and as
 *  the per-format seed so switching format reflects that format's value. */
const SAMPLE: Record<ColorInputFormat, string> = {
  Hex: '#335CFF',
  RGB: '0',
  CSS: 'rgba (0, 92, 248, 1)',
};

export const ColorValueInput = forwardRef<HTMLInputElement, ColorValueInputProps>(
  (
    {
      type,
      defaultType = 'Hex',
      onTypeChange,
      typeLabel = 'Color format',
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
      ...rest
    },
    ref,
  ) => {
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
    useEffect(() => {
      if (!isOpen) return;
      optionRefs.current[Math.max(0, FORMATS.indexOf(activeTypeRef.current))]?.focus();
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

          {listPresent && (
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
          )}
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
            aria-label={ariaLabel ?? 'Color value'}
            aria-invalid={invalid || undefined}
            {...rest}
          />
        </div>
      </div>
    );
  },
);

ColorValueInput.displayName = 'ColorValueInput';
