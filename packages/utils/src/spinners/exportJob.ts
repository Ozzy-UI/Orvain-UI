import { quarterCrossed } from './format';
import { JobStore, type JobSay, type JobTicker } from './store';

export type ExportStatus = 'run' | 'confirm' | 'draining' | 'done' | 'stop';

export interface ExportJobState {
  status: ExportStatus;
  /** Progress, 0 to 1. */
  p: number;
  elapsed: number;
  say: JobSay | null;
}

export interface ExportJobOptions {
  /** How long the export takes (default 14000). */
  durationMs?: number;
  /** How long the fill takes to drain back after Stop (default 700; 0 for reduced motion). */
  drainMs?: number;
}

/** One export with a number to watch: cancel asks once in place, stop drains, finishing says it is ready. */
export class ExportJob extends JobStore<ExportJobState> implements JobTicker {
  readonly durationMs: number;
  private readonly drainMs: number;
  private drained = 0;
  private quarter = 0;
  private sayId = 0;

  constructor(options: ExportJobOptions = {}) {
    super({ status: 'run', p: 0, elapsed: 0, say: null });
    this.durationMs = options.durationMs ?? 14000;
    this.drainMs = options.drainMs ?? 700;
  }

  tick(dt: number): void {
    const s = this.get();
    if (s.status === 'draining') {
      this.drained += dt;
      if (this.drained >= this.drainMs) this.set({ ...s, status: 'stop', say: { id: ++this.sayId, key: 'stopped' } });
      return;
    }
    if (s.status !== 'run' && s.status !== 'confirm') return;
    const elapsed = s.elapsed + dt;
    const p = Math.min(1, s.p + dt / this.durationMs);
    let say = s.say;
    const q = quarterCrossed(s.p, p);
    if (q !== null && q / 25 > this.quarter) {
      this.quarter = q / 25;
      say = { id: ++this.sayId, key: 'quarter', n: q };
    }
    if (p >= 1) {
      this.set({ status: 'done', p: 1, elapsed, say: { id: ++this.sayId, key: 'ready' } });
      return;
    }
    this.set({ ...s, p, elapsed, say });
  }

  /** Cancel export was pressed: ask once. */
  askStop(): void {
    const s = this.get();
    if (s.status === 'run') this.set({ ...s, status: 'confirm' });
  }

  /** Keep exporting (or Escape). */
  keep(): void {
    const s = this.get();
    if (s.status === 'confirm') this.set({ ...s, status: 'run' });
  }

  /** Stop export: the fill drains, then the card says what happened. */
  stop(): void {
    const s = this.get();
    if (s.status !== 'confirm') return;
    this.drained = 0;
    if (this.drainMs <= 0) this.set({ ...s, status: 'stop', say: { id: ++this.sayId, key: 'stopped' } });
    else this.set({ ...s, status: 'draining' });
  }

  /** The whole number shown, 0 to 100. */
  percent(): number {
    return Math.floor(this.get().p * 100);
  }
}
