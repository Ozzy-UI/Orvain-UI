/**
 * The engine of the status modal blocks (refined, morph, stakes): the demo
 * content of the four statuses, the controller that runs the round trip of a
 * notice (trigger, dialog, confirm, toast with Undo), the "don't show this
 * again" memory, the press-and-hold gesture and the shared-element motion.
 * Plain TypeScript with no framework imports, so React and Vue draw the same
 * thing from one model.
 */

import { MOTION_FALLBACK, motionEasing, motionMs, motionTiming, timeToMs } from '../motion';

export type StatusKey = 'error' | 'warning' | 'success' | 'info';
export type StatusModalLook = 'refined' | 'morph' | 'stakes';

export const STATUS_ORDER: readonly StatusKey[] = ['error', 'warning', 'success', 'info'];

/** The words of one notice. The dialog says `title` and `body`; `done` is the toast after the action. */
export interface StatusModalCopy {
  title: string;
  body: string;
  cancel: string;
  ok: string;
  /** Label of the primary while the action runs. */
  busy: string;
  /** Toast after the action. */
  done: string;
  /** Warning only: toast after Undo. */
  restored?: string;
  /** Stakes only: label of the press-and-hold confirm. */
  hold?: string;
}

export interface StatusSceneRow {
  /** A two-letter badge, a neutral dot or a green dot in front of the name. */
  lead: 'initials' | 'dot' | 'good';
  mark?: string;
  name: string;
  meta: string;
}

/** The page behind the modal: one card with the button that opens it. */
export interface StatusScene {
  icon: 'user-group' | 'component' | 'rocket' | 'calendar';
  crumb: string;
  title: string;
  meta: string;
  trigger: string;
  /** `secondary` is the soft grey button, `primary` the ink one. */
  triggerLook: 'primary' | 'secondary';
  triggerIcon?: 'delete';
  /** Label of the trigger while the action runs before the dialog opens (success). */
  pre?: string;
  eyebrow: string;
  rows: StatusSceneRow[];
}

/** What the stakes look draws above the title: the fact the sentence is about. */
export type StatusEvidence =
  | { kind: 'meter'; label: string; used: number; limit: number; leftNote: string; rightNote: string }
  | { kind: 'chips'; label: string; count: number; unit: string; chips: string[]; more: string }
  | { kind: 'roll'; label: string; prefix: string; from: string; to: string; name: string; leftNote: string; rightNote: string }
  | { kind: 'window'; label: string; value: number; unit: string; start: number; length: number; span: number; ticks: string[]; name: string };

export interface StatusDemo {
  role: 'dialog' | 'alertdialog';
  /** Which action gets focus when the dialog opens (an alert dialog puts it on the safe one). */
  focus: 'ok' | 'cancel';
  /** The primary destroys something: solid red, and press-and-hold in the stakes look. */
  danger?: boolean;
  copy: StatusModalCopy;
  scene: StatusScene;
  evidence: StatusEvidence;
}

export interface StatusAppFrame {
  workspace: string;
  initials: string;
  person: string;
}

export const STATUS_APP: StatusAppFrame = { workspace: 'Northwind design', initials: 'AR', person: 'Ana Ruiz' };

