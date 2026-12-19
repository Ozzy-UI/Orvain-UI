/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * The state of the six toast blocks: Toast (stack, island, lifecycle) and Attachment toast (refined, upload tray,
 * peek). Each block is a small app screen with the buttons that send messages and the toaster that shows them.
 * Errors are role="alert" and never close by themselves; everything else is a polite status that closes on a timer
 * the toaster pauses while you are on it. This file sends the messages and answers their buttons; it draws nothing.
 */
import { Store } from './clock';
import {
  IslandMachine,
  ToasterMachine,
  TrayMachine,
  type ToastItem,
} from './toasters';
import {
  ATTACHMENT_SAYS,
  attachmentMessage,
  attachmentUndone,
  demoJobs,
  demoUploads,
  intentFollowUp,
  intentMessage,
  JOB_KEYS,
  TOAST_INTENTS,
  type ToastIntent,
  type ToastJobKey,
} from './toastDemo';

export type ToastBlockKind = 'stack' | 'island' | 'lifecycle' | 'attachment' | 'tray' | 'peek';

export interface ToastBlockLabels {
  dismiss: string;
  region: string;
  earlier: string;
  more: string;
  moreOne: string;
  moreMany: string;
  send: string;
  startJob: string;
  uploads: string;
  hintNewest: string;
  hintTray: string;
  hintFold: string;
  info: string;
  warning: string;
  success: string;
  error: string;
  update: string;
  cancel: string;
  showFiles: string;
  hideFiles: string;
  closeTray: string;
  peek: string;
  hide: string;
  view: string;
  retry: string;
}

export const DEFAULT_TOAST_LABELS: ToastBlockLabels = {
  dismiss: 'Dismiss',
  region: 'Notifications, Alt+T',
  earlier: 'Earlier messages',
  more: 'more',
  moreOne: '{n} more message',
  moreMany: '{n} more messages',
  send: 'Send a toast',
  startJob: 'Start a job',
  uploads: 'Uploads',
  hintNewest: 'jumps to the newest toast',
  hintTray: 'jumps to the tray,',
  hintFold: 'folds it',
  info: 'Info',
  warning: 'Warning',
  success: 'Success',
  error: 'Error',
  update: 'Update',
  cancel: 'Cancel',
  showFiles: 'Show files',
  hideFiles: 'Hide files',
  closeTray: 'Cancel uploads and close',
  peek: 'Peek',
  hide: 'Hide',
  view: 'View',
  retry: 'Retry',
};

export interface ToastBlockEvent {
  type: 'send' | 'action' | 'dismiss';
  /** The intent, job or action involved. */
  name?: string;
}

export interface ToastBlockOptions {
  kind: ToastBlockKind;
  long?: boolean;
  labels?: Partial<ToastBlockLabels>;
  /** Send a few toasts the first time the block scrolls into view. Default true. */
  autoPlay?: boolean;
  onEvent?: (event: ToastBlockEvent) => void;
}

/** The words a polite or assertive live region says next. */
export interface Announcement {
  polite: string;
  urgent: string;
}
export class Announcer extends Store<Announcement> {
  private timers: Record<string, ReturnType<typeof setTimeout> | undefined> = {};
  constructor() {
    super({ polite: '', urgent: '' });
  }
  say = (message: string, urgent = false): void => {
    const key = urgent ? 'urgent' : 'polite';
    this.set({ [key]: '' } as Partial<Announcement>);
    clearTimeout(this.timers[key]);
    this.timers[key] = setTimeout(() => this.set({ [key]: message } as Partial<Announcement>), 40);
  };
  destroy() {
    clearTimeout(this.timers.polite);
    clearTimeout(this.timers.urgent);
  }
}

