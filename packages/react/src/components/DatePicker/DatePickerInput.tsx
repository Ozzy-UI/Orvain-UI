import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type MutableRefObject,
} from 'react';
import { clsx } from 'clsx';
import { toISODate, enDatesDatePickerInput } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { iconCalendar } from '@orvain/icons';
import { DatePicker, type DatePickerProps } from './DatePicker';
import { FieldEdgeButton } from '../../internal/FieldEdgeButton';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useMessages } from '../../internal/useMessages';
import { usePresence } from '../../internal/usePresence';
import { FormValue, useFocusOut, useFormReset, type FormAssociatedProps } from '../../internal/formField';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { BareInput } from '../BareInput';
import styles from '@orvain/styles/components/DatePicker/DatePickerInput.module.css';

/**
 * DatePickerInput — field + calendar trigger that opens `<DatePicker>` in a
 * popover following the WAI-ARIA APG date-picker dialog pattern.
 *
 * Figma has no "Date Input" trigger for this component, so the field reuses
 * the system Text Input look (60px, r16, as wide as the 368px card). The
 * behaviour is what the QA review asks for: `aria-haspopup="dialog"` +
 * `aria-expanded` trigger, `role="dialog"` popover, focus moves to the
 * selected / today day on open, Escape and Cancel close it and return focus
 * to the trigger, Save commits the value.
 */
export interface DatePickerInputProps
  extends FormAssociatedProps,
    Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'onBlur'> {
  /**
   * Form field name. Submits the committed date as an ISO `yyyy-mm-dd`
   * string (the local calendar day, as `<input type="date">` does), or an
   * empty string when no date is set.
   */
  name?: string;
  /** No date blocks a native form submit (constraint validation). */
  required?: boolean;
  /** Controlled committed date. */
  value?: Date | null;
  /** Initial committed date for uncontrolled use. */
  defaultValue?: Date | null;
  /** Fires when Save commits a new value. */
  onValueChange?: (date: Date | null) => void;
  /** Controlled open state of the popover. */
  open?: boolean;
  /** Initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** Fires whenever the popover opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** BCP 47 locale for the field text and the picker. */
  locale?: string;
  /** Format the committed date in the field. Default: locale `dd/mm/yyyy`-style digits. */
  formatValue?: (date: Date) => string;
  /** Field placeholder when no date is committed. Default `dates.datePickerInput.placeholder` ("DD/MM/YYYY"). */
  placeholder?: string;
  /** Accessible name of the (read-only) text field. Default `dates.datePickerInput.label` ("Date"). */
  inputAriaLabel?: string;
  /** Accessible name of the calendar trigger button. Default `dates.datePickerInput.chooseDate` ("Choose date"). */
  triggerAriaLabel?: string;
  /** Accessible name of the popover dialog. Default `dates.datePickerInput.chooseDate` ("Choose date"). */
  dialogAriaLabel?: string;
  /** Disable the field and trigger. */
  disabled?: boolean;
  /** Shows the error state: the field takes the error border and the input gets `aria-invalid`. A wrapping field's `aria-invalid` has the same effect. */
  invalid?: boolean;
  /** The value shows but can't be changed: the picker doesn't open (click, keys or trigger) and the input is `aria-readonly`. */
  readOnly?: boolean;
  /** Rounds the field to a full pill, to match pill inputs on the same form (Input `pill`). */
  pill?: boolean;
  /** Props forwarded to the inner `<DatePicker>` (selection + footer handlers are owned here). */
  pickerProps?: Omit<
    Partial<DatePickerProps>,
    'value' | 'defaultValue' | 'onValueChange' | 'onSave' | 'onCancel' | 'onReset'
  >;
}

const FOCUSABLE =
  'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), [tabindex="0"]';

