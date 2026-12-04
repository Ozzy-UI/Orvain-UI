/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * The toasters behind the toast blocks, as state only: a stack (newest in front, older ones tucked behind, fanned out
 * on hover or focus), the ink island that morphs between messages, and the upload tray. All of them pause while you
 * are on them, swipe or Esc to dismiss, announce politely (errors assertively) and take Alt+T / F6. They draw nothing:
 * the views read the snapshot, and tell the machine about hover and focus.
 */
import {
  addTicker,
  raf2,
  setActiveTicker,
  Store,
  uid,
  watchVisible,
  type Ticker,
} from './clock';
import type { UploadFile } from './toastDemo';

export interface ToastItem {
  id: string;
  k: string;
  text?: string;
  act?: string | null;
  actIcon?: string;
  dur?: number;
  left: number;
  say?: string;
  busy?: boolean;
  pop?: boolean;
  hold?: boolean;
  /** Bumps when the toast is redrawn after an update. */
  rev: number;
  /** False for the frame it slides in from. */
  entered: boolean;
  on?: (action: string, item: any, toaster: any) => void;
  onEsc?: (item: any, toaster: any) => boolean;
  onGone?: (item: any) => void;
  [key: string]: any;
}
export type ToastInput = Partial<ToastItem> & { k: string };

export interface FocusRequest {
  n: number;
  /** `item`: a toast (by id); `return`: where the focus came from; `action`: a button of a toast; `more`: the island's "n more" chip. */
  target: 'item' | 'return' | 'action' | 'more' | 'none' | 'tray' | 'fold' | 'tile';
  id?: string;
  action?: string | null;
}

export interface ToasterHooks {
  /** Focus is inside this toast. */
  itemHasFocus(item: ToastItem): boolean;
  /** The data-a of the focused button inside the toast: null when the toast itself has it, undefined when focus is elsewhere. */
  activeAction?(item: ToastItem): string | null | undefined;
}

export interface ToasterOptions {
  say: (message: string, urgent?: boolean) => void;
  describe?: (item: ToastItem) => string;
  max?: number;
}

const BLANK: FocusRequest = { n: 0, target: 'none' };

abstract class ToastBase<S extends { items: ToastItem[]; focusReq: FocusRequest }> extends Store<S> implements Ticker {
  vis = false;
  drag = false;
  hover = false;
  focusWithin = false;
  returnTo: HTMLElement | null = null;
  onSeen?: () => void;
  protected hooks: ToasterHooks | null = null;
  protected stop: (() => void) | undefined;
  protected frames = new Set<(item: ToastItem, p: number) => void>();
  protected focusN = 0;
  protected outTimers = new Set<ReturnType<typeof setTimeout>>();

  constructor(
    initial: S,
    protected opt: ToasterOptions,
  ) {
    super(initial);
  }
  /** The view tells the machine about the DOM (focus, measuring). */
  setHooks(hooks: ToasterHooks): void {
    this.hooks = hooks;
  }
  /** Where focus came from; read once, it is forgotten. */
  takeReturnTo(): HTMLElement | null {
    const to = this.returnTo;
    this.returnTo = null;
    return to;
  }
  start() {
    this.stop?.();
    this.stop = addTicker(this);
  }
  watch(el: Element): () => void {
    return watchVisible(this, el);
  }
  alive() {
    return this.snap.items.length > 0;
  }
  abstract tick(dt: number): void;
  get paused(): boolean {
    return !this.vis || document.hidden || this.drag || this.hover || this.focusWithin;
  }
  onFrame(fn: (item: ToastItem, p: number) => void): () => void {
    this.frames.add(fn);
    return () => {
      this.frames.delete(fn);
    };
  }
  protected focusReq(r: Omit<FocusRequest, 'n'>): FocusRequest {
    return { ...r, n: ++this.focusN };
  }
  protected describe(it: ToastItem): string {
    if (this.opt.describe) return this.opt.describe(it);
    return it.say ?? (it.text ? `${it.text}${it.act ? `. ${it.act}` : ''}` : '');
  }
  protected make(input: ToastInput, prefix: string): ToastItem {
    const it = { ...input, id: uid(prefix), rev: 0, entered: false, left: input.dur || 0 } as ToastItem;
    return it;
  }
  destroy() {
    this.stop?.();
    this.stop = undefined;
    this.outTimers.forEach(clearTimeout);
    this.outTimers.clear();
  }
}

