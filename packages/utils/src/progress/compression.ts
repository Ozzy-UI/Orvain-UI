import { clamp } from '../helpers';
import { createProgressClock, createProgressStore, prefersReducedMotion, type ProgressStore } from './core';

/* Compression: the slider (Refined), the file that shrinks, the queue of files. State and maths only. */

export const COMPRESSION_LEVELS = [
  { key: 'off', ratio: 1 },
  { key: 'low', ratio: 0.78 },
  { key: 'medium', ratio: 0.52 },
  { key: 'high', ratio: 0.34 },
  { key: 'max', ratio: 0.22 },
] as const;
/** The queue offers Low, Medium and High. */
export const COMPRESSION_QUEUE_LEVELS = [COMPRESSION_LEVELS[1], COMPRESSION_LEVELS[2], COMPRESSION_LEVELS[3]] as const;

export type CompressionLevelKey = (typeof COMPRESSION_LEVELS)[number]['key'];

/** A size in MB with one decimal. */
export const compressionMb = (x: number) => x.toFixed(1);


/** The figures of a level: the size it makes, what it saves. */
export function compressionFigures(sizeMb: number, level: number) {
  const { key, ratio } = COMPRESSION_LEVELS[clamp(level, 0, 4)] as (typeof COMPRESSION_LEVELS)[number];
  return { key, ratio, target: sizeMb * ratio, saved: sizeMb * (1 - ratio), savedPercent: Math.round((1 - ratio) * 100) };
}

/* ── Shrink: idle → analysing → running → done ── */

export type ShrinkPhase = 'idle' | 'scan' | 'run' | 'done';

export interface ShrinkState {
  phase: ShrinkPhase;
  level: number;
  /** 0 to 1 while running. */
  progress: number;
}

export interface ShrinkEvents {
  onCompress?: ((level: number) => void) | undefined;
  onDone?: ((savedMb: number) => void) | undefined;
  onCancel?: (() => void) | undefined;
  onUndo?: (() => void) | undefined;
  onDownload?: (() => void) | undefined;
}

export interface ShrinkMachine {
  store: ProgressStore<ShrinkState>;
  /** The latest callbacks; call on every render. */
  listen: (events: ShrinkEvents) => void;
  /** The file's size, read when the clock ticks. */
  configure: (config: { sizeMb: number }) => void;
  setLevel: (level: number) => void;
  start: () => void;
  cancel: () => void;
  undo: () => void;
  download: () => void;
  destroy: () => void;
}

const SCAN_MS = 1100;
const RUN_MS = 2600;

/** The clocked part of Compression, shrink. `sizeMb` is read when it ticks, so a changed prop is picked up through `configure`. */
export function createShrinkMachine(config: { sizeMb: number; level?: number }): ShrinkMachine {
  const store = createProgressStore<ShrinkState>({ phase: 'idle', level: clamp(config.level ?? 2, 0, 4), progress: 0 });
  let sizeMb = config.sizeMb;
  let events: ShrinkEvents = {};
  let scanned = 0;
  const machine: ShrinkMachine = {
    store,
    listen: (next) => {
      events = next;
    },
    configure: (next) => {
      sizeMb = next.sizeMb;
    },
    setLevel: (next) => {
      if (store.get().phase === 'scan' || store.get().phase === 'run') return;
      store.set({ level: next, phase: 'idle', progress: 0 });
    },
    start: () => {
      if (store.get().level === 0 || store.get().phase === 'scan' || store.get().phase === 'run') return;
      scanned = 0;
      store.set({ phase: 'scan', progress: 0 });
      clock.start();
      events.onCompress?.(store.get().level);
    },
    cancel: () => {
      clock.stop();
      store.set({ phase: 'idle', progress: 0 });
      events.onCancel?.();
    },
    undo: () => {
      store.set({ phase: 'idle', progress: 0 });
      events.onUndo?.();
    },
    download: () => events.onDownload?.(),
    destroy: () => clock.stop(),
  };
  const clock = createProgressClock((dt) => {
    const s = store.get();
    if (s.phase === 'scan') {
      scanned += dt;
      if (scanned > (prefersReducedMotion() ? 300 : SCAN_MS)) store.set({ phase: 'run', progress: 0 });
    } else if (s.phase === 'run') {
      const progress = Math.min(1, s.progress + dt / RUN_MS);
      if (progress >= 1) {
        clock.stop();
        store.set({ phase: 'done', progress: 1 });
        events.onDone?.(compressionFigures(sizeMb, s.level).saved);
      } else store.set({ progress });
    }
  });
  return machine;
}

/** What the bar and the digits show for a shrink state. */
export function shrinkFigures(state: ShrinkState, sizeMb: number) {
  const { target, savedPercent, saved } = compressionFigures(sizeMb, state.level);
  const eased = 1 - Math.pow(1 - state.progress, 2);
  const now = state.phase === 'run' ? sizeMb - (sizeMb - target) * eased : target;
  return { target, saved, savedPercent, now, fraction: now / sizeMb, percent: Math.round(state.progress * 100) };
}

/* ── Queue: every row its own bar ── */

export type QueueRowStatus = 'q' | 'prep' | 'run' | 'done' | 'skip';

export interface CompressionQueueFile {
  name: string;
  sizeMb: number;
  /** Already small: it is skipped with a note instead of failing. */
  skip?: boolean;
}

export interface QueueRow extends CompressionQueueFile {
  id: number;
  status: QueueRowStatus;
  /** 0 to 1 while running. */
  progress: number;
  /** ms spent preparing. */
  prep: number;
  removed: boolean;
}

