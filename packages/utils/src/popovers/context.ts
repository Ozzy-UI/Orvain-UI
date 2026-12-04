/**
 * State and timing of the three Context popover blocks (tour tips, learn by
 * doing, beacons): the demo projects list the tips point at, the pin / filter /
 * view state, the step machines of each direction and the hover-card timer.
 * Framework-free and markup-free; the views live in the React and Vue packages.
 */

/* ── the demo projects app ──────────────────────────────────────────────── */

export type ContextHue = 'blue' | 'violet' | 'green' | 'orange' | 'ink';
export type ContextProjectIcon = 'laptop' | 'sparkle' | 'idea' | 'smartphone';
/** The controls a tip can point at. */
export type ContextTarget = 'pin' | 'filter' | 'view' | 'share' | 'tips';
export type ContextView = 'list' | 'board';

export interface ContextPerson {
  initials: string;
  hue: ContextHue;
}

export interface ContextProject {
  id: string;
  title: string;
  due: string;
  hue: ContextHue;
  icon: ContextProjectIcon;
  who: readonly ContextPerson[];
  status: string;
  /** Shown by "Only mine". */
  mine: boolean;
}

export function contextProjects(long = false): ContextProject[] {
  return [
    {
      id: 'website',
      title: long ? 'Website refresh for the Northwind customer portal and partner pages' : 'Website refresh',
      due: 'Due 14 Nov',
      hue: 'blue',
      icon: 'laptop',
      who: [
        { initials: 'MA', hue: 'blue' },
        { initials: 'JL', hue: 'violet' },
      ],
      status: 'In review',
      mine: true,
    },
    {
      id: 'q4',
      title: 'Q4 campaign',
      due: 'Due 21 Nov',
      hue: 'violet',
      icon: 'sparkle',
      who: [{ initials: 'RK', hue: 'orange' }],
      status: 'Active',
      mine: false,
    },
    {
      id: 'brand',
      title: long ? 'Brand guidelines, second edition with the new illustration system' : 'Brand guidelines',
      due: 'Due 2 Dec',
      hue: 'green',
      icon: 'idea',
      who: [{ initials: 'MA', hue: 'blue' }],
      status: 'Draft',
      mine: true,
    },
    {
      id: 'mobile',
      title: 'Mobile onboarding',
      due: 'Due 9 Dec',
      hue: 'orange',
      icon: 'smartphone',
      who: [
        { initials: 'TS', hue: 'green' },
        { initials: 'RK', hue: 'orange' },
      ],
      status: 'Active',
      mine: false,
    },
  ];
}

export interface ContextAppState {
  /** Ids of the pinned projects. */
  pins: readonly string[];
  /** "Only mine" is on. */
  mine: boolean;
  view: ContextView;
}

export const CONTEXT_APP_START: ContextAppState = { pins: [], mine: false, view: 'list' };

export function contextTogglePin(state: ContextAppState, id: string): ContextAppState {
  const pins = state.pins.includes(id) ? state.pins.filter((p) => p !== id) : [...state.pins, id];
  return { ...state, pins };
}

export const contextSetMine = (state: ContextAppState, mine: boolean): ContextAppState => ({ ...state, mine });
export const contextSetView = (state: ContextAppState, view: ContextView): ContextAppState => ({ ...state, view });

export interface ContextRow {
  project: ContextProject;
  pinned: boolean;
  /** Filtered out by "Only mine". Hidden rows stay in the list so the others can slide. */
  hidden: boolean;
}

/** The rows in order: pinned first, then the list's own order. */
export function contextRows(projects: readonly ContextProject[], state: ContextAppState): ContextRow[] {
  const pinned = (p: ContextProject) => state.pins.includes(p.id);
  return projects
    .map((project, i) => ({ project, i }))
    .sort((a, b) => Number(pinned(b.project)) - Number(pinned(a.project)) || a.i - b.i)
    .map(({ project }) => ({ project, pinned: pinned(project), hidden: state.mine && !project.mine }));
}

export const contextVisibleCount = (projects: readonly ContextProject[], state: ContextAppState): number =>
  projects.filter((p) => !state.mine || p.mine).length;

/* ── tips ───────────────────────────────────────────────────────────────── */

export interface ContextTip {
  target: ContextTarget;
  title: string;
  body: string;
}

/** The four tour tips of the refined look, one per control. */
export function contextTips(long = false): ContextTip[] {
  return [
    {
      target: 'pin',
      title: 'Pin what matters',
      body: long
        ? 'Pinned projects stay at the top of every list, for you and only you, even after you change the filter or switch to the board.'
        : 'Pinned projects stay at the top of every list. Pin one from its row.',
    },
    {
      target: 'filter',
      title: 'Only your projects',
      body: long
        ? 'Narrow the list to the projects you own or have been added to, and switch back to everyone’s with the same button.'
        : 'Show just the projects you own, and back to everyone’s in one click.',
    },
    { target: 'view', title: 'Same projects, as a board', body: 'Switch to Board to see every project as a card, side by side.' },
    {
      target: 'share',
      title: 'Share the list',
      body: long
        ? 'Send a link to anyone at Northwind, or invite people by email to edit the list with you.'
        : 'Send a link, or invite people to edit with you.',
    },
  ];
}

/** Moves the tour by `delta`, clamped to the tips. */
export const contextTourGo = (step: number, delta: number, total: number): number => Math.max(0, Math.min(total - 1, step + delta));