export const STATUS_DEMO: Record<StatusKey, StatusDemo> = {
  error: {
    role: 'alertdialog',
    focus: 'ok',
    copy: {
      title: 'This workspace is over its seat limit',
      body: "Two people were added after the plan's twenty seats were taken. Nobody has lost access yet.",
      cancel: 'Dismiss',
      ok: 'Manage seats',
      busy: 'Opening…',
      done: 'Seat settings opened',
    },
    scene: {
      icon: 'user-group',
      crumb: 'Members',
      title: 'Members',
      meta: '22 of 20 seats · Team plan',
      trigger: 'Invite people',
      triggerLook: 'primary',
      eyebrow: 'People',
      rows: [
        { lead: 'initials', mark: 'AR', name: 'Ana Ruiz', meta: 'Admin' },
        { lead: 'initials', mark: 'KS', name: 'Kenji Sato', meta: 'Editor' },
        { lead: 'initials', mark: 'MH', name: 'Maximilian Hoffmann-Vasquez', meta: 'Added today' },
      ],
    },
    evidence: { kind: 'meter', label: 'Seats', used: 22, limit: 20, leftNote: '20 included in Team plan', rightNote: '2 over' },
  },
  warning: {
    role: 'alertdialog',
    focus: 'cancel',
    danger: true,
    copy: {
      title: 'Deleting this component cannot be undone',
      body: 'Forty-one screens still place it. They will fall back to the unstyled element.',
      cancel: 'Keep it',
      ok: 'Delete',
      busy: 'Deleting…',
      done: 'Button · Primary deleted',
      restored: 'Button · Primary restored',
      hold: 'Hold to delete',
    },
    scene: {
      icon: 'component',
      crumb: 'Components',
      title: 'Button · Primary',
      meta: 'Placed in 41 screens · edited 2 days ago',
      trigger: 'Delete',
      triggerLook: 'secondary',
      triggerIcon: 'delete',
      eyebrow: 'Used in',
      rows: [
        { lead: 'dot', name: 'Checkout', meta: '12 places' },
        { lead: 'dot', name: 'Sign in', meta: '6 places' },
        { lead: 'dot', name: 'Account settings', meta: '4 places' },
      ],
    },
    evidence: { kind: 'chips', label: 'Will break', count: 41, unit: 'screens', chips: ['Checkout · 12', 'Sign in · 6', 'Account settings · 4'], more: '+19 more' },
  },
  success: {
    role: 'dialog',
    focus: 'ok',
    copy: {
      title: 'Orvain UI 2.4 is published',
      body: 'Every project on the library sees it from now on. Older versions stay available for a year.',
      cancel: 'Close',
      ok: 'Release notes',
      busy: 'Opening…',
      done: 'Release notes opened',
    },
    scene: {
      icon: 'rocket',
      crumb: 'Releases',
      title: 'Orvain UI 2.4',
      meta: '12 components and 3 tokens changed',
      trigger: 'Publish 2.4',
      triggerLook: 'primary',
      pre: 'Publishing…',
      eyebrow: 'In this release',
      rows: [
        { lead: 'dot', name: 'Combobox', meta: 'New' },
        { lead: 'dot', name: 'Date picker', meta: 'Updated' },
        { lead: 'dot', name: 'Colour tokens', meta: 'Updated' },
      ],
    },
    evidence: { kind: 'roll', label: 'Published', prefix: '2.', from: '3', to: '4', name: 'Version 2.4', leftNote: '312 projects updated', rightNote: '2.3 stays available until Nov 2027' },
  },
  info: {
    role: 'dialog',
    focus: 'ok',
    copy: {
      title: 'Maintenance on Sunday at 02:00 UTC',
      body: 'Editing will be read-only for about twenty minutes. Nothing already saved is affected.',
      cancel: 'Later',
      ok: 'Remind me',
      busy: 'Saving…',
      done: 'Reminder set for Sunday, 01:45 UTC',
    },
    scene: {
      icon: 'calendar',
      crumb: 'Status',
      title: 'Workspace status',
      meta: 'All systems normal · maintenance on Sunday',
      trigger: 'View notice',
      triggerLook: 'secondary',
      eyebrow: 'Services',
      rows: [
        { lead: 'good', name: 'Editor', meta: 'Operational' },
        { lead: 'good', name: 'Exports', meta: 'Operational' },
        { lead: 'good', name: 'Sync', meta: 'Operational' },
      ],
    },
    evidence: { kind: 'window', label: 'Read-only window', value: 20, unit: 'min', start: 120, length: 20, span: 240, ticks: ['00:00', '01:00', '02:00', '03:00', '04:00 UTC'], name: 'Read-only from 02:00 to 02:20 UTC' },
  },
};

