import { JobStore, type JobTicker } from './store';

export interface TaskSpec {
  id: string;
  /** How long the task takes. */
  durationMs: number;
  /** When the board is set to fail, this task is the one that does (once). */
  canFail?: boolean | undefined;
}

export type TaskPhase = 'run' | 'done' | 'fail';

export interface TaskRun {
  id: string;
  phase: TaskPhase;
  /** Milliseconds since it started (or was retried). */
  elapsed: number;
  /** Past the "usually" window: the hint switches to "Still working". */
  slow: boolean;
  retried: boolean;
}

export interface SpinnerTaskBoardState {
  tasks: TaskRun[];
}

/** After this long a wait shows the elapsed clock. */
const TASK_SLOW_AFTER_MS = 2000;

/** Several independent waits, each of which ends on its own (the Spinner block's three tiles). */
export class TaskBoard extends JobStore<SpinnerTaskBoardState> implements JobTicker {
  private readonly specs: readonly TaskSpec[];
  private readonly fail: boolean;

  constructor(specs: readonly TaskSpec[], fail = false) {
    super({ tasks: specs.map((s) => ({ id: s.id, phase: 'run', elapsed: 0, slow: false, retried: false })) });
    this.specs = specs;
    this.fail = fail;
  }

  tick(dt: number): void {
    let changed = false;
    const tasks = this.get().tasks.map((t, i) => {
      if (t.phase !== 'run') return t;
      const spec = this.specs[i] as TaskSpec;
      const elapsed = t.elapsed + dt;
      changed = true;
      if (elapsed >= spec.durationMs) {
        const phase: TaskPhase = spec.canFail && this.fail && !t.retried ? 'fail' : 'done';
        return { ...t, phase, elapsed, slow: elapsed > TASK_SLOW_AFTER_MS };
      }
      return { ...t, elapsed, slow: elapsed > TASK_SLOW_AFTER_MS };
    });
    if (changed) this.set({ tasks });
  }

  /** Starts a failed task again; it will not fail a second time. */
  retry(id: string): void {
    this.set({
      tasks: this.get().tasks.map((t) => (t.id === id && t.phase === 'fail' ? { ...t, phase: 'run', elapsed: 0, slow: false, retried: true } : t)),
    });
  }
}