/** What happens on the sheet behind the toasts: a folder that flashes, rows that are flagged, a refresh. */
export interface SceneSnapshot {
  folder: string;
  flash: boolean;
  flag: boolean;
  fresh: number;
  updated: string;
}
export class SceneStore extends Store<SceneSnapshot> {
  private t: ReturnType<typeof setTimeout> | undefined;
  constructor() {
    super({ folder: 'Reports', flash: false, flag: false, fresh: 0, updated: 'Updated 09:12 · 14,208 rows' });
  }
  setFolder(name: string) {
    this.set({ folder: name, flash: true });
    clearTimeout(this.t);
    this.t = setTimeout(() => this.set({ flash: false }), 700);
  }
  setFlag(on: boolean) {
    this.set({ flag: on });
  }
  refresh() {
    this.set({ fresh: this.snap.fresh + 1, updated: 'Updated just now · 14,211 rows' });
  }
  destroy() {
    clearTimeout(this.t);
  }
}

export interface FireButton {
  key: string;
  name: string;
  /** The colour dot: `d-<intent>`. */
  dot: string;
  icon?: string;
}

/** One job toast: a gauge that fills, then lands as done or failed. */
type JobItem = ToastItem & { job: any; phase: 'run' | 'done' | 'fail'; g: number; iv?: ReturnType<typeof setInterval> };

export class ToastBlockMachine {
  readonly kind: ToastBlockKind;
  readonly long: boolean;
  readonly labels: ToastBlockLabels;
  readonly announcer = new Announcer();
  readonly scene = new SceneStore();
  readonly toaster?: ToasterMachine;
  readonly island?: IslandMachine;
  readonly tray?: TrayMachine;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private seen = false;
  private unwatch: (() => void) | undefined;
  private fireFn: (name?: string) => void = () => {};

  constructor(private o: ToastBlockOptions) {
    this.kind = o.kind;
    this.long = !!o.long;
    this.labels = { ...DEFAULT_TOAST_LABELS, ...o.labels };
    const say = this.announcer.say;
    if (o.kind === 'island') this.island = new IslandMachine({ say });
    else if (o.kind === 'tray')
      this.tray = new TrayMachine({ make: () => demoUploads(this.long), say });
    else this.toaster = new ToasterMachine({ say });
    this.wire();
  }

  private emit(e: { type: 'send' | 'action' | 'dismiss'; name?: string }) {
    this.o.onEvent?.(e);
  }
  private later(fn: () => void, ms: number) {
    const t = setTimeout(() => {
      this.timers.delete(t);
      fn();
    }, ms);
    this.timers.add(t);
  }

  /** The buttons that send a toast. */
  get fires(): FireButton[] {
    const L = this.labels;
    const names: Record<string, string> = {
      info: L.info,
      warning: L.warning,
      success: L.success,
      error: L.error,
      update: L.update,
    };
    if (this.kind === 'lifecycle')
      return JOB_KEYS.map((k) => ({
        key: k,
        name: { upload: 'Upload a file', pdf: 'Export as PDF', sync: 'Sync with Sheets' }[k],
        dot: k === 'sync' ? 'd-error' : 'd-info',
        icon: demoJobs(false)[k].icon,
      }));
    if (this.kind === 'tray') return [{ key: 'upload', name: 'Upload 3 files', dot: '', icon: 'upload-04' }];
    const list: ToastIntent[] =
      this.kind === 'peek' ? ['info', 'warning', 'error'] : [...TOAST_INTENTS];
    const nm: Record<string, string> =
      this.kind === 'peek' ? { info: 'Ready', warning: 'Missing rows', error: 'Failed' } : names;
    return list.map((k) => ({ key: k, name: nm[k] ?? k, dot: `d-${k}` }));
  }

  fire(name?: string) {
    this.fireFn(name);
  }

  /** Replaces who hears the block's events (the views keep it current). */
  setOnEvent(fn: ((event: ToastBlockEvent) => void) | undefined): void {
    this.o = { ...this.o, ...(fn ? { onEvent: fn } : {}) };
  }

  /** Called by the view when a "send" button is pressed: remembers where focus returns to. */
  press(key: string, button: HTMLElement | null) {
    const t = this.toaster ?? this.island ?? this.tray;
    if (t) t.returnTo = button;
    this.fireFn(key);
  }