/* ── learn by doing ─────────────────────────────────────────────────────── */

export type ContextDoEvent = 'pin' | 'filter' | 'view';

export interface ContextDoStep {
  target: ContextDoEvent;
  /** What the app reports when it is done. */
  event: ContextDoEvent;
  title: string;
  body: string;
}

export function contextDoSteps(): ContextDoStep[] {
  return [
    { target: 'pin', event: 'pin', title: 'Pin a project', body: 'Pinned projects stay on top. Try it: pin any project from its row.' },
    { target: 'filter', event: 'filter', title: 'Show only yours', body: 'Press Only mine to hide the projects you’re not on.' },
    { target: 'view', event: 'view', title: 'See it as a board', body: 'Switch the view to Board. Pins and filters come with you.' },
  ];
}

export type ContextDoPhase = 'waiting' | 'nice' | 'done';
export interface ContextDoState {
  step: number;
  phase: ContextDoPhase;
}

export const CONTEXT_DO_START: ContextDoState = { step: 0, phase: 'waiting' };
/** How long "Nice" stays before the card moves on (ms). */
export const CONTEXT_DO_NICE_MS = 950;
export const CONTEXT_DO_NICE_REDUCED_MS = 300;

/** The app reported an action: the step it asks for is done. Anything else is ignored. */
export function contextDoEvent(state: ContextDoState, steps: readonly ContextDoStep[], event: ContextDoEvent): ContextDoState {
  if (state.phase !== 'waiting' || steps[state.step]?.event !== event) return state;
  return { ...state, phase: 'nice' };
}

/** "Nice" has been shown: the next step, or the final card. */
export function contextDoAdvance(state: ContextDoState, total: number): ContextDoState {
  if (state.phase !== 'nice') return state;
  return state.step < total - 1 ? { step: state.step + 1, phase: 'waiting' } : { ...state, phase: 'done' };
}

/** Which of the progress segments are filled. */
export function contextDoProgress(state: ContextDoState, total: number): boolean[] {
  return Array.from({ length: total }, (_, i) => state.phase === 'done' || i < state.step || (i === state.step && state.phase === 'nice'));
}

/* ── beacons ────────────────────────────────────────────────────────────── */

export interface ContextNews {
  target: ContextTarget;
  title: string;
  body: string;
}

export function contextNews(long = false): ContextNews[] {
  return [
    { target: 'pin', title: 'Pin to the top', body: 'Pinned projects stay first in every list.' },
    {
      target: 'view',
      title: 'Board view',
      body: long
        ? 'Every project as a card, grouped by stage, with the same filters and pins as the list.'
        : 'Every project as a card, with the same filters and pins.',
    },
    { target: 'share', title: 'Share with a link', body: 'Anyone at Northwind can open the list from a link.' },
  ];
}

export const beaconsLeft = (seen: readonly number[], total: number): number => total - seen.length;

/** The first beacon not retired yet, or -1. */
export function beaconsNext(seen: readonly number[], total: number): number {
  for (let i = 0; i < total; i++) if (!seen.includes(i)) return i;
  return -1;
}

export const beaconsRetire = (seen: readonly number[], index: number): number[] => (seen.includes(index) ? [...seen] : [...seen, index]);

/** "2 of 3": the card's place among the beacons still to read. */
export const beaconsPlace = (seen: readonly number[], total: number): number => seen.length + 1 > total ? total : seen.length + 1;

/* ── hover card timing ──────────────────────────────────────────────────── */

export interface HoverIntentOptions {
  /** Hover delay before a card opens (ms). Default 420. */
  openDelay?: number;
  /** After a card closes, another opens at once for this long (ms). Default 400. */
  warmFor?: number;
  /** Grace to move from the dot onto the card before it closes (ms). Default 220. */
  grace?: number;
  /** Read the clock; tests pass their own. */
  now?: () => number;
}

export interface HoverIntent {
  /** The pointer is over a dot. `open` says whether a card is showing. */
  enter: (open: boolean, show: () => void) => void;
  /** The pointer left the dot or the card; `hide` runs after the grace unless `enter`/`stay` comes first. */
  leave: (hide: () => void) => void;
  /** The pointer reached the card: cancel a pending close. */
  stay: () => void;
  /** A card opened or closed: starts the warm window. */
  touch: () => void;
  cancel: () => void;
}

/** Hover-card timing: 420 ms in, none while another card is warm, a short grace to reach the card. */
export function createHoverIntent({ openDelay = 420, warmFor = 400, grace = 220, now = () => Date.now() }: HoverIntentOptions = {}): HoverIntent {
  let tIn: ReturnType<typeof setTimeout> | undefined;
  let tOut: ReturnType<typeof setTimeout> | undefined;
  let warm = -Infinity;
  const clear = () => {
    if (tIn) clearTimeout(tIn);
    if (tOut) clearTimeout(tOut);
    tIn = undefined;
    tOut = undefined;
  };
  return {
    enter(open, show) {
      clear();
      if (open || now() - warm < warmFor) show();
      else tIn = setTimeout(show, openDelay);
    },
    leave(hide) {
      if (tIn) clearTimeout(tIn);
      if (tOut) clearTimeout(tOut);
      tIn = undefined;
      tOut = setTimeout(hide, grace);
    },
    stay() {
      if (tOut) clearTimeout(tOut);
      tOut = undefined;
    },
    touch() {
      warm = now();
    },
    cancel: clear,
  };
}
