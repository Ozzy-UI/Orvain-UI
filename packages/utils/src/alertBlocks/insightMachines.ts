/**
 * The state of the three insight banner blocks: Refined (card, light strip, solid strip, each dismissible with an
 * Undo note), Volume (one insight that plays as a card, a strip or a solid strip, led by its number) and Queue (one
 * strip that carries several insights in turn, its volume set by the insight's weight). Insights are polite
 * statuses. These classes hold the state and the timers; they draw nothing.
 */
import { addTicker, raf2, Store, watchVisible, type Ticker } from './clock';
import { Announcer } from './toastBlock';
import { queueInsights, type QueueInsight } from './insightDemo';

export type InsightBlockKind = 'refined' | 'volume' | 'queue';

export interface InsightBlockLabels {
  dismiss: string;
  dismissThis: string;
  hidden: string;
  hiddenUndo: string;
  restored: string;
  undo: string;
  volume: string;
  card: string;
  strip: string;
  solid: string;
  insightLast7: string;
  seeBreakdown: string;
  notUseful: string;
  thanksNoted: string;
  insights: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
  caughtUp: string;
  showAgain: string;
  rotationOn: string;
  rotationPaused: string;
}

export const DEFAULT_INSIGHT_LABELS: InsightBlockLabels = {
  dismiss: 'Dismiss insight',
  dismissThis: 'Dismiss this insight',
  hidden: 'Insight hidden',
  hiddenUndo: 'Insight hidden. Undo is available.',
  restored: 'Insight restored',
  undo: 'Undo',
  volume: 'Volume',
  card: 'Card',
  strip: 'Strip',
  solid: 'Solid',
  insightLast7: 'Insight · last 7 days',
  seeBreakdown: 'See breakdown',
  notUseful: 'Not useful',
  thanksNoted: 'Thanks, noted',
  insights: 'Insights',
  previous: 'Previous insight',
  next: 'Next insight',
  pause: 'Pause insights',
  play: 'Play insights',
  caughtUp: 'You are all caught up',
  showAgain: 'Show {n} insights again',
  rotationOn: 'Rotation on',
  rotationPaused: 'Rotation paused',
};

export interface InsightBlockEvent {
  type: 'open' | 'dismiss' | 'undo' | 'feedback' | 'volume' | 'step';
  name?: string;
}

export interface InsightMachineOptions {
  labels: InsightBlockLabels;
  long: boolean;
  autoPlay: boolean;
  onEvent?: (event: InsightBlockEvent) => void;
}

export interface InsightFocus {
  n: number;
  to: 'undo' | 'dismiss' | 'again' | 'go' | 'play' | 'none';
  /** Which banner, for the refined block. */
  id?: string;
}

abstract class InsightBase<S extends { focusReq: InsightFocus; note: Note | null }> extends Store<S> {
  readonly announcer = new Announcer();
  protected timers = new Set<ReturnType<typeof setTimeout>>();
  protected focusN = 0;
  constructor(
    initial: S,
    protected o: InsightMachineOptions,
  ) {
    super(initial);
  }
  protected emit(e: InsightBlockEvent) {
    this.o.onEvent?.(e);
  }
  /** Replaces who hears the block's events (the views keep it current). */
  setOnEvent(fn: ((event: InsightBlockEvent) => void) | undefined): void {
    this.o = { ...this.o, ...(fn ? { onEvent: fn } : {}) };
  }
  protected later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
    return t;
  }
  protected focus(to: InsightFocus['to'], id?: string): InsightFocus {
    return { n: ++this.focusN, to, ...(id ? { id } : {}) };
  }
  start() {}
  watch(el: Element): () => void {
    void el;
    return () => {};
  }
  destroy() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.announcer.destroy();
  }
}

/** An ink note with Undo, shown after something was dismissed. */
export interface Note {
  text: string;
  /** Leaves with a fade after five seconds, unless focus is inside it. */
  out: boolean;
}

