/**
 * One upload as a small store: a simulated transfer by default (one shared
 * clock for every job on the page), or driven from outside through
 * report / complete / fail when the app owns the transport. State only, no
 * markup: React reads it with useSyncExternalStore, Vue with a shallowRef.
 */

export type UploadState = 'queued' | 'uploading' | 'paused' | 'failed' | 'done' | 'canceled';
export type UploadEvent = 'init' | 'started' | 'tick' | 'paused' | 'resumed' | 'retry' | 'failed' | 'done' | 'canceled';

export interface UploadJobInit {
  /** Stable id (defaults to a counter). */
  id?: string;
  name: string;
  size: number;
  /** Bytes already sent. */
  sent?: number;
  state?: UploadState;
  /** Fraction (0 to 1) at which the simulated transfer drops once. */
  failAt?: number | null | undefined;
  /** Reason shown when it fails. */
  why?: string;
  /** Simulated bytes per second. */
  speed?: number | undefined;
  /** Preview URL of an image. */
  url?: string | null | undefined;
  /** False when the app reports progress itself. */
  simulate?: boolean;
}

export interface UploadJobSnapshot {
  readonly id: string;
  readonly name: string;
  readonly size: number;
  readonly sent: number;
  readonly state: UploadState;
  readonly reason: string;
  /** 0 to 100. */
  readonly pct: number;
  readonly speed: number;
  /** Seconds left at the current speed. */
  readonly etaSeconds: number;
  readonly url: string | null;
}

export interface UploadJob {
  readonly id: string;
  getSnapshot(): UploadJobSnapshot;
  subscribe(listener: (event: UploadEvent, snapshot: UploadJobSnapshot) => void): () => void;
  pause(): void;
  resume(): void;
  retry(): void;
  cancel(): void;
  /** Transport-driven: bytes sent so far. */
  report(sent: number): void;
  /** Transport-driven: the file arrived. */
  complete(): void;
  /** Transport-driven: the transfer broke. */
  fail(reason: string): void;
  /** Starts a waiting job (a queue releases it). */
  start(): void;
}

const MB = 1024 * 1024;
let counter = 0;

/** Simulated speed: a few seconds for any file, longer for big ones. */
function uploadRateFor(size: number): number {
  const dur = Math.min(9, Math.max(3.2, 2.6 + size / (5 * MB)));
  return size / dur;
}

/* ── one clock for every simulated job ───────────────────────────────────── */

interface Sim {
  job: InternalJob;
  wob: number;
}
const sims = new Set<Sim>();
let raf = 0;
let lastT = 0;

function loop(t: number): void {
  raf = 0;
  const dt = lastT ? Math.min(0.1, (t - lastT) / 1000) : 0;
  lastT = t;
  sims.forEach((s) => s.job.step(dt, t, s.wob));
  if (sims.size && typeof requestAnimationFrame !== 'undefined') raf = requestAnimationFrame(loop);
  else lastT = 0;
}
function wake(): void {
  if (!raf && sims.size && typeof requestAnimationFrame !== 'undefined') raf = requestAnimationFrame(loop);
}

class InternalJob implements UploadJob {
  readonly id: string;
  private snap: UploadJobSnapshot;
  private listeners = new Set<(event: UploadEvent, snapshot: UploadJobSnapshot) => void>();
  private sim: Sim | null = null;
  private failAt: number | null;
  private failed = false;
  private why: string;
  private simulate: boolean;

  constructor(init: UploadJobInit) {
    this.id = init.id ?? `upl-${++counter}`;
    this.failAt = init.failAt ?? null;
    this.why = init.why ?? 'Connection dropped';
    this.simulate = init.simulate !== false;
    const state = init.state ?? 'uploading';
    const sent = state === 'done' ? init.size : Math.min(init.size, init.sent ?? 0);
    this.snap = this.build({ name: init.name, size: init.size, sent, state, reason: state === 'failed' ? this.why : '', speed: init.speed ?? uploadRateFor(init.size), url: init.url ?? null });
  }

  private build(p: { name: string; size: number; sent: number; state: UploadState; reason: string; speed: number; url: string | null }): UploadJobSnapshot {
    const pct = p.size ? Math.min(100, (p.sent / p.size) * 100) : 0;
    return { id: this.id, ...p, pct, etaSeconds: p.speed ? (p.size - p.sent) / p.speed : Infinity };
  }

