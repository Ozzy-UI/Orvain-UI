/**
 * The Tour Step blocks' engine: where a coachmark goes and how it stays inside its stage, the cut-out round a
 * target, which step is showing and what has been done, the keys that drive it and the demo content of the
 * three looks. Plain numbers and plain data in, plain numbers and plain data out: no DOM nodes are built here
 * (React and Vue draw the markup), so every function can be tested with numbers.
 */

export interface TourRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type TourSide = 'top' | 'bottom' | 'left' | 'right';
export type TourAlign = 'start' | 'center' | 'end';

const tourStepClamp = (v: number, min: number, max: number): number => Math.max(min, Math.min(max, v));

/** Below this stage width the card docks to the bottom (or top) as a sheet. */
const TOUR_STEP_DOCK_BELOW = 480;
/** Gap between a target and its card, and the margin the card keeps from the stage edge. */
const TOUR_STEP_GAP = 13;
const TOUR_STEP_MARGIN = 10;
/** The tail never sits closer than this to a corner of the card. */
const TOUR_STEP_TAIL_INSET = 22;

/** How much the page scales an element on screen (CSS zoom or a transform): its drawn width over its layout width, 1 when none. */
export const tourStepScale = (el: HTMLElement): number => {
  const w = el.offsetWidth;
  return w > 0 ? el.getBoundingClientRect().width / w : 1;
};

/** A rect measured on screen, `inside` a stage, in the stage's own layout pixels. */
export function tourStepRectIn(inside: DOMRect, scale: number, r: DOMRect): TourRect {
  const k = scale || 1;
  return { x: (r.left - inside.left) / k, y: (r.top - inside.top) / k, w: r.width / k, h: r.height / k };
}

/* ── the cut-out ─────────────────────────────────────────────────────────── */

export interface TourStepHole extends TourRect {
  /** Corner radius of the hole: the target's own radius plus the padding, or half the height for a circle. */
  radius: number;
}

/**
 * The hole round a target (a rect measured inside the stage): the target grown by `pad`, with a radius
 * concentric to the target's own (`radius`), or a full pill/circle when `round`.
 */
export function tourStepHole(target: TourRect, opts: { pad?: number | undefined; round?: boolean | undefined; radius?: number | undefined } = {}): TourStepHole {
  const pad = opts.pad ?? 6;
  const h = target.h + 2 * pad;
  const rect = { x: target.x - pad, y: target.y - pad, w: target.w + 2 * pad, h };
  return { ...rect, radius: opts.round ? h / 2 : Math.min((opts.radius ?? 0) + pad, h / 2) };
}

/** The four veil rects round a hole (top, bottom, left, right) for a stage of `width` x `height`. */
export function tourStepVeils(hole: TourRect, width: number, height: number): TourRect[] {
  const box = (x: number, y: number, w: number, h: number): TourRect => ({ x, y, w: Math.max(0, w), h: Math.max(0, h) });
  return [
    box(0, 0, width, hole.y),
    box(0, hole.y + hole.h, width, height - hole.y - hole.h),
    box(0, hole.y, hole.x, hole.h),
    box(hole.x + hole.w, hole.y, width - hole.x - hole.w, hole.h),
  ];
}

/* ── the card ────────────────────────────────────────────────────────────── */

export type TourPlaceSide = TourSide | 'dock' | 'dock-top';

export interface TourStepPlacement {
  side: TourPlaceSide;
  x: number;
  y: number;
  width: number;
  height: number;
  /** Where the tail sits along the card's edge, from the card's start (top for left/right). */
  tail: number;
}

export interface TourStepPlaceInput {
  hole: TourRect;
  /** The stage's size. */
  width: number;
  height: number;
  /** Height at the bottom of the stage that the card must leave free (a dock). */
  reserve?: number;
  side: TourSide;
  align: TourAlign;
  /** The card's preferred width. */
  cardWidth: number;
  /** The narrowest the card may get beside a target before another side is tried. */
  minWidth?: number;
  /** The card's height when it is `width` wide. */
  measure: (width: number) => number;
}

const OPPOSITE: Record<TourSide, TourSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/**
 * Places the card: on the preferred side of the hole if it fits, else the opposite, else below, else above;
 * centred, started or ended on the target, then shifted so it never leaves the stage. Beside a target it
 * slides along the edge instead. Under 480px wide it docks as a sheet to the bottom, or to the top when the
 * hole sits under it. The tail follows the target's centre, so it still points at it after a shift.
 */
