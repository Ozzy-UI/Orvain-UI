import { onBeforeUnmount, ref } from 'vue';
import type { IconSource } from '@orvain/icons';
import { choiceOn, reducedMotion, type ChoiceItem } from '@orvain/utils';

/** A polite live region's text and the function that speaks into it. */
export function useAnnounce() {
  const text = ref('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));
  const say = (message: string) => {
    if (!message) return;
    text.value = '';
    clearTimeout(timer);
    timer = setTimeout(() => (text.value = message), 30);
  };
  return { text, say };
}

/** "Saving…" then "Saved": call `touch()` after a change. */
export function useSaved() {
  const saving = ref(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));
  const touch = () => {
    saving.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (saving.value = false), reducedMotion() ? 200 : 700);
  };
  return { saving, touch };
}

/** Timeouts that are cleared when the block goes away. */
export function useTimers() {
  const timers: ReturnType<typeof setTimeout>[] = [];
  onBeforeUnmount(() => timers.forEach(clearTimeout));
  return {
    later(fn: () => void, ms: number) {
      timers.push(setTimeout(fn, ms));
    },
    clear() {
      timers.splice(0).forEach(clearTimeout);
    },
  };
}

/** The state of a set of choice cards: ticked by key; read-only cards are always on, disabled ones never. */
export function useChoices(items: () => readonly ChoiceItem<IconSource>[]) {
  const on = ref<Record<string, boolean>>(Object.fromEntries(items().map((i) => [i.key, choiceOn(i, !!i.checked)])));
  const isOn = (i: ChoiceItem<IconSource>) => choiceOn(i, !!on.value[i.key]);
  const count = () => items().filter(isOn).length;
  return { on, isOn, count };
}
