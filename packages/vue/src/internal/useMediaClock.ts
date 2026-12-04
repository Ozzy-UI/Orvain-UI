import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import { MediaClock, type MediaClockState } from '@orvain/utils';

/**
 * Runs a media player's time while it plays (see `MediaClock`): `onTick`
 * every frame with the new time, `onEnd` at the end. A media element in
 * `element` follows the state, and its own time is read back while it plays.
 */
export function useMediaClock(
  read: () => MediaClockState,
  onTick: (time: number) => void,
  onEnd: () => void,
  element?: Ref<HTMLMediaElement | null | undefined>,
): void {
  let pending: number | null = null;
  const clock = new MediaClock({
    read: () => {
      const s = read();
      return pending === null ? s : { ...s, time: pending };
    },
    element: () => element?.value ?? null,
    tick: (t) => {
      pending = t;
      onTick(t);
      queueMicrotask(() => {
        pending = null;
      });
    },
    end: onEnd,
  });
  onMounted(() => clock.start());
  onBeforeUnmount(() => clock.stop());
}
