/**
 * The state of one alert block: Simple alert, Alert with actions and Expandable alert, each in three looks
 * (refined: a bar along the bottom edge; ring: the close button is the timer; wash: the tint is the timer).
 *
 * Success, info and warning close on their own (6, 8 and 10 s); errors stay until closed. Hovering, focusing or
 * opening an alert pauses it. This file holds the status, the timer and the job only: it draws nothing.
 */
import { HoldClock } from '../clock';
import { addTicker, reducedMotion, Store, watchVisible, type Ticker } from './clock';
import type { AlertKind, AlertLook, AlertStatus } from './alertCopy';

export const ALERT_STATUSES: readonly AlertStatus[] = ['success', 'info', 'warning', 'error'];
const DUR: Record<AlertStatus, number> = { success: 6000, info: 8000, warning: 10000, error: 0 };

export interface AlertBlockEvent {
  type: 'status' | 'dismiss' | 'show-again' | 'action' | 'toggle';
  status: AlertStatus;
  /** `primary`, `secondary` or `cancel` for an action. */
  action?: string;
  open?: boolean;
}

export type AlertPhase = 'idle' | 'busy' | 'done';
export type AlertFocusTarget = 'alert' | 'again';

export interface AlertSnapshot {
  /** Changes when the whole alert is drawn anew (it fades in again). */
  gen: number;
  /** Changes when the alert keeps its element but redraws its content (the tint flows to the next status). */
  inner: number;
  morph: boolean;
  /** Whether the last redraw animates the slot's height. */
  animate: boolean;
  base: AlertStatus;
  cur: AlertStatus;
  phase: AlertPhase;
  /** The main action is running (refined and ring). */
  busy: boolean;
  /** The alert is playing its leaving animation. */
  out: boolean;
  /** The alert is closed and "Show again" is offered. */
  closed: boolean;
  open: boolean;
  paused: boolean;
  /** Length of the countdown in ms; 0 when the alert stays until closed. */
  total: number;
  secs: number;
  /** Counts the seconds that ticked (the digit rolls). */
  secKey: number;
  /** Progress of the job in the wash look, in whole percent. */
  pct: number;
  /** Seconds left of the job, rounded up. */
  eta: number;
  /** Asks the view to move focus: a new `n` is a new request. */
  focusReq: { n: number; to: AlertFocusTarget | null };
}

export interface AlertMachineOptions {
  kind: AlertKind;
  look: AlertLook;
  status?: AlertStatus;
  onEvent?: (event: AlertBlockEvent) => void;
}

/** What the view tells the machine about the DOM. */
export interface AlertViewHooks {
  /** Focus is inside the alert (not on the alert itself). */
  hasFocus(): boolean;
  /** The alert is about to be redrawn: measure the slot. */
  willSwap(animate: boolean): void;
}

export interface AlertFrame {
  /** Fraction of the countdown that is left (1 → 0). */
  f: number;
  /** Progress of the job (0 → 1). */
  prog: number;
}

export class AlertMachine extends Store<AlertSnapshot> implements Ticker {
  readonly clock = Object.assign(new HoldClock(), { vis: true });
  private hooks: AlertViewHooks | null = null;
  /** The view tells the machine about the DOM: whether focus is inside, and when the slot is about to change. */
  setHooks(hooks: AlertViewHooks): void {
    this.hooks = hooks;
  }
  private left = 0;
  private prog = 0;
  private gone = false;
  private busyJob = false;
  private runT: ReturnType<typeof setTimeout> | undefined;
  private outT: ReturnType<typeof setTimeout> | undefined;
  private frames = new Set<(f: AlertFrame) => void>();
  private stop: (() => void) | undefined;
  private focusN = 0;

  constructor(private o: AlertMachineOptions) {
    super({
      gen: 0,
      inner: 0,
      morph: false,
      animate: false,
      base: o.status ?? 'success',
      cur: o.status ?? 'success',
      phase: 'idle',
      busy: false,
      out: false,
      closed: false,
      open: false,
      paused: false,
      total: DUR[o.status ?? 'success'],
      secs: Math.ceil(DUR[o.status ?? 'success'] / 1000),
      secKey: 0,
      pct: 0,
      eta: 3,
      focusReq: { n: 0, to: null },
    });
    this.left = this.snap.total;
  }

  /** Replaces who hears the block's events (the views keep it current). */
  setOnEvent(fn: ((event: AlertBlockEvent) => void) | undefined): void {
    this.o = { ...this.o, ...(fn ? { onEvent: fn } : {}) };
  }

  /** Starts the clock (the views call this when they mount; `destroy` stops it again). */
  start(): void {
    this.stop?.();
    this.stop = addTicker(this);
  }

  get dir() {
    return this.o.look;
  }

  private emit(e: Omit<AlertBlockEvent, 'status'>) {
    this.o.onEvent?.({ ...e, status: this.snap.cur });
  }

  private computePaused() {
    return !!(this.clock.held || this.snap.open || this.snap.busy);
  }

  /** Draws the alert again: a fresh element, or the same element with new content (`morph`). */
  private mount({
    animate = true,
    morph = false,
    focusAlert = false,
  }: { animate?: boolean; morph?: boolean; focusAlert?: boolean } = {}) {
    const s = this.snap;
    const total =
      s.phase === 'busy' ? 0 : s.phase === 'done' ? DUR.success : DUR[s.cur];
    this.hooks?.willSwap(animate && !reducedMotion());
    this.left = total;
    this.gone = false;
    this.clock.hover = false;
    this.clock.focusWithin = false;
    this.set({
      gen: morph ? s.gen : s.gen + 1,
      inner: s.inner + 1,
      morph,
      animate,
      out: false,
      closed: false,
      open: false,
      paused: s.busy,
      total,
      secs: Math.max(1, Math.ceil(total / 1000)),
      secKey: 0,
      ...(focusAlert ? { focusReq: { n: ++this.focusN, to: 'alert' as const } } : {}),
    });
    this.pushFrame();
  }

