import { useEffect, useRef, useState } from 'react';
import { useLatest } from '../../../../internal/useLatest';

/** A number that follows `value` at most once per `ms` (always at once for 0 and 100), so a rolling percent settles instead of spinning on every step. */
export function useThrottledNumber(value: number, ms = 280): number {
  const [shown, setShown] = useState(value);
  const latest = useLatest(value);
  const last = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (value <= 0 || value >= 100) {
      clearTimeout(timer.current);
      timer.current = undefined;
      last.current = performance.now();
      setShown(value);
      return;
    }
    if (timer.current) return;
    const wait = Math.max(0, ms - (performance.now() - last.current));
    timer.current = setTimeout(() => {
      timer.current = undefined;
      last.current = performance.now();
      setShown(latest.current);
    }, wait);
  }, [value, ms, latest]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return shown;
}