/** The same four notices at their longest, for stress tests (`?long` in the preview). */
export const STATUS_DEMO_LONG: Record<StatusKey, StatusDemoOverride> = {
  error: {
    copy: {
      title: 'The Northwind Logistics product design workspace is over its twenty-seat Team plan limit',
      body: "Two people (Maximilian Hoffmann-Vasquez and Anastasia Oyelaran-Whitfield) were added after the plan's twenty seats were taken this morning. Nobody has lost access yet, and nothing changes until the next invoice on 1 December.",
      cancel: 'Dismiss for now',
      ok: 'Manage seats and billing',
      busy: 'Opening seat settings…',
      done: 'Seat and billing settings opened in a new tab',
    },
    scene: { title: 'Northwind Logistics product design members', meta: '22 of 20 seats · Team plan, billed $12,450,000 a year' },
  },
  warning: {
    copy: {
      title: '“Button · Primary with leading icon and loading state” cannot be restored once deleted',
      body: 'Forty-one screens across Checkout, Sign in, Account settings and the Northwind Logistics partner portal still place it. Every instance will fall back to the unstyled element.',
      cancel: 'Keep the component',
      ok: 'Delete component permanently',
      busy: 'Deleting component…',
      done: '“Button · Primary with leading icon and loading state” deleted',
      restored: '“Button · Primary with leading icon and loading state” restored',
      hold: 'Hold to delete permanently',
    },
    scene: { title: 'Button · Primary with leading icon and loading state', meta: 'Placed in 41 screens across 4 projects · edited 2 days ago by Anastasia Oyelaran-Whitfield' },
    evidence: { kind: 'chips', label: 'Will break', count: 41, unit: 'screens', chips: ['Checkout · 12', 'Sign in · 6', 'Northwind Logistics partner portal · 19'], more: '+4 more' },
  },
  success: {
    copy: {
      title: 'Orvain UI 2.4.0-release-candidate.12 is published to every Northwind Logistics project',
      body: 'All 312 projects on the library see it from now on, including the partner portal. Older versions, back to 1.8, stay available for a full year after today.',
      cancel: 'Close this',
      ok: 'Read the full release notes',
      busy: 'Opening release notes…',
      done: 'Release notes for 2.4.0-release-candidate.12 opened',
    },
    scene: { title: 'Orvain UI 2.4.0-release-candidate.12', meta: '12 components, 3 tokens and 41 icons changed since 2.3.7' },
  },
  info: {
    copy: {
      title: 'Planned maintenance on Sunday 14 December, 02:00–02:20 UTC, in every European region',
      body: 'The editor, comments and exports will be read-only for about twenty minutes while the database moves to new hardware. Nothing already saved is affected.',
      cancel: 'Remind me later',
      ok: 'Remind me an hour before',
      busy: 'Saving the reminder…',
      done: 'Reminder set for Sunday 14 December, 01:00 UTC',
    },
    scene: { title: 'Northwind Logistics workspace status', meta: 'All systems normal · maintenance on Sunday 14 December' },
  },
};

/** Any part of a status's demo can be replaced; what is left out keeps the demo. */
export interface StatusDemoOverride {
  role?: StatusDemo['role'];
  focus?: StatusDemo['focus'];
  danger?: boolean;
  copy?: Partial<StatusModalCopy>;
  scene?: Partial<StatusScene>;
  evidence?: StatusEvidence;
}

export type StatusModalContent = Partial<Record<StatusKey, StatusDemoOverride>>;