  private wire() {
    const k = this.kind;
    if (this.toaster && (k === 'stack' || k === 'lifecycle' || k === 'attachment' || k === 'peek')) {
      if (k === 'stack') this.wireIntents(this.toaster);
      else if (k === 'lifecycle') this.wireLifecycle(this.toaster);
      else this.wireAttachment(this.toaster, k === 'peek');
    } else if (this.island) this.wireIntents(this.island);
    else if (this.tray) {
      const tr = this.tray;
      this.fireFn = () => {
        this.emit({ type: 'send', name: 'upload' });
        tr.begin();
      };
      tr.clock.onSeen = () => this.autoPlay(() => this.later(() => this.fireFn(), 300));
    }
  }
  private autoPlay(fn: () => void) {
    if (this.seen || this.o.autoPlay === false) return;
    this.seen = true;
    fn();
  }

  /* intent toasts, shared by the stack and the island */
  private wireIntents(T: ToasterMachine | IslandMachine) {
    const long = this.long;
    const island = T instanceof IslandMachine;
    const f = intentFollowUp(long);
    const on = (a: string, it: ToastItem) => {
      if (a !== 'act') return;
      this.emit({ type: 'action', name: it.k });
      if (it.k === 'info')
        T.update(it, { k: 'success', text: f.downloaded, act: null, dur: 3000, pop: true });
      else if (it.k === 'warning') {
        this.scene.setFlag(true);
        T.dismiss(it);
        this.announcer.say('The two rows without September data are highlighted in the sheet');
      } else if (it.k === 'success' && it.act === 'Undo') {
        this.scene.setFolder('Reports');
        T.update(it, { k: 'success', text: f.movedBack, act: null, dur: 3000, pop: true });
      } else if (it.k === 'error') {
        T.update(it, { k: 'update', busy: true, text: f.again, act: null, dur: 0, say: 'Uploading again' });
        this.later(
          () => T.update(it, { k: 'success', busy: false, text: f.uploaded, dur: 5000, pop: true }),
          1700,
        );
      } else if (it.k === 'update') {
        this.scene.refresh();
        T.update(it, { k: 'success', text: f.latest, act: null, dur: 3000, pop: true });
      }
    };
    this.fireFn = (name = 'info') => {
      const kk = name as ToastIntent;
      if (kk === 'success') this.scene.setFolder('Archive');
      if (kk === 'warning') this.scene.setFlag(false);
      this.emit({ type: 'send', name: kk });
      T.push({ ...intentMessage(kk, long), on });
    };
    T.clock.onSeen = () =>
      this.autoPlay(() =>
        (island ? ['info', 'warning', 'success'] : ['warning', 'success', 'info']).forEach((kk, i) =>
          this.later(() => this.fireFn(kk), 250 + i * (island ? 700 : 380)),
        ),
      );
  }

  /* lifecycle: one toast follows a job */
  private wireLifecycle(T: ToasterMachine) {
    const jobs = demoJobs(this.long);
    const runJob = (it: JobItem) => {
      clearInterval(it.iv);
      it.iv = setInterval(() => {
        if (it.out) {
          clearInterval(it.iv);
          return;
        }
        it.g = Math.min(it.job.failAt || 1, it.g + 0.035 + Math.random() * 0.05);
        T.touch(it);
        if (it.job.failAt && it.g >= it.job.failAt) {
          clearInterval(it.iv);
          this.later(() => T.update(it, { phase: 'fail', dur: 0 }), 300);
        } else if (it.g >= 1) {
          clearInterval(it.iv);
          this.later(() => T.update(it, { phase: 'done', dur: 5000, say: it.job.done }), 250);
        }
      }, 220);
    };
    const on = (a: string, it: JobItem) => {
      if (a === 'cancel') {
        clearInterval(it.iv);
        T.dismiss(it);
        this.announcer.say('Cancelled');
        this.emit({ type: 'action', name: 'cancel' });
        return;
      }
      if (a === 'act' && it.phase === 'fail') {
        T.update(it, { phase: 'run', g: 0, dur: 0, say: it.job.run });
        runJob(it);
        return;
      }
      if (a === 'act') {
        this.emit({ type: 'action', name: it.job.act });
        T.dismiss(it);
        this.announcer.say(it.job.act === 'View' ? 'Opening the dashboard' : 'Download started');
      }
    };
    const start = (key: ToastJobKey) => {
      const j = jobs[key];
      this.emit({ type: 'send', name: key });
      const it = T.push({
        k: 'job',
        job: j,
        phase: 'run',
        g: 0,
        dur: 0,
        on: on as any,
        say: j.run,
        onGone: (x: any) => clearInterval(x.iv),
      }) as JobItem;
      runJob(it);
    };
    this.fireFn = (key = 'upload') => start(key as ToastJobKey);
    T.clock.onSeen = () =>
      this.autoPlay(() => {
        this.later(() => start('upload'), 300);
        this.later(() => start('sync'), 900);
      });
  }

