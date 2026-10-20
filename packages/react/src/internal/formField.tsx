import { useEffect, useRef, useState, type FocusEvent as ReactFocusEvent, type HTMLAttributes, type PointerEvent, type RefObject } from 'react';
import { createFocusOut, formEntries, formValueFilled, onFormReset } from '@orvain/utils';
import styles from '@orvain/styles/internal/FormValue.module.css';

/** Native-form props shared by the picker fields. */
export interface FormAssociatedProps {
  /** Id of the `<form>` the field belongs to when it isn't inside it (native `form` attribute). */
  form?: string | undefined;
  /**
   * Fires once when focus leaves the whole field (not when it moves between
   * the field's own parts, such as input → chevron or into its popover),
   * with the native `FocusEvent`. Pass react-hook-form's `field.onBlur`
   * (`Controller`) for touched state.
   */
  onBlur?: ((event: FocusEvent) => void) | undefined;
}

/**
 * Root handlers that report focus leaving the whole widget once (see
 * `createFocusOut`). Spread them on the root: React's `onFocus` / `onBlur`
 * bubble (they listen to `focusin` / `focusout`), so one handler covers every
 * focusable part.
 */
export function useFocusOut(
  onBlur: ((event: FocusEvent) => void) | undefined,
  /** The root's own handlers from the consumer's props, kept alongside. */
  own: Pick<HTMLAttributes<HTMLElement>, 'onFocus' | 'onPointerDownCapture'> = {},
) {
  const latest = useRef(onBlur);
  latest.current = onBlur;
  const [tracker] = useState(() => createFocusOut((event) => latest.current?.(event)));
  useEffect(() => () => tracker.dispose(), [tracker]);
  return {
    onFocus: (event: ReactFocusEvent<HTMLElement>) => {
      own.onFocus?.(event);
      tracker.focusIn(event.currentTarget);
    },
    onBlur: (event: ReactFocusEvent<HTMLElement>) => tracker.focusOut(event.nativeEvent, event.currentTarget),
    onPointerDownCapture: (event: PointerEvent<HTMLElement>) => {
      own.onPointerDownCapture?.(event);
      tracker.pointerDown(event.currentTarget);
    },
  };
}

/**
 * Calls `onReset` when the widget's form is reset (`form.reset()` or a
 * `type="reset"` button). Components pass a handler that restores the
 * uncontrolled default; a controlled field leaves it to its parent.
 */
export function useFormReset(
  rootRef: RefObject<Element | null>,
  formId: string | undefined,
  onReset: () => void,
) {
  const latest = useRef(onReset);
  latest.current = onReset;
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return undefined;
    return onFormReset(el, formId, () => latest.current());
  }, [rootRef, formId]);
}

export interface FormValueProps {
  /** Field name; without it nothing is submitted. */
  name?: string | undefined;
  form?: string | undefined;
  /** A string submits one entry (also when empty); a list submits one entry per item. */
  value: string | readonly string[] | null | undefined;
  required?: boolean | undefined;
  /** Whether `required` is met; defaults to "has a non-empty entry". */
  complete?: boolean | undefined;
  /** A disabled field submits nothing and skips validation, like a native control. */
  disabled?: boolean | undefined;
  /** Where the browser's "please fill in this field" focus should land. */
  onFocusRequest?: (() => void) | undefined;
}

/**
 * The native side of a picker: hidden inputs that carry its value into
 * `FormData` / a native submit, and, when `required`, a validation proxy.
 *
 * `type="hidden"` inputs never take part in constraint validation, so the
 * proxy is a real (empty or filled) text input with `required`. It is
 * transparent, 1px and out of flow (absolutely positioned at its static
 * spot, which is where it's rendered: right after the field box), so the
 * browser's validation bubble points at the field. It can't be `display:
 * none`, `visibility: hidden` or `readOnly`: browsers then skip it or refuse
 * to submit without showing anything. When the browser focuses it to report
 * the error, focus moves on to the field's own control. The same technique
 * as react-select's required input; it works in every evergreen browser and
 * keeps `form.checkValidity()` / `:invalid` / `reportValidity()` truthful.
 */
export function FormValue({ name, form, value, required, complete, disabled, onFocusRequest }: FormValueProps) {
  return (
    <>
      {name != null &&
        formEntries(value).map((entry, i) => (
          <input key={`${i}:${entry}`} type="hidden" name={name} form={form} value={entry} disabled={disabled} />
        ))}
      {required && (
        <input
          className={styles.validityProxy}
          form={form}
          value={(complete ?? formValueFilled(value)) ? 'filled' : ''}
          onChange={() => {}}
          required
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          autoComplete="off"
          onFocus={onFocusRequest}
        />
      )}
    </>
  );
}