export function resolveStatusDemo(status: StatusKey, content?: StatusModalContent): StatusDemo {
  const base = STATUS_DEMO[status];
  const over = content?.[status];
  if (!over) return base;
  return {
    ...base,
    ...(over.role ? { role: over.role } : null),
    ...(over.focus ? { focus: over.focus } : null),
    ...(over.danger != null ? { danger: over.danger } : null),
    copy: { ...base.copy, ...over.copy },
    scene: { ...base.scene, ...over.scene },
    evidence: over.evidence ?? base.evidence,
  };
}

/* ── "Don't show this again": remembered per notice ───────────────────── */

export interface NoticeStore {
  get(id: string): boolean;
  set(id: string, muted: boolean): void;
}

/**
 * Remembers which notices the reader turned off. One localStorage key per
 * notice; a browser that refuses storage (private window, blocked site data)
 * keeps the choice for the page's lifetime instead.
 */
function createNoticeStore(prefix = 'orvain.notice.'): NoticeStore {
  const memory = new Map<string, boolean>();
  return {
    get(id) {
      try {
        const raw = globalThis.localStorage?.getItem(prefix + id);
        if (raw != null) return raw === '1';
      } catch {
        /* storage is blocked: fall through to memory */
      }
      return memory.get(id) ?? false;
    },
    set(id, muted) {
      memory.set(id, muted);
      try {
        if (muted) globalThis.localStorage?.setItem(prefix + id, '1');
        else globalThis.localStorage?.removeItem(prefix + id);
      } catch {
        /* the memory copy above still holds */
      }
    },
  };
}

/* ── The controller ───────────────────────────────────────────────────── */

export type StatusPhase = 'closed' | 'preparing' | 'open' | 'confirming' | 'leaving';

export interface StatusToast {
  id: number;
  text: string;
  tone: StatusKey | 'neutral';
  undo: boolean;
  /** `measure`: laid out but invisible, so the dialog can fold into it; `still`: shown without the entrance (the dialog just became it). */
  mode: 'in' | 'measure' | 'still' | 'out';
}

export interface StatusModalState {
  status: StatusKey;
  phase: StatusPhase;
  /** Why the dialog is closing. */
  leaving: 'cancel' | 'confirm' | null;
  /** The close is a shared-element motion the view runs (morph look); otherwise a timer closes it. */
  animated: boolean;
  deleted: boolean;
  published: boolean;
  muted: Record<StatusKey, boolean>;
  toast: StatusToast | null;
  /** Bumps whenever focus should go back to the trigger. */
  returnFocus: number;
}

export interface StatusModalHandlers {
  onStatusChange?: ((status: StatusKey) => void) | undefined;
  onConfirm?: ((status: StatusKey) => void) | undefined;
  onCancel?: ((status: StatusKey) => void) | undefined;
  onUndo?: ((status: StatusKey) => void) | undefined;
}

export interface StatusModalOptions {
  look: StatusModalLook;
  status?: StatusKey;
  /** One key per notice: `${noticeId}.${status}`. */
  noticeId?: string | undefined;
  store?: NoticeStore;
  reducedMotion?: () => boolean;
  /** Return false while focus is inside the toast, so it waits instead of closing under the reader. */
  canDismissToast?: () => boolean;
  handlers?: StatusModalHandlers;
  /** Words the controller has to say itself (set by the view each render). */
  askAgain?: (status: StatusKey) => string;
  /** Resolves the words of a status (the view's `content`). */
  demo?: (status: StatusKey) => StatusDemo;
}

const TOAST_MS = 5200;
const SUCCESS_PRE_MS = 650;

export class StatusModalController {
  state: StatusModalState;
  options: StatusModalOptions;
  private listeners = new Set<() => void>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private toastTimer: ReturnType<typeof setTimeout> | undefined;
  private toastId = 0;
  private store: NoticeStore;

  constructor(options: StatusModalOptions) {
    this.options = options;
    this.store = options.store ?? createNoticeStore();
    this.state = {
      status: options.status ?? 'error',
      phase: 'closed',
      leaving: null,
      animated: false,
      deleted: false,
      published: false,
      muted: { error: false, warning: false, success: false, info: false },
      toast: null,
      returnFocus: 0,
    };
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };

