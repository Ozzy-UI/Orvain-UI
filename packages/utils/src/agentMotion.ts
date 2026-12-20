// Agent block motion, from the approved design artifacts (see the interactions
// handoff). DOM only, so the React and Vue blocks share it, and every helper
// does nothing under reduced motion (the block lands on its end state).
//
// Agent graph (ag.js): what travels on a link, a link drawing itself in, a node
// arriving and an app tile taking a call. The comet is five circles trailing
// the head by 4.5% of the trip on an in-out cubic, fading in over the first
// eighth and out over the last sixth.
import { prefersReducedMotion } from './progress/core';
import {
  MOTION_FALLBACK,
  motionEasing,
  motionMs,
  motionStagger,
  motionTiming,
  type MotionDuration,
  type MotionEasing,
  type MotionTimingOptions,
} from './motion';

/** Motion timing for `el` with an optional caller override (`ms`, a public `duration` argument). */
const tm = (
  el: Element | null | undefined,
  step: MotionDuration,
  curve: MotionEasing = 'standard',
  ms?: number | undefined,
  extra: MotionTimingOptions = {},
): MotionTimingOptions =>
  motionTiming(el, step, curve, ms == null ? extra : { ...extra, duration: ms });

/** The approved Agent graph comet: radius and opacity, head first. */
export const GRAPH_COMET: ReadonlyArray<readonly [r: number, opacity: number]> = [
  [3.4, 1],
  [2.7, 0.55],
  [2.1, 0.32],
  [1.6, 0.18],
  [1.2, 0.09],
];

/** The agent blocks' landing curve (`--orvain-motion-easing-standard`; the helpers here read the live token). */
export const AGENT_EASE: string = MOTION_FALLBACK['easing-standard'];
/** Nodes arriving, a tile taking a call: the same standard curve, no overshoot (kept so older imports compile). */
export const AGENT_SOFT = AGENT_EASE;

export function easeInOutCubic(p: number): number {
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface GraphCometOptions {
  /** Travels from the link's end back to its start (an answer coming back). */
  back?: boolean | undefined;
  /** Trip time in ms. Default: the `slowest` motion token. */
  duration?: number | undefined;
  /** Set as `data-tone` on each circle, for its colour. */
  tone?: string | undefined;
}

/**
 * Sends one comet along `path`, drawing its circles into `layer`. Resolves
 * when it arrives (at once under reduced motion). `cancel` removes it.
 */
export function graphComet(
  layer: SVGElement,
  path: SVGPathElement,
  o: GraphCometOptions = {},
): { done: Promise<void>; cancel: () => void } {
  const d = o.duration ?? (motionMs(layer, 'slowest') || 1);
  let raf = 0;
  let finish: () => void = () => {};
  const circles = GRAPH_COMET.map(([r], i) => {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('r', String(r));
    c.setAttribute('opacity', '0');
    if (o.tone) c.setAttribute('data-tone', o.tone);
    if (i) c.setAttribute('data-tail', '');
    return c;
  });
  const cancel = () => {
    cancelAnimationFrame(raf);
    circles.forEach((c) => c.remove());
    finish();
  };
  const done = new Promise<void>((res) => {
    finish = res;
    if (prefersReducedMotion() || typeof path.getTotalLength !== 'function') {
      res();
      return;
    }
    circles.forEach((c) => layer.append(c));
    const t0 = performance.now();
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / d);
      const len = path.getTotalLength();
      const fade = Math.min(1, p * 8, (1 - p) * 6);
      circles.forEach((c, i) => {
        const e = easeInOutCubic(Math.max(0, p - i * 0.045));
        const pt = path.getPointAtLength((o.back ? 1 - e : e) * len);
        c.setAttribute('cx', pt.x.toFixed(1));
        c.setAttribute('cy', pt.y.toFixed(1));
        c.setAttribute('opacity', (GRAPH_COMET[i]![1] * fade).toFixed(3));
      });
      if (p < 1 && path.isConnected) raf = requestAnimationFrame(frame);
      else {
        circles.forEach((c) => c.remove());
        res();
      }
    };
    raf = requestAnimationFrame(frame);
  });
  return { done, cancel };
}

/** A new link draws itself in from its start (stroke-dashoffset). */
export function drawPathIn(path: SVGPathElement, duration?: number): void {
  if (
    prefersReducedMotion() ||
    typeof path.getTotalLength !== 'function' ||
    typeof path.animate !== 'function'
  )
    return;
  const len = path.getTotalLength();
  if (!len) return;
  path.style.strokeDasharray = String(len);
  const a = path.animate(
    [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
    tm(path, 'slowest', 'standard', duration),
  );
  const clear = () => {
    path.style.strokeDasharray = '';
  };
  a.finished.then(clear, clear);
}

/** A node arriving: a fade in place on the standard curve. */
export function enterNode(el: Element, delay = 0): void {
  if (prefersReducedMotion() || typeof (el as HTMLElement).animate !== 'function') return;
  (el as HTMLElement).animate(
    [
      { opacity: 0, transform: 'none' },
      { opacity: 1, transform: 'none' },
    ],
    motionTiming(el as HTMLElement, 'slowest', 'standard', { delay, fill: 'backwards' }),
  );
}

/** An app tile taking a call: no scale pop any more; the tile stays still (kept so callers compile). */
export function bumpTile(el: Element): void {
  if (prefersReducedMotion() || typeof (el as HTMLElement).animate !== 'function') return;
  (el as HTMLElement).animate(
    [{ transform: 'none' }, { transform: 'none', offset: 0.35 }, { transform: 'none' }],
    motionTiming(el as HTMLElement, 'slower', 'standard'),
  );
}

/** Busier links are drawn heavier: calls in the last 20 seconds, 1.25px to 2.75px. */
export function graphLinkWeight(callsIn20s: number): number {
  return 1.25 + Math.min(1, callsIn20s / 4) * 1.5;
}

// ── Agent plan (pland.js): one card that never leaves. Its content swaps in
// place and its height follows; finished steps fold up into receipts above it;
// sub-task rows grow in one by one; the result's timeline and figures fill in.

/** For things that travel from one place to another (a tile flying into a stack): the standard curve. */
export const AGENT_GLIDE = AGENT_EASE;
/** Things that arrive or confirm (a receipt, a tick, the result's tile): the standard curve, no overshoot. */
export const AGENT_POP = AGENT_EASE;

const can = (el: Element | null | undefined): el is HTMLElement =>
  !!el && typeof (el as HTMLElement).animate === 'function' && !prefersReducedMotion();

export interface RiseOptions {
  /** Start this far below, in px. Default 12. */
  y?: number | undefined;
  /** Speed step. Default `slowest`. */
  step?: MotionDuration | undefined;
  /** Overrides the step with a plain ms value (kept for callers that passed one). */
  duration?: number | undefined;
  /** In ms. Default 0. */
  delay?: number | undefined;
}

/** New content coming up into place: from `y` px lower and transparent, on the landing curve. */
export function riseIn(el: Element | null | undefined, o: RiseOptions = {}): void {
  if (!can(el)) return;
  el.animate(
    [
      { opacity: 0, transform: `translateY(${o.y ?? 12}px)` },
      { opacity: 1, transform: 'none' },
    ],
    tm(el, o.step ?? 'slowest', 'standard', o.duration, { delay: o.delay ?? 0, fill: 'backwards' }),
  );
}

/** A box whose content just changed eases from the height it had to the one it has. */
export function morphHeight(el: Element | null | undefined, from: number, duration?: number): void {
  if (!can(el)) return;
  const to = el.offsetHeight;
  if (Math.abs(to - from) < 1) return;
  el.animate(
    [
      { height: `${from}px`, overflow: 'hidden' },
      { height: `${to}px`, overflow: 'hidden' },
    ],
    tm(el, 'slowest', 'standard', duration),
  );
}

/** A box that was pushed down (or up) by `dy` px glides there instead of jumping. */
export function glideFrom(el: Element | null | undefined, dy: number, duration?: number): void {
  if (!can(el) || Math.abs(dy) < 1) return;
  el.animate(
    [{ transform: `translateY(${dy}px)` }, { transform: 'none' }],
    tm(el, 'slowest', 'standard', duration, { composite: 'add' }),
  );
}

/** Counts every whole number in `el`'s text up from 0 (the `slowest` step, easing out, after one more step).
 *  A clock (a number next to a colon) and every number after the first in a text are left as they are. */
export function countUp(el: Element | null | undefined, duration?: number, delay?: number): void {
  if (!can(el)) return;
  const span = duration ?? (motionMs(el, 'slowest') || 1);
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Array<{ node: Text; pre: string; n: number; post: string }> = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? '';
    if (text.includes(':')) continue;
    const m = /^(\D*)(\d+)([\s\S]*)$/.exec(text);
    if (m && +m[2]! > 0) nodes.push({ node: n as Text, pre: m[1]!, n: +m[2]!, post: m[3]! });
  }
  if (!nodes.length) return;
  const start = performance.now() + (delay ?? motionMs(el, 'slowest'));
  const paint = (p: number) =>
    nodes.forEach(
      (x) =>
        (x.node.textContent = `${x.pre}${Math.round(x.n * (1 - Math.pow(1 - p, 4)))}${x.post}`),
    );
  paint(0);
  const frame = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - start) / span));
    paint(p);
    if (p < 1 && el.isConnected) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** What `AgentPlanMotion.sync` needs to know about the block after each render. */
