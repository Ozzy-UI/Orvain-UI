import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue';
import { taReducedMotion, motionMs } from '@orvain/utils';

/** Closes on a press outside the card and the thing that opened it; plays the exit first. */
export function useDismiss(getTrigger: () => HTMLElement | null, getAnchor: () => HTMLElement | null | undefined, getPop: () => HTMLElement | null, onClose: (refocus: boolean) => void) {
  const out = ref(false);
  let closed = false;
  const close = (refocus: boolean) => {
    if (closed) return;
    closed = true;
    const trigger = getTrigger();
    trigger?.removeAttribute('aria-activedescendant');
    if (refocus) trigger?.focus({ preventScroll: true });
    if (taReducedMotion()) onClose(refocus);
    else {
      out.value = true;
      setTimeout(() => onClose(refocus), motionMs(undefined, 'fast'));
    }
  };
  const down = (e: PointerEvent) => {
    const n = e.target as Node;
    if (getPop()?.contains(n) || getTrigger()?.contains(n) || getAnchor()?.contains(n)) return;
    close(false);
  };
  let id: ReturnType<typeof setTimeout>;
  onMounted(() => {
    id = setTimeout(() => document.addEventListener('pointerdown', down, true), 0);
  });
  onBeforeUnmount(() => {
    clearTimeout(id);
    document.removeEventListener('pointerdown', down, true);
  });
  return { out, close };
}

/** Where the highlight glides to: the active row of a scrolling list. */
export function glideTo(list: Ref<HTMLElement | null>, id: string, act: number, first: boolean): { y: number; h: number; snap: boolean } | null {
  const el = list.value?.querySelector<HTMLElement>(`[id="${id}-${act}"]`);
  const sc = list.value;
  if (!el || !sc) return null;
  if (el.offsetTop < sc.scrollTop) sc.scrollTop = el.offsetTop;
  else if (el.offsetTop + el.offsetHeight > sc.scrollTop + sc.clientHeight) sc.scrollTop = el.offsetTop + el.offsetHeight - sc.clientHeight;
  return { y: el.offsetTop, h: el.offsetHeight, snap: first || taReducedMotion() };
}

/** Runs `fn` now, or on the next frame when the list is not laid out yet (a phone sheet's Drawer opens just after). */
export function whenShown(list: Ref<HTMLElement | null>, fn: () => void) {
  if (list.value && !list.value.getClientRects().length && typeof requestAnimationFrame === 'function') requestAnimationFrame(fn);
  else fn();
}