export function tourStepPlace(input: TourStepPlaceInput): TourStepPlacement {
  const { hole, width: W, height: stageH, side, align, cardWidth, measure } = input;
  const H = stageH - (input.reserve ?? 0);
  const minW = input.minWidth ?? 230;
  const M = TOUR_STEP_MARGIN;
  const G = TOUR_STEP_GAP;
  if (W < TOUR_STEP_DOCK_BELOW) {
    const cw = W - 2 * 8;
    const ch = measure(cw);
    const under = hole.y + hole.h > H - 8 - ch - 6 && hole.y - 6 > 8 + ch;
    return { side: under ? 'dock-top' : 'dock', x: 8, y: under ? 8 : H - 8 - ch, width: cw, height: ch, tail: 0 };
  }
  let best: (TourStepPlacement & { fits: boolean }) | null = null;
  for (const s of new Set<TourSide>([side, OPPOSITE[side], 'bottom', 'top'])) {
    const avail = s === 'right' ? W - (hole.x + hole.w + G) - M : s === 'left' ? hole.x - G - M : W - 2 * M;
    const cw = Math.min(cardWidth, avail);
    if (cw < minW) continue;
    const ch = measure(cw);
    let p: TourStepPlacement & { fits: boolean };
    if (s === 'bottom' || s === 'top') {
      const y = s === 'bottom' ? hole.y + hole.h + G : hole.y - G - ch;
      const fits = s === 'bottom' ? y + ch <= H - M : y >= M;
      const x0 = align === 'start' ? hole.x : align === 'end' ? hole.x + hole.w - cw : hole.x + hole.w / 2 - cw / 2;
      const x = tourStepClamp(x0, M, W - M - cw);
      p = { side: s, x, y, width: cw, height: ch, tail: tourStepClamp(hole.x + hole.w / 2 - x, TOUR_STEP_TAIL_INSET, cw - TOUR_STEP_TAIL_INSET), fits };
    } else {
      const x = s === 'right' ? hole.x + hole.w + G : hole.x - G - cw;
      const y0 = align === 'start' ? hole.y - 10 : align === 'end' ? hole.y + hole.h - ch + 10 : hole.y + hole.h / 2 - ch / 2;
      const y = tourStepClamp(y0, M, Math.max(M, H - M - ch));
      p = { side: s, x, y, width: cw, height: ch, tail: tourStepClamp(hole.y + hole.h / 2 - y, TOUR_STEP_TAIL_INSET, ch - TOUR_STEP_TAIL_INSET), fits: ch <= H - 2 * M };
    }
    if (p.fits) {
      best = p;
      break;
    }
    best ??= p;
  }
  if (!best) {
    const cw = Math.max(0, W - 2 * M);
    const ch = measure(cw);
    best = { side: 'bottom', x: M, y: hole.y + hole.h + G, width: cw, height: ch, tail: tourStepClamp(hole.x + hole.w / 2 - M, TOUR_STEP_TAIL_INSET, Math.max(TOUR_STEP_TAIL_INSET, cw - TOUR_STEP_TAIL_INSET)), fits: false };
  }
  if (!best.fits && (best.side === 'bottom' || best.side === 'top')) best.y = tourStepClamp(best.y, M, Math.max(M, stageH - M - best.height));
  const { fits: _fits, ...placement } = best;
  void _fits;
  return placement;
}

/** The tail's box (its 12px square rotated 45deg, centre on the edge): left/top in px, null when docked. */
export function tourStepTail(p: TourStepPlacement): { left: number; top: number } | null {
  if (p.side === 'dock' || p.side === 'dock-top') return null;
  const left = p.side === 'right' ? -6 : p.side === 'left' ? p.width - 6 : p.tail - 6;
  const top = p.side === 'bottom' ? -6 : p.side === 'top' ? p.height - 6 : p.tail - 6;
  return { left, top };
}

/** The card's transform origin (the tail), so it grows from the target. */
export function tourStepOrigin(p: TourStepPlacement): string {
  if (p.side === 'dock') return '50% 100%';
  if (p.side === 'dock-top') return '50% 0%';
  const x = p.side === 'right' ? 0 : p.side === 'left' ? p.width : p.tail;
  const y = p.side === 'bottom' ? 0 : p.side === 'top' ? p.height : p.tail;
  return `${x}px ${y}px`;
}

/**
 * A tooltip over or beside a control: above (or at the right of a rail item), flipped below when there is
 * no room, then shifted so it stays inside the stage.
 */
