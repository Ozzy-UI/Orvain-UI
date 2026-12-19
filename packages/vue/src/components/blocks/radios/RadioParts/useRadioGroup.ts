import { computed, onBeforeUnmount, ref, useId } from 'vue';
import { radioStep, radioTabStop, reducedMotion } from '@orvain/utils';
import { rs } from './styles';

export interface RadioGroupOptions {
  /** The radios, in order. */
  values: () => readonly string[];
  value: () => string;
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
  const els = new Map<string, HTMLInputElement>();
  const item = (v: string): RadioCardItem => ({
    name,
    value: v,
    checked: v === value(),
    disabled: skip(v),
    onSelect: () => {
      if (v !== value() && !skip(v)) onChange(v, value());
    },
    onBlocked: () => onBlocked?.(v),
    ref: (el) => {
      if (el) els.set(v, el);
      else els.delete(v);
    },
  });
  return { item, focus: (v: string) => els.get(v)?.focus() };
}

/** The attributes of one radio of a group (bind with `v-bind`). */
export interface RadioItemProps {
  role: 'radio';
  'aria-checked': boolean;
  'aria-disabled': true | undefined;
  tabindex: number;
  'data-v': string;
  ref: (el: unknown) => void;
  onClick: () => void;
  onKeydown: (e: KeyboardEvent) => void;
  onAnimationend: () => void;
}

/**
 * An APG radio group: one tab stop, the arrow keys move and select (wrapping, skipping unavailable ones), Space
 * selects. `item(value)` gives the attributes of each radio; the group element carries `role="radiogroup"`.
 */
export function useRadioGroup({ values, value, onChange, skip = () => false, onBlocked }: RadioGroupOptions) {
  const els = new Map<string, HTMLElement>();
  const pick = (v: string) => {
    if (skip(v)) {
      const el = els.get(v);
      if (el) {
        el.classList.remove(...rs.nudge!.split(" "));
        void el.offsetWidth;
        el.classList.add(...rs.nudge!.split(" "));
      }
      onBlocked?.(v);
      return;
    }
    if (v !== value()) onChange(v, value());
  };
  const item = (v: string): RadioItemProps => ({
    role: 'radio',
    'aria-checked': v === value(),
    'aria-disabled': skip(v) ? true : undefined,
    tabindex: v === radioTabStop(values(), value(), skip) ? 0 : -1,
    'data-v': v,
    ref: (el: unknown) => {
      // a component (an AvatarButton) gives its instance: keep its root element
      const node = (el as { $el?: unknown } | null)?.$el ?? el;
      if (node) els.set(v, node as HTMLElement);
      else els.delete(v);
    },
    onClick: () => pick(v),
    onKeydown: (e: KeyboardEvent) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === ' ') {
        e.preventDefault();
        pick(v);
        return;
      }
      const next = radioStep(values(), v, e.key, skip);
      if (next === undefined) return;
      e.preventDefault();
      els.get(next)?.focus();
      pick(next);
    },
    onAnimationend: () => els.get(v)?.classList.remove(...rs.nudge!.split(" ")),
  });
  return { item, focus: (v: string) => els.get(v)?.focus() };
}

/** A baseline and a draft: `dirty` counts the groups that differ; `commit` makes the draft the baseline. */
export function useDraft<T extends Record<string, string>>(initial: T) {
  const base = ref<T>({ ...initial }) as { value: T };
  const draft = ref<T>({ ...initial }) as { value: T };
  const dirty = computed(() => Object.keys(base.value).filter((k) => base.value[k] !== draft.value[k]).length);
  return {
    draft,
    base,
    dirty,
    set: (key: keyof T & string, value: string) => {
      draft.value = { ...draft.value, [key]: value };
    },
    commit: () => {
      base.value = { ...draft.value };
    },
    revert: () => {
      draft.value = { ...base.value };
    },
  };
}

/** `run()` puts a button in its "done" look for a moment (1.5 s), then back to rest. */
export function useConfirm(ms = 1500) {
  const done = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));
  return {
    done,
    run(after?: () => void) {
      done.value = true;
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          done.value = false;
          after?.();
        },
        reducedMotion() ? 400 : ms,
      );
    },
  };
}
