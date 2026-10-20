import { useCallback, useRef, useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * Noon (local) on today's UTC calendar date. The server and the hydrating
 * client derive the same calendar day from it regardless of their time zones,
 * so markup that depends on "today" matches during hydration.
 */
function hydrationSafeToday(): Date {
  const utc = new Date();
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), 12);
}

/**
 * Resolves "now" without reading the clock during server rendering or
 * hydration. Until the client clock is read, `now` is a hydration-safe
 * stand-in for today and `live` is false, so callers can hold back anything
 * that depends on the time of day. Client-only renders get the real clock on
 * the first pass. A `now` prop always wins and is treated as live.
 */
export function useNow(nowProp?: Date): { now: Date; live: boolean } {
  const clientNow = useRef<Date | null>(null);
  const serverNow = useRef<Date | null>(null);
  const getSnapshot = useCallback(() => (clientNow.current ??= new Date()), []);
  const getServerSnapshot = useCallback(() => (serverNow.current ??= hydrationSafeToday()), []);
  const resolved = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (nowProp) return { now: nowProp, live: true };
  return { now: resolved, live: resolved === clientNow.current };
}