/* ── refined: three volumes, each dismissible ── */
export type RefinedId = 'card' | 'light' | 'solid';
export interface RefinedSnapshot {
  /** Banners that are gone (hidden) or on their way out (leaving). */
  hidden: Record<RefinedId, boolean>;
  leaving: Record<RefinedId, boolean>;
  /** A banner that just came back and fades in. */
  returning: RefinedId | null;
  note: Note | null;
  focusReq: InsightFocus;
}
export class RefinedMachine extends InsightBase<RefinedSnapshot> {
  private noteHasFocus: () => boolean = () => false;
  private noteT: ReturnType<typeof setTimeout> | undefined;
  private last: RefinedId | null = null;
  constructor(o: InsightMachineOptions) {
    super(
      {
        hidden: { card: false, light: false, solid: false },
        leaving: { card: false, light: false, solid: false },
        returning: null,
        note: null,
        focusReq: { n: 0, to: 'none' },
      },
      o,
    );
  }
  bindNoteFocus(fn: () => boolean) {
    this.noteHasFocus = fn;
  }
  open(name: string) {
    this.emit({ type: 'open', name });
    this.announcer.say(`Opening ${name}`);
  }
  dismiss(id: RefinedId) {
    this.set({ leaving: { ...this.snap.leaving, [id]: true } });
    this.emit({ type: 'dismiss', name: id });
    this.later(() => {
      this.set({
        hidden: { ...this.snap.hidden, [id]: true },
        leaving: { ...this.snap.leaving, [id]: false },
        note: { text: this.o.labels.hidden, out: false },
        focusReq: this.focus('undo'),
      });
      this.last = id;
      this.armNote();
    }, 240);
    this.announcer.say(this.o.labels.hiddenUndo);
  }
  undo() {
    const id = this.last;
    if (!id) return;
    clearTimeout(this.noteT);
    this.emit({ type: 'undo' });
    this.set({
      hidden: { ...this.snap.hidden, [id]: false },
      returning: id,
      note: null,
      focusReq: this.focus('dismiss', id),
    });
    raf2(() => this.set({ returning: null }));
    this.announcer.say(this.o.labels.restored);
  }
  private armNote() {
    clearTimeout(this.noteT);
    this.noteT = setTimeout(() => {
      if (this.noteHasFocus()) return;
      this.set({ note: this.snap.note ? { ...this.snap.note, out: true } : null });
      this.later(() => this.set({ note: null }), 220);
    }, 5200);
  }
  destroy() {
    clearTimeout(this.noteT);
    super.destroy();
  }
}

/* ── volume: one insight, three volumes ── */
export type Volume = 'card' | 'strip' | 'solid';
export const VOLUMES: readonly Volume[] = ['card', 'strip', 'solid'];
export interface VolumeSnapshot {
  v: Volume;
  /** The index of the volume that was picked last (the capsule's thumb). */
  i: number;
  fb: boolean;
  hidden: boolean;
  leaving: boolean;
  /** The figure rolls from 00 to 18 once the block has been seen. */
  figure: string;
  instant: boolean;
  /** The bars start flat and grow. */
  zero: boolean;
  /** The day the readout shows (Saturday by default). */
  day: number;
  /** A new volume was picked: the box animates its height. */
  swap: number;
  note: Note | null;
  focusReq: InsightFocus;
}
export class VolumeMachine extends InsightBase<VolumeSnapshot> {
  private grown: boolean;
  private seen = false;
  private noteT: ReturnType<typeof setTimeout> | undefined;
  private hooks: { willSwap(): void } | null = null;
  private noteHasFocus: () => boolean = () => false;
  /** The view tells the machine about the DOM: how to measure the box, and whether focus is on the note. */
  bind(hooks: { willSwap(): void }, noteHasFocus: () => boolean) {
    this.hooks = hooks;
    this.noteHasFocus = noteHasFocus;
  }
  constructor(o: InsightMachineOptions) {
    super(
      {
        v: 'card',
        i: 0,
        fb: false,
        hidden: false,
        leaving: false,
        figure: o.autoPlay ? '00' : '18',
        instant: true,
        zero: o.autoPlay,
        day: 5,
        swap: 0,
        note: null,
        focusReq: { n: 0, to: 'none' },
      },
      o,
    );
    this.grown = !o.autoPlay;
  }
  /** The block came into view for the first time: roll the figure, grow the bars. */
  seenOnce() {
    if (this.seen || !this.o.autoPlay) return;
    this.seen = true;
    if (!this.grown) {
      this.grown = true;
      this.later(() => this.set({ figure: '18', instant: false }), 60);
    }
    raf2(() => this.set({ zero: false }));
  }
  watch(el: Element): () => void {
    const w = { onSeen: () => this.seenOnce() } as { vis?: boolean; onSeen?: () => void };
    return watchVisible(w, el);
  }
  pick(i: number) {
    const next = VOLUMES[i] as Volume;
    this.set({ i });
    if (next !== this.snap.v) {
      this.hooks?.willSwap();
      this.emit({ type: 'volume', name: next });
      this.set({
        v: next,
        hidden: false,
        note: null,
        swap: this.snap.swap + 1,
        figure: this.grown ? '18' : '00',
        instant: true,
        zero: !(this.grown || this.seen),
        day: 5,
      });
      if (this.grown || this.seen) raf2(() => this.set({ zero: false }));
    }
  }
  showDay(i: number) {
    this.set({ day: i });
  }
  feedback() {
    const fb = !this.snap.fb;
    this.set({ fb });
    this.emit({ type: 'feedback', name: fb ? 'not-useful' : 'cleared' });
    this.announcer.say(fb ? 'Thanks, we will show fewer like this' : 'Feedback removed');
  }
  go() {
    this.emit({ type: 'open', name: this.snap.v });
    this.announcer.say('Opening the breakdown');
  }
  dismiss() {
    this.set({ leaving: true });
    this.emit({ type: 'dismiss', name: this.snap.v });
    this.later(() => {
      this.set({
        hidden: true,
        leaving: false,
        note: { text: this.o.labels.hidden, out: false },
        focusReq: this.focus('undo'),
      });
      this.armNote();
    }, 200);
    this.announcer.say(this.o.labels.hiddenUndo);
  }
  undo() {
    clearTimeout(this.noteT);
    this.emit({ type: 'undo' });
    this.set({ hidden: false, note: null, focusReq: this.focus('dismiss'), figure: this.grown ? '18' : '00', instant: true });
    this.announcer.say(this.o.labels.restored);
  }
  private armNote() {
    clearTimeout(this.noteT);
    this.noteT = setTimeout(() => {
      if (this.noteHasFocus()) return;
      this.set({ note: this.snap.note ? { ...this.snap.note, out: true } : null });
      this.later(() => this.set({ note: null }), 220);
    }, 5200);
  }
  destroy() {
    clearTimeout(this.noteT);
    super.destroy();
  }
}

