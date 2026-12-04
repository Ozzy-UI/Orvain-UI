import { clampNumber } from './format';
import { JobStore, type JobSay, type JobTicker } from './store';

export interface ReportStepSpec {
  id: string;
  /** Its share of the whole job (the weights are normalised). */
  weight: number;
  /** How many there are when it finishes. */
  total: number;
  /** Written after the count ("records", "rows", "pages"). */
  unit: string;
}

export type ReportStatus = 'run' | 'fail' | 'done' | 'stop';
export type ReportStepStatus = 'pending' | 'running' | 'done' | 'failed';

export interface ReportStepRun {
  status: ReportStepStatus;
  /** Fraction done, 0 to 1. */
  f: number;
  /** Job clock (ms) when it started and when it finished. */
  startedAt: number;
  endedAt: number;
}

export type ReportLogKind = 'start' | 'did' | 'fail' | 'retry' | 'cancel' | 'ready';

export interface ReportLogEntry {
  id: number;
  /** Job clock (ms) when it was written. */
  at: number;
  kind: ReportLogKind;
  step?: number | undefined;
}

export interface ReportJobState {
  status: ReportStatus;
  p: number;
  elapsed: number;
  steps: ReportStepRun[];
  /** The five latest lines of the log. */
  log: ReportLogEntry[];
  say: JobSay | null;
}

export interface ReportJobOptions {
  /** How long the whole job takes (default 15000). */
  durationMs?: number;
  /** Step index that fails, once, 60% in (the demo's "Make step 2 fail"). */
  failStep?: number | undefined;
}

/** A report built in steps: one bar per step, a clock, a failure that can be retried from the step. */
export class ReportJob extends JobStore<ReportJobState> implements JobTicker {
  readonly specs: readonly ReportStepSpec[];
  readonly durationMs: number;
  readonly spans: readonly { a: number; w: number }[];
  private readonly failStep: number | undefined;
  private failUsed = false;
  private logId = 0;
  private sayId = 0;

  constructor(specs: readonly ReportStepSpec[], options: ReportJobOptions = {}) {
    const pending: ReportStepRun = { status: 'pending', f: 0, startedAt: 0, endedAt: 0 };
    super({ status: 'run', p: 0, elapsed: 0, steps: specs.map(() => ({ ...pending })), log: [], say: null });
    this.specs = specs;
    this.durationMs = options.durationMs ?? 15000;
    this.failStep = options.failStep;
    const sum = specs.reduce((n, s) => n + s.weight, 0) || 1;
    let a = 0;
    this.spans = specs.map((s) => {
      const span = { a, w: s.weight / sum };
      a += span.w;
      return span;
    });
    this.set({ ...this.get(), log: [this.entry('start', 0)] });
    this.set(this.settle(this.get()));
  }

  private entry(kind: ReportLogKind, at: number, step?: number): ReportLogEntry {
    return { id: ++this.logId, at, kind, step };
  }

  private push(log: ReportLogEntry[], e: ReportLogEntry): ReportLogEntry[] {
    return [...log, e].slice(-5);
  }

  /** Re-derives every step from the progress value; writes log lines and announcements for what changed. */
  private settle(s: ReportJobState): ReportJobState {
    let log = s.log;
    let say = s.say;
    const failing = s.status === 'fail';
    const cur = this.spans.findIndex((sp) => s.p < sp.a + sp.w - 1e-9);
    const steps = s.steps.map((old, i) => {
      const sp = this.spans[i] as { a: number; w: number };
      const f = clampNumber((s.p - sp.a) / sp.w, 0, 1);
      let status: ReportStepStatus = cur < 0 || i < cur ? 'done' : i === cur ? 'running' : 'pending';
      if (failing && i === this.failStep) status = 'failed';
      if (s.status === 'stop' && status === 'running') status = 'pending';
      let { startedAt, endedAt } = old;
      if (status !== old.status) {
        if (status === 'running') {
          startedAt = s.elapsed;
          if (s.status === 'run' && old.status !== 'running') say = { id: ++this.sayId, key: 'stepStart', n: i };
        }
        if (status === 'done') {
          endedAt = s.elapsed;
          if (old.status === 'running') log = this.push(log, this.entry('did', s.elapsed, i));
        }
      }
      return { status, f, startedAt, endedAt };
    });
    return { ...s, steps, log, say };
  }

  tick(dt: number): void {
    const s = this.get();
    if (s.status !== 'run') return;
    const elapsed = s.elapsed + dt;
    let p = Math.min(1, s.p + dt / this.durationMs);
    let status: ReportStatus = 'run';
    let log = s.log;
    let say = s.say;
    if (this.failStep !== undefined && !this.failUsed) {
      const sp = this.spans[this.failStep] as { a: number; w: number };
      const at = sp.a + sp.w * 0.6;
      if (p >= at) {
        p = at;
        this.failUsed = true;
        status = 'fail';
        log = this.push(log, this.entry('fail', elapsed, this.failStep));
        say = { id: ++this.sayId, key: 'stepFailed', n: this.failStep };
      }
    }
    let next = this.settle({ ...s, p, elapsed, status, log, say });
    if (status === 'run' && p >= 1) {
      next = { ...next, status: 'done', log: this.push(next.log, this.entry('ready', elapsed)), say: { id: ++this.sayId, key: 'ready' } };
    }
    this.set(next);
  }

  /** Cancel (from running or failed). */
  cancel(): void {
    const s = this.get();
    if (s.status !== 'run' && s.status !== 'fail') return;
    this.set(this.settle({ ...s, status: 'stop', log: this.push(s.log, this.entry('cancel', s.elapsed)), say: { id: ++this.sayId, key: 'cancelled' } }));
  }

  /** Retry from the failed step. */
  retry(): void {
    const s = this.get();
    if (s.status !== 'fail' || this.failStep === undefined) return;
    const sp = this.spans[this.failStep] as { a: number; w: number };
    const steps = s.steps.map((r, i) => (i === this.failStep ? { ...r, status: 'pending' as const } : r));
    this.set(this.settle({ ...s, steps, status: 'run', p: sp.a, log: this.push(s.log, this.entry('retry', s.elapsed, this.failStep)), say: { id: ++this.sayId, key: 'retry', n: this.failStep } }));
  }

  /** Items per second for a running step, steady with a small wobble that changes every 900 ms. */
  rate(step: number): number {
    const sp = this.spans[step] as { a: number; w: number };
    const spec = this.specs[step] as ReportStepSpec;
    const wobble = 0.92 + (((Math.floor(this.get().elapsed / 900) * 37) % 17) / 17) * 0.16;
    return Math.round((spec.total / ((sp.w * this.durationMs) / 1000)) * wobble);
  }
}