  getSnapshot = () => this.state;

  private set(patch: Partial<StatusModalState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  private later(fn: () => void, ms: number) {
    const id = setTimeout(() => {
      this.timers.delete(id);
      fn();
    }, ms);
    this.timers.add(id);
  }

  private get reduced() {
    return this.options.reducedMotion?.() ?? false;
  }

  private noticeKey(status: StatusKey) {
    return `${this.options.noticeId ?? this.options.look}.${status}`;
  }

  private demo(status: StatusKey): StatusDemo {
    return this.options.demo?.(status) ?? STATUS_DEMO[status];
  }

  /** Reads the remembered choices (after mount: storage is not there on the server). */
  hydrate() {
    const muted = { ...this.state.muted };
    for (const k of STATUS_ORDER) muted[k] = this.store.get(this.noticeKey(k));
    this.set({ muted });
  }

  dispose() {
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    clearTimeout(this.toastTimer);
  }

  /** The notice kept as a property while the status is controlled from outside. */
  syncStatus(status: StatusKey) {
    if (status === this.state.status) return;
    this.dropToast();
    this.set({ status });
  }

  setStatus(status: StatusKey) {
    if (this.state.phase !== 'closed' || status === this.state.status) return;
    this.dropToast();
    this.set({ status });
    this.options.handlers?.onStatusChange?.(status);
  }

  private dropToast() {
    clearTimeout(this.toastTimer);
    if (this.state.toast) this.set({ toast: null });
  }

  /** The page's button. */
  press() {
    const { status, phase, deleted, muted } = this.state;
    if (phase !== 'closed') return;
    if (status === 'warning' && deleted) {
      this.options.handlers?.onUndo?.(status);
      this.set({ deleted: false, returnFocus: this.state.returnFocus + 1 });
      this.showToast(this.demo(status).copy.restored ?? '', false, status);
      return;
    }
    if (muted[status]) {
      this.complete(false);
      return;
    }
    if (status === 'success' && !this.reduced) {
      this.set({ phase: 'preparing' });
      this.later(() => {
        this.set({ published: true });
        this.openDialog();
      }, SUCCESS_PRE_MS);
      return;
    }
    if (status === 'success') this.set({ published: true });
    this.openDialog();
  }

  private openDialog() {
    clearTimeout(this.toastTimer);
    this.set({ phase: 'open', toast: null });
  }

  cancel(mute = false) {
    if (this.state.phase !== 'open') return;
    if (mute) this.remember();
    this.options.handlers?.onCancel?.(this.state.status);
    this.leave('cancel');
  }

  confirm(mute = false) {
    if (this.state.phase !== 'open') return;
    if (mute) this.remember();
    this.options.handlers?.onConfirm?.(this.state.status);
    this.set({ phase: 'confirming' });
    this.later(() => this.leave('confirm'), this.reduced ? 300 : this.options.look === 'morph' ? 760 : 720);
  }

  private remember() {
    const { status } = this.state;
    this.store.set(this.noticeKey(status), true);
    this.set({ muted: { ...this.state.muted, [status]: true } });
  }

  private leave(kind: 'cancel' | 'confirm') {
    const animated = this.options.look === 'morph' && !this.reduced;
    this.set({ phase: 'leaving', leaving: kind, animated });
    if (animated && kind === 'confirm') {
      // The toast is laid out, invisible, so the card can fold into it.
      const { status } = this.state;
      const copy = this.demo(status).copy;
      this.set({ toast: { id: ++this.toastId, text: copy.done, tone: status, undo: status === 'warning', mode: 'measure' } });
    }
    if (!animated) this.later(() => this.finish(), this.reduced ? 0 : 200);
  }

  /** The close is over: run the action (confirm) and hand focus back to the page's button. */
  finish() {
    if (this.state.phase !== 'leaving') return;
    const kind = this.state.leaving;
    const still = this.state.animated;
    this.set({ phase: 'closed', leaving: null, animated: false, returnFocus: this.state.returnFocus + 1 });
    if (kind === 'confirm') this.complete(still);
  }

  /** The action itself: from the dialog, or straight from the button when the notice is turned off. */
  private complete(still: boolean) {
    const { status } = this.state;
    const copy = this.demo(status).copy;
    const patch: Partial<StatusModalState> = { returnFocus: this.state.returnFocus + 1 };
    if (status === 'warning') patch.deleted = true;
    if (status === 'success') patch.published = true;
    this.set(patch);
    this.showToast(copy.done, status === 'warning', status, still);
  }

  showToast(text: string, undo: boolean, tone: StatusKey | 'neutral', still = false) {
    clearTimeout(this.toastTimer);
    this.set({ toast: { id: ++this.toastId, text, tone, undo, mode: still ? 'still' : 'in' } });
    const tick = () => {
      if (this.options.canDismissToast && !this.options.canDismissToast()) {
        this.toastTimer = setTimeout(tick, 1000);
        return;
      }
      if (!this.state.toast) return;
      this.set({ toast: { ...this.state.toast, mode: 'out' } });
      this.later(() => {
        if (this.state.toast?.mode === 'out') this.set({ toast: null });
      }, 220);
    };
    this.toastTimer = setTimeout(tick, TOAST_MS);
  }

  /** The toast's Undo (warning). */
  undo() {
    const { status, deleted } = this.state;
    if (!deleted) return;
    clearTimeout(this.toastTimer);
    this.options.handlers?.onUndo?.(status);
    this.set({ deleted: false, toast: null, returnFocus: this.state.returnFocus + 1 });
    this.showToast(this.demo(status).copy.restored ?? '', false, status);
  }

  /** "Turn on": the notice asks again. */
  unmute() {
    const { status } = this.state;
    this.store.set(this.noticeKey(status), false);
    this.set({ muted: { ...this.state.muted, [status]: false }, returnFocus: this.state.returnFocus + 1 });
    this.showToast(this.options.askAgain?.(status) ?? '', false, 'neutral');
  }
}

/* ── Press and hold ───────────────────────────────────────────────────── */

export interface HoldOptions {
  /** How long a press has to last, in ms. */
  duration?: number;
  onComplete: () => void;
  /** Return true to ignore presses (the action is already running). */
  disabled?: () => boolean;
}

/**
 * A confirm that needs a held press: a pointer held down, or Enter / Space held
 * from the keyboard. Releasing, leaving the button or losing focus cancels. The
 * button carries `data-holding` while a hold runs, for the fill. Returns the cleanup.
 */
export function attachHold(button: HTMLElement, { duration = 900, onComplete, disabled }: HoldOptions): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let on = false;
  const start = () => {
    if (on || disabled?.()) return;
    on = true;
    button.setAttribute('data-holding', '');
    timer = setTimeout(() => {
      on = false;
      button.removeAttribute('data-holding');
      onComplete();
    }, duration);
  };
  const stop = () => {
    if (!on) return;
    on = false;
    clearTimeout(timer);
    button.removeAttribute('data-holding');
  };
  const down = (e: PointerEvent) => {
    if (e.button > 0) return;
    e.preventDefault();
    button.focus();
    start();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    if (!e.repeat) start();
  };
  const keyUp = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') stop();
  };
  const noMenu = (e: Event) => e.preventDefault();
  button.addEventListener('pointerdown', down);
  button.addEventListener('pointerup', stop);
  button.addEventListener('pointerleave', stop);
  button.addEventListener('pointercancel', stop);
  button.addEventListener('keydown', key);
  button.addEventListener('keyup', keyUp);
  button.addEventListener('blur', stop);
  button.addEventListener('contextmenu', noMenu);
  return () => {
    stop();
    button.removeEventListener('pointerdown', down);
    button.removeEventListener('pointerup', stop);
    button.removeEventListener('pointerleave', stop);
    button.removeEventListener('pointercancel', stop);
    button.removeEventListener('keydown', key);
    button.removeEventListener('keyup', keyUp);
    button.removeEventListener('blur', stop);
    button.removeEventListener('contextmenu', noMenu);
  };
}

