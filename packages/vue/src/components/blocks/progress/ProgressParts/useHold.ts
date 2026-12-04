import { onBeforeUnmount } from 'vue';
import { PROGRESS_HOLD } from '@orvain/utils';

/** A button that repeats while it is held: pointer down fires once, then after a delay every interval; a keyboard click fires once. Bind the result with `v-on`. */
export function useProgressHold(fire: () => void, disabled: () => boolean = () => false) {
  let delay: ReturnType<typeof setTimeout> | undefined;
  let every: ReturnType<typeof setInterval> | undefined;
  const stop = () => {
    clearTimeout(delay);
    clearInterval(every);
  };
  onBeforeUnmount(stop);
  return {
    pointerdown: (e: PointerEvent) => {
      if (disabled() || e.button) return;
      fire();
      delay = setTimeout(() => {
        every = setInterval(() => {
          if (disabled()) stop();
          else fire();
        }, PROGRESS_HOLD.every);
      }, PROGRESS_HOLD.delay);
    },
    pointerup: stop,
    pointerleave: stop,
    pointercancel: stop,
    click: (e: MouseEvent) => {
      if (e.detail === 0 && !disabled()) fire();
    },
  };
}
