/**
 * The smallest external store the spinner and progress blocks run on: a state
 * that is replaced (never mutated) and a subscription, so React reads it with
 * `useSyncExternalStore` and Vue with a shallow ref. No DOM, no framework.
 */
export class JobStore<S> {
  private current: S;
  private readonly listeners = new Set<() => void>();

  constructor(initial: S) {
    this.current = initial;
  }

  /** The latest state. */
  readonly get = (): S => this.current;

  /** Calls `listener` after every change; returns the unsubscribe. */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  protected set(next: S): void {
    this.current = next;
    this.listeners.forEach((fn) => fn());
  }
}

/** A message for a polite live region: a new `id` means "say it again". */
export interface JobSay {
  id: number;
  key: string;
  n?: number | undefined;
}

/** Anything the job clock can drive. */
export interface JobTicker {
  tick(dtMs: number): void;
}