  private set(patch: Partial<Pick<UploadJobSnapshot, 'sent' | 'state' | 'reason'>>, event: UploadEvent): void {
    const s = this.snap;
    this.snap = this.build({ name: s.name, size: s.size, sent: s.sent, state: s.state, reason: s.reason, speed: s.speed, url: s.url, ...patch });
    this.refresh();
    this.listeners.forEach((l) => l(event, this.snap));
  }

  private refresh(): void {
    const run = this.simulate && this.snap.state === 'uploading' && this.listeners.size > 0;
    if (run && !this.sim) {
      this.sim = { job: this, wob: Math.random() * 6 };
      sims.add(this.sim);
      wake();
    } else if (!run && this.sim) {
      sims.delete(this.sim);
      this.sim = null;
    }
  }

  /** The shared clock calls this once per frame. */
  step(dt: number, t: number, wob: number): void {
    const s = this.snap;
    if (s.state !== 'uploading') return;
    const w = 0.8 + 0.4 * Math.abs(Math.sin(t / 900 + wob));
    const sent = Math.min(s.size, s.sent + s.speed * w * dt);
    if (this.failAt != null && !this.failed && sent >= this.failAt * s.size) {
      this.failed = true;
      this.set({ sent: this.failAt * s.size, state: 'failed', reason: this.why }, 'failed');
      return;
    }
    if (sent >= s.size) {
      this.set({ sent: s.size, state: 'done' }, 'done');
      return;
    }
    this.set({ sent }, 'tick');
  }

  getSnapshot = (): UploadJobSnapshot => this.snap;

  subscribe = (listener: (event: UploadEvent, snapshot: UploadJobSnapshot) => void): (() => void) => {
    this.listeners.add(listener);
    this.refresh();
    listener('init', this.snap);
    return () => {
      this.listeners.delete(listener);
      this.refresh();
    };
  };

  pause = (): void => {
    if (this.snap.state === 'uploading' || this.snap.state === 'queued') this.set({ state: 'paused' }, 'paused');
  };
  resume = (): void => {
    if (this.snap.state === 'paused') this.set({ state: 'uploading' }, 'resumed');
  };
  retry = (): void => {
    if (this.snap.state === 'failed') this.set({ state: 'uploading', reason: '' }, 'retry');
  };
  cancel = (): void => {
    if (this.snap.state !== 'canceled') this.set({ state: 'canceled' }, 'canceled');
  };
  start = (): void => {
    if (this.snap.state === 'queued') this.set({ state: 'uploading' }, 'started');
  };
  report = (sent: number): void => {
    if (this.snap.state === 'uploading') this.set({ sent: Math.min(this.snap.size, Math.max(0, sent)) }, 'tick');
  };
  complete = (): void => {
    if (this.snap.state !== 'done') this.set({ sent: this.snap.size, state: 'done' }, 'done');
  };
  fail = (reason: string): void => {
    if (this.snap.state === 'uploading') this.set({ state: 'failed', reason }, 'failed');
  };
}

export function createUploadJob(init: UploadJobInit): UploadJob {
  return new InternalJob(init);
}

/* ── polite announcements, one sentence per milestone ────────────────────── */

export type UploadAnnounceKey =
  | 'data.upload.sayUploading'
  | 'data.upload.sayPercent'
  | 'data.upload.sayDone'
  | 'data.upload.sayFailed'
  | 'data.upload.sayPaused'
  | 'data.upload.sayResuming'
  | 'data.upload.sayCanceled';

/** Calls `say` at the milestones of a job (started, each quarter, done, failed, paused, resumed, canceled). */
export function uploadAnnounce(
  job: UploadJob,
  say: (message: string) => void,
  t: (key: UploadAnnounceKey, vars?: Record<string, string | number>) => string,
  label?: string,
): () => void {
  let quarter = -1;
  const name = label ?? job.getSnapshot().name;
  return job.subscribe((event, s) => {
    if (event === 'started') say(t('data.upload.sayUploading', { name }));
    else if (event === 'tick') {
      const k = Math.floor(s.pct / 25);
      if (k > quarter && k > 0 && k < 4) {
        quarter = k;
        say(t('data.upload.sayPercent', { name, percent: k * 25 }));
      }
    } else if (event === 'done') say(t('data.upload.sayDone', { name }));
    else if (event === 'failed') say(t('data.upload.sayFailed', { name, reason: s.reason }));
    else if (event === 'paused') say(t('data.upload.sayPaused', { name, percent: Math.round(s.pct) }));
    else if (event === 'resumed' || event === 'retry') say(t('data.upload.sayResuming', { name, percent: Math.round(s.pct) }));
    else if (event === 'canceled') say(t('data.upload.sayCanceled', { name }));
  });
}