/* ── Toaster: a stack, newest in front, older tucked behind ─────────────────────────────────────── */
export interface ToasterSnapshot {
  /** Live toasts, newest first. */
  items: ToastItem[];
  /** Toasts that are on their way out (kept drawn for the exit animation). */
  leaving: { item: ToastItem; dir: number }[];
  focusReq: FocusRequest;
}

export class ToasterMachine extends ToastBase<ToasterSnapshot> {
  constructor(opt: ToasterOptions) {
    super({ items: [], leaving: [], focusReq: BLANK }, opt);
  }
  get paused(): boolean {
    return super.paused;
  }
  /** Hover or focus fans the stack out (and so does a toast held open). */
  get expanded(): boolean {
    return this.hover || this.focusWithin || this.snap.items.some((i) => i.hold);
  }
  setHover(on: boolean) {
    if (this.hover === on) return;
    this.hover = on;
    this.set({ items: [...this.snap.items] });
  }
  setFocusWithin(on: boolean) {
    if (this.focusWithin === on) return;
    this.focusWithin = on;
    if (on) setActiveTicker(this);
    this.set({ items: [...this.snap.items] });
  }
  focusNewest(prev: Element | null) {
    if (!prev || !this.focusWithin) this.returnTo = (prev as HTMLElement | null) ?? this.returnTo;
    const first = this.snap.items[0];
    if (first) this.set({ focusReq: this.focusReq({ target: 'item', id: first.id }) });
  }
  push(input: ToastInput): ToastItem {
    const it = this.make(input, 't');
    this.set({ items: [it, ...this.snap.items] });
    setActiveTicker(this);
    raf2(() => {
      it.entered = true;
      this.set({ items: [...this.snap.items] });
    });
    if (it.k !== 'error') this.opt.say(it.say || this.describe(it));
    const live = this.snap.items.filter((i) => !i.out);
    if (live.length > (this.opt.max ?? 4)) this.dismiss(live[live.length - 1] as ToastItem);
    return it;
  }
  /** Changes a toast and draws it anew. */
  update(it: ToastItem, patch: Partial<ToastItem>) {
    if (it.out) return;
    const action = this.hooks?.activeAction?.(it);
    Object.assign(it, patch);
    if ('dur' in patch) it.left = it.dur ?? 0;
    it.rev += 1;
    this.set({
      items: [...this.snap.items],
      ...(action !== undefined
        ? { focusReq: this.focusReq({ target: 'action', id: it.id, action }) }
        : {}),
    });
    if (patch.k === 'error' || patch.phase === 'fail') this.opt.say(this.describe(it), true);
    else if (patch.say !== undefined || patch.text) this.opt.say(patch.say || this.describe(it));
  }
  /** Changes a toast in place, without drawing it anew. */
  touch(it: ToastItem, patch: Partial<ToastItem> = {}) {
    Object.assign(it, patch);
    this.set({ items: [...this.snap.items] });
  }
  dismiss(it: ToastItem, dir = 0) {
    if (it.out) return;
    it.out = true;
    const idx = this.snap.items.indexOf(it);
    const hadFocus = !!this.hooks?.itemHasFocus(it);
    const items = this.snap.items.filter((i) => i !== it);
    const leaving = [...this.snap.leaving, { item: it, dir }];
    const nx = items[Math.min(idx, items.length - 1)];
    const t = setTimeout(() => {
      this.outTimers.delete(t);
      this.set({ leaving: this.snap.leaving.filter((l) => l.item !== it) });
    }, 320);
    this.outTimers.add(t);
    this.set({
      items,
      leaving,
      ...(hadFocus
        ? {
            focusReq: nx
              ? this.focusReq({ target: 'item', id: nx.id })
              : this.focusReq({ target: 'return' }),
          }
        : {}),
    });
    it.onGone?.(it);
  }
  snapshotItems(): ToastItem[] {
    return this.snap.items;
  }
  /** Asks the view to focus a button of a toast. */
  set2FocusAction(it: ToastItem, action: string) {
    this.set({ focusReq: this.focusReq({ target: 'action', id: it.id, action }) });
  }
  /** Esc on a toast: the toast may use it first (a peek folds), otherwise it goes. */
  escape(it: ToastItem) {
    if (it.onEsc?.(it, this)) return;
    this.dismiss(it);
  }
  /** Arrow up / down moves between toasts (older is up). */
  step(it: ToastItem, dir: 1 | -1) {
    const k = this.snap.items.indexOf(it) + dir;
    const to = this.snap.items[k];
    if (to) this.set({ focusReq: this.focusReq({ target: 'item', id: to.id }) });
  }
  tick(dt: number) {
    if (this.paused) return;
    for (const it of [...this.snap.items]) {
      if (!it.dur || it.hold) continue;
      it.left -= dt;
      const p = Math.max(0, it.left / it.dur);
      this.frames.forEach((f) => f(it, p));
      if (it.left <= 0) this.dismiss(it);
    }
  }
  destroy() {
    this.snap.items.forEach((i) => i.onGone?.(i));
    super.destroy();
  }
}

