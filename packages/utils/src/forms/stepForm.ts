import { TaStore, taReducedMotion } from '../textAreas/store';
import { FormEngine, type FormFieldDef, type FormSnapshot } from './formEngine';

/**
 * A multi-step form: which step is open, which are done, the answers, the draft that saves as you go
 * and the final submit. Each step checks its own fields with a FormEngine (errors after you leave a
 * field you typed in or on Next, a summary that ticks and folds), so the steps share one rule with the
 * contact form. Plain TypeScript: React and Vue render the snapshot.
 */

export type StepAnswers = Record<string, unknown>;

/** A file answer: name and size are what a draft keeps; `done` is false while it uploads. */
export interface StepFile {
  name: string;
  size: number;
  done: boolean;
}

/** One field of a step. `check` gets the answer as text and as the value it is. */
export interface StepFieldDef {
  key: string;
  label: string;
  short?: string;
  /** How the answer reads as text; the default handles strings, numbers, booleans, file lists and phones. */
  text?: (value: unknown) => string;
  check: (text: string, value: unknown) => string;
}

export interface StepDef {
  key: string;
  /** About how many minutes the step takes; the footer and the rail add up the ones that are left. */
  minutes: number;
  fields: readonly StepFieldDef[];
}

/**
 * Where Next goes: `next` is the step after this one; `rail` the next step not yet done (or the
 * last); `fold` the first step not yet done anywhere (so Save on an edited step returns you to where
 * you were).
 */
export type StepAdvance = 'next' | 'rail' | 'fold';

export interface StepDraft {
  answers: StepAnswers;
  step: number;
  done: boolean[];
  max: number;
  at: number;
}

export interface StepStorage {
  get(key: string): StepDraft | null;
  set(key: string, draft: StepDraft): void;
  del(key: string): void;
}

/** Drafts in the browser's localStorage; a private window or a server render keeps nothing. */
export const stepLocalStorage: StepStorage = {
  get(key) {
    try {
      return typeof localStorage === 'undefined' ? null : (JSON.parse(localStorage.getItem(key) || 'null') as StepDraft | null);
    } catch {
      return null;
    }
  },
  set(key, draft) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      /* private window */
    }
  },
  del(key) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch {
      /* private window */
    }
  },
};

/** idle: nothing yet; saving; saved at `savedAt`; restored: a draft came back; submitted. */
export type StepSaveState = 'idle' | 'saving' | 'saved' | 'restored' | 'submitted';
export type StepStatus = 'idle' | 'submitting' | 'submitted';
export type StepSubmitResult = 'invalid' | 'moved' | 'submitted' | 'busy';

export interface StepFormSnapshot {
  step: number;
  /** The furthest step reached; steps up to it can be opened again. */
  max: number;
  done: readonly boolean[];
  answers: StepAnswers;
  /** The open step's form: errors, summary, failed submits. */
  form: FormSnapshot;
  save: StepSaveState;
  savedAt: number;
  /** The clock the relative "saved 3 min ago" reads; moves on `tick()`. */
  now: number;
  status: StepStatus;
  /** Which way the last move went, for the slide. */
  dir: -1 | 0 | 1;
  /** Bumps whenever the view should move focus to the open step's heading. */
  focusStep: number;
}

export interface StepFormOptions {
  advance?: StepAdvance | undefined;
  /** Answers a fresh form starts with. */
  initial?: StepAnswers | undefined;
  storage?: StepStorage | undefined;
  /** The draft's key; without one nothing is saved. */
  storageKey?: string | undefined;
  /** How long "Saving…" shows, in ms. */
  saveMs?: number | undefined;
  /** How long the final submit works, in ms. */
  submitMs?: number | undefined;
  now?: (() => number) | undefined;
}

/** The answer as the text a field check sees. */
export function stepText(value: unknown): string {
  if (value == null || value === false) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (value === true) return '1';
  if (Array.isArray(value)) return (value as StepFile[]).filter((f) => f && f.done !== false).map((f) => f.name).join('\n');
  if (typeof value === 'object' && 'd' in (value as object)) return String((value as { d: unknown }).d ?? '');
  return '';
}

