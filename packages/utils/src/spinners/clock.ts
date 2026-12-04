import type { JobTicker } from './store';

export interface JobClockOptions {
  /** Milliseconds between ticks (default 100): fills and digits move in steps, the blocks ease between them. */
  step?: number;
  /** Longest gap one tick may carry (default 250), so a hidden tab does not jump the job to its end. */
  max?: number;
  /** Return false to hold the job (off screen); time does not pass while it is held. */
  active?: () => boolean;
}

/**
 * Drives `target.tick(dt)` from `requestAnimationFrame` until the returned
 * function is called. Browser only: on the server it does nothing.
 */
export function startJobClock(target: JobTicker, options: JobClockOptions = {}): () => void {
  if (typeof requestAnimationFrame === 'undefined') return () => undefined;
  const step = options.step ?? 100;
  const max = options.max ?? 250;
  let frame = 0;
  let last = performance.now();
  let acc = 0;
  const run = (now: number) => {
    const dt = Math.min(max, now - last);
    last = now;
    if (!options.active || options.active()) {
      acc += dt;
      if (acc >= step) {
        target.tick(acc);
        acc = 0;
      }
    }
    frame = requestAnimationFrame(run);
  };
  frame = requestAnimationFrame(run);
  return () => cancelAnimationFrame(frame);
}