export interface AgentPlanMotionState {
  /** Status, the step at work and its status: a change swaps the card's content. */
  phase: string;
  status: string;
  /** Receipts above the card. */
  receipts: number;
  /** Sub-task rows of the step at work, and how many of them are done. */
  rows: number;
  doneRows: number;
}

/**
 * The Agent plan's motion, read off the DOM after each render. The block marks
 * its parts: `data-plan-card`, `data-plan-receipt`, `data-plan-rows` (each row
 * a child, its first child the status mark), `data-plan-rise` (what comes up
 * when the card swaps), `data-plan-ok`, `data-plan-tl` (each segment's `i` and
 * `span`), `data-plan-stat` and `data-plan-footer`.
 */
export class AgentPlanMotion {
  private last: (AgentPlanMotionState & { h: number; top: number }) | null = null;

  sync(root: HTMLElement | null | undefined, s: AgentPlanMotionState): void {
    const card = root?.querySelector<HTMLElement>('[data-plan-card]');
    if (!root || !card) return;
    const prev = this.last;
    const h = card.offsetHeight;
    const top = card.offsetTop;
    this.last = { ...s, h, top };
    if (!prev || prefersReducedMotion()) return;
    const q = <E extends Element = HTMLElement>(sel: string) =>
      Array.from(card.querySelectorAll<E & HTMLElement>(sel));

    // a finished step folds up into a receipt: the pill rises from the card's edge, the card glides down
    if (s.receipts > prev.receipts) {
      const pills = root.querySelectorAll('[data-plan-receipt]');
      const pill = pills[pills.length - 1];
      if (can(pill))
        pill.animate(
          [
            { opacity: 0, transform: 'translateY(16px)' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(pill, 'slowest', 'standard', { fill: 'backwards' }),
        );
    }
    if (top !== prev.top) glideFrom(card, prev.top - top);

    if (s.status !== prev.status)
      riseIn(root.querySelector('[data-plan-footer]'), { y: 4, step: 'slow' });

    if (s.phase !== prev.phase) {
      const finished = s.status === 'done' || s.status === 'stopped';
      morphHeight(card, prev.h);
      if (finished) {
        const rise = q('[data-plan-rise]');
        rise.forEach((el, k) => riseIn(el, { y: 12, delay: motionStagger(el) * (2 + k) }));
        const ok = card.querySelector('[data-plan-ok]');
        if (can(ok))
          ok.animate(
            [{ transform: 'none' }, { transform: 'none' }],
            motionTiming(ok, 'slowest', 'standard', { composite: 'add' }),
          );
        q('[data-plan-tl] > *').forEach((seg, k) => {
          const bar = seg.firstElementChild;
          if (can(bar))
            bar.animate(
              [{ transform: 'scaleX(0)' }, { transform: 'none' }],
              motionTiming(bar, 'slowest', 'standard', {
                delay: motionStagger(bar) * (8 + k * 3),
                fill: 'backwards',
              }),
            );
          const label = seg.lastElementChild;
          if (label !== bar)
            riseIn(label, { y: -4, step: 'slower', delay: motionStagger(label) * (10 + k) });
        });
        q('[data-plan-stat] > :last-child').forEach((el) => countUp(el));
      } else if (s.status === 'draft') {
        q('[data-plan-rise]').forEach((el, k) =>
          riseIn(el, { y: 8, delay: motionStagger(el) * (3 + k) }),
        );
      } else if (s.status === 'waiting') {
        q('[data-plan-ask]').forEach((el, k) =>
          riseIn(el, { y: 8, delay: motionStagger(el) * (1 + k) }),
        );
      } else if (prev.status === 'waiting' && s.phase.split('|')[1] === prev.phase.split('|')[1]) {
        // the OK came: the same step carries on, only its work comes back
        q('[data-plan-rows], [data-plan-bar]').forEach((el, k) =>
          riseIn(el, { y: 6, delay: motionStagger(el) * k }),
        );
      } else {
        q('[data-plan-rise]').forEach((el, k) =>
          riseIn(el, { y: prev.status === 'draft' ? 6 : 16, delay: motionStagger(el) * (2 + k) }),
        );
      }
      return;
    }

    // the step at work: each new sub-task grows in, the one before it ticks
    const rows = card.querySelector('[data-plan-rows]');
    if (rows && s.rows > prev.rows) {
      if (prev.rows === 0) {
        riseIn(rows, { y: 6, step: 'slower' });
        morphHeight(card, prev.h);
      } else {
        const row = rows.lastElementChild;
        if (can(row)) {
          const rh = row.offsetHeight;
          row.animate(
            [
              { height: '0px', marginTop: '0px', opacity: 0, overflow: 'hidden' },
              { height: `${rh}px`, marginTop: '6px', opacity: 0, offset: 0.45, overflow: 'hidden' },
              { height: `${rh}px`, marginTop: '6px', opacity: 1, overflow: 'hidden' },
            ],
            motionTiming(row, 'slowest', 'standard'),
          );
        }
      }
    }
    if (rows && s.doneRows > prev.doneRows) {
      const done = rows.querySelectorAll(':scope > [data-status="done"]');
      const mark = done[done.length - 1]?.firstElementChild;
      if (can(mark))
        mark.animate(
          [
            { transform: 'none', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          motionTiming(mark, 'slower', 'standard'),
        );
    }
  }
}

// ── Step rows (Agent monitor, mon.js; the same StepRow in checkpoints, trail
// and the rest): a new step grows in at the top with its tile coming into
// focus, a finished tile gives a small press, the corner badge pops on, and a
// label that changes swaps in place.

/** Text changing in place: the new line rises 4px into view (the swap recipe's speed). */
export function swapIn(el: Element | null | undefined, duration?: number): void {
  if (!can(el)) return;
  el.animate(
    [
      { opacity: 0, transform: 'translateY(4px)' },
      { opacity: 1, transform: 'none' },
    ],
    tm(el, 'fast', 'swap', duration),
  );
}

/** Something arriving: a fade in place (`_scale` is ignored; kept so callers compile). */
export function popIn(
  el: Element | null | undefined,
  _scale = 0.5,
  duration?: number,
  delay = 0,
): void {
  if (!can(el)) return;
  el.animate(
    [
      { opacity: 0, transform: 'none' },
      { opacity: 1, transform: 'none' },
    ],
    tm(el, 'slowest', 'standard', duration, { delay, fill: 'backwards' }),
  );
}

const BADGED = new Set(['done', 'failed', 'skipped', 'waiting']);

/**
 * Motion for a list of StepRows. Each row carries `data-step` (its key) and
 * `data-status`; call `sync` with the list after every render.
 */
export interface StepListMotionOptions {
  /** `monitor` (default): a new step grows in with its tile coming into focus.
   *  `checkpoint` (cp.js): the row opens, then its tile, text, chips and time
   *  arrive one after another, and a saved step's label, chip and time come
   *  back into focus. */
  look?: 'monitor' | 'checkpoint';
}

export class StepListMotion {
  private seen: Map<string, { status: string; title: string; meta: string }> | null = null;
  constructor(private o: StepListMotionOptions = {}) {}

  sync(list: Element | null | undefined): void {
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-step]'));
    const prev = this.seen;
    this.seen = new Map();
    for (const row of rows) {
      const key = row.dataset.step ?? '';
      const main = row.children[1];
      const title = main?.children[0]?.textContent ?? '';
      const meta = main?.children[1]?.textContent ?? '';
      const status = row.dataset.status ?? '';
      this.seen.set(key, { status, title, meta });
      if (!prev || prefersReducedMotion()) continue;
      const was = prev.get(key);
      const node = row.firstElementChild;
      const cp = this.o.look === 'checkpoint';
      if (!was && cp) {
        // the row opens, then its tile, label, chip and time arrive in turn
        if (can(row)) {
          const h = row.offsetHeight;
          row.animate(
            [
              { height: '0px', overflow: 'hidden' },
              { height: `${h}px`, overflow: 'hidden' },
            ],
            motionTiming(row, 'slowest', 'standard'),
          );
        }
        if (can(node))
          node.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(node, 'slowest', 'standard', {
              delay: motionStagger(node) * 3,
              fill: 'backwards',
            }),
          );
        if (can(main))
          main.animate(
            [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(main, 'slowest', 'standard', {
              delay: motionStagger(main) * 5,
              fill: 'backwards',
            }),
          );
        const end = row.children[2];
        if (can(end))
          end.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            motionTiming(end, 'slower', 'standard', {
              delay: motionStagger(end) * 8,
              fill: 'backwards',
            }),
          );
        continue;
      }
      if (!was) {
        // a new step grows in, its tile coming into focus a beat later
        if (can(row)) {
          const h = row.offsetHeight;
          row.animate(
            [
              { height: '0px', opacity: 0, overflow: 'hidden' },
              { height: `${h}px`, opacity: 0, offset: 0.45, overflow: 'hidden' },
              { height: `${h}px`, opacity: 1, overflow: 'hidden' },
            ],
            motionTiming(row, 'slowest', 'standard'),
          );
        }
        if (can(node))
          node.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(node, 'slowest', 'standard', {
              delay: motionStagger(node) * 5,
              fill: 'backwards',
            }),
          );
        continue;
      }
      if (was.status !== status) {
        if (BADGED.has(status)) {
          const badge = row.querySelector(
            status === 'waiting' ? '[data-si="dot"]' : '[data-si="corner"]',
          );
          if (can(badge))
            badge.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              motionTiming(badge, 'slowest', 'standard'),
            );
        }
        if (was.status === 'running' && status === 'done' && cp) {
          // saved: the tile gives a press, the past-tense label, the chip and the time come into focus
          // a quiet saved row shows the bare tile; an outlined one wraps it
          const wrap = node?.firstElementChild;
          const tile = wrap?.matches('[data-appearance="outline"]') ? wrap.firstElementChild : wrap;
          if (can(tile))
            tile.animate(
              [{ transform: 'none' }, { transform: 'none', offset: 0.3 }, { transform: 'none' }],
              motionTiming(tile, 'slowest', 'standard', { delay: motionStagger(tile) * 4 }),
            );
          const label = main?.children[0];
          if (can(label))
            label.animate(
              [
                { opacity: 0, transform: 'translateY(4px)' },
                { opacity: 1, transform: 'none' },
              ],
              motionTiming(label, 'slowest', 'standard', {
                delay: motionStagger(label) * 2,
                fill: 'backwards',
              }),
            );
          const end = row.children[2];
          const chip =
            end?.firstElementChild !== end?.lastElementChild ? end?.firstElementChild : null;
          if (can(chip))
            chip.animate(
              [
                { opacity: 0, transform: 'translateX(8px)' },
                { opacity: 1, transform: 'none' },
              ],
              motionTiming(chip, 'slowest', 'standard', {
                delay: motionStagger(chip) * 4,
                fill: 'backwards',
              }),
            );
          const time = end?.lastElementChild;
          if (can(time))
            time.animate(
              [
                { opacity: 0, transform: 'translateY(3px)' },
                { opacity: 1, transform: 'none' },
              ],
              motionTiming(time, 'slower', 'standard', {
                delay: motionStagger(time) * 6,
                fill: 'backwards',
              }),
            );
          continue;
        }
        if (was.status === 'running' && status === 'done') {
          const tile = node?.firstElementChild?.firstElementChild;
          if (can(tile))
            tile.animate(
              [{ transform: 'none' }, { transform: 'none', offset: 0.3 }, { transform: 'none' }],
              motionTiming(tile, 'slowest', 'standard'),
            );
        }
        if (meta !== was.meta) swapIn(main?.children[1]);
      }
      // a label that grows letter by letter is typing; any other change swaps in place
      if (title !== was.title && !title.startsWith(was.title)) swapIn(main?.children[0]);
    }
  }
}