export const stepMinutesLeft = (steps: readonly Pick<StepDef, 'minutes'>[], done: readonly boolean[]) =>
  steps.reduce((a, s, i) => a + (done[i] ? 0 : s.minutes), 0);

const blankForm = (): FormSnapshot => ({ values: {}, errors: {}, submitted: false, summary: null, status: 'idle', failedSubmits: 0 });

export class StepFormEngine extends TaStore<StepFormSnapshot> {
  private form: FormEngine;
  private unsub: () => void = () => {};
  private saveTimer: ReturnType<typeof setTimeout> | null = null;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly advanceMode: StepAdvance;
  private readonly initial: StepAnswers;
  private readonly storage: StepStorage | undefined;
  private readonly storageKey: string | undefined;
  private readonly saveMs: number;
  private readonly submitMs: number;
  private readonly clock: () => number;

  constructor(
    private readonly steps: readonly StepDef[],
    opts: StepFormOptions = {},
  ) {
    super({
      step: 0,
      max: 0,
      done: steps.map(() => false),
      answers: { ...(opts.initial ?? {}) },
      form: blankForm(),
      save: 'idle',
      savedAt: 0,
      now: 0,
      status: 'idle',
      dir: 0,
      focusStep: 0,
    });
    this.advanceMode = opts.advance ?? 'next';
    this.initial = { ...(opts.initial ?? {}) };
    this.storage = opts.storage;
    this.storageKey = opts.storageKey;
    this.saveMs = opts.saveMs ?? 650;
    this.submitMs = opts.submitMs ?? 1600;
    this.clock = opts.now ?? Date.now;
    this.form = this.openForm(0);
    this.state = { ...this.state, form: this.form.getSnapshot() };
  }

  get count() {
    return this.steps.length;
  }
  get lastStep() {
    return this.steps.length - 1;
  }
  stepDef(i: number) {
    return this.steps[i]!;
  }

  private openForm(i: number): FormEngine {
    this.unsub();
    this.form?.dispose();
    const defs = this.steps[i]!.fields;
    const fields: FormFieldDef[] = defs.map((f) => ({
      key: f.key,
      label: f.label,
      ...(f.short ? { short: f.short } : {}),
      check: (v) => f.check(v, this.state.answers[f.key]),
    }));
    const initial = Object.fromEntries(defs.map((f) => [f.key, (f.text ?? stepText)(this.state.answers[f.key])]));
    const form = new FormEngine(fields, initial);
    this.form = form;
    this.unsub = form.subscribe(() => {
      if (this.form === form) this.set({ form: form.getSnapshot() });
    });
    return form;
  }

  /** Brings back a saved draft (call once the view is on the page, so the server render matches). */
  restore(): boolean {
    if (!this.storage || !this.storageKey) return false;
    const d = this.storage.get(this.storageKey);
    if (!d || !d.answers) return false;
    const done = this.steps.map((_, i) => !!d.done?.[i]);
    const step = Math.min(Math.max(0, d.step | 0), this.lastStep);
    this.state = { ...this.state, answers: d.answers, done, step, max: Math.max(d.max | 0, step) };
    this.openForm(step);
    this.set({ form: this.form.getSnapshot(), save: 'restored', savedAt: d.at, now: this.clock(), dir: 0, focusStep: this.state.focusStep });
    return true;
  }

  /** Moves the clock the relative "saved N min ago" reads. */
  tick() {
    this.set({ now: this.clock() });
  }

