import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react';
import { PROGRESS_HOLD } from '@orvain/utils';

/** A button that repeats while it is held: pointer down fires once, then after a delay every interval; a keyboard click fires once. Spread the result on the button. */
export function useProgressHold(fire: () => void, disabled = false) {
  const latest = useRef({ fire, disabled });
  useEffect(() => {
    latest.current = { fire, disabled };
  });
  const delay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const every = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const stop = () => {
    clearTimeout(delay.current);
    clearInterval(every.current);
  };
  useEffect(() => stop, []);
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (latest.current.disabled || e.button) return;
      latest.current.fire();
      delay.current = setTimeout(() => {
        every.current = setInterval(() => {
          if (latest.current.disabled) stop();
          else latest.current.fire();
        }, PROGRESS_HOLD.every);
      }, PROGRESS_HOLD.delay);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: (e: MouseEvent<HTMLElement>) => {
      if (e.detail === 0 && !latest.current.disabled) latest.current.fire();
    },
  };
}