export function tourStepTipPlace(
  anchor: TourRect,
  tip: { w: number; h: number },
  stage: { w: number; h: number },
  beside: 'above' | 'right' = 'above',
  gap = 8,
  margin = 6,
): { x: number; y: number } {
  let x: number;
  let y: number;
  if (beside === 'right') {
    x = anchor.x + anchor.w + gap;
    y = anchor.y + anchor.h / 2 - tip.h / 2;
  } else {
    x = anchor.x + anchor.w / 2 - tip.w / 2;
    y = anchor.y - tip.h - gap;
    if (y < margin) y = anchor.y + anchor.h + gap;
  }
  return { x: tourStepClamp(x, margin, stage.w - tip.w - margin), y: tourStepClamp(y, margin, stage.h - tip.h - margin) };
}

/* ── which step is showing ───────────────────────────────────────────────── */

export interface TourStepState {
  /** The current step. */
  index: number;
  /** A tour is running (the cut-out and the card are up). */
  active: boolean;
  /** Keys of the steps that were done by using the real control. */
  done: string[];
  /** The step "Resume" returns to; 0 after a finished tour. */
  resumeAt: number;
  /** The tour has been left (skipped, finished or paused) at least once. */
  ended: boolean;
  /** It was left by finishing. */
  finished: boolean;
  /** Counts every `go`, so going to the step you are on still re-places the card. */
  nonce: number;
}

export type TourStepAction =
  | { type: 'go'; index: number }
  | { type: 'end'; why: 'done' | 'skip' | 'pause' }
  | { type: 'mark'; key: string }
  | { type: 'clear' }
  | { type: 'restore'; saved: TourStepSaved };

export const tourStepInitial = (): TourStepState => ({ index: 0, active: false, done: [], resumeAt: 0, ended: false, finished: false, nonce: 0 });

/** The pure reducer: `count` is the number of steps. */
export function tourStepReduce(state: TourStepState, action: TourStepAction, count: number): TourStepState {
  switch (action.type) {
    case 'go': {
      if (action.index < 0 || action.index >= count) return state;
      return { ...state, index: action.index, active: true, resumeAt: action.index, nonce: state.nonce + 1 };
    }
    case 'end': {
      if (!state.active) return state;
      const finished = action.why === 'done';
      return { ...state, active: false, ended: true, finished, resumeAt: finished ? 0 : state.index };
    }
    case 'mark':
      return state.done.includes(action.key) ? state : { ...state, done: [...state.done, action.key] };
    case 'clear':
      return { ...state, done: [] };
    case 'restore': {
      const s = action.saved;
      return {
        ...state,
        index: tourStepClamp(s.index, 0, Math.max(0, count - 1)),
        done: s.done,
        ended: s.ended,
        finished: s.finished,
        resumeAt: s.ended ? (s.finished ? 0 : tourStepClamp(s.index, 0, Math.max(0, count - 1))) : state.resumeAt,
      };
    }
  }
}

/** What is kept between visits: where you were, what you did and whether you left. */
export interface TourStepSaved {
  index: number;
  done: string[];
  ended: boolean;
  finished: boolean;
}

export const tourStepSerialize = (s: Pick<TourStepState, 'index' | 'done' | 'ended' | 'finished'>): string =>
  JSON.stringify({ i: s.index, done: s.done, ended: s.ended, fin: s.finished });

/** Reads what `tourStepSerialize` wrote; anything else (a stale or broken value) is null. */
export function tourStepParse(raw: string | null | undefined): TourStepSaved | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as { i?: unknown; done?: unknown; ended?: unknown; fin?: unknown } | null;
    if (!v || typeof v !== 'object' || !Array.isArray(v.done)) return null;
    return {
      index: typeof v.i === 'number' && Number.isFinite(v.i) ? Math.max(0, Math.floor(v.i)) : 0,
      done: v.done.filter((d): d is string => typeof d === 'string'),
      ended: v.ended === true,
      finished: v.fin === true,
    };
  } catch {
    return null;
  }
}

/** Share of the tour reached, 0..100, for the progress line. */
export const tourStepPercent = (index: number, count: number): number => (count <= 0 ? 0 : ((index + 1) / count) * 100);
/** Two digits for the rolling counter: 2 becomes "02". */
export const tourStepPad = (n: number): string => String(Math.max(0, Math.round(n))).padStart(2, '0');
/** The steps that ask for a real action (they are what the checklist counts). */
export const tourStepActionKeys = (steps: readonly { key: string; act?: string }[]): string[] => steps.filter((s) => s.act).map((s) => s.key);
/** Whether `key` is a step still waiting for its action. */
export const tourStepWaiting = (step: { key: string; act?: string } | undefined, done: readonly string[]): boolean => !!step?.act && !done.includes(step.key);

