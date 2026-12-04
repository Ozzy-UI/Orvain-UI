import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { IconSource } from '@orvain/icons';
import { ariaChecked, choiceOn, reducedMotion, type CheckMark, type ChoiceItem } from '@orvain/utils';

/** A polite live region and the function that speaks into it. */
export function useAnnounce(): { say: (message: string) => void; text: string } {
  const [text, setText] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = useCallback((message: string) => {
    if (!message) return;
    setText('');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setText(message), 30);
  }, []);
  return { say, text };
}

/** The props of an element that behaves as an APG checkbox: click and Space toggle. */
export function checkboxEvents(act: (event: MouseEvent | KeyboardEvent) => void) {
  return {
    onClick: (e: MouseEvent) => act(e),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== ' ' || e.target !== e.currentTarget) return;
      e.preventDefault();
      act(e);
    },
  };
}

/** "Saving…" then "Saved": call `touch()` after a change. */
export function useSaved(): { saving: boolean; touch: () => void } {
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const touch = useCallback(() => {
    setSaving(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setSaving(false), reducedMotion() ? 200 : 700);
  }, []);
  return { saving, touch };
}

/** Unique ids for a row's label and description. */
export function useRowIds(): { label: string; desc: string } {
  const id = useId();
  return { label: `${id}l`, desc: `${id}d` };
}

export const checkedProps = (mark: CheckMark, flags: { readOnly?: boolean | undefined; disabled?: boolean | undefined; keepFocus?: boolean | undefined } = {}) => ({
  role: 'checkbox' as const,
  'aria-checked': ariaChecked(mark),
  'aria-readonly': flags.readOnly || undefined,
  'aria-disabled': flags.disabled || undefined,
  tabIndex: flags.disabled && !flags.keepFocus ? -1 : 0,
});

/** The props of the decorative Checkbox that draws a row's mark: the same mark and flags as `checkedProps`. */
export const markProps = (mark: CheckMark, flags: { readOnly?: boolean | undefined; disabled?: boolean | undefined } = {}) => ({
  checked: mark === true,
  indeterminate: mark === 'mixed',
  readOnly: !!flags.readOnly,
  disabled: !!flags.disabled,
});

/** The state of a set of choice cards: ticked by key; read-only cards are always on, disabled ones never. */
export function useChoices(items: readonly ChoiceItem<IconSource>[]) {
  const [on, setOn] = useState<Record<string, boolean>>(() => Object.fromEntries(items.map((i) => [i.key, choiceOn(i, !!i.checked)])));
  const isOn = (i: ChoiceItem<IconSource>) => choiceOn(i, !!on[i.key]);
  const count = items.filter(isOn).length;
  const flip = (key: string) => setOn((o) => ({ ...o, [key]: !o[key] }));
  return { on, setOn, isOn, count, flip };
}