export type QueueRun = 'idle' | 'run' | 'paused' | 'done';

export interface QueueState {
  level: number;
  run: QueueRun;
  rows: QueueRow[];
}

export interface QueueEvents {
  onStart?: (() => void) | undefined;
  onPause?: (() => void) | undefined;
  onResume?: (() => void) | undefined;
  onRemove?: ((name: string) => void) | undefined;
  onDone?: ((savedMb: number) => void) | undefined;
  onDownload?: (() => void) | undefined;
}

export interface CompressionQueueMachine {
  store: ProgressStore<QueueState>;
  /** The latest callbacks; call on every render. */
  listen: (events: QueueEvents) => void;
  /** The files "Start over" returns to. */
  configure: (config: { files: readonly CompressionQueueFile[] }) => void;
  setLevel: (level: number) => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  remove: (id: number) => void;
  reset: () => void;
  download: () => void;
  destroy: () => void;
}

const freshRows = (files: readonly CompressionQueueFile[]): QueueRow[] => files.map((f, id) => ({ ...f, id, status: 'q', progress: 0, prep: 0, removed: false }));
const live = (rows: readonly QueueRow[]) => rows.filter((r) => !r.removed);
const work = (rows: readonly QueueRow[]) => live(rows).filter((r) => !r.skip);

/** The numbers of the queue's head, rows and footer. */
export function queueFigures(state: QueueState) {
  const ratio = (COMPRESSION_QUEUE_LEVELS[state.level] as (typeof COMPRESSION_QUEUE_LEVELS)[number]).ratio;
  const all = live(state.rows);
  const w = work(state.rows);
  const total = w.reduce((a, r) => a + r.sizeMb, 0);
  const doneBytes = w.reduce((a, r) => a + (r.status === 'done' ? r.sizeMb : r.status === 'run' ? r.sizeMb * r.progress : 0), 0);
  const fraction = total ? doneBytes / total : 0;
  const doneWork = w.filter((r) => r.status === 'done').length;
  const count = all.length;
  const doneAll = all.filter((r) => r.status === 'done' || r.status === 'skip').length;
  const skipped = all.filter((r) => r.skip).reduce((a, r) => a + r.sizeMb, 0);
  return {
    ratio,
    count,
    doneAll,
    doneWork,
    total,
    fraction,
    percent: Math.round(fraction * 100),
    allDone: count > 0 && doneAll === count,
    from: total + skipped,
    to: total * ratio + skipped,
    saved: total * (1 - ratio),
    running: w.filter((r) => r.status === 'run' || r.status === 'prep').length,
    queued: all.filter((r) => r.status === 'q').length,
  };
}

/** One tick of a running queue: two files at a time, a short prepare, then the bar fills by size. */
function queueStep(rows: readonly QueueRow[], dt: number, reduced = false): QueueRow[] {
  const k = reduced ? 3 : 1;
  const next = rows.map((r) => ({ ...r }));
  let busy = next.filter((r) => !r.removed && (r.status === 'prep' || r.status === 'run')).length;
  for (const r of next) {
    if (r.removed) continue;
    if (busy >= 2) break;
    if (r.status === 'q') {
      r.status = 'prep';
      r.prep = 0;
      busy += 1;
    }
  }
  for (const r of next) {
    if (r.removed) continue;
    if (r.status === 'prep') {
      r.prep += dt * k;
      if (r.prep > 700) {
        r.status = r.skip ? 'skip' : 'run';
        r.progress = 0;
      }
    } else if (r.status === 'run') {
      r.progress = Math.min(1, r.progress + (dt * k) / (900 + r.sizeMb * 13));
      if (r.progress >= 1) r.status = 'done';
    }
  }
  return next;
}

export function createQueueMachine(config: { files: readonly CompressionQueueFile[]; level?: number }): CompressionQueueMachine {
  const store = createProgressStore<QueueState>({ level: clamp(config.level ?? 1, 0, 2), run: 'idle', rows: freshRows(config.files) });
  let files = config.files;
  let events: QueueEvents = {};
  const machine: CompressionQueueMachine = {
    store,
    listen: (next) => {
      events = next;
    },
    configure: (next) => {
      files = next.files;
    },
    setLevel: (next) => {
      if (store.get().run === 'idle') store.set({ level: next });
    },
    start: () => {
      if (!live(store.get().rows).length) return;
      store.set({ run: 'run' });
      clock.start();
      events.onStart?.();
    },
    pause: () => {
      clock.stop();
      store.set({ run: 'paused' });
      events.onPause?.();
    },
    resume: () => {
      store.set({ run: 'run' });
      clock.start();
      events.onResume?.();
    },
    remove: (id) => {
      const rows = store.get().rows.map((r) => (r.id === id ? { ...r, removed: true } : r));
      const none = !live(rows).length;
      store.set({ rows, run: none ? 'idle' : store.get().run });
      const row = rows[id];
      if (row) events.onRemove?.(row.name);
      settle();
    },
    reset: () => {
      clock.stop();
      store.set({ run: 'idle', rows: freshRows(files) });
    },
    download: () => events.onDownload?.(),
    destroy: () => clock.stop(),
  };
  /** When every row is done the run is over. */
  const settle = () => {
    const s = store.get();
    if (s.run === 'done' || !queueFigures(s).allDone) return;
    clock.stop();
    store.set({ run: 'done' });
    events.onDone?.(queueFigures(s).saved);
  };
  const clock = createProgressClock((dt) => {
    const s = store.get();
    if (s.run !== 'run') return;
    store.set({ rows: queueStep(s.rows, dt, prefersReducedMotion()) });
    settle();
  });
  return machine;
}
