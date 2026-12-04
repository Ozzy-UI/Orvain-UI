import { useEffect, useRef, type RefObject } from 'react';
import { MediaClock, type MediaClockState } from '@orvain/utils';

/**
 * Runs a media player's time while it plays (see `MediaClock`): `onTick`
 * every frame with the new time, `onEnd` at the end. A media element in
 * `element` follows the state, and its own time is read back while it plays.
 */
export function useMediaClock(
  state: MediaClockState,
  onTick: (time: number) => void,
  onEnd: () => void,
  element?: RefObject<HTMLMediaElement | null>,
): void {
  const latest = useRef({ state, onTick, onEnd });
  latest.current = { state, onTick, onEnd };
  useEffect(() => {
    const clock = new MediaClock({
      read: () => latest.current.state,
      element: () => element?.current ?? null,
      tick: (t) => {
        // The next frame reads the new time even before the parent re-renders.
        latest.current.state = { ...latest.current.state, time: t };
        latest.current.onTick(t);
      },
      end: () => latest.current.onEnd(),
    });
    clock.start();
    return () => clock.stop();
  }, [element]);
}
