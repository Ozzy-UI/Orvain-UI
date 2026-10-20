/**
 * Native-form plumbing shared by the picker fields (Select, Combobox, TagInput,
 * OtpInput, DatePickerInput…), whose value lives in component state rather
 * than in a native control.
 */

/**
 * True when a `focusout` on `root` moves focus outside it (or nowhere), i.e.
 * the whole widget lost focus. Moving between the widget's own parts (input →
 * chevron, cell → cell, field → its popover) returns false.
 */
export function focusLeftWidget(event: Pick<FocusEvent, 'relatedTarget'>, root: Element): boolean {
  const next = event.relatedTarget;
  return !(next instanceof Node && root.contains(next));
}

/**
 * Reports focus leaving a whole widget, once per visit, with the `FocusEvent`
 * that took it away. Three ways focus leaves without a plain focusout to an
 * outside element are covered:
 *  - a press on a non-focusable part (an option row, a cell's padding) first
 *    blurs to nowhere, then the widget refocuses its control in the click
 *    handler: a focusout to nowhere is checked once the press is over;
 *  - focus to nowhere for other reasons (window switch): checked on the next
 *    task, and only reported if focus is really gone from the widget;
 *  - the focused part is removed (a popover closing on an outside press):
 *    browsers fire no focusout then, so while the widget has focus a
 *    document-level focusin / pointerdown outside it reports the leave.
 *
 * Bind `focusIn`, `focusOut` and `pointerDown` (capture) on the root and call
 * `dispose` on unmount.
 */
export function createFocusOut(onLeave: (event: FocusEvent) => void) {
  let root: Element | null = null;
  let inside = false;
  let pressing = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const doc = () => root?.ownerDocument;
  const focusIsInside = () => {
    const active = doc()?.activeElement;
    return !!root && !!active && root.contains(active);
  };
  const detach = () => {
    const d = doc();
    d?.removeEventListener('focusin', onDocFocusIn, true);
    d?.removeEventListener('pointerdown', onDocPointerDown, true);
  };
  const leave = (event: FocusEvent) => {
    if (!inside) return;
    inside = false;
    clearTimeout(timer);
    detach();
    onLeave(event);
  };
  /** Report the leave on the next task unless focus is back inside. */
  const settle = (event: FocusEvent) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (pressing) return;
      if (!focusIsInside()) leave(event);
    }, 0);
  };
  function onDocFocusIn(event: FocusEvent) {
    if (root && event.target instanceof Node && !root.contains(event.target)) leave(event);
  }
  function onDocPointerDown(event: PointerEvent) {
    if (!root || (event.target instanceof Node && root.contains(event.target))) return;
    settle(new FocusEvent('blur', { relatedTarget: null }));
  }

  return {
    focusIn(el: Element) {
      root = el;
      if (inside) return;
      inside = true;
      const d = el.ownerDocument;
      d.addEventListener('focusin', onDocFocusIn, true);
      d.addEventListener('pointerdown', onDocPointerDown, true);
    },
    focusOut(event: FocusEvent, el: Element) {
      root = el;
      if (!focusLeftWidget(event, el)) return;
      if (event.relatedTarget == null) settle(event);
      else leave(event);
    },
    pointerDown(el: Element) {
      root = el;
      if (pressing) return;
      pressing = true;
      const d = el.ownerDocument;
      const end = () => {
        d.removeEventListener('pointerup', end, true);
        d.removeEventListener('pointercancel', end, true);
        // After the click that follows pointerup has run its handlers.
        setTimeout(() => {
          pressing = false;
          if (inside && !focusIsInside()) leave(new FocusEvent('blur', { relatedTarget: null }));
        }, 0);
      };
      d.addEventListener('pointerup', end, true);
      d.addEventListener('pointercancel', end, true);
    },
    dispose() {
      clearTimeout(timer);
      detach();
      inside = false;
    },
  };
}

/**
 * The form a widget belongs to: the one its `form` attribute names, else its
 * nearest ancestor `<form>`, as for a native control.
 */
export function ownerForm(el: Element, formId?: string | null): HTMLFormElement | null {
  if (formId) {
    const named = el.ownerDocument.getElementById(formId);
    return named instanceof HTMLFormElement ? named : null;
  }
  return el.closest('form');
}

/**
 * Listens for `reset` on the widget's form, so `form.reset()` can return an
 * uncontrolled picker to its default value like a native input. Returns the
 * cleanup.
 */
export function onFormReset(el: Element, formId: string | null | undefined, handler: () => void): () => void {
  const form = ownerForm(el, formId);
  if (!form) return () => {};
  form.addEventListener('reset', handler);
  return () => form.removeEventListener('reset', handler);
}

/**
 * The strings a picker submits: a single value always submits (an empty
 * string when nothing is picked, as a native `<input>` does); a list submits
 * one entry per item and nothing when empty, as `<select multiple>` does.
 */
export function formEntries(value: string | readonly string[] | null | undefined): string[] {
  if (value == null) return [''];
  return typeof value === 'string' ? [value] : [...value];
}

/** Whether a picker value counts as filled for `required`. */
export function formValueFilled(value: string | readonly string[] | null | undefined): boolean {
  return formEntries(value).some((v) => v !== '');
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/** A date as the `yyyy-mm-dd` string an `<input type="date">` submits (local calendar day). */
export function toISODate(date: Date | null | undefined): string {
  if (!date || Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** A time as the 24-hour `HH:mm` / `HH:mm:ss` string an `<input type="time">` submits. */
export function toISOTime(hours: number, minutes: number, seconds?: number): string {
  const hm = `${pad2(hours)}:${pad2(minutes)}`;
  return seconds === undefined ? hm : `${hm}:${pad2(seconds)}`;
}

/** Same items in the same order (a reset that changes nothing reports nothing). */
export function sameList<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((v, i) => Object.is(v, b[i]));
}