/**
 * The Agent monitor's header and footer around its StepRows: the status pill
 * swaps with a small overshoot, the app it works in pops in, the footer's
 * line swaps in place. Marks: `data-mon-pill`, `data-mon-now` (its tiles are
 * children, in the order `now` lists their apps), the footer's
 * `data-footer-text`, and the rows' list `data-step-list`.
 */
export class AgentMonitorMotion {
  private rows = new StepListMotion();
  private last: { status: string; now: string; next: string } | null = null;

  sync(
    root: HTMLElement | null | undefined,
    s: { status: string; now: string; next: string },
  ): void {
    if (!root) return;
    this.rows.sync(root.querySelector('[data-step-list]'));
    const prev = this.last;
    this.last = s;
    if (!prev || prefersReducedMotion()) return;
    if (s.status !== prev.status) {
      const pill = root.querySelector('[data-mon-pill]');
      if (can(pill))
        pill.animate(
          [
            { opacity: 0, transform: 'none' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(pill, 'slower', 'standard'),
        );
    }
    if (s.now !== prev.now) {
      // the tiles are in the order `now` lists them
      const had = new Set(prev.now.split(','));
      const apps = s.now.split(',');
      Array.from(root.querySelector('[data-mon-now]')?.children ?? []).forEach((tile, i) => {
        if (!had.has(apps[i] ?? '')) popIn(tile, 0.5, 520, i * 50);
      });
    }
    if (s.next !== prev.next) swapIn(root.querySelector('[data-footer-text]'));
  }
}

/**
 * The Agent checkpoints' motion around its StepRows (cp.js). When steps fold
 * into a branch card, the card takes the room the rows left, growing or
 * shrinking from their height to its own, and the tiles in its stack settle
 * in with a short fade. Calm: the standard easing, no overshoot, no flying copy
 * of a tile, no scale. Marks: the rows' list `data-step-list`, each row
 * `data-step`, each branch card `data-branch` with its stack under
 * `[data-branch-stack]` and its steps' keys in `data-branch-steps` (comma
 * separated), the footer line `data-footer-text`. Opening Rewind also puts the
 * cursor in its field (`data-rewind`); closing it hands the focus back to the row.
 */
export class AgentCheckpointsMotion {
  private rows = new StepListMotion({ look: 'checkpoint' });
  private last: { rows: Map<string, number>; branches: Set<string>; note: string; rewind: string | undefined } | null = null;

  sync(root: HTMLElement | null | undefined, s: { note: string }): void {
    const list = root?.querySelector<HTMLElement>('[data-step-list]');
    if (!root || !list) return;
    const prev = this.last;
    const rowEls = Array.from(list.querySelectorAll<HTMLElement>('[data-step]'));
    const keys = new Set(rowEls.map((r) => r.dataset.step ?? ''));
    // rows that are about to be marked new because they came back from a branch still grow in
    this.rows.sync(list);
    const branchEls = Array.from(list.querySelectorAll<HTMLElement>('[data-branch]'));
    const field = list.querySelector<HTMLElement>('[data-rewind] input');
    const rewind = field?.closest<HTMLElement>('[data-step]')?.dataset.step;
    this.last = {
      rows: new Map(rowEls.map((r) => [r.dataset.step ?? '', r.offsetHeight])),
      branches: new Set(branchEls.map((b) => b.dataset.branch ?? '')),
      note: s.note,
      rewind,
    };
    if (!prev) return;
    if (rewind !== prev.rewind) {
      if (field) field.focus({ preventScroll: true });
      // the field (or Cancel) that held the focus is gone: give it to the row's Rewind button
      else if (document.activeElement === document.body)
        rowEls.find((r) => r.dataset.step === prev.rewind)?.querySelector('button')?.focus({ preventScroll: true });
    }
    if (prefersReducedMotion()) return;
    if (s.note !== prev.note) {
      const text = root.querySelector('[data-footer-text]');
      if (can(text))
        text.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(text, 'slow', 'standard'),
        );
    }
    for (const card of branchEls) {
      const key = card.dataset.branch ?? '';
      if (prev.branches.has(key)) continue;
      const gone = (card.dataset.branchSteps ?? '')
        .split(',')
        .filter((k) => prev.rows.has(k) && !keys.has(k));
      const from = gone.reduce((sum, k) => sum + (prev.rows.get(k) ?? 0), 0);
      if (can(card)) {
        const h = card.offsetHeight;
        card.animate(
          [
            { height: `${from}px`, opacity: from ? 1 : 0, overflow: 'hidden' },
            { height: `${h}px`, opacity: 1, overflow: 'hidden' },
          ],
          motionTiming(card, 'slowest', 'standard'),
        );
      }
      // the kept steps' tiles settle into the card's stack
      Array.from(card.querySelector('[data-branch-stack]')?.children ?? []).forEach((tile, i) => {
        if (!can(tile)) return;
        tile.animate(
          [{ opacity: 0 }, { opacity: 1 }],
          motionTiming(tile, 'slower', 'standard', {
            delay: motionStagger(tile) * (3 + i * 2),
            fill: 'backwards',
          }),
        );
      });
    }
  }
}

/** The app tile inside a mark: the first child of its StatusIcon outline, or the mark's own first child. */
const tileOf = (mark: Element | null | undefined): Element | null | undefined => {
  const o = mark?.querySelector('[data-appearance="outline"]');
  return o ? o.firstElementChild : mark?.firstElementChild;
};

/**
 * The Agent findings' motion (af.js). On start each agent's tile gives a press
 * in turn. A new finding opens at the top of the list: its tile comes into
 * focus, its title rises out of a blur and its severity badge pops on last,
 * while the agent that found it gives a press and its row lights up once. A
 * moment later that agent's count badge pops on (or bumps); the pin on its
 * segment of the header strip springs in on its own (SegmentedProgress). A fixed finding's badge swaps in place,
 * an agent's line and the footer's line swap as they change.
 * Marks: each agent `data-agent` (its key) with the tile wrapper
 * `data-agent-mark` (the tile, then the count badge `data-agent-count`), the
 * findings' list `data-step-list` with rows `data-step` (keys), the footer
 * line `data-footer-text`.
 */
export class AgentFindingsMotion {
  private last: {
    status: string;
    note: string;
    found: Set<string>;
    rows: Map<string, string>;
    lines: Map<string, string>;
    counts: Map<string, string>;
  } | null = null;

