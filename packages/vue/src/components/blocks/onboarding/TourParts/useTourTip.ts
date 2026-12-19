import { onBeforeUnmount, shallowRef } from 'vue';

/** A tip waiting on a control: its words, its shortcut and the control it hangs from. */
export interface TourTipState {
  text: string;
  /** The shortcut shown after the words. */
  kc?: string | undefined;
  target: HTMLElement;
  /** `right` for a control in a vertical tab list, else above. */
  side: 'top' | 'right';
}

const HOVER_MS = 500;
const FOCUS_MS = 350;

/**
 * The one tip hook of the tour blocks: controls marked `data-tip` (and `data-kc`) show a tip after a pause
 * (hover 500ms, keyboard focus 350ms); a press, blur, leave or Escape hides it. Placement is the TourTip's
 * (useFloating). Bind `tipProps` on the stage (`v-bind="tipProps"`).
 */
export function useTourTip() {
  const tip = shallowRef<TourTipState | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cur: HTMLElement | null = null;
  const hide = () => {
    clearTimeout(timer);
    cur = null;
    tip.value = null;
  };
  onBeforeUnmount(() => clearTimeout(timer));
  const show = (b: HTMLElement, delay: number) => {
    hide();
    cur = b;
    timer = setTimeout(() => {
      if (cur !== b || !b.isConnected) return;
      const side = b.closest('[role="tablist"][aria-orientation="vertical"]') ? 'right' : 'top';
      tip.value = { text: b.dataset.tip ?? '', kc: b.dataset.kc, target: b, side };
    }, delay);
  };
  const find = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-tip]') : null);
  const tipProps = {
    onPointerover: (e: Event) => {
      const b = find(e.target);
      if (b && b !== cur) show(b, HOVER_MS);
      else if (!b && cur) hide();
    },
    onPointerleave: hide,
    onPointerdownCapture: hide,
    onFocusin: (e: Event) => {
      const b = find(e.target);
      if (b && b.matches(':focus-visible')) show(b, FOCUS_MS);
      else hide();
    },
    onFocusout: hide,
    onKeydownCapture: (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    },
  };
  return { tip, hideTip: hide, tipProps };
}
