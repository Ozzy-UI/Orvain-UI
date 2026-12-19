import { onBeforeUnmount, ref } from 'vue';
import { AUTH_RESEND_SECS, authCountdown, taReducedMotion } from '@orvain/utils';
const DWELL_250_MS = 250;

/** A resend clock: counts `secs` down once a second; `left` is 0 when the wait is over. `restart` starts it again. */
export function useResend(secs = AUTH_RESEND_SECS) {
  const left = ref(secs);
  let stop: (() => void) | null = null;
  const restart = () => {
    stop?.();
    stop = authCountdown(
      secs,
      (n) => {
        left.value = n;
      },
      () => {
        left.value = 0;
      },
    );
  };
  restart();
  onBeforeUnmount(() => stop?.());
  return { left, restart };
}

/** A demo wait, shortened under reduced motion. */
export const useWait = () => (ms: number) => new Promise<void>((r) => setTimeout(r, taReducedMotion() ? Math.min(ms, DWELL_250_MS) : ms));
