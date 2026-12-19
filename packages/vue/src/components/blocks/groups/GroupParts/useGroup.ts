import { onBeforeUnmount, onMounted, onUpdated, ref } from 'vue';
import { motionMs, prefersReducedMotion } from '@orvain/utils';
import { TOOLBAR_CONTROLS, useToolbarRoving } from '../../../../internal/useToolbarRoving';

/** A polite live region's message and counter, and the function that speaks into it. */
export function useAnnounce() {
  const message = ref('');
  const n = ref(0);
  const say = (m: string) => {
    message.value = m;
    n.value += 1;
  };
  return { message, n, say };
}

/** A tween of a number to `to` over ~420ms (instantly under reduced motion). */
export function useTween(onFrame: (n: number) => void) {
  let raf = 0;
  onBeforeUnmount(() => cancelAnimationFrame(raf));
  return (from: number, to: number, done?: () => void) => {
    cancelAnimationFrame(raf);
    const reduce =
      prefersReducedMotion();
    if (reduce) {
      onFrame(to);
      done?.();
      return;
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / motionMs(null, 'slower'));
      onFrame(from + (to - from) * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(step);
      else done?.();
    };
    raf = requestAnimationFrame(step);
  };
}

/** Toolbar (WAI-ARIA APG): one tab stop, the arrows move across every button, Home and End jump. */
export function useToolbar() {
  const el = ref<HTMLElement | null>(null);
  let stop: HTMLElement | null = null;
  const { onKeyDown } = useToolbarRoving(() => el.value);
  const apply = () => {
    const list = Array.from(el.value?.querySelectorAll<HTMLElement>(TOOLBAR_CONTROLS) ?? []);
    if (!stop || !list.includes(stop)) stop = list[0] ?? null;
    list.forEach((b) => {
      b.tabIndex = b === stop ? 0 : -1;
    });
  };
  onMounted(apply);
  onUpdated(apply);
  const onFocus = (e: FocusEvent) => {
    const t = e.target as HTMLElement;
    if (t.matches(TOOLBAR_CONTROLS)) {
      stop = t;
      apply();
    }
  };
  return {
    el,
    setEl: (node: unknown) => {
      el.value = node as HTMLElement | null;
    },
    onKeyDown,
    onFocus,
  };
}