  /** `found` is every finding's key and its agent's, whether or not a filter shows it. */
  sync(
    root: HTMLElement | null | undefined,
    s: {
      status: string;
      note: string;
      found: ReadonlyArray<readonly [key: string, agent: string]>;
    },
  ): void {
    if (!root) return;
    const agents = new Map<string, HTMLElement>();
    root
      .querySelectorAll<HTMLElement>('[data-agent]')
      .forEach((el) => agents.set(el.dataset.agent ?? '', el));
    const markOf = (a: HTMLElement | undefined) =>
      a?.querySelector<HTMLElement>('[data-agent-mark]');
    const lineOf = (a: HTMLElement) => a.querySelector<HTMLElement>('[data-row-line]');
    const rows = new Map<string, HTMLElement>();
    root
      .querySelectorAll<HTMLElement>('[data-step-list] [data-step]')
      .forEach((el) => rows.set(el.dataset.step ?? '', el));
    const now = {
      status: s.status,
      note: s.note,
      found: new Set(s.found.map(([k]) => k)),
      rows: new Map(
        Array.from(rows, ([k, el]) => [k, el.dataset.status ?? ''] as [string, string]),
      ),
      lines: new Map(
        Array.from(agents, ([k, el]) => [k, lineOf(el)?.textContent ?? ''] as [string, string]),
      ),
      counts: new Map(
        Array.from(
          agents,
          ([k, el]) =>
            [k, el.querySelector('[data-agent-count]')?.textContent ?? ''] as [string, string],
        ),
      ),
    };
    const prev = this.last;
    this.last = now;
    if (!prev || prefersReducedMotion()) return;

    if (prev.status === 'ready' && s.status !== 'ready') {
      // start: the agents' tiles give a press, one after another
      Array.from(agents.values()).forEach((a, i) => {
        const tile = markOf(a)?.firstElementChild;
        if (can(tile))
          tile.animate(
            [{ transform: 'none' }, { transform: 'none', offset: 0.35 }, { transform: 'none' }],
            motionTiming(tile, 'slowest', 'standard', { delay: motionStagger(tile) * i * 2 }),
          );
      });
    }
    const agentOf = new Map(s.found);
    for (const [key, row] of rows) {
      const was = prev.rows.get(key);
      const node = row.firstElementChild;
      const main = row.children[1];
      if (was == null) {
        // the row opens in place (grid rows .45s, opacity .35s)
        if (can(row)) {
          const h = row.offsetHeight;
          row.animate(
            [
              { height: '0px', overflow: 'hidden' },
              { height: `${h}px`, overflow: 'hidden' },
            ],
            motionTiming(row, 'slowest', 'standard'),
          );
          row.animate([{ opacity: 0 }, { opacity: 1 }], motionTiming(row, 'slow', 'standard'));
        }
        if (prev.found.has(key)) continue; // shown again by a filter, not new
        const tile = tileOf(node);
        if (can(tile))
          tile.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(tile, 'slowest', 'standard', {
              delay: motionStagger(tile) * 4,
              fill: 'backwards',
            }),
          );
        const badge = row.querySelector('[data-si="corner"]');
        if (can(badge))
          badge.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(badge, 'slower', 'standard', {
              delay: motionStagger(badge) * 14,
              fill: 'backwards',
            }),
          );
        const title = main?.children[0];
        if (can(title))
          title.animate(
            [
              { opacity: 0, transform: 'translateY(4px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(title, 'slowest', 'standard', {
              delay: motionStagger(title) * 4,
              fill: 'backwards',
            }),
          );
        // the agent that found it reacts in its place
        const src = agents.get(agentOf.get(key) ?? '');
        const srcTile = markOf(src)?.firstElementChild;
        if (can(srcTile))
          srcTile.animate(
            [{ transform: 'none' }, { transform: 'none', offset: 0.35 }, { transform: 'none' }],
            motionTiming(srcTile, 'slowest', 'standard', { delay: motionStagger(srcTile) * 2 }),
          );
        const btn = src?.querySelector('button');
        if (can(btn) && src?.dataset.selected == null)
          btn.animate(
            [
              { backgroundColor: 'rgba(0,0,0,0)' },
              { backgroundColor: 'var(--orvain-color-surface-subtle)', offset: 0.25 },
              { backgroundColor: 'var(--orvain-color-surface-subtle)', offset: 0.6 },
              { backgroundColor: 'rgba(0,0,0,0)' },
            ],
            motionTiming(btn, 'slowest', 'swap'),
          );
        continue;
      }
      const st = row.dataset.status ?? '';
      if (st !== was) {
        // fixed: the severity badge swaps for the done one, the meta swaps in
        const badge = row.querySelector('[data-si="corner"]');
        if (can(badge))
          badge.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(badge, 'slower', 'standard', {
              delay: motionStagger(badge) * 3,
              fill: 'backwards',
            }),
          );
        const meta = main?.children[1];
        if (can(meta))
          meta.animate(
            [
              { opacity: 0, transform: 'translateX(6px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(meta, 'slow', 'standard', {
              delay: motionStagger(meta) * 4,
              fill: 'backwards',
            }),
          );
      }
    }
    for (const [key, a] of agents) {
      const line = lineOf(a);
      if (
        s.status !== 'ready' &&
        prev.status !== 'ready' &&
        (line?.textContent ?? '') !== prev.lines.get(key) &&
        can(line)
      )
        line.animate(
          [
            { opacity: 0, transform: 'translateY(3px)' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(line, 'slow', 'standard'),
        );
      // the count badge follows the finding by 560ms: pops on, or bumps when it changes
      const count = a.querySelector('[data-agent-count]');
      const had = prev.counts.get(key) ?? '';
      const has = count?.textContent ?? '';
      if (can(count) && has !== had) {
        if (!had)
          count.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            motionTiming(count, 'slow', 'standard', {
              delay: motionStagger(count) * 14,
              fill: 'backwards',
            }),
          );
        else
          count.animate(
            [{ opacity: 0 }, { opacity: 1 }],
            motionTiming(count, 'slower', 'standard', { delay: motionStagger(count) * 14 }),
          );
      }
    }
    if (s.note !== prev.note) {
      const ft = root.querySelector('[data-footer-text]');
      if (can(ft))
        ft.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(ft, 'slow', 'standard'),
        );
    }
  }
}

/** A sub-agent or step that turns up later: it grows open, then its tile comes
 *  into focus (fleet.js `grow`, the `slowest` step, and the node's blur-to-focus spring). */
export function growIn(
  row: Element | null | undefined,
  tile?: Element | null,
  duration?: number,
): void {
  if (can(row)) {
    const h = row.offsetHeight;
    row.animate(
      [
        { height: '0px', opacity: 0, overflow: 'hidden' },
        { height: `${h}px`, opacity: 0.2, offset: 0.35, overflow: 'hidden' },
        { height: `${h}px`, opacity: 1, overflow: 'hidden' },
      ],
      tm(row, 'slowest', 'standard', duration),
    );
  }
  if (can(tile))
    tile.animate(
      [
        { opacity: 0, transform: 'none' },
        { opacity: 1, transform: 'none' },
      ],
      motionTiming(tile, 'slowest', 'standard', {
        delay: motionStagger(tile) * 4,
        fill: 'backwards',
      }),
    );
}

const BADGE_ON = new Set(['done', 'failed', 'waiting']);

