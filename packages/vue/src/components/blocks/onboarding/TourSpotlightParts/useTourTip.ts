import { onBeforeUnmount, ref } from 'vue';
import { placeTourTip } from '@orvain/utils';

/**
 * Tooltips for the controls that carry `data-tip` (and `data-kc` for the shortcut): they wait before showing
 * (longer for the pointer than for the keyboard), and sit above the control, flipped below it when there is
 * no room and shifted so none of the tip leaves the stage. Escape or a press hides them.
 */
export function useTourTip(stage: () => HTMLElement | null) {
  const tip = ref<{ text: string; kc: string | undefined; x: number; y: number; on: boolean } | null>(null);
  const tipEl = ref<HTMLElement | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cur: HTMLElement | null = null;
  const hide = () => {
    clearTimeout(timer);
    cur = null;
    tip.value = null;
  };
  onBeforeUnmount(() => clearTimeout(timer));
  const show = (target: HTMLElement, delay: number) => {
    hide();
    cur = target;
    timer = setTimeout(() => {
      if (cur !== target) return;
      tip.value = { text: target.dataset.tip ?? '', kc: target.dataset.kc, x: 0, y: 0, on: false };
      // Place it once it is in the DOM (its own size is needed).
      requestAnimationFrame(() => {
        const s = stage();
        const t = tipEl.value;
        if (!s || !t || cur !== target || !tip.value) return;
        const a = s.getBoundingClientRect();
        const r = target.getBoundingClientRect();
        const { x, y } = placeTourTip({ anchor: { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }, stage: { w: a.width, h: a.height }, tip: { w: t.offsetWidth, h: t.offsetHeight } });
        tip.value = { ...tip.value, x, y, on: true };
      });
    }, delay);
  };
  const find = (e: Event) => (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tip]') ?? null;
  return {
    tip,
    tipEl,
    onPointerOver: (e: Event) => {
      const b = find(e);
      if (b && b !== cur) show(b, 500);
      else if (!b && cur) hide();
    },
    onFocusIn: (e: Event) => {
      const b = find(e);
      if (b && b.matches(':focus-visible')) show(b, 350);
      else hide();
    },
    onFocusOut: hide,
    onPointerDown: hide,
    onKeyDownCapture: (e: KeyboardEvent) => { if (e.key === 'Escape') hide(); },
  };
}