/* ── Island: one ink pill, it morphs between messages; the waiting ones sit behind a "n more" chip ── */
export interface IslandSnapshot {
  items: ToastItem[];
  open: boolean;
  /** The front pill is on its way out (it fades for a moment after the last message goes). */
  leaving: { item: ToastItem; swiped: boolean } | null;
  focusReq: FocusRequest;
}
export interface IslandHooks extends ToasterHooks {
  /** Called just before the front pill changes its content, so the view can measure it. */
  willMorph?(): void;
}

export class IslandMachine extends ToastBase<IslandSnapshot> {
  protected declare hooks: IslandHooks | null;
  setHooks(hooks: IslandHooks): void {
    this.hooks = hooks;
  }
  constructor(opt: ToasterOptions) {
    super({ items: [], open: false, leaving: null, focusReq: BLANK }, opt);
  }
  get paused(): boolean {
    return super.paused || this.snap.open;
  }
  snapshotTop(): ToastItem | undefined {
    return this.snap.items[0];
  }
  setHover(on: boolean) {
    this.hover = on;
  }
  setFocusWithin(on: boolean) {
    this.focusWithin = on;
    if (on) setActiveTicker(this);
  }
  focusNewest(prev: Element | null) {
    if (!this.focusWithin) this.returnTo = (prev as HTMLElement | null) ?? this.returnTo;
    this.set({ focusReq: this.focusReq({ target: 'item', id: this.snap.items[0]?.id ?? '' }) });
  }
  toggleOpen() {
    this.setOpen(!this.snap.open);
  }
  setOpen(open: boolean, focusMore = false) {
    this.set({
      open,
      ...(focusMore ? { focusReq: this.focusReq({ target: 'more' }) } : {}),
    });
  }
  push(input: ToastInput): ToastItem {
    const it = this.make(input, 'i');
    this.hooks?.willMorph?.();
    this.set({ items: [it, ...this.snap.items], leaving: null });
    setActiveTicker(this);
    this.opt.say(it.text ?? '', it.k === 'error');
    if (this.snap.items.length > 5) this.dismiss(this.snap.items[this.snap.items.length - 1] as ToastItem);
    return it;
  }
  update(it: ToastItem, patch: Partial<ToastItem>) {
    if (it === this.snap.items[0]) this.hooks?.willMorph?.();
    Object.assign(it, patch);
    if ('dur' in patch) it.left = it.dur ?? 0;
    it.rev += 1;
    this.set({ items: [...this.snap.items] });
    if (patch.say || patch.text) this.opt.say((patch.say || patch.text) as string);
  }
  dismiss(it: ToastItem, swiped = false) {
    const k = this.snap.items.indexOf(it);
    if (k < 0) return;
    const hadFocus = !!this.hooks?.itemHasFocus(it);
    const items = this.snap.items.filter((i) => i !== it);
    let leaving: IslandSnapshot['leaving'] = null;
    if (k === 0) {
      if (!items.length) {
        leaving = { item: it, swiped };
        const t = setTimeout(() => {
          this.outTimers.delete(t);
          if (this.snap.leaving?.item === it) this.set({ leaving: null });
        }, 260);
        this.outTimers.add(t);
      } else this.hooks?.willMorph?.();
    }
    const open = items.length > 1 ? this.snap.open : false;
    const lostMore = this.snap.open && !open;
    this.set({
      items,
      leaving,
      open,
      ...(hadFocus || lostMore
        ? {
            focusReq: items.length
              ? this.focusReq({ target: 'item', id: (items[0] as ToastItem).id })
              : this.focusReq({ target: 'return' }),
          }
        : {}),
    });
    it.onGone?.(it);
  }
  tick(dt: number) {
    if (this.paused) return;
    for (const it of [...this.snap.items]) {
      if (!it.dur) continue;
      it.left -= dt;
      if (it === this.snap.items[0]) this.frames.forEach((f) => f(it, Math.max(0, it.left / (it.dur as number))));
      if (it.left <= 0) this.dismiss(it);
    }
  }
}

