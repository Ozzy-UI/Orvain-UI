import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { radioStep, radioTabStop, reducedMotion } from '@orvain/utils';
import { rs } from './styles';

export interface RadioGroupOptions {
  /** The radios, in order. */
  values: readonly string[];
  value: string;
  onChange: (value: string, was: string) => void;
  /** Unavailable radios: skipped by the arrows, they shake and explain when pressed. */
  skip?: (value: string) => boolean;
  onBlocked?: (value: string) => void;
}

/** One card of a group of radio cards (`useRadioCards`). */
export interface RadioCardItem {
  name: string;
  value: string;
  checked: boolean;
  disabled: boolean;
  onSelect: () => void;
  /** Someone pressed the card while it is unavailable. */
  onBlocked: () => void;
  ref: (el: HTMLInputElement | null) => void;
}

/**
 * A group of radio cards: real radio inputs sharing one `name`, so the browser gives the group one tab stop and the
 * arrow keys move and select (skipping disabled ones). `item(value)` gives the props of each card; `focus(value)`
 * moves focus to one. The group element carries `role="radiogroup"`.
 */
export function useRadioCards({ value, onChange, skip = () => false, onBlocked }: Omit<RadioGroupOptions, 'values'>) {
  const name = useId();
  const els = useRef(new Map<string, HTMLInputElement>());
  const item = (v: string): RadioCardItem => ({
    name,
    value: v,
    checked: v === value,
    disabled: skip(v),
    onSelect: () => {
      if (v !== value && !skip(v)) onChange(v, value);
    },
    onBlocked: () => onBlocked?.(v),
    ref: (el) => {
      if (el) els.current.set(v, el);
      else els.current.delete(v);
    },
  });
  return { item, focus: (v: string) => els.current.get(v)?.focus() };
}

/** The props of one radio of a group. */
export interface RadioItemProps {
  role: 'radio';
  'aria-checked': boolean;
  'aria-disabled': true | undefined;
  tabIndex: number;
  'data-v': string;
  ref: (el: HTMLElement | null) => void;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
  onAnimationEnd: () => void;
}

/**
 * An APG radio group: one tab stop, the arrow keys move and select (wrapping, skipping unavailable ones),
 * Space selects. `item(value)` gives the props of each radio; the group element carries `role="radiogroup"`.
 */
export function useRadioGroup({ values, value, onChange, skip = () => false, onBlocked }: RadioGroupOptions) {
  const els = useRef(new Map<string, HTMLElement>());
  const tab = radioTabStop(values, value, skip);
  const pick = (v: string) => {
    if (skip(v)) {
      const el = els.current.get(v);
      if (el) {
        el.classList.remove(...rs.nudge!.split(" "));
        void el.offsetWidth;
        el.classList.add(...rs.nudge!.split(" "));
      }
      onBlocked?.(v);
      return;
    }
    if (v !== value) onChange(v, value);
  };
  const item = (v: string): RadioItemProps => ({
    role: 'radio',
    'aria-checked': v === value,
    'aria-disabled': skip(v) ? true : undefined,
    tabIndex: v === tab ? 0 : -1,
    'data-v': v,
    ref: (el: HTMLElement | null) => {
      if (el) els.current.set(v, el);
      else els.current.delete(v);
    },
    onClick: () => pick(v),
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === ' ') {
        e.preventDefault();
        pick(v);
        return;
      }
      const next = radioStep(values, v, e.key, skip);
      if (next === undefined) return;
      e.preventDefault();
      els.current.get(next)?.focus();
      pick(next);
    },
    onAnimationEnd: () => els.current.get(v)?.classList.remove(...rs.nudge!.split(" ")),
  });
  return { item, focus: (v: string) => els.current.get(v)?.focus() };
}

/** A baseline and a draft: `dirty` counts the groups that differ; `commit` makes the draft the baseline. */
export function useDraft<T extends Record<string, string>>(initial: T) {
  const [base, setBase] = useState<T>(initial);
  const [draft, setDraft] = useState<T>(initial);
  const dirty = Object.keys(base).filter((k) => base[k] !== draft[k]).length;
  return {
    draft,
    base,
    dirty,
    set: (key: keyof T & string, value: string) => setDraft((d) => ({ ...d, [key]: value })),
    commit: () => setBase(draft),
    revert: () => setDraft(base),
  };
}

/** `run()` puts a button in its "done" look for a moment (1.5 s), then back to rest. */
export function useConfirm(ms = 1500) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const run = useCallback(
    (after?: () => void) => {
      setDone(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => {
          setDone(false);
          after?.();
        },
        reducedMotion() ? 400 : ms,
      );
    },
    [ms],
  );
  return { done, run };
}
