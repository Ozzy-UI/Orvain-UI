/**
 * A batch of uploads as one store: the jobs, a few of them sending at a time
 * (the rest wait their turn), and the numbers a summary needs (percent, files
 * done and failed, time left). Pause, resume, cancel and retry act on the
 * whole batch. State only, no markup: React reads it with useSyncExternalStore,
 * Vue with a shallowRef. The jobs only run while someone is subscribed.
 */
import type { UploadEvent, UploadJob } from './job';
import { uploadSeedJob, type UploadSeed } from './seed';

export type UploadBatchState = 'empty' | 'uploading' | 'paused' | 'done' | 'partial';
export type UploadBatchEvent = 'init' | 'tick' | 'change' | 'pause' | 'resume' | 'cancel' | 'retry' | 'failed' | 'done';

export interface UploadBatchSnapshot {
  /** Files still in the batch (not canceled). */
  readonly count: number;
  readonly size: number;
  readonly sent: number;
  /** 0 to 100. */
  readonly pct: number;
  readonly done: number;
  readonly failed: number;
  /** Seconds left at the current speed (Infinity when nothing is moving). */
  readonly etaSeconds: number;
  readonly state: UploadBatchState;
  /** The jobs that are still in the batch, in order. */
  readonly jobs: readonly UploadJob[];
}

export interface UploadBatchOptions {
  /** How many files send at once (3). */
  concurrency?: number;
  /** Fraction of the file at which the simulated transfer of the seed at `failIndex` drops once. */
  failAt?: number;
  failIndex?: number;
  /** A waiting file was released: start your transport here. */
  onStart?: ((job: UploadJob) => void) | undefined;
  /** False when the app reports progress through the jobs itself. */
  simulate?: boolean;
}

export interface UploadBatch {
  readonly jobs: readonly UploadJob[];
  getSnapshot(): UploadBatchSnapshot;
  subscribe(listener: (event: UploadBatchEvent, snapshot: UploadBatchSnapshot) => void): () => void;
  pause(): void;
  resume(): void;
  /** Stops every file that has not arrived. */
  cancel(): void;
  /** Sends the failed files again. */
  retry(): void;
  /** True while the whole batch is held. */
  readonly paused: boolean;
}

export function createUploadBatch(seeds: readonly UploadSeed[], options: UploadBatchOptions = {}): UploadBatch {
  const conc = options.concurrency ?? 3;
  const jobs = seeds.map((s, i) =>
    uploadSeedJob(
      {
        ...s,
        state: s.state ?? 'queued',
        ...(options.failIndex === i && options.failAt != null ? { failAt: options.failAt } : {}),
      },
      options.simulate !== false,
    ),
  );
  const listeners = new Set<(event: UploadBatchEvent, snapshot: UploadBatchSnapshot) => void>();
  const held = new Set<UploadJob>();
  let offs: Array<() => void> = [];
  let paused = false;

  const build = (): UploadBatchSnapshot => {
    const live = jobs.filter((j) => j.getSnapshot().state !== 'canceled');
    const snaps = live.map((j) => j.getSnapshot());
    const size = snaps.reduce((a, s) => a + s.size, 0);
    const sent = snaps.reduce((a, s) => a + s.sent, 0);
    const done = snaps.filter((s) => s.state === 'done').length;
    const failed = snaps.filter((s) => s.state === 'failed').length;
    const rate = snaps.filter((s) => s.state === 'uploading').reduce((a, s) => a + s.speed, 0);
    const left = snaps.filter((s) => s.state !== 'done' && s.state !== 'failed').reduce((a, s) => a + s.size - s.sent, 0);
    let state: UploadBatchState;
    if (!live.length) state = 'empty';
    else if (paused) state = 'paused';
    else if (done + failed === live.length) state = failed ? 'partial' : 'done';
    else state = 'uploading';
    return { count: live.length, size, sent, pct: size ? Math.min(100, (sent / size) * 100) : 0, done, failed, etaSeconds: rate ? left / rate : Infinity, state, jobs: live };
  };
  let snap = build();

  let pumping = false;
  const pump = (): void => {
    if (paused || pumping) return;
    pumping = true;
    try {
      for (const j of jobs) {
        if (jobs.filter((x) => x.getSnapshot().state === 'uploading').length >= conc) break;
        if (j.getSnapshot().state === 'queued') {
          j.start();
          options.onStart?.(j);
        }
      }
    } finally {
      pumping = false;
    }
  };

  const emit = (event: UploadBatchEvent): void => {
    snap = build();
    listeners.forEach((l) => l(event, snap));
  };

  const onJob = (event: UploadEvent): void => {
    if (event === 'init') return;
    if (event === 'tick') {
      emit('tick');
      return;
    }
    pump();
    const e: UploadBatchEvent = event === 'failed' ? 'failed' : event === 'done' ? 'done' : 'change';
    emit(e);
  };

  const attach = (): void => {
    offs = jobs.map((j) => j.subscribe((ev) => onJob(ev)));
    pump();
    snap = build();
  };
  const detach = (): void => {
    offs.forEach((o) => o());
    offs = [];
  };

  return {
    jobs,
    get paused() {
      return paused;
    },
    getSnapshot: () => snap,
    subscribe(listener) {
      const first = listeners.size === 0;
      listeners.add(listener);
      if (first) attach();
      listener('init', snap);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) detach();
      };
    },
    pause() {
      if (paused) return;
      paused = true;
      jobs.forEach((j) => {
        if (j.getSnapshot().state === 'uploading') {
          held.add(j);
          j.pause();
        }
      });
      emit('pause');
    },
    resume() {
      if (!paused) return;
      paused = false;
      held.forEach((j) => j.resume());
      held.clear();
      pump();
      emit('resume');
    },
    cancel() {
      held.clear();
      jobs.forEach((j) => {
        if (j.getSnapshot().state !== 'done') j.cancel();
      });
      paused = false;
      emit('cancel');
    },
    retry() {
      jobs.forEach((j) => {
        if (j.getSnapshot().state === 'failed') j.retry();
      });
      emit('retry');
    },
  };
}