  /** The view says what the DOM knows after a redraw. */
  setHover(on: boolean) {
    this.clock.hover = on;
    this.refresh();
  }
  setFocus(on: boolean) {
    this.clock.focusWithin = on;
    this.refresh();
  }
  private refresh() {
    const paused = this.computePaused();
    if (paused !== this.snap.paused) this.set({ paused });
  }

  /** Subscribes to the per-frame countdown (the bar, the ring and the tint follow it). */
  onFrame(fn: (f: AlertFrame) => void): () => void {
    this.frames.add(fn);
    return () => {
      this.frames.delete(fn);
    };
  }
  pushFrame() {
    const s = this.snap;
    let f = s.total ? this.left / s.total : 1;
    if (s.total && reducedMotion()) f = (Math.ceil(this.left / 1000) * 1000) / s.total;
    this.frames.forEach((fn) => fn({ f, prog: this.prog }));
  }

  select(status: AlertStatus) {
    clearTimeout(this.runT);
    this.busyJob = false;
    this.set({ base: status, cur: status, phase: 'idle', busy: false });
    this.emit({ type: 'status' });
    this.mount({ animate: true });
  }
  /** The `status` prop moved: redraw without reporting. */
  setStatus(status: AlertStatus) {
    clearTimeout(this.runT);
    this.busyJob = false;
    this.set({ base: status, cur: status, phase: 'idle', busy: false });
    this.mount({ animate: true });
  }
  setLong() {
    this.busyJob = false;
    this.set({ phase: 'idle', busy: false, cur: this.snap.base });
    this.mount({ animate: false });
  }

  toggle() {
    const open = !this.snap.open;
    this.left = this.snap.total;
    this.set({ open, paused: !!(this.clock.held || open || this.snap.busy), secs: Math.max(1, Math.ceil(this.left / 1000)) });
    this.emit({ type: 'toggle', open });
    this.pushFrame();
  }

  /** The main action: refined and ring work for a moment and report; wash carries the job inside the alert. */
  press(hadFocus: boolean) {
    const s = this.snap;
    if (this.busyJob) return;
    this.emit({ type: 'action', action: 'primary' });
    if (this.o.look === 'wash') {
      this.busyJob = true;
      this.prog = 0;
      this.set({ busy: true, phase: 'busy', cur: 'info', pct: 0, eta: 3 });
      this.mount({ morph: true, focusAlert: hadFocus });
      return;
    }
    this.busyJob = true;
    this.set({ busy: true, paused: true });
    void s;
    this.runT = setTimeout(() => {
      this.busyJob = false;
      this.set({ busy: false, phase: 'done', cur: 'success' });
      this.mount({ animate: true, morph: true, focusAlert: !!this.hooks?.hasFocus() || hadFocus });
    }, 1400);
  }
  /** Cancel in the wash job: back to the first state. */
  cancel() {
    this.busyJob = false;
    this.set({ phase: 'idle', busy: false, cur: this.snap.base });
    this.emit({ type: 'action', action: 'cancel' });
    this.mount({ morph: true, focusAlert: true });
  }
  secondary(which: 'primary' | 'secondary') {
    this.emit({ type: 'action', action: which });
  }

  dismiss() {
    if (this.gone || this.snap.closed) return;
    this.gone = true;
    this.emit({ type: 'dismiss' });
    const hadFocus = !!this.hooks?.hasFocus();
    this.set({ out: true });
    this.outT = setTimeout(
      () => {
        this.hooks?.willSwap(true);
        this.set({
          closed: true,
          out: false,
          animate: true,
          focusReq: hadFocus ? { n: ++this.focusN, to: 'again' as const } : this.snap.focusReq,
        });
      },
      reducedMotion() ? 0 : 170,
    );
  }
  showAgain() {
    this.set({ cur: this.snap.base, phase: 'idle', busy: false });
    this.busyJob = false;
    this.emit({ type: 'show-again' });
    this.mount({ focusAlert: true });
  }

  tick(dt: number) {
    const s = this.snap;
    if (s.closed || this.gone || this.clock.offscreen) return;
    if (s.phase === 'busy' && this.o.look === 'wash') {
      this.prog = Math.min(1, this.prog + dt / 2800);
      const pct = Math.round(this.prog * 100);
      const eta = Math.max(1, Math.ceil((1 - this.prog) * 2.8));
      if (pct !== s.pct || eta !== s.eta) this.set({ pct, eta });
      this.pushFrame();
      if (this.prog >= 1) {
        this.busyJob = false;
        this.set({ busy: false, phase: 'done', cur: 'success' });
        this.mount({ morph: true, focusAlert: !!this.hooks?.hasFocus() });
      }
      return;
    }
    const paused = this.computePaused();
    if (s.total && !paused) {
      this.left = Math.max(0, this.left - dt);
      const secs = Math.max(1, Math.ceil(this.left / 1000));
      if (secs !== s.secs) this.set({ secs, secKey: s.secKey + 1 });
      this.pushFrame();
      if (this.left <= 0) this.dismiss();
    } else this.pushFrame();
  }

  /** Keeps the countdown from running while the block is off screen. */
  watch(el: Element): () => void {
    return watchVisible(this.clock, el);
  }

  destroy() {
    this.stop?.();
    this.stop = undefined;
    clearTimeout(this.runT);
    clearTimeout(this.outT);
  }
}
