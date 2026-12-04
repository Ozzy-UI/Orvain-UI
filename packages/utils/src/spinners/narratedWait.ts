import { JobStore, type JobTicker } from './store';

export interface NarratedWaitOptions {
  /** Number of stages the message walks through (default 3). */
  stages?: number;
  /** Milliseconds per stage (default 2600). */
  stageMs?: number;
  /** When the wait ends (default 7800). */
  totalMs?: number;
  /** The wait ends in failure instead of success. */
  fail?: boolean;
}

export type WaitStatus = 'run' | 'done' | 'fail';

export interface NarratedWaitState {
  status: WaitStatus;
  /** Milliseconds elapsed. */
  elapsed: number;
  /** The stage the message is on (0-based). */
  stage: number;
  /** Folded into the slim background row. */
  folded: boolean;
}

/** A wait whose message rolls on from stage to stage, with an elapsed clock and a fold-away row. */
export class NarratedWait extends JobStore<NarratedWaitState> implements JobTicker {
  readonly stages: number;
  private readonly stageMs: number;
  private readonly totalMs: number;
  private fail: boolean;

  constructor(options: NarratedWaitOptions = {}) {
    super({ status: 'run', elapsed: 0, stage: 0, folded: false });
    this.stages = options.stages ?? 3;
    this.stageMs = options.stageMs ?? 2600;
    this.totalMs = options.totalMs ?? 7800;
    this.fail = options.fail ?? false;
  }

  tick(dt: number): void {
    const s = this.get();
    if (s.status !== 'run') return;
    const elapsed = s.elapsed + dt;
    const stage = Math.min(this.stages - 1, Math.floor(elapsed / this.stageMs));
    const status: WaitStatus = elapsed >= this.totalMs ? (this.fail ? 'fail' : 'done') : 'run';
    this.set({ ...s, elapsed, stage, status });
  }

  fold(folded: boolean): void {
    this.set({ ...this.get(), folded });
  }

  /** Try again: runs once more and succeeds. */
  retry(): void {
    this.fail = false;
    this.set({ status: 'run', elapsed: 0, stage: 0, folded: this.get().folded });
  }
}