/* ── Shared-element motion (morph look) ───────────────────────────────── */

interface Box {
  cx: number;
  cy: number;
  w: number;
  h: number;
}
const box = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height };
};

/** Transform that makes `dialog` look like `from`, plus the radius that keeps the corner round. */
function foldedTo(from: Box, dialog: Box, radius: string) {
  const sx = from.w / dialog.w;
  const sy = from.h / dialog.h;
  return {
    transform: `translate(${from.cx - dialog.cx}px, ${from.cy - dialog.cy}px) scale(${sx}, ${sy})`,
    borderRadius: radius,
    sx,
    sy,
  };
}

/** The card's content that fades while the card itself folds: one wrapper, or the card's own children. */
export type MorphInner = HTMLElement | readonly HTMLElement[];

const fade = (inner: MorphInner, ...args: Parameters<HTMLElement['animate']>) => {
  for (const el of Array.isArray(inner) ? inner : [inner as HTMLElement]) el.animate(...args);
};

/** The dialog grows out of the button that opened it. `trigger` hides until the dialog is gone.
 *  `dialog` is the card (a Modal's `[data-part=surface]`), `inner` what it holds. */
export function morphIn(dialog: HTMLElement, inner: MorphInner, trigger: HTMLElement, reduced: boolean) {
  if (typeof dialog.animate !== 'function') return;
  if (reduced) {
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: motionMs(dialog, 'fast') });
    return;
  }
  const a = box(trigger);
  const b = box(dialog);
  const f = foldedTo(a, b, `${Math.min(999, a.h / 2 / (a.h / b.h))}px / ${a.h / 2 / (a.h / b.h)}px`);
  trigger.setAttribute('data-ghost', '');
  dialog.animate(
    [
      { transform: f.transform, borderRadius: f.borderRadius, background: getComputedStyle(trigger).backgroundColor },
      { transform: 'none', borderRadius: '20px' },
    ],
    motionTiming(dialog, 'slowest', 'standard'),
  );
  fade(inner, [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: motionMs(dialog, 'slowest'), easing: 'linear' });
}