/**
 * The Agent fleet's motion (fleet.js). The header's pill swaps with a small
 * overshoot and the apps at work pop in. A lead's state word swaps in place.
 * Opening another lead settles its tree's rows in from the top while the card
 * eases to its new height. In the open tree a sub-agent that turns up grows in,
 * a state word comes into focus, a badge pops on, a finished tile gives a
 * press and a new line swaps in (one that grows letter by letter is typing).
 * Marks: the pill `data-fleet-pill`, the working-now tiles `data-fleet-now`
 * (one per app, in `now`'s order), each lead `data-lead` with its state word
 * `data-lead-state`, the tree's card `data-fleet-tree` (the open lead's key)
 * and its head `data-tree-head`, each sub-agent `data-sub` (with AgentRow's
 * `data-row-*` parts and `data-status`).
 */
export class AgentFleetMotion {
  private last: {
    pill: string;
    now: string;
    tree: string;
    height: number;
    leads: Map<string, string>;
    subs: Map<string, { status: string; line: string }>;
  } | null = null;

  sync(root: HTMLElement | null | undefined, s: { now: string }): void {
    if (!root) return;
    const card = root.querySelector<HTMLElement>('[data-fleet-tree]');
    const subs = Array.from(root.querySelectorAll<HTMLElement>('[data-sub]'));
    const now = {
      pill: root.querySelector('[data-fleet-pill]')?.textContent ?? '',
      now: s.now,
      tree: card?.dataset.fleetTree ?? '',
      height: card?.offsetHeight ?? 0,
      leads: new Map(
        Array.from(
          root.querySelectorAll<HTMLElement>('[data-lead]'),
          (el) =>
            [el.dataset.lead ?? '', el.querySelector('[data-lead-state]')?.textContent ?? ''] as [
              string,
              string,
            ],
        ),
      ),
      subs: new Map(
        subs.map(
          (el) =>
            [
              el.dataset.sub ?? '',
              {
                status: el.dataset.status ?? '',
                line: el.querySelector('[data-row-line]')?.textContent ?? '',
              },
            ] as [string, { status: string; line: string }],
        ),
      ),
    };
    const prev = this.last;
    this.last = now;
    if (!prev || prefersReducedMotion()) return;

    if (now.pill !== prev.pill) {
      const pill = root.querySelector('[data-fleet-pill]');
      if (can(pill))
        pill.animate(
          [
            { opacity: 0, transform: 'none' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(pill, 'slower', 'standard'),
        );
    }
    if (now.now !== prev.now) {
      const had = new Set(prev.now.split(','));
      const apps = now.now.split(',');
      Array.from(root.querySelector('[data-fleet-now]')?.children ?? []).forEach((tile, i) => {
        if (!had.has(apps[i] ?? '')) popIn(tile, 0.5, 520);
      });
    }
    for (const [key, word] of now.leads) {
      if (prev.leads.has(key) && prev.leads.get(key) !== word) {
        const el = root.querySelector(`[data-lead="${CSS.escape(key)}"] [data-lead-state]`);
        if (can(el))
          el.animate(
            [
              { opacity: 0, transform: 'translateY(3px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(el, 'slower', 'standard'),
          );
      }
    }
    if (now.tree !== prev.tree) {
      // another lead: its rows settle in where they belong, top to bottom
      const head = card?.querySelector('[data-tree-head]');
      if (can(head))
        head.animate([{ opacity: 0 }, { opacity: 1 }], motionTiming(head, 'slow', 'standard'));
      subs.forEach((row, i) => {
        if (can(row))
          row.animate(
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(row, 'slowest', 'standard', {
              delay: motionStagger(row) * (2 + i * 1),
              fill: 'backwards',
            }),
          );
      });
      if (card && prev.height) morphHeight(card, prev.height, 480);
      return;
    }
    for (const row of subs) {
      const key = row.dataset.sub ?? '';
      const was = prev.subs.get(key);
      const mark = row.querySelector('[data-row-mark]');
      if (!was) {
        growIn(row, mark);
        continue;
      }
      const cur = now.subs.get(key)!;
      if (cur.status !== was.status) {
        const word = row.querySelector('[data-row-status]');
        if (can(word))
          word.animate([{ opacity: 0 }, { opacity: 1 }], motionTiming(word, 'slower', 'standard'));
        if (BADGE_ON.has(cur.status)) {
          const badge = mark?.querySelector(
            cur.status === 'waiting' ? '[data-si="dot"]' : '[data-si="corner"]',
          );
          if (can(badge))
            badge.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              motionTiming(badge, 'slowest', 'standard'),
            );
        }
        if (cur.status === 'done') {
          const tile = tileOf(mark);
          if (can(tile))
            tile.animate(
              [{ transform: 'none' }, { transform: 'none', offset: 0.3 }, { transform: 'none' }],
              motionTiming(tile, 'slowest', 'standard'),
            );
        }
      }
      if (cur.line !== was.line && !cur.line.startsWith(was.line)) {
        const line = row.querySelector('[data-row-line]');
        if (can(line))
          line.animate(
            [
              { opacity: 0, transform: 'translateY(4px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(line, 'slower', 'standard'),
          );
      }
    }
  }
}

/**
 * The Agent cursors' motion (ac.js). Each pointer glides straight to where its
 * agent works on the standard curve (no spring, no lean, no click ring), and a
 * new pointer comes in from the page's edge. A new margin tile fades in, a
 * row's line swaps in place, and at review the rows' tiles glide up into the
 * faces. The change window opens from just above. Marks: each cursor
 * `data-cursor` (its key) with its target in `data-x` / `data-y`, its pointer
 * `data-cursor-pointer` and flag `data-cursor-flag`; each margin tile
 * `data-cursor-mark`; each header row `data-who` (with AgentRow's parts) and
 * each face `data-face` (keys); the window `data-cursor-pop` (the change).
 */
export class AgentCursorsMotion {
  private placed = new Set<string>();
  private seen: {
    marks: Set<string>;
    who: Map<string, string>;
    tiles: Map<string, DOMRect>;
    pop: string;
    status: string;
  } | null = null;

  sync(root: HTMLElement | null | undefined, s: { status: string }): void {
    if (!root) return;
    const reduce = prefersReducedMotion();
    const cursors = Array.from(root.querySelectorAll<HTMLElement>('[data-cursor]'));
    const layer = cursors[0]?.offsetParent as HTMLElement | null | undefined;
    const W = layer?.clientWidth ?? 0;
    const H = layer?.clientHeight ?? 0;
    const keys = new Set<string>();
    cursors.forEach((el, i) => {
      const key = el.dataset.cursor ?? '';
      keys.add(key);
      const tx = Number(el.dataset.x ?? 0);
      const ty = Number(el.dataset.y ?? 0);
      const target = `translate(${tx}px, ${ty}px)`;
      if (reduce) {
        el.style.transition = 'none';
        el.style.transform = target;
        this.placed.add(key);
        return;
      }
      if (!this.placed.has(key)) {
        this.placed.add(key);
        if (this.seen) {
          // a new pointer comes in from the page's edges: below, the left, the right
          const [x, y] = [
            [W * 0.5, H + 30],
            [-30, H * 0.2],
            [W + 30, H * 0.45],
          ][i % 3] as [number, number];
          el.style.transition = 'none';
          el.style.transform = `translate(${x}px, ${y}px)`;
          void el.offsetWidth;
        } else {
          el.style.transition = 'none';
          el.style.transform = target;
          void el.offsetWidth;
        }
      }
      const ease = motionEasing(el, 'standard');
      el.style.transition = `transform ${motionMs(el, 'slowest')}ms ${ease}, opacity ${motionMs(el, 'slower')}ms ${ease}`;
      el.style.transform = target;
    });
    for (const k of Array.from(this.placed)) if (!keys.has(k)) this.placed.delete(k);

    // margin tiles, rows, faces and the window
    const marks = new Set(
      Array.from(
        root.querySelectorAll<HTMLElement>('[data-cursor-mark]'),
        (el) => el.dataset.cursorMark ?? '',
      ),
    );
    const whoEls = Array.from(root.querySelectorAll<HTMLElement>('[data-who]'));
    const who = new Map(
      whoEls.map(
        (el) =>
          [el.dataset.who ?? '', el.querySelector('[data-row-status]')?.textContent ?? ''] as [
            string,
            string,
          ],
      ),
    );
    const tiles = new Map(
      whoEls.map(
        (el) =>
          [
            el.dataset.who ?? '',
            (el.querySelector('[data-row-mark]') ?? el).getBoundingClientRect(),
          ] as [string, DOMRect],
      ),
    );
    const popEl = root.querySelector<HTMLElement>('[data-cursor-pop]');
    const now = { marks, who, tiles, pop: popEl?.dataset.cursorPop ?? '', status: s.status };
    const prev = this.seen;
    this.seen = now;
    if (!prev || reduce) return;
    root.querySelectorAll<HTMLElement>('[data-cursor-mark]').forEach((m) => {
      if (!prev.marks.has(m.dataset.cursorMark ?? '') && can(m))
        m.animate([{ opacity: 0 }, { opacity: 1 }], motionTiming(m, 'slowest', 'standard'));
    });
    whoEls.forEach((row) => {
      const key = row.dataset.who ?? '';
      if (!prev.who.has(key)) {
        if (can(row))
          row.animate(
            [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(row, 'slowest', 'standard'),
          );
        const tile = row.querySelector('[data-row-mark]');
        if (can(tile))
          tile.animate([{ opacity: 0 }, { opacity: 1 }], motionTiming(tile, 'slowest', 'standard'));
        return;
      }
      if (prev.who.get(key) !== who.get(key)) {
        const word = row.querySelector('[data-row-status]');
        if (can(word))
          word.animate(
            [
              { opacity: 0, transform: 'translateY(5px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(word, 'slower', 'standard'),
          );
      }
    });
    if (!whoEls.length && prev.tiles.size) {
      // the rows fold away and their tiles glide up into the faces
      root.querySelectorAll<HTMLElement>('[data-face]').forEach((face, i) => {
        const from = prev.tiles.get(face.dataset.face ?? '');
        if (!from || !from.width || !can(face)) return;
        const to = face.getBoundingClientRect();
        face.animate(
          [
            {
              transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / (to.width || 1)})`,
            },
            { transform: 'none' },
          ],
          motionTiming(face, 'slowest', 'standard', {
            delay: motionStagger(face) * i * 2,
            fill: 'backwards',
          }),
        );
      });
    }
    if (now.pop && now.pop !== prev.pop && can(popEl))
      popEl.animate(
        [
          { opacity: 0, transform: 'translateY(-4px)' },
          { opacity: 1, transform: 'none' },
        ],
        motionTiming(popEl, 'slow', 'standard'),
      );
  }
}

/**
 * The Agent lanes' motion (al.js), around the TimeTrack's own. A bar's end
 * mark (needs you, failed) pops on; a handoff that just happened draws itself
 * from the finished bar to the next agent's, and that agent's gutter lights up
 * once. A lane's state word fades in, the apps at work pop in one after
 * another, and the footer's line swaps in place. Marks: each lane
 * `data-lane` (with AgentRow's `data-row-*` parts), each bar `data-rail-node`
 * and `data-status`, its end mark `data-bar-mark`, the working-now tiles
 * `data-lanes-now`, the footer line `data-footer-text`.
 */
export class AgentLanesMotion {
  private last: {
    bars: Map<string, string>;
    paths: Map<string, string>;
    words: Map<string, string>;
    now: string;
    note: string;
  } | null = null;

  sync(root: HTMLElement | null | undefined, s: { now: string; note: string }): void {
    if (!root) return;
    const bars = Array.from(
      root.querySelectorAll<HTMLElement>('[data-lane] [data-rail-node][data-status]'),
    );
    const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-rail-path]'));
    const lanes = Array.from(root.querySelectorAll<HTMLElement>('[data-lane]'));
    const cur = {
      bars: new Map(
        bars.map((b) => [b.dataset.railNode ?? '', b.dataset.status ?? ''] as [string, string]),
      ),
      paths: new Map(
        paths.map((p) => [p.dataset.railPath ?? '', p.dataset.state ?? ''] as [string, string]),
      ),
      words: new Map(
        lanes.map(
          (l) =>
            [l.dataset.lane ?? '', l.querySelector('[data-row-status]')?.textContent ?? ''] as [
              string,
              string,
            ],
        ),
      ),
      now: s.now,
      note: s.note,
    };
    const prev = this.last;
    this.last = cur;
    if (!prev || prefersReducedMotion()) return;
    for (const b of bars) {
      const was = prev.bars.get(b.dataset.railNode ?? '');
      if (was && was !== b.dataset.status) {
        const mark = b.querySelector('[data-bar-mark]');
        if (can(mark))
          mark.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(mark, 'slower', 'standard'),
          );
      }
    }
    for (const p of paths) {
      const key = p.dataset.railPath ?? '';
      if (p.dataset.state !== 'done' || prev.paths.get(key) === 'done' || !prev.paths.has(key))
        continue;
      // a handoff that just happened draws itself once, and the next agent's gutter lights up
      drawPathIn(p, 700);
      const to = key.split('>')[1] ?? '';
      const gutter = root
        .querySelector(`[data-rail-node="${CSS.escape(to)}"]`)
        ?.closest('[data-lane]')
        ?.querySelector('[data-row-mark]')?.parentElement;
      if (can(gutter))
        gutter.animate(
          [
            { backgroundColor: 'rgba(0,0,0,0)' },
            { backgroundColor: 'var(--orvain-color-surface-subtle)', offset: 0.25 },
            { backgroundColor: 'var(--orvain-color-surface-subtle)', offset: 0.6 },
            { backgroundColor: 'rgba(0,0,0,0)' },
          ],
          motionTiming(gutter, 'slowest', 'swap', { delay: motionStagger(gutter) * 12 }),
        );
    }
    for (const l of lanes) {
      const key = l.dataset.lane ?? '';
      const word = l.querySelector('[data-row-status]');
      if (prev.words.has(key) && prev.words.get(key) !== (word?.textContent ?? '') && can(word))
        word.animate([{ opacity: 0 }, { opacity: 1 }], motionTiming(word, 'slow', 'standard'));
    }
    if (s.now !== prev.now) {
      const had = new Set(prev.now.split(','));
      const apps = s.now.split(',');
      let n = 0;
      Array.from(root.querySelector('[data-lanes-now]')?.children ?? []).forEach((tile, i) => {
        if (!had.has(apps[i] ?? '') && can(tile))
          tile.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(tile, 'slower', 'standard', {
              delay: n++ * motionStagger(tile),
              fill: 'backwards',
            }),
          );
      });
    }
    if (s.note !== prev.note) {
      const ft = root.querySelector('[data-footer-text]');
      if (can(ft))
        ft.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(ft, 'slow', 'standard'),
        );
    }
  }
}

/**
 * The Agent trail's motion (tr.js) around its StepRows. A step that is reached
 * comes into focus from .86; one that finishes gives its tile a press and its
 * badge pops. Its sub-steps drop in 3px as they start, their dot pops when they
 * finish and their receipt slides in. Labels and the header's activity line
 * swap in place. Marks: the rows' list `data-step-list` with each step
 * `data-step`, each sub-step `data-sub-step`, the header's line
 * `data-trail-line`.
 */
export class AgentTrailMotion {
  private seen: Map<string, { status: string; title: string; meta: string; end: string }> | null =
    null;
  private line: string | null = null;

  sync(root: Element | null | undefined): void {
    if (!root) return;
    const prev = this.seen;
    this.seen = new Map();
    const still = !prev || prefersReducedMotion();
    const lineEl = root.querySelector('[data-trail-line]');
    const line = lineEl?.textContent ?? '';
    if (this.line !== null && line !== this.line && !still) swapIn(lineEl);
    this.line = line;
    for (const row of Array.from(root.querySelectorAll<HTMLElement>('[data-step]'))) {
      const key = row.dataset.step ?? '';
      const main = row.children[1];
      const title = main?.children[0]?.textContent ?? '';
      const meta = main?.children[1]?.textContent ?? '';
      const status = row.dataset.status ?? '';
      this.seen.set(key, { status, title, meta, end: '' });
      const was = prev?.get(key);
      if (still || !was) continue;
      const node = row.firstElementChild;
      const tile = node?.firstElementChild?.firstElementChild;
      if (was.status !== status) {
        if (BADGED.has(status) && status !== 'waiting') {
          const badge = node?.querySelector('[data-si="corner"]');
          if (can(badge))
            badge.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              motionTiming(badge, 'slowest', 'standard'),
            );
        }
        if (was.status === 'running' && status === 'done' && can(tile))
          tile.animate(
            [{ transform: 'none' }, { transform: 'scale(.9)', offset: 0.3 }, { transform: 'none' }],
            motionTiming(tile, 'slowest', 'standard'),
          );
        if (was.status === 'pending' && can(tile))
          tile.animate(
            [{ transform: 'none' }, { transform: 'none' }],
            motionTiming(tile, 'slowest', 'standard'),
          );
      }
      if (title !== was.title) swapIn(main?.children[0]);
      if (meta !== was.meta && meta) swapIn(main?.children[1]);
    }
    for (const sub of Array.from(root.querySelectorAll<HTMLElement>('[data-sub-step]'))) {
      const key = `/${sub.dataset.subStep ?? ''}`;
      const title = sub.children[1]?.children[0]?.textContent ?? '';
      const status = sub.dataset.status ?? '';
      const receipt = sub.children[2]?.firstElementChild;
      const end = status === 'done' || status === 'failed' ? (receipt?.textContent ?? '') : '';
      this.seen.set(key, { status, title, meta: '', end });
      if (still) continue;
      const was = prev.get(key);
      if (!was) {
        // a sub-step that starts drops in under the one before
        if (can(sub))
          sub.animate(
            [
              { opacity: 0, transform: 'translateY(-3px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(sub, 'slowest', 'standard', {
              delay: motionStagger(sub) * 3,
              fill: 'backwards',
            }),
          );
        continue;
      }
      if (title !== was.title) swapIn(sub.children[1]?.children[0]);
      if (was.status !== status && (status === 'done' || status === 'failed')) {
        const dot = sub.firstElementChild;
        if (can(dot))
          dot.animate(
            [{ transform: 'none' }, { transform: 'none' }],
            motionTiming(dot, 'slowest', 'standard'),
          );
        if (end && can(receipt))
          receipt.animate(
            [
              { opacity: 0, transform: 'translateX(-4px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(receipt, 'slower', 'standard', { fill: 'backwards' }),
          );
      }
    }
  }
}

/** Brings a row (`data-step`) into view once it has had time to open. */
export function scrollToStep(root: Element | null | undefined, key: string): void {
  const row = Array.from(root?.querySelectorAll<HTMLElement>('[data-step]') ?? []).find((r) => r.dataset.step === key);
  if (!row) return;
  const reduced = prefersReducedMotion();
  window.setTimeout(
    () => row.scrollIntoView?.({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }),
    reduced ? 0 : motionMs(row, 'slowest'),
  );
}

/**
 * The Agent recap's motion (ar.js). When it mounts, the night's pins settle
 * one after another, the rows rise into place and the brief writes itself in
 * (the bars rise on their own, in TimeTrack's CSS). After that a row that is
 * answered gives its tile a press and its badge pops, its label and line swap
 * in place; the pill, the brief, the section counts and the footer swap too.
 * Marks: the night `data-recap-night` (its pins carry `data-status`), the
 * brief `data-recap-brief`, the pill `data-recap-pill`, each section count
 * `data-recap-count`, each row `data-step`, the footer's `data-footer-text`.
 */
export class AgentRecapMotion {
  private seen: Map<string, string> | null = null;
  private typer = 0;
  /** The brief being written in; while it is, the text on screen is a part of it. */
  private typing: string | null = null;

  sync(root: Element | null | undefined): void {
    if (!root) return;
    const prev = this.seen;
    const seen = (this.seen = new Map<string, string>());
    const reduced = prefersReducedMotion();
    const brief = root.querySelector<HTMLElement>('[data-recap-brief]');
    const shown = brief?.textContent ?? '';
    const briefText = this.typing != null && this.typing.startsWith(shown) ? this.typing : shown;
    if (!prev) {
      seen.set('brief', briefText);
      if (reduced) return;
      root.querySelectorAll('[data-recap-night] span[data-status]').forEach((pin, i) => {
        if (can(pin))
          pin.animate(
            [
              { opacity: 0, transform: 'translateY(4px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(pin, 'slowest', 'standard', {
              delay: motionStagger(pin) * (17 + i * 2),
              fill: 'backwards',
            }),
          );
      });
      root.querySelectorAll('[data-step]').forEach((row, i) => {
        if (can(row))
          row.animate(
            [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(row, 'slowest', 'standard', {
              delay: motionStagger(row) * (5 + i * 1),
              fill: 'backwards',
            }),
          );
      });
      // the brief writes itself in, two letters every 22ms, into the node the framework owns
      // (Vue puts an empty anchor text node before and after a slot's text: the one that holds the words is the one to type into)
      const nodes = brief ? Array.from(brief.childNodes).filter((x) => x.nodeType === 3) : [];
      const text = nodes.find((x) => x.nodeValue) ?? brief?.firstChild;
      if (text && text.nodeType === 3 && briefText) {
        let n = 0;
        text.nodeValue = '';
        this.typing = briefText;
        const id = window.setInterval(() => {
          n += 2;
          if (text.parentNode !== brief || this.typing !== briefText) {
            window.clearInterval(id);
            return;
          }
          text.nodeValue = briefText.slice(0, n);
          if (n >= briefText.length) {
            window.clearInterval(id);
            this.typing = null;
          }
        }, 22);
        this.typer = id;
      }
      this.rows(root, seen);
      return;
    }
    seen.set('brief', briefText);
    if (prev.get('brief') !== briefText) {
      window.clearInterval(this.typer);
      this.typing = null;
      if (!reduced) swapIn(brief);
    }
    const swaps: [string, string][] = [
      ['pill', '[data-recap-pill]'],
      ['foot', '[data-footer-text]'],
    ];
    for (const [k, sel] of swaps) {
      const el = root.querySelector(sel);
      const v = el?.textContent ?? '';
      seen.set(k, v);
      if (prev.get(k) === v || reduced || !can(el)) continue;
      if (k === 'pill')
        el.animate(
          [
            { opacity: 0, transform: 'none' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(el, 'slower', 'standard'),
        );
      else swapIn(el);
    }
    root.querySelectorAll('[data-recap-count]').forEach((el, i) => {
      const v = el.textContent ?? '';
      seen.set(`count${i}`, v);
      if (prev.get(`count${i}`) !== v && !reduced) swapIn(el);
    });
    this.rows(root, seen, prev, reduced);
  }

  private rows(
    root: Element,
    seen: Map<string, string>,
    prev?: Map<string, string>,
    reduced = true,
  ): void {
    for (const row of Array.from(root.querySelectorAll<HTMLElement>('[data-step]'))) {
      const key = row.dataset.step ?? '';
      const main = row.children[1];
      const title = main?.children[0]?.textContent ?? '';
      const meta = main?.children[1]?.textContent ?? '';
      const status = row.dataset.status ?? '';
      seen.set(`s:${key}`, status);
      seen.set(`t:${key}`, title);
      seen.set(`m:${key}`, meta);
      if (!prev || reduced) continue;
      const was = prev.get(`s:${key}`);
      if (was == null) continue;
      if (was !== status) {
        const node = row.firstElementChild;
        if (status === 'done' || status === 'failed' || status === 'skipped') {
          const badge = node?.querySelector('[data-si="corner"]');
          if (can(badge))
            badge.animate(
              [{ opacity: 0 }, { opacity: 1 }],
              motionTiming(badge, 'slowest', 'standard'),
            );
          const tile = node?.firstElementChild?.firstElementChild;
          if (can(tile))
            tile.animate(
              [{ transform: 'none' }, { transform: 'none', offset: 0.3 }, { transform: 'none' }],
              motionTiming(tile, 'slowest', 'standard'),
            );
        }
        // a row that keeps running updates its line as it goes; any other change swaps in
        if (meta !== prev.get(`m:${key}`)) swapIn(main?.children[1]);
      }
      if (title !== prev.get(`t:${key}`)) swapIn(main?.children[0]);
    }
  }
}

/**
 * The Trace waterfall's motion (tw.js) as a live run plays, and the Cost
 * waterfall's (cw.js). A span that starts opens its row in place (its height
 * over .45s, fading in over .3s), the Slowest (Biggest step) tag slides in
 * where it lands and the footer's line swaps. A `data-arrive` note that shows
 * up (Saved by the cache) rises 3px into place. Marks: each row `data-span`,
 * the tag `data-slowest`, the footer's `data-footer-text`.
 */
export class TraceWaterfallMotion {
  private rows: Set<string> | null = null;
  private slowest: string | null = null;
  private foot: string | null = null;
  private arrived = new Set<string>();

  /** `footer`: how far the footer's line rises as it comes in (4px, tw.js, or 3px, cw.js). `duration` overrides the `slow` step. */
  constructor(private o: { footer?: { y: number; duration?: number } } = {}) {}

  sync(root: Element | null | undefined): void {
    if (!root) return;
    const reduced = prefersReducedMotion();
    const prev = this.rows;
    this.rows = new Set();
    for (const row of Array.from(root.querySelectorAll<HTMLElement>('[data-span]'))) {
      const key = row.dataset.span ?? '';
      this.rows.add(key);
      if (!prev || prev.has(key) || reduced || !can(row)) continue;
      const h = row.offsetHeight;
      row.animate(
        [
          { height: '0px', opacity: 0, overflow: 'hidden' },
          { height: `${h}px`, opacity: 1, overflow: 'hidden', offset: 0.67 },
          { height: `${h}px`, opacity: 1, overflow: 'hidden' },
        ],
        motionTiming(row, 'slowest', 'standard'),
      );
    }
    const tag = root.querySelector<HTMLElement>('[data-slowest]');
    const slow = tag?.dataset.slowest ?? null;
    if (prev && slow && slow !== this.slowest && !reduced && can(tag))
      tag.animate(
        [
          { opacity: 0, transform: 'translateX(-4px)' },
          { opacity: 1, transform: 'none' },
        ],
        motionTiming(tag, 'slower', 'standard'),
      );
    this.slowest = slow;
    const foot = root.querySelector('[data-footer-text]');
    const text = foot?.textContent ?? '';
    const f = this.o.footer ?? { y: 4 };
    if (this.foot !== null && text && text !== this.foot && !reduced && can(foot))
      foot.animate(
        [
          { opacity: 0, transform: `translateY(${f.y}px)` },
          { opacity: 1, transform: 'none' },
        ],
        tm(foot, 'slow', 'standard', f.duration),
      );
    this.foot = text;
    const now = new Set<string>();
    root.querySelectorAll<HTMLElement>('[data-arrive]').forEach((el) => {
      const k = el.dataset.arrive ?? '';
      now.add(k);
      if (prev && !this.arrived.has(k) && !reduced)
        el.animate(
          [
            { opacity: 0, transform: 'translateY(3px)' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(el, 'slower', 'standard'),
        );
    });
    this.arrived = now;
  }
}

/**
 * The Agent inbox's motion (ai.js). When it mounts the rows rise into place one
 * after another; a question that arrives later drops in from above and its
 * agent's pill gives a bump. A row that is answered pops its receipt mark in,
 * labels swap in place, and the reading pane rises into view when it moves to
 * another item (or fades when the same one is answered). Marks: each row
 * `data-inbox-row` (with `data-agent` and `data-answered`), each pill
 * `data-agent-pill`, the pane `data-inbox-pane` (with `data-answered`), the
 * subtitle `data-inbox-sub`, each section count `data-inbox-count` and the
 * footer's `data-footer-text`.
 */
export class AgentInboxMotion {
  private seen: Map<string, string> | null = null;

  sync(root: Element | null | undefined): void {
    if (!root) return;
    const prev = this.seen;
    const seen = (this.seen = new Map<string, string>());
    const reduced = prefersReducedMotion();
    const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-inbox-row]'));
    rows.forEach((row, i) => {
      const key = row.dataset.inboxRow ?? '';
      const main = row.children[1];
      const title = main?.children[0]?.textContent ?? '';
      const meta = main?.children[1]?.textContent ?? '';
      const ans = row.dataset.answered ?? '';
      seen.set(`r:${key}`, ans);
      seen.set(`t:${key}`, title);
      seen.set(`m:${key}`, meta);
      if (reduced) return;
      if (!prev) {
        if (can(row))
          row.animate(
            [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(row, 'slowest', 'standard', {
              delay: motionStagger(row) * (2 + i * 1),
              fill: 'backwards',
            }),
          );
        return;
      }
      const was = prev.get(`r:${key}`);
      if (was == null) {
        // a new question drops in, and its agent's pill gives a bump
        if (can(row))
          row.animate(
            [
              { opacity: 0, transform: 'translateY(-4px)' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(row, 'slowest', 'standard', {
              delay: motionStagger(row) * 3,
              fill: 'backwards',
            }),
          );
        const pill = root.querySelector(`[data-agent-pill="${row.dataset.agent ?? ''}"]`);
        if (can(pill))
          pill.animate(
            [
              { transform: 'none' },
              { transform: 'scale(1.15)', offset: 0.35 },
              { transform: 'scale(1)' },
            ],
            motionTiming(pill, 'slowest', 'standard'),
          );
        return;
      }
      if (ans && !was) {
        const mark = row.children[2]?.lastElementChild?.firstElementChild;
        if (can(mark))
          mark.animate(
            [
              { opacity: 0, transform: 'none' },
              { opacity: 1, transform: 'none' },
            ],
            motionTiming(mark, 'slowest', 'standard'),
          );
      }
      if (title !== prev.get(`t:${key}`)) swapIn(main?.children[0]);
      if (meta !== prev.get(`m:${key}`)) swapIn(main?.children[1]);
    });
    const pane = root.querySelector<HTMLElement>('[data-inbox-pane]');
    const pk = pane?.dataset.inboxPane ?? '';
    const pa = pane?.dataset.answered ?? '';
    seen.set('pane', pk);
    seen.set('paneAns', pa);
    if (prev && !reduced && can(pane)) {
      const moved = prev.get('pane') !== pk;
      if (moved || prev.get('paneAns') !== pa)
        pane.animate(
          [
            { opacity: 0, transform: moved ? 'translateY(6px)' : 'none' },
            { opacity: 1, transform: 'none' },
          ],
          motionTiming(pane, moved ? 'slower' : 'base'),
        );
    }
    const texts = Array.from(
      root.querySelectorAll('[data-inbox-sub], [data-inbox-count], [data-footer-text]'),
    );
    texts.forEach((el, i) => {
      const v = el.textContent ?? '';
      seen.set(`x${i}`, v);
      if (prev && !reduced && prev.get(`x${i}`) !== undefined && prev.get(`x${i}`) !== v)
        swapIn(el);
    });
  }
}

/** Where an anchor sits in a document: the end of its last line (the pointer) and the top of its first (the margin tile), in the page's own units. */
export interface CursorSpot {
  x: number;
  y: number;
  top: number;
  /** Near the right edge: the flag opens to the left of the pointer. */
  flip: boolean;
  /** A non-text anchor (a table, a chart): the pointer sits on its last edge, and its flag drops below it instead of beside it. */
  below: boolean;
  /** A narrow page with no room for the name beside the pointer: the flag closes to the face and stays on the pointer's row. */
  compact: boolean;
}

/**
 * Reads where the `data-cursor-anchor` elements of `page` are, for AgentCursors to put
 * pointers and margin tiles on them. The pointer sits where the anchor's text ends (the end of
 * its last line, in the reading direction), so its flag opens on the empty side of the line and
 * covers no text; a table or chart takes the pointer on its last edge and the flag below it.
 * This measures document text for an overlay that scrolls with it; it places no pop-up
 * (the change window is placed with `useFloating`).
 */
export function measureCursorSpots(page: HTMLElement, ids: string[]): Record<string, CursorSpot> {
  const base = page.getBoundingClientRect();
  // a scaled ancestor (a zoomed preview) shrinks the boxes but not the layout the layer is placed in
  const w = page.offsetWidth || base.width;
  const k = base.width && page.offsetWidth ? base.width / page.offsetWidth : 1;
  const out: Record<string, CursorSpot> = {};
  // right to left text ends at its left edge: the pointer sits there and the flag opens the other way near that edge
  const rtl = typeof getComputedStyle === 'function' && getComputedStyle(page).direction === 'rtl';
  for (const id of ids) {
    const el = page.querySelector<HTMLElement>(`[data-cursor-anchor="${CSS.escape(id)}"]`);
    if (!el) continue;
    const box = el.getBoundingClientRect();
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    const rects =
      typeof range.getClientRects === 'function'
        ? Array.from(range.getClientRects()).filter((r) => r.width > 0 && r.height > 0)
        : [];
    const tall = !!el.querySelector(
      'table, [role="table"], [role="grid"], [role="img"], svg, canvas',
    );
    const lastBottom = rects.length ? Math.max(...rects.map((r) => r.bottom)) : box.bottom;
    // the last line: the smallest rects (text, a cell) that end on the lowest edge; a wrapping box that ends there too is not a line
    const leaf = rects.length ? Math.min(...rects.map((r) => r.height)) : 0;
    const line = rects.filter((r) => r.bottom >= lastBottom - 3 && r.height <= leaf * 1.5 + 2);
    const first = rects.length ? Math.min(...rects.map((r) => r.top)) : box.top;
    const edge = line.length
      ? rtl
        ? Math.min(...line.map((r) => r.left))
        : Math.max(...line.map((r) => r.right))
      : rtl
        ? box.left
        : box.right;
    const lineTop = line.length ? Math.min(...line.map((r) => r.top)) : box.top;
    const x = (edge - base.left) / k;
    // a narrow page: the flag (face and name) needs about 112px on the free side of the line; with less (or under a
    // table, at the page's foot) it closes to the face and stays on the pointer's row, so it covers no text below and
    // never hangs off the page; it opens the other way only when even the face has no room
    const narrow = w < 480;
    const crowded = narrow && (rtl ? x < 112 : x > w - 112);
    const compact = crowded || (narrow && tall);
    const tight = rtl ? x < 48 : x > w - 48;
    out[id] = {
      x,
      y: ((tall ? lastBottom - 4 : (lineTop + lastBottom) / 2) - base.top) / k,
      top: (first - base.top) / k,
      flip: compact
        ? tight
        : narrow
          ? false
          : rtl
            ? x < Math.min(260, w / 2)
            : x > w - Math.min(260, w / 2), // a wide page flips past its middle
      below: tall && !narrow,
      compact,
    };
  }
  return out;
}
