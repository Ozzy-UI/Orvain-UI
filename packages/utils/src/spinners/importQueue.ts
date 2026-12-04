import { clampNumber, formatJobCount, quarterCrossed } from './format';
import { JobStore, type JobSay, type JobTicker } from './store';

export interface QueueItemSpec {
  id: string;
  /** Its share of the whole job (the weights are normalised). */
  weight: number;
  /** How many there are. */
  total: number;
  /** Written after the total ("pages", "databases", "GB"). */
  unit: string;
  /** Decimals shown on counts (1 for 3.2 GB). */
  decimals?: number | undefined;
}

export type QueueStatus = 'run' | 'paused' | 'done' | 'stop';
export type QueueItemStatus = 'queued' | 'run' | 'done';

export interface QueueItemRun {
  /** Fraction done, 0 to 1. */
  f: number;
  status: QueueItemStatus;
}

export interface ImportQueueState {
  status: QueueStatus;
  /** Overall progress, 0 to 1. */
  p: number;
  /** Milliseconds the job has run. */
  elapsed: number;
  items: QueueItemRun[];
  say: JobSay | null;
}

export interface ImportQueueOptions {
  /** How long the whole job takes (default 15000). */
  durationMs?: number;
  /** Rows in the whole job (default 4812). */
  rows?: number;
}

/** An import of several items run one after another: pause, resume, cancel, finish. */
export class ImportQueue extends JobStore<ImportQueueState> implements JobTicker {
  readonly specs: readonly QueueItemSpec[];
  readonly durationMs: number;
  readonly rows: number;
  /** Where each item starts and how wide it is, as fractions of the whole job. */
  readonly spans: readonly { a: number; w: number }[];
  private quarter = 0;
  private sayId = 0;

  constructor(specs: readonly QueueItemSpec[], options: ImportQueueOptions = {}) {
    super({ status: 'run', p: 0, elapsed: 0, items: specs.map(() => ({ f: 0, status: 'queued' as const })), say: null });
    this.specs = specs;
    this.durationMs = options.durationMs ?? 15000;
    this.rows = options.rows ?? 4812;
    const sum = specs.reduce((n, s) => n + s.weight, 0) || 1;
    let a = 0;
    this.spans = specs.map((s) => {
      const span = { a, w: s.weight / sum };
      a += span.w;
      return span;
    });
  }

  private view(p: number, status: QueueStatus, elapsed: number, say: JobSay | null): ImportQueueState {
    const items = this.spans.map((sp) => {
      const f = clampNumber((p - sp.a) / sp.w, 0, 1);
      return { f, status: f >= 1 ? ('done' as const) : f > 0 ? ('run' as const) : ('queued' as const) };
    });
    return { status, p, elapsed, items, say };
  }

  tick(dt: number): void {
    const s = this.get();
    if (s.status !== 'run') return;
    const elapsed = s.elapsed + dt;
    const p = Math.min(1, s.p + dt / this.durationMs);
    let say = s.say;
    const q = quarterCrossed(s.p, p);
    if (q !== null && q / 25 > this.quarter) {
      this.quarter = q / 25;
      say = { id: ++this.sayId, key: 'quarter', n: q };
    }
    if (p >= 1) {
      this.set(this.view(1, 'done', elapsed, { id: ++this.sayId, key: 'done', n: this.rows }));
      return;
    }
    this.set(this.view(p, 'run', elapsed, say));
  }

  pause(): void {
    const s = this.get();
    if (s.status === 'run') this.set({ ...s, status: 'paused', say: { id: ++this.sayId, key: 'paused' } });
  }

  resume(): void {
    const s = this.get();
    if (s.status === 'paused') this.set({ ...s, status: 'run', say: { id: ++this.sayId, key: 'resumed' } });
  }

  cancel(): void {
    const s = this.get();
    if (s.status === 'run' || s.status === 'paused') this.set({ ...s, status: 'stop', say: { id: ++this.sayId, key: 'cancelled' } });
  }

  /** Rows imported so far. */
  rowsDone(): number {
    return this.get().p * this.rows;
  }

  /** Items that finished before the job stopped. */
  kept(): QueueItemSpec[] {
    const p = this.get().p;
    return this.specs.filter((_, i) => p >= (this.spans[i] as { a: number; w: number }).a + (this.spans[i] as { a: number; w: number }).w - 1e-9);
  }

  /** Items per second, steady with a small deterministic wobble (the rate under the ticks bars). */
  rate(): number {
    return 300 + ((Math.floor(this.get().elapsed / 1000) * 7) % 40);
  }
}

/** How many of an item are done at fraction `f`: "512" or "1.2". */
export function queueCount(spec: QueueItemSpec, f: number): string {
  return spec.decimals ? (spec.total * f).toFixed(spec.decimals) : formatJobCount(spec.total * f);
}

/** The two halves of "512 of 1,204" or "1.2 of 3.2 GB", for a translated "{count} of {total}". */
export function queueParts(spec: QueueItemSpec, f: number): { count: string; total: string } {
  return { count: queueCount(spec, f), total: spec.decimals ? `${spec.total.toFixed(spec.decimals)} ${spec.unit}` : formatJobCount(spec.total) };
}

/** "1,204 pages" or "3.2 GB". */
export function queueTotal(spec: QueueItemSpec): string {
  return spec.decimals ? `${spec.total.toFixed(spec.decimals)} ${spec.unit}` : `${formatJobCount(spec.total)} ${spec.unit}`;
}