/* ── queue: one strip, several insights, the volume set by weight ── */
export interface QueueSnapshot {
  items: QueueInsight[];
  cur: number;
  playing: boolean;
  /** The slide direction of the last step (1 forward, -1 back, 0 none) and a counter that restarts its animation. */
  dir: number;
  step: number;
  /** The card the current insight points at. */
  hl: string | null;
  focusReq: InsightFocus;
  note: Note | null;
}
export class QueueMachine extends InsightBase<QueueSnapshot> implements Ticker {
  vis = false;
  hover = false;
  focusWithin = false;
  private prog = 0;
  private stop: (() => void) | undefined;
  private frames = new Set<(p: number) => void>();
  private hlT: ReturnType<typeof setTimeout> | undefined;
  constructor(o: InsightMachineOptions) {
    super(
      { items: queueInsights(o.long), cur: 0, playing: true, dir: 0, step: 0, hl: null, focusReq: { n: 0, to: 'none' }, note: null },
      o,
    );
  }
  start() {
    this.stop?.();
    this.stop = addTicker(this);
  }
  watch(el: Element) {
    return watchVisible(this, el);
  }
  /** Subscribes to the progress of the current insight (0 → 1). */
  onProgress(fn: (p: number) => void) {
    this.frames.add(fn);
    return () => {
      this.frames.delete(fn);
    };
  }
  get progress() {
    return this.prog;
  }
  get snapshot() {
    return this.snap;
  }
  go(d: number) {
    const n = this.snap.items.length;
    if (!n) return;
    const cur = (this.snap.cur + d + n) % n;
    this.prog = 0;
    this.set({ cur, dir: d, step: this.snap.step + 1 });
    this.frames.forEach((f) => f(0));
    this.emit({ type: 'step', name: String(cur + 1) });
  }
  togglePlay() {
    const playing = !this.snap.playing;
    this.set({ playing, dir: 0, focusReq: this.focus('play') });
    this.announcer.say(playing ? this.o.labels.rotationOn : this.o.labels.rotationPaused);
  }
  open() {
    const it = this.snap.items[this.snap.cur] as QueueInsight;
    this.set({ hl: it.kpi });
    clearTimeout(this.hlT);
    this.hlT = setTimeout(() => this.set({ hl: null }), 1800);
    this.emit({ type: 'open', name: it.action });
    this.announcer.say(
      it.kpi ? `${it.action}: highlighted on the dashboard` : `Opening ${it.action.toLowerCase()}`,
    );
  }
  dismiss() {
    const s = this.snap;
    const it = s.items[s.cur] as QueueInsight;
    this.emit({ type: 'dismiss', name: it.action });
    const items = s.items.filter((_, k) => k !== s.cur);
    this.prog = 0;
    this.frames.forEach((f) => f(0));
    if (!items.length) {
      this.set({ items, cur: 0, dir: 0, step: s.step + 1, focusReq: this.focus('again') });
      this.announcer.say('All insights dismissed');
      return;
    }
    this.set({ items, cur: s.cur % items.length, dir: 1, step: s.step + 1, focusReq: this.focus('dismiss') });
    this.announcer.say(`Insight dismissed. ${items.length} left.`);
  }
  again() {
    this.prog = 0;
    this.set({ items: queueInsights(this.o.long), cur: 0, dir: 1, step: this.snap.step + 1, focusReq: this.focus('go') });
  }
  setHover(on: boolean) {
    this.hover = on;
  }
  setFocusWithin(on: boolean) {
    this.focusWithin = on;
  }
  tick(dt: number) {
    const s = this.snap;
    if (!s.playing || !s.items.length || !this.vis || this.hover || document.hidden || this.focusWithin) return;
    this.prog += dt / 8000;
    this.frames.forEach((f) => f(Math.min(1, this.prog)));
    if (this.prog >= 1) this.go(1);
  }
  destroy() {
    this.stop?.();
    this.stop = undefined;
    clearTimeout(this.hlT);
    super.destroy();
  }
}