/* ── keys and focus ──────────────────────────────────────────────────────── */

export type TourStepKeyAction = 'next' | 'back' | 'end' | null;

/**
 * What a key does in a running tour: Escape ends it from anywhere; the arrows step it while focus is in the
 * card (mirrored in right-to-left).
 */
export function tourStepKeyAction(key: string, inCard: boolean, rtl = false): TourStepKeyAction {
  if (key === 'Escape') return 'end';
  if (!inCard) return null;
  if (key === 'ArrowRight') return rtl ? 'back' : 'next';
  if (key === 'ArrowLeft') return rtl ? 'next' : 'back';
  return null;
}

/**
 * Tab inside the step wraps over `count` stops (the target first, then the card's controls): the index to
 * focus when Tab would leave the ends, or null to let the browser move on.
 */
export function tourStepTabWrap(count: number, current: number, shift: boolean): number | null {
  if (count <= 0) return null;
  if (shift && current <= 0) return count - 1;
  if (!shift && current === count - 1) return 0;
  return null;
}

const FOCUSABLE = 'button:not([disabled]), a[href]';
/** The buttons and links of a card, in order. */
export const tourStepFocusables = (root: Element | null): HTMLElement[] => (root ? Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)) : []);

/** The control inside a target that holds its focus: the target itself, its selected tab, else its first control. */
export function tourStepTargetFocus(target: Element | null): HTMLElement | null {
  if (!target) return null;
  if (target.matches('button,input')) return target as HTMLElement;
  return target.querySelector<HTMLElement>('[aria-selected="true"]') ?? target.querySelector<HTMLElement>('button,input');
}

/** Splits a sentence at its `[[key]]` marks, so a keycap can be drawn where the mark is (no markup is built here). */
export function tourStepSplitKeys(text: string): { text: string; key: boolean }[] {
  const out: { text: string; key: boolean }[] = [];
  const re = /\[\[(.+?)\]\]/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), key: false });
    out.push({ text: m[1]!, key: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), key: false });
  return out;
}

/* ── demo content ────────────────────────────────────────────────────────── */

/** The four controls the tour walks; each step points at the one with `data-tour="<key>"`. */
export type TourStepKey = 'view' | 'search' | 'new' | 'presence';

export interface TourStepCopy {
  key: TourStepKey;
  title: string;
  /** The sentence under the title; `[[⌘K]]` draws a keycap. */
  body: string;
  /** Hands-on: what to do, in the try-it row. */
  act: string;
  /** Hands-on: what the row says once it is done. */
  okText: string;
  /** Hands-on: the checklist row's name. */
  short: string;
  /** Hands-on: the checklist row's time. */
  time: string;
}

/** Where each step's card goes and the shape of its cut-out. */
export const TOUR_STEP_TARGETS: Record<TourStepKey, { side: TourSide; align: TourAlign; round?: boolean; pad?: number }> = {
  view: { side: 'bottom', align: 'start' },
  search: { side: 'bottom', align: 'center', round: true },
  new: { side: 'bottom', align: 'end' },
  presence: { side: 'bottom', align: 'end', round: true, pad: 5 },
};

export const TOUR_STEP_STEPS: TourStepCopy[] = [
  { key: 'view', title: 'Switch between views', body: 'Overview, blocks and tokens sit side by side. The arrow keys move between them.', act: 'Choose Blocks or Tokens', okText: 'View switched', short: 'Switch views', time: '10 sec' },
  { key: 'search', title: 'Find anything, fast', body: 'Search projects, blocks and tokens from anywhere. Press [[⌘K]] to jump straight in.', act: 'Press ⌘K or click search', okText: 'Search is open', short: 'Search', time: '10 sec' },
  { key: 'new', title: 'Start a project', body: 'New projects start from a template, so the first screen is never blank.', act: 'Click New project', okText: 'Project created', short: 'Create a project', time: '15 sec' },
  { key: 'presence', title: 'Your profile lives here', body: 'Set a name, a photo and your status so the team knows who edited what.', act: 'Click your avatar to set yourself away', okText: 'You are away', short: 'Set your status', time: '5 sec' },
];

