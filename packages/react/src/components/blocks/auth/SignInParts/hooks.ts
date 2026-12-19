import { useCallback, useEffect, useRef, useState } from 'react';
import { AUTH_RESEND_SECS, authCountdown, taReducedMotion } from '@orvain/utils';
const DWELL_250_MS = 250;
const T_MS = 600;

/** A resend clock: counts `secs` down once a second; `left` is 0 when the wait is over. `restart` starts it again. */
export function useResend(secs = AUTH_RESEND_SECS) {
  const [left, setLeft] = useState(secs);
  const [run, setRun] = useState(0);
  useEffect(() => authCountdown(secs, setLeft, () => setLeft(0)), [secs, run]);
  return { left, restart: useCallback(() => setRun((r) => r + 1), []) };
}

/** Said a moment after it is asked for, shortened under reduced motion. */
export const useWait = () => useCallback((ms: number) => new Promise<void>((r) => setTimeout(r, taReducedMotion() ? Math.min(ms, DWELL_250_MS) : ms)), []);

/** One timer that is cleared on unmount: for demo waits that end a step. */
export function useLater() {
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(t.current), []);
  return useCallback((fn: () => void, ms: number) => {
    clearTimeout(t.current);
    t.current = setTimeout(fn, taReducedMotion() ? Math.min(ms, T_MS) : ms);
  }, []);
}