  dispose() {
    this.form.dispose();
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = null;
  }

  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
    return t;
  }

  /** The draft is written at once; the chip shows "Saving…" for a moment, then "Saved". */
  private persist() {
    if (!this.storage || !this.storageKey || this.state.status === 'submitted') return;
    const s = this.state;
    this.storage.set(this.storageKey, { answers: s.answers, step: s.step, done: [...s.done], max: s.max, at: this.clock() });
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.set({ save: 'saving' });
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.set({ save: 'saved', savedAt: this.clock(), now: this.clock() });
    }, taReducedMotion() ? 120 : this.saveMs);
  }

  setAnswer(key: string, value: unknown) {
    this.set({ answers: { ...this.state.answers, [key]: value } });
    const def = this.steps[this.state.step]!.fields.find((f) => f.key === key);
    if (def) this.form.setValue(key, (def.text ?? stepText)(value));
    this.persist();
  }

  /** Leaving a field: it is checked once something was typed in it, or after Next. */
  blur(key: string) {
    if (this.steps[this.state.step]!.fields.some((f) => f.key === key)) this.form.blur(key);
  }

  minutesLeft(pastCounts = false) {
    const s = this.state;
    return stepMinutesLeft(this.steps, s.done.map((d, j) => d || (pastCounts && j < s.step)));
  }

  private target(from: number): number {
    const done = this.state.done;
    if (this.advanceMode === 'next') return Math.min(from + 1, this.lastStep);
    if (this.advanceMode === 'rail') {
      const nx = done.findIndex((d, j) => !d && j > from);
      return nx < 0 ? this.lastStep : nx;
    }
    const nx = done.findIndex((d) => !d);
    return nx < 0 ? this.lastStep : nx;
  }

  private moveTo(i: number, dir: -1 | 1) {
    this.openForm(i);
    this.set({ step: i, max: Math.max(this.state.max, i), dir, form: this.form.getSnapshot(), focusStep: this.state.focusStep + 1 });
    this.persist();
  }

  /** Opens a step already reached (a stepper dot, a rail row, Edit). */
  goTo(i: number): boolean {
    const s = this.state;
    if (s.status !== 'idle' || i === s.step || i < 0 || i > s.max || i > this.lastStep) return false;
    this.moveTo(i, i < s.step ? -1 : 1);
    return true;
  }

  back(): boolean {
    return this.goTo(this.state.step - 1);
  }

  /**
   * Next / Save / Submit: checks the open step. A step with gaps opens the summary and stays; a good
   * one is marked done and the form moves on. The last step submits for real (works in place for
   * `submitMs`, then the form is submitted and the draft is gone).
   */
  async submit(): Promise<StepSubmitResult> {
    if (this.state.status !== 'idle') return 'busy';
    if (!this.form.submit()) return 'invalid';
    const i = this.state.step;
    const done = this.state.done.map((d, j) => d || j === i);
    this.set({ done });
    if (i < this.lastStep) {
      this.moveTo(this.target(i), 1);
      return 'moved';
    }
    this.set({ status: 'submitting' });
    await new Promise<void>((r) => this.later(r, taReducedMotion() ? 300 : this.submitMs));
    this.set({ status: 'submitted', done: this.steps.map(() => true), save: 'submitted' });
    if (this.storage && this.storageKey) this.storage.del(this.storageKey);
    return 'submitted';
  }

  /** Back to an empty form: "Start over" on a restored draft, or "Start a new application". */
  reset() {
    if (this.storage && this.storageKey) this.storage.del(this.storageKey);
    if (this.saveTimer) clearTimeout(this.saveTimer);
    this.saveTimer = null;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.state = { ...this.state, answers: { ...this.initial } };
    this.openForm(0);
    this.set({
      step: 0,
      max: 0,
      done: this.steps.map(() => false),
      form: this.form.getSnapshot(),
      save: 'idle',
      savedAt: 0,
      status: 'idle',
      dir: -1,
      focusStep: this.state.focusStep + 1,
    });
  }
}

/** "just now" up to a minute, then whole minutes: the number the chip says. */
export const stepSavedMinutes = (savedAt: number, now: number) => Math.max(0, Math.floor((now - savedAt) / 60000));
/** "09:41" for a draft's time. */
export const stepClock = (at: number) => {
  const d = new Date(at);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};