/** The ref is the calendar trigger (the field's focus target). */
export const DatePickerInput = forwardRef<HTMLButtonElement, DatePickerInputProps>(
  (
    {
      value: valueProp,
      defaultValue = null,
      onValueChange,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      locale = 'en-GB',
      formatValue,
      placeholder: placeholderProp,
      inputAriaLabel: inputAriaLabelProp,
      triggerAriaLabel: triggerAriaLabelProp,
      dialogAriaLabel: dialogAriaLabelProp,
      disabled = false,
      invalid = false,
      readOnly = false,
      pill = false,
      pickerProps,
      className,
      name,
      form,
      required = false,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enDatesDatePickerInput);
    const placeholder = placeholderProp ?? t('dates.datePickerInput.placeholder');
    const inputAriaLabel = inputAriaLabelProp ?? t('dates.datePickerInput.label');
    const triggerAriaLabel = triggerAriaLabelProp ?? t('dates.datePickerInput.chooseDate');
    const dialogAriaLabel = dialogAriaLabelProp ?? t('dates.datePickerInput.chooseDate');
    const dialogId = `orvain-datepickerinput-${useId()}-dialog`;
    const [value, commit, isControlled] = useControllableState<Date | null>({
      value: valueProp,
      defaultValue,
      onChange: onValueChange,
      name: 'DatePickerInput value',
    });
    const [open, setOpenState] = useControllableState({
      value: openProp,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: 'DatePickerInput open',
    });
    // Working selection inside the open popover — only Save commits it.
    const [draft, setDraft] = useState<Date | null>(value);

    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const dialogRef = useRef<HTMLDivElement>(null);
    const setTriggerRef = (el: HTMLButtonElement | null) => {
      triggerRef.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) (ref as MutableRefObject<HTMLButtonElement | null>).current = el;
    };
    const focusOut = useFocusOut(onBlur, rest);
    useFormReset(rootRef, form, () => {
      if (!isControlled) commit(defaultValue);
    });
    const { present: popoverPresent } = usePresence(open, dialogRef);
    // 8px under the field, start-aligned; above it when there is no room
    // below and more room above. Placed before paint and before the day takes
    // focus, so the browser never scrolls the page to reveal the dialog.
    useFloating({ open: popoverPresent, anchor: rootRef, floating: dialogRef, offset: 8 });

    const isInvalid = invalid || rest['aria-invalid'] === true || rest['aria-invalid'] === 'true';
    const canOpen = !disabled && !readOnly;

    const setOpen = (next: boolean, returnFocus = false) => {
      if (next && !canOpen) return;
      if (next) setDraft(value);
      setOpenState(next);
      if (!next && returnFocus) triggerRef.current?.focus();
    };


    // On open: reset the draft and move focus to the grid's tab stop
    // (selected day, else today, else the first selectable day). Only an
    // open resets it, so the value is read through a ref.
    const valueRef = useRef(value);
    valueRef.current = value;
    useEffect(() => {
      if (!open) return;
      setDraft(valueRef.current);
      const frame = requestAnimationFrame(() => {
        dialogRef.current
          ?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')
          ?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }, [open]);

    // Escape closes and returns focus to the trigger; a press outside closes
    // without committing and leaves focus where the press put it, or returns
    // it to the trigger when it landed on nothing focusable.
    useDismiss({
      open,
      ignore: [rootRef],
      onDismiss: (reason, event) => {
        if (reason === 'escape') {
          setOpen(false, true);
          return;
        }
        setOpen(false);
        const target = event.target as HTMLElement | null;
        if (!target?.closest?.('button, a[href], input, select, textarea, [tabindex]')) {
          requestAnimationFrame(() => triggerRef.current?.focus({ preventScroll: true }));
        }
      },
    });

    // aria-modal: keep Tab inside the dialog. The dialog isn't a control, so
    // the trap listens on it directly (as `trapFocus` in @orvain/utils does).
    useEffect(() => {
      const dialog = dialogRef.current;
      if (!popoverPresent || !dialog) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key !== 'Tab') return;
        const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (items.length === 0) return;
        const first = items[0]!;
        const last = items[items.length - 1]!;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      };
      dialog.addEventListener('keydown', onKeyDown);
      return () => dialog.removeEventListener('keydown', onKeyDown);
    }, [popoverPresent]);

    const initialMonth = value ?? pickerProps?.today ?? null;

    const displayValue = value
      ? formatValue
        ? formatValue(value)
        : new Intl.DateTimeFormat(locale, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          }).format(value)
      : '';

    return (
      <div
        ref={rootRef}
        className={clsx(
          styles.root,
          disabled && styles.disabled,
          readOnly && styles.readOnly,
          isInvalid && styles.invalid,
          pill && styles.pill,
          className,
        )}
        data-state={open ? 'open' : 'closed'}
        {...rest}
        {...focusOut}
      >
        <div className={styles.field}>
          <BareInput
            size={60}
            type="text"
            readOnly
            value={displayValue}
            placeholder={placeholder}
            aria-label={inputAriaLabel}
            aria-required={required || undefined}
            aria-invalid={isInvalid || undefined}
            aria-readonly={readOnly || undefined}
            disabled={disabled}
            onClick={() => setOpen(true)}
            // The text field is read-only, so it is a tab stop that opens the picker:
            // Enter, Space and ArrowDown do what a click does.
            onKeyDown={(event) => {
              if (!canOpen) return;
              if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
                event.preventDefault();
                setOpen(true);
              }
            }}
          />
          <FieldEdgeButton
            variant="inline"
            ref={setTriggerRef}
            className={styles.trigger}
            aria-label={triggerAriaLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? dialogId : undefined}
            aria-disabled={readOnly && !disabled ? true : undefined}
            disabled={disabled}
            onClick={() => setOpen(!open, open)}
          >
            <IconBase icon={iconCalendar} size={20} strokeWidth={1.5} aria-hidden="true" />
          </FieldEdgeButton>
        </div>

        <FormValue
          name={name}
          form={form}
          value={toISODate(value)}
          required={required}
          disabled={disabled}
          onFocusRequest={() => triggerRef.current?.focus()}
        />

        {popoverPresent && (
          <div
            ref={dialogRef}
            id={dialogId}
            role="dialog"
            aria-modal="true"
            aria-label={dialogAriaLabel}
            className={clsx(floatingClass, styles.popover)}
          >
            <DatePicker
              locale={locale}
              fixedWeeks
              {...(initialMonth ? { defaultMonth: initialMonth } : {})}
              {...pickerProps}
              value={draft}
              onValueChange={setDraft}
              onReset={() => setDraft(null)}
              onCancel={() => setOpen(false, true)}
              onSave={() => {
                commit(draft);
                setOpen(false, true);
              }}
            />
          </div>
        )}
      </div>
    );
  },
);

DatePickerInput.displayName = 'DatePickerInput';
