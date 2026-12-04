import { clampNumber } from './format';
import { JobStore, type JobSay, type JobTicker } from './store';

export interface SyncPanelOptions {
  /** Projects the sync counts up to (default 12). */
  projects?: number;
  /** When the permission check ends (default 2600). */
  checkMs?: number;
  /** How long the sync takes (default 6400). */
  syncMs?: number;
  /** How long Save changes shows Saving (default 1400) and then Saved (default 1900). */
  savingMs?: number;
  savedMs?: number;
  /** The permission check is denied instead of verified. */
  deny?: boolean;
}

export type CheckStatus = 'run' | 'done' | 'fail';
export type SaveStatus = 'idle' | 'busy' | 'saved';

export interface SyncPanelState {
  check: CheckStatus;
  /** Projects synced so far. */
  synced: number;
  syncDone: boolean;
  save: SaveStatus;
  say: JobSay | null;
}

/** The three places the one arc lives: a settings row, a section sync and a save button. */
export class SyncPanel extends JobStore<SyncPanelState> implements JobTicker {
  readonly projects: number;
  private readonly o: Required<Omit<SyncPanelOptions, 'projects'>>;
  private t = 0;
  private saveT = 0;
  private sayId = 0;

  constructor(options: SyncPanelOptions = {}) {
    super({ check: 'run', synced: 0, syncDone: false, save: 'idle', say: null });
    this.projects = options.projects ?? 12;
    this.o = { checkMs: options.checkMs ?? 2600, syncMs: options.syncMs ?? 6400, savingMs: options.savingMs ?? 1400, savedMs: options.savedMs ?? 1900, deny: options.deny ?? false };
  }

  tick(dt: number): void {
    this.t += dt;
    const s = this.get();
    let { check, save, say } = s;
    if (save !== 'idle') {
      this.saveT += dt;
      if (save === 'busy' && this.saveT > this.o.savingMs) {
        save = 'saved';
        this.saveT = 0;
        say = { id: ++this.sayId, key: 'saved' };
      } else if (save === 'saved' && this.saveT > this.o.savedMs) {
        save = 'idle';
        this.saveT = 0;
      }
    }
    if (check === 'run' && this.t > this.o.checkMs) check = this.o.deny ? 'fail' : 'done';
    const syncing = !s.syncDone;
    const p = clampNumber(this.t / this.o.syncMs, 0, 1);
    const synced = syncing ? Math.floor(p * this.projects) : s.synced;
    const syncDone = syncing ? p >= 1 : true;
    const next: SyncPanelState = { check, synced: syncDone ? this.projects : synced, syncDone, save, say };
    if (next.check !== s.check || next.synced !== s.synced || next.syncDone !== s.syncDone || next.save !== s.save || next.say !== s.say) this.set(next);
  }

  /** Save changes was pressed (ignored while saving). */
  save(): void {
    if (this.get().save !== 'idle') return;
    this.saveT = 0;
    this.set({ ...this.get(), save: 'busy' });
  }
}