  /* attachment toasts: a card with a title, a body and two buttons; the peek opens the sheet inside */
  private wireAttachment(T: ToasterMachine, peek: boolean) {
    const long = this.long;
    const on = (a: string, it: ToastItem) => {
      this.emit({ type: 'action', name: a });
      if (a === 'copy') {
        T.touch(it, { copied: true });
        this.announcer.say('Link copied');
        this.later(() => T.touch(it, { copied: false }), 1600);
        return;
      }
      if (a === 'peek') {
        T.touch(it, { pvOpen: !it.pvOpen, hold: !it.pvOpen });
        return;
      }
      if (a === 'review') {
        this.scene.setFlag(true);
        T.dismiss(it);
        this.announcer.say('The two rows without September data are highlighted in the sheet');
        return;
      }
      if (a === 'undo') {
        const u = attachmentUndone(long);
        T.update(it, { k: 'update', tag: 'Undone', title: u.title, body: u.body, acts: [], dur: 3500 });
        return;
      }
      if (a === 'retry') {
        T.update(it, { busy: true, tag: 'Retrying', say: 'Uploading again' });
        this.later(
          () =>
            T.update(it, {
              ...attachmentMessage('success', long),
              busy: false,
              peek: it.peek,
              pvOpen: false,
              hold: false,
              say: 'Uploaded',
            }),
          1600,
        );
        return;
      }
      if (a === 'reload') {
        this.scene.refresh();
        T.dismiss(it);
        this.announcer.say('Showing the latest version');
        return;
      }
      T.dismiss(it);
      this.announcer.say(ATTACHMENT_SAYS[a] || '');
    };
    const onEsc = (it: ToastItem) => {
      if (it.pvOpen) {
        on('peek', it);
        T.set2FocusAction(it, 'peek');
        return true;
      }
      return false;
    };
    this.fireFn = (name = 'info') => {
      if (name === 'warning') this.scene.setFlag(false);
      this.emit({ type: 'send', name });
      const m = attachmentMessage(name as ToastIntent, long);
      T.push({ ...m, on: on as any, onEsc: onEsc as any, peek, say: m.title });
    };
    T.clock.onSeen = () =>
      this.autoPlay(() =>
        (peek ? ['warning'] : ['success', 'info']).forEach((kk, i) =>
          this.later(() => this.fireFn(kk), 250 + i * 420),
        ),
      );
  }

  start() {
    this.toaster?.start();
    this.island?.start();
    this.tray?.start();
  }
  /** Keeps the autoplay and the clock tied to the screen the toasts land on. */
  watch(el: Element): () => void {
    const stops = [this.toaster, this.island, this.tray].map((t) => t?.watch(el));
    return () => stops.forEach((s) => s?.());
  }
  destroy() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.toaster?.snapshotItems().forEach((i) => clearInterval(i.iv));
    this.toaster?.destroy();
    this.island?.destroy();
    this.tray?.destroy();
    this.scene.destroy();
    this.announcer.destroy();
  }
}
