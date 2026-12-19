/* ── The send simulation of the thread blocks ───────────────────────────────
   A message you send is `sending` for a beat, then it is sent; a block can be
   told to fail the first one (`fail-once`) so Retry can be seen. Plain
   TypeScript observed through `subscribe` / `getSnapshot` (React
   `useSyncExternalStore`, Vue a `shallowRef`). It builds no markup. */
import { TaStore } from '../textAreas/store';

/** How long a message stays `sending` before it settles (reduced motion keeps the same delay). */
export const SEND_SIM_MS = 700;

/** `ok`: every send arrives. `fail-once`: the first send is not sent until Retry. */
export type ThreadSendMode = 'ok' | 'fail-once';

/** The state of a message that is not sent yet. */
export type ThreadSendStatus = 'sending' | 'failed';

export type ThreadSendEvent = 'sent' | 'failed' | 'retrying';

export interface ThreadSendState {
  /** Message id to status; a message that is sent has no entry. */
  status: Readonly<Record<string, ThreadSendStatus>>;
}

export class ThreadSendSim extends TaStore<ThreadSendState> {
  private timers = new Map<string, ReturnType<typeof setTimeout>>();
  private failedOnce = false;

  constructor(private readonly mode: ThreadSendMode = 'ok', private readonly onEvent?: (event: ThreadSendEvent, id: string) => void, private readonly ms: number = SEND_SIM_MS) {
    super({ status: {} });
  }

  private put(id: string, status: ThreadSendStatus | undefined) {
    const next = { ...this.state.status };
    if (status) next[id] = status;
    else delete next[id];
    this.set({ status: next });
  }

  private settle(id: string) {
    clearTimeout(this.timers.get(id));
    this.timers.set(
      id,
      setTimeout(() => {
        this.timers.delete(id);
        if (this.mode === 'fail-once' && !this.failedOnce) {
          this.failedOnce = true;
          this.put(id, 'failed');
          this.onEvent?.('failed', id);
        } else {
          this.put(id, undefined);
          this.onEvent?.('sent', id);
        }
      }, this.ms),
    );
  }

  /** A message was sent: it is `sending` until it settles. */
  start(id: string) {
    this.put(id, 'sending');
    this.settle(id);
  }

  /** Retry on a failed message: `sending` again, then sent. */
  retry(id: string) {
    if (this.state.status[id] !== 'failed') return;
    this.put(id, 'sending');
    this.onEvent?.('retrying', id);
    this.settle(id);
  }

  statusOf(id: string): ThreadSendStatus | undefined {
    return this.state.status[id];
  }

  dispose() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }
}