/** Folds the dialog back into a target (the trigger, or the toast) and fades the scrim. */
export function morphOut(
  dialog: HTMLElement,
  inner: MorphInner,
  scrim: HTMLElement | null,
  target: HTMLElement,
  background: string,
  duration: number,
  done: () => void,
) {
  if (typeof dialog.animate !== 'function') {
    done();
    return;
  }
  const a = box(target);
  const b = box(dialog);
  const sx = a.w / b.w;
  const sy = a.h / b.h;
  scrim?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration - 20, fill: 'forwards' });
  fade(inner, [{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { duration, fill: 'forwards' });
  const f = foldedTo(a, b, `${a.h / 2 / sx}px / ${a.h / 2 / sy}px`);
  const an = dialog.animate(
    [
      { transform: 'none', borderRadius: '20px' },
      { transform: f.transform, borderRadius: f.borderRadius, background },
    ],
    { duration, easing: motionEasing(dialog, 'in-out'), fill: 'forwards' },
  );
  an.onfinish = done;
}

/** The fold's length for a plain close and for a close into the toast (the `slow` / `slower` steps' fallbacks; read live with `motionMs`). */
export const FOLD_BACK_MS = timeToMs(MOTION_FALLBACK['duration-slow']);
export const FOLD_TOAST_MS = timeToMs(MOTION_FALLBACK['duration-slower']);