/** The words of the mock workspace: view names, headings, the guide and the people. */
export interface TourStepWorkspaceCopy {
  brand: string;
  views: { overview: string; blocks: string; tokens: string };
  heads: Record<'overview' | 'blocks' | 'tokens', { title: string; meta: string }>;
  searchPlaceholder: string;
  newProject: string;
  untitled: string;
  draft: string;
  justNow: string;
  guideName: string;
  guideRole: string;
  userName: string;
  userRole: string;
}

export const TOUR_STEP_WORKSPACE: TourStepWorkspaceCopy = {
  brand: 'Orvain',
  views: { overview: 'Overview', blocks: 'Blocks', tokens: 'Tokens' },
  heads: {
    overview: { title: 'Projects', meta: '4 active · updated 2 min ago' },
    blocks: { title: 'Blocks', meta: '15 in 2 groups' },
    tokens: { title: 'Tokens', meta: '252 across 2 sets' },
  },
  searchPlaceholder: 'Search projects',
  newProject: 'New project',
  untitled: 'Untitled project',
  draft: 'Draft',
  justNow: 'Just now',
  guideName: 'Morgan from Orvain',
  guideRole: 'Your guide',
  userName: 'Ethan Brooks',
  userRole: 'Product designer',
};

export type TourStepProjectIcon = 'grid' | 'settings' | 'folder' | 'chart' | 'package' | 'sparkles' | 'swatch' | 'text' | 'play' | 'help';
export type TourStepHue = 'blue' | 'violet' | 'green' | 'orange' | 'pink' | 'teal';
export type TourStepTagTone = 'review' | 'draft' | 'live' | 'new' | 'synced' | 'changed';

export interface TourStepProject {
  name: string;
  meta: string;
  icon: TourStepProjectIcon;
  hue: TourStepHue;
  tag: { label: string; tone: TourStepTagTone };
  /** Which of the faces (by index into the `faces` prop) work on it. */
  faces: number[];
}

export const TOUR_STEP_PROJECTS: Record<'overview' | 'blocks' | 'tokens', TourStepProject[]> = {
  overview: [
    { name: 'Marketing site', meta: 'Updated 2 hours ago', icon: 'grid', hue: 'blue', tag: { label: 'In review', tone: 'review' }, faces: [0, 1, 2] },
    { name: 'Billing settings', meta: 'Updated yesterday', icon: 'settings', hue: 'orange', tag: { label: 'Draft', tone: 'draft' }, faces: [1, 3] },
    { name: 'Docs refresh', meta: 'Updated 3 days ago', icon: 'folder', hue: 'green', tag: { label: 'Live', tone: 'live' }, faces: [2, 3, 0] },
    { name: 'Mobile app', meta: 'Updated last week', icon: 'chart', hue: 'violet', tag: { label: 'Draft', tone: 'draft' }, faces: [0] },
  ],
  blocks: [
    { name: 'Pricing tables', meta: '12 blocks', icon: 'package', hue: 'green', tag: { label: 'Live', tone: 'live' }, faces: [2, 0] },
    { name: 'Onboarding tours', meta: '3 blocks', icon: 'sparkles', hue: 'violet', tag: { label: 'New', tone: 'new' }, faces: [3] },
    { name: 'Navbars', meta: '9 blocks', icon: 'grid', hue: 'blue', tag: { label: 'Live', tone: 'live' }, faces: [1] },
    { name: 'Status modals', meta: '4 blocks', icon: 'help', hue: 'orange', tag: { label: 'Live', tone: 'live' }, faces: [0, 2] },
  ],
  tokens: [
    { name: 'Colour', meta: '214 tokens', icon: 'swatch', hue: 'pink', tag: { label: 'Synced', tone: 'synced' }, faces: [0, 1] },
    { name: 'Typography', meta: '38 tokens', icon: 'text', hue: 'teal', tag: { label: 'Synced', tone: 'synced' }, faces: [2] },
    { name: 'Spacing', meta: '24 tokens', icon: 'grid', hue: 'blue', tag: { label: 'Synced', tone: 'synced' }, faces: [1] },
    { name: 'Motion', meta: '12 tokens', icon: 'play', hue: 'violet', tag: { label: 'Changed', tone: 'changed' }, faces: [3, 0] },
  ],
};

/** Hue of each checklist row of the hands-on look, by step key. */
export const TOUR_STEP_CHECKLIST_HUES: Record<TourStepKey, TourStepHue> = { view: 'blue', search: 'violet', new: 'green', presence: 'orange' };