/* ── Tray: several uploads at once, folding to a header and settling into one line ───────────────── */
export interface TraySnapshot {
  /** Changes with every new tray (it slides in again). */
  key: number;
  open: boolean;
  out: boolean;
  folded: boolean;
  done: boolean;
  timed: boolean;
  files: UploadFile[];
  /** Remaining fraction of the closing countdown. */
  p: number;
  focusReq: FocusRequest;
}

export interface TrayOptions {
  make: () => UploadFile[];
  say: (message: string, urgent?: boolean) => void;
}

export class TrayMachine extends Store<TraySnapshot> implements Ticker {
  vis = false;
  hover = false;
  focusWithin = false;
  returnTo: HTMLElement | null = null;
  onSeen?: () => void;
  private stop: (() => void) | undefined;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private left = 0;
  private dur = 0;
  private acc = new Map<number, number>();
  private focusN = 0;

  constructor(private o: TrayOptions) {
    super({
      key: 0,
      open: false,
      out: false,
      folded: false,
      done: false,
      timed: false,
      files: [],
      p: 1,
      focusReq: { n: 0, target: 'none' },
    });
  }
  start() {
    this.stop?.();
    this.stop = addTicker(this);
  }
  watch(el: Element) {
    return watchVisible(this, el);
  }
  alive() {
    return this.snap.open;
  }
  focusNewest(prev: Element | null) {
    this.returnTo = (prev as HTMLElement | null) ?? this.returnTo;
    this.set({ focusReq: { n: ++this.focusN, target: 'tray' } });
  }
  /** Where focus came from; read once, it is forgotten. */
  takeReturnTo(): HTMLElement | null {
    const to = this.returnTo;
    this.returnTo = null;
    return to;
  }
  get paused() {
    return !this.vis || document.hidden || this.hover || this.focusWithin;
  }
  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }
  private say(text: string, urgent = false) {
    this.o.say(text, urgent);
  }

  /** Starts a fresh batch of uploads. */
  begin() {
    setActiveTicker(this);
    this.left = 0;
    this.dur = 0;
    this.acc.clear();
    this.set({
      key: this.snap.key + 1,
      open: true,
      out: false,
      folded: false,
      done: false,
      timed: false,
      p: 1,
      files: this.o.make(),
    });
    this.say(`Uploading ${this.snap.files.length} files`);
  }
  close() {
    if (!this.snap.open) return;
    this.set({ out: true });
    this.later(() => this.set({ open: false, out: false }), 300);
  }
  setFold(on: boolean, focus?: 'fold') {
    this.set({ folded: on, ...(focus ? { focusReq: { n: ++this.focusN, target: 'fold' as const } } : {}) });
  }
  setHover(on: boolean) {
    this.hover = on;
  }
  setFocusWithin(on: boolean) {
    this.focusWithin = on;
    if (on) setActiveTicker(this);
  }
  remove(id: number, focusNext: { id?: number } | null) {
    const f = this.snap.files.find((x) => x.id === id);
    if (!f) return;
    f.st = 'gone';
    this.set({
      files: [...this.snap.files],
      focusReq: { n: ++this.focusN, target: 'tile', id: String(focusNext?.id ?? '') },
    });
    this.say(`${f.n} removed`);
    this.later(() => this.set({ files: this.snap.files.filter((x) => x.st !== 'gone') }), 260);
    this.check();
  }
  retry(id: number) {
    const f = this.snap.files.find((x) => x.id === id);
    if (!f) return;
    f.st = 'run';
    delete f.failAt;
    this.set({ files: [...this.snap.files], done: false, timed: false });
    this.left = 0;
    this.dur = 0;
    this.set({ focusReq: { n: ++this.focusN, target: 'tile', id: String(id), action: 'rm' } });
    this.say(`Retrying ${f.n}`);
  }
  view() {
    this.say('Opening Reports');
    this.close();
  }
  closeAll() {
    this.say(this.snap.done ? 'Closed' : 'Uploads cancelled');
    this.close();
  }

  /** After a file settles: when none run any more, the tray reports and (all well) folds and starts its countdown. */
  private check() {
    const fs = this.snap.files.filter((f) => f.st !== 'gone');
    if (fs.some((f) => f.st === 'run')) return;
    if (this.snap.done) return;
    const bad = fs.some((f) => f.st === 'bad');
    this.set({ done: true });
    this.say(
      bad
        ? `${fs.filter((f) => f.st === 'ok').length} of ${fs.length} files uploaded, one failed`
        : `${fs.length} files uploaded`,
      bad,
    );
    if (!fs.length) {
      this.close();
      return;
    }
    if (!bad) {
      this.later(() => {
        if (this.snap.open && this.snap.done) this.setFold(true);
      }, 1200);
      this.dur = 6000;
      this.left = 6000;
      this.set({ timed: true, p: 1 });
    }
  }

  tick(dt: number) {
    if (!this.snap.open || !this.vis) return;
    let ch = false;
    this.snap.files.forEach((f) => {
      if (f.st !== 'run') return;
      f.g = Math.min(1, f.g + (((f.rate / f.mb) * dt) / 1000) * (0.7 + Math.random() * 0.6));
      if (f.failAt && f.g >= f.failAt) {
        f.g = f.failAt;
        f.st = 'bad';
      } else if (f.g >= 1) f.st = 'ok';
      const t = (this.acc.get(f.id) ?? 0) + dt;
      if (t > 180 || f.st !== 'run') {
        this.acc.set(f.id, 0);
        ch = true;
      } else this.acc.set(f.id, t);
    });
    if (ch) {
      this.set({ files: [...this.snap.files] });
      this.check();
    }
    if (this.dur && !this.paused) {
      this.left -= dt;
      this.set({ p: Math.max(0, this.left / this.dur) });
      if (this.left <= 0) this.close();
    }
  }
  destroy() {
    this.stop?.();
    this.stop = undefined;
    this.timers.forEach(clearTimeout);
    this.timers.clear();
  }
}
