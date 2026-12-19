/**
 * HoldClock — the one "hover or focus holds the clock" rule of the toasts, alerts and insight queues.
 *
 * Two jobs share it. The machines (alert, toaster, island, tray, queue) keep their own frame ticker and ask
 * `paused`; a single toast or chip has no ticker, so it arms `start(ms)` and the clock runs `onDone` when the time
 * is up, stopping while the pointer or focus is on it and carrying on with what is left.
 */
export const HOLD_HOVER = 1;
export const HOLD_FOCUS = 2;
export type HoldBy = typeof HOLD_HOVER | typeof HOLD_FOCUS;

export class HoldClock {
  /** The block is on screen (set by `watchVisible`). */
  vis = false;
  /** A pointer is dragging the block (set by `swipe`). */
  drag = false;
  hover = false;
  focusWithin = false;
  /** Fires each time the block comes into view (`watchVisible`). */
  onSeen?: (() => void) | undefined;
  /** Time left on the `start` timer, in ms. */
  left = 0;
  private id: ReturnType<typeof setTimeout> | null = null;
  private since = 0;

  constructor(private onDone?: () => void) {}

  /** The pointer or focus is on the block. */
  get held(): boolean {
    return this.hover || this.focusWithin;
  }
  /** Off screen or the tab is hidden. */
  get offscreen(): boolean {
    return !this.vis || (typeof document !== 'undefined' && document.hidden);
  }
  /** Off screen, being dragged or held: a ticker should skip this frame. */
  get paused(): boolean {
    return this.offscreen || this.drag || this.held;
  }

  /** Starts (or restarts) the timer; it runs unless the clock is held. */
  start(ms: number): void {
    this.stopTimer();
    this.left = ms;
    this.run();
  }
  /** Cancels the timer. */
  clear(): void {
    this.stopTimer();
    this.left = 0;
  }
  /** The pointer (`HOLD_HOVER`) or focus (`HOLD_FOCUS`) arrived: the timer stops where it is. */
  hold(by: HoldBy): void {
    if (by === HOLD_HOVER) this.hover = true;
    else this.focusWithin = true;
    if (this.id == null) return;
    clearTimeout(this.id);
    this.id = null;
    this.left = Math.max(1, this.left - (Date.now() - this.since));
  }
  /** The pointer or focus left: the timer carries on. */
  release(by: HoldBy): void {
    if (by === HOLD_HOVER) this.hover = false;
    else this.focusWithin = false;
    this.run();
  }
  /** Takes over what holds `from` (a replaced toast hands its pointer and focus to the next one). */
  adopt(from: HoldClock): void {
    this.hover = this.hover || from.hover;
    this.focusWithin = this.focusWithin || from.focusWithin;
    if (this.held && this.id != null) {
      clearTimeout(this.id);
      this.id = null;
    }
  }

  private stopTimer(): void {
    if (this.id != null) clearTimeout(this.id);
    this.id = null;
  }
  private run(): void {
    if (this.id != null || this.held || this.left <= 0) return;
    this.since = Date.now();
    this.id = setTimeout(() => {
      this.id = null;
      this.left = 0;
      this.onDone?.();
    }, this.left);
  }
}
