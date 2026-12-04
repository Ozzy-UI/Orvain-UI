// Agent block motion, from the approved design artifacts (see the interactions
// handoff). DOM only, so the React and Vue blocks share it, and every helper
// does nothing under reduced motion (the block lands on its end state).
//
// Agent graph (ag.js): what travels on a link, a link drawing itself in, a node
// arriving and an app tile taking a call. The comet is five circles trailing
// the head by 4.5% of the trip on an in-out cubic, fading in over the first
// eighth and out over the last sixth.
import { prefersReducedMotion } from './progress/core';

/** The approved Agent graph comet: radius and opacity, head first. */
export const GRAPH_COMET: ReadonlyArray<readonly [r: number, opacity: number]> = [
  [3.4, 1],
  [2.7, 0.55],
  [2.1, 0.32],
  [1.6, 0.18],
  [1.2, 0.09],
];

/** The agent blocks' landing curve (`--orvain-motion-easing-standard`). */
export const AGENT_EASE = 'cubic-bezier(.22,1,.36,1)';
/** A small overshoot: nodes arriving, a tile taking a call. */
export const AGENT_SOFT = 'cubic-bezier(.3,1.22,.5,1)';

export function easeInOutCubic(p: number): number {
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export interface GraphCometOptions {
  /** Travels from the link's end back to its start (an answer coming back). */
  back?: boolean | undefined;
  /** Trip time in ms. Default 620. */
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
  const d = o.duration ?? 620;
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
export function drawPathIn(path: SVGPathElement, duration = 560): void {
  if (
    prefersReducedMotion() ||
    typeof path.getTotalLength !== 'function' ||
    typeof path.animate !== 'function'
  )
    return;
  const len = path.getTotalLength();
  if (!len) return;
  path.style.strokeDasharray = String(len);
  const a = path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
    duration,
    easing: AGENT_EASE,
  });
  const clear = () => {
    path.style.strokeDasharray = '';
  };
  a.finished.then(clear, clear);
}

/** A node arriving: from scale .92, 4px blur and opacity 0 to rest, 560ms on the soft overshoot. */
export function enterNode(el: Element, delay = 0): void {
  if (prefersReducedMotion() || typeof (el as HTMLElement).animate !== 'function') return;
  (el as HTMLElement).animate(
    [
      { opacity: 0, transform: 'scale(.92)', filter: 'blur(4px)' },
      { opacity: 1, transform: 'none', filter: 'blur(0)' },
    ],
    { duration: 560, delay, easing: AGENT_SOFT, fill: 'backwards' },
  );
}

/** An app tile taking a call: up to 1.09 at 35% and back, 420ms on the soft overshoot. */
export function bumpTile(el: Element): void {
  if (prefersReducedMotion() || typeof (el as HTMLElement).animate !== 'function') return;
  (el as HTMLElement).animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.09)', offset: 0.35 },
      { transform: 'scale(1)' },
    ],
    { duration: 420, easing: AGENT_SOFT },
  );
}

/** Busier links are drawn heavier: calls in the last 20 seconds, 1.25px to 2.75px. */
export function graphLinkWeight(callsIn20s: number): number {
  return 1.25 + Math.min(1, callsIn20s / 4) * 1.5;
}

// ── Agent plan (pland.js): one card that never leaves. Its content swaps in
// place and its height follows; finished steps fold up into receipts above it;
// sub-task rows grow in one by one; the result's timeline and figures fill in.

/** For things that travel from one place to another (a tile flying into a stack). */
export const AGENT_GLIDE = 'cubic-bezier(.65,0,.25,1)';
/** The overshoot for things that arrive or confirm (a receipt, a tick, the result's tile). */
export const AGENT_POP = 'cubic-bezier(.34,1.45,.64,1)';

const can = (el: Element | null | undefined): el is HTMLElement =>
  !!el && typeof (el as HTMLElement).animate === 'function' && !prefersReducedMotion();

export interface RiseOptions {
  /** Start this far below, in px. Default 12. */
  y?: number | undefined;
  /** Default 520. */
  duration?: number | undefined;
  /** Default 0. */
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
    { duration: o.duration ?? 520, delay: o.delay ?? 0, easing: AGENT_EASE, fill: 'backwards' },
  );
}

/** A box whose content just changed eases from the height it had to the one it has. */
export function morphHeight(el: Element | null | undefined, from: number, duration = 520): void {
  if (!can(el)) return;
  const to = el.offsetHeight;
  if (Math.abs(to - from) < 1) return;
  el.animate(
    [
      { height: `${from}px`, overflow: 'hidden' },
      { height: `${to}px`, overflow: 'hidden' },
    ],
    { duration, easing: AGENT_EASE },
  );
}

/** A box that was pushed down (or up) by `dy` px glides there instead of jumping. */
export function glideFrom(el: Element | null | undefined, dy: number, duration = 520): void {
  if (!can(el) || Math.abs(dy) < 1) return;
  el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], {
    duration,
    easing: AGENT_EASE,
    composite: 'add',
  });
}

/** Counts every whole number in `el`'s text up from 0 (900ms, easing out, after 480ms).
 *  A clock (a number next to a colon) and every number after the first in a text are left as they are. */
export function countUp(el: Element | null | undefined, duration = 900, delay = 480): void {
  if (!can(el)) return;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes: Array<{ node: Text; pre: string; n: number; post: string }> = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? '';
    if (text.includes(':')) continue;
    const m = /^(\D*)(\d+)([\s\S]*)$/.exec(text);
    if (m && +m[2]! > 0) nodes.push({ node: n as Text, pre: m[1]!, n: +m[2]!, post: m[3]! });
  }
  if (!nodes.length) return;
  const start = performance.now() + delay;
  const paint = (p: number) =>
    nodes.forEach(
      (x) =>
        (x.node.textContent = `${x.pre}${Math.round(x.n * (1 - Math.pow(1 - p, 4)))}${x.post}`),
    );
  paint(0);
  const frame = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - start) / duration));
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
            { opacity: 0, transform: 'translateY(16px) scale(.9)', filter: 'blur(3px)' },
            { opacity: 1, transform: 'none', filter: 'blur(0)' },
          ],
          { duration: 560, easing: AGENT_POP, fill: 'backwards' },
        );
    }
    if (top !== prev.top) glideFrom(card, prev.top - top);

    if (s.status !== prev.status)
      riseIn(root.querySelector('[data-plan-footer]'), { y: 4, duration: 360 });

    if (s.phase !== prev.phase) {
      const finished = s.status === 'done' || s.status === 'stopped';
      morphHeight(card, prev.h, finished ? 620 : 520);
      if (finished) {
        const rise = q('[data-plan-rise]');
        rise.forEach((el, k) => riseIn(el, { y: 12, delay: 60 + k * 55 }));
        const ok = card.querySelector('[data-plan-ok]');
        if (can(ok))
          ok.animate([{ transform: 'scale(.6) rotate(-10deg)' }, { transform: 'none' }], {
            duration: 620,
            easing: AGENT_POP,
            composite: 'add',
          });
        q('[data-plan-tl] > *').forEach((seg, k) => {
          const bar = seg.firstElementChild;
          if (can(bar))
            bar.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], {
              duration: 640,
              delay: 320 + k * 110,
              easing: AGENT_EASE,
              fill: 'backwards',
            });
          const label = seg.lastElementChild;
          if (label !== bar) riseIn(label, { y: -4, duration: 420, delay: 420 + k * 110 });
        });
        q('[data-plan-stat] > :last-child').forEach((el) => countUp(el));
      } else if (s.status === 'draft') {
        q('[data-plan-rise]').forEach((el, k) => riseIn(el, { y: 8, delay: 120 + k * 55 }));
      } else if (s.status === 'waiting') {
        q('[data-plan-ask]').forEach((el, k) => riseIn(el, { y: 8, delay: 40 + k * 55 }));
      } else if (prev.status === 'waiting' && s.phase.split('|')[1] === prev.phase.split('|')[1]) {
        // the OK came: the same step carries on, only its work comes back
        q('[data-plan-rows], [data-plan-bar]').forEach((el, k) =>
          riseIn(el, { y: 6, delay: k * 55 }),
        );
      } else {
        q('[data-plan-rise]').forEach((el, k) =>
          riseIn(el, { y: prev.status === 'draft' ? 6 : 16, delay: 80 + k * 55 }),
        );
      }
      return;
    }

    // the step at work: each new sub-task grows in, the one before it ticks
    const rows = card.querySelector('[data-plan-rows]');
    if (rows && s.rows > prev.rows) {
      if (prev.rows === 0) {
        riseIn(rows, { y: 6, duration: 420 });
        morphHeight(card, prev.h, 460);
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
            { duration: 520, easing: AGENT_EASE },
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
            { transform: 'scale(.4)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 380, easing: AGENT_POP },
        );
    }
  }
}

// ── Step rows (Agent monitor, mon.js; the same StepRow in checkpoints, trail
// and the rest): a new step grows in at the top with its tile coming into
// focus, a finished tile gives a small press, the corner badge pops on, and a
// label that changes swaps in place.

/** Text changing in place: the new line rises 4px into view (380ms). */
export function swapIn(el: Element | null | undefined, duration = 380): void {
  if (!can(el)) return;
  el.animate(
    [
      { opacity: 0, transform: 'translateY(4px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration, easing: AGENT_EASE },
  );
}

/** Something arriving with a small overshoot: from `scale` and transparent (520ms SOFT). */
export function popIn(
  el: Element | null | undefined,
  scale = 0.5,
  duration = 520,
  delay = 0,
): void {
  if (!can(el)) return;
  el.animate(
    [
      { opacity: 0, transform: `scale(${scale})` },
      { opacity: 1, transform: 'none' },
    ],
    { duration, delay, easing: AGENT_SOFT, fill: 'backwards' },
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
            { duration: 480, easing: AGENT_EASE },
          );
        }
        if (can(node))
          node.animate(
            [
              { opacity: 0, transform: 'scale(.72)', filter: 'blur(3px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 620, delay: 120, easing: AGENT_SOFT, fill: 'backwards' },
          );
        if (can(main))
          main.animate(
            [
              { opacity: 0, transform: 'translateY(6px)', filter: 'blur(2px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 520, delay: 200, easing: AGENT_EASE, fill: 'backwards' },
          );
        const end = row.children[2];
        if (can(end))
          end.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 400,
            delay: 300,
            easing: AGENT_EASE,
            fill: 'backwards',
          });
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
            { duration: 620, easing: AGENT_EASE },
          );
        }
        if (can(node))
          node.animate(
            [
              { opacity: 0, transform: 'scale(.7)', filter: 'blur(3px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 620, delay: 200, easing: AGENT_SOFT, fill: 'backwards' },
          );
        continue;
      }
      if (was.status !== status) {
        if (BADGED.has(status)) {
          const badge = row.querySelector(
            status === 'waiting' ? '[data-si="dot"]' : '[data-si="corner"]',
          );
          if (can(badge))
            badge.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
              duration: 520,
              easing: AGENT_SOFT,
            });
        }
        if (was.status === 'running' && status === 'done' && cp) {
          // saved: the tile gives a press, the past-tense label, the chip and the time come into focus
          // a quiet saved row shows the bare tile; an outlined one wraps it
          const wrap = node?.firstElementChild;
          const tile = wrap?.matches('[data-appearance="outline"]') ? wrap.firstElementChild : wrap;
          if (can(tile))
            tile.animate(
              [
                { transform: 'none' },
                { transform: 'scale(.93)', offset: 0.3 },
                { transform: 'none' },
              ],
              { duration: 620, delay: 180, easing: AGENT_SOFT },
            );
          const label = main?.children[0];
          if (can(label))
            label.animate(
              [
                { opacity: 0, filter: 'blur(3px)', transform: 'translateY(4px)' },
                { opacity: 1, filter: 'blur(0)', transform: 'none' },
              ],
              { duration: 460, delay: 80, easing: AGENT_EASE, fill: 'backwards' },
            );
          const end = row.children[2];
          const chip =
            end?.firstElementChild !== end?.lastElementChild ? end?.firstElementChild : null;
          if (can(chip))
            chip.animate(
              [
                { opacity: 0, transform: 'translateX(8px)', filter: 'blur(2px)' },
                { opacity: 1, transform: 'none', filter: 'blur(0)' },
              ],
              { duration: 500, delay: 180, easing: AGENT_EASE, fill: 'backwards' },
            );
          const time = end?.lastElementChild;
          if (can(time))
            time.animate(
              [
                { opacity: 0, transform: 'translateY(3px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 400, delay: 240, easing: AGENT_EASE, fill: 'backwards' },
            );
          continue;
        }
        if (was.status === 'running' && status === 'done') {
          const tile = node?.firstElementChild?.firstElementChild;
          if (can(tile))
            tile.animate(
              [
                { transform: 'none' },
                { transform: 'scale(.92)', offset: 0.3 },
                { transform: 'none' },
              ],
              { duration: 600, easing: AGENT_SOFT },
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
            { opacity: 0, transform: 'scale(.94)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 420, easing: AGENT_SOFT },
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
 * shrinking from their height to its own, and their tiles fly into its stack.
 * Marks: the rows' list `data-step-list`, each row `data-step` and its tile
 * under `[data-rail-node]`, each branch card `data-branch` with its stack's
 * tiles under `[data-branch-stack]` and its steps' keys in `data-branch-steps`
 * (comma separated), the footer line `data-footer-text`.
 */
export class AgentCheckpointsMotion {
  private rows = new StepListMotion({ look: 'checkpoint' });
  private last: {
    rows: Map<string, { h: number; tile: DOMRect | null }>;
    branches: Set<string>;
    note: string;
    at: DOMRect;
  } | null = null;

  sync(root: HTMLElement | null | undefined, s: { note: string }): void {
    const list = root?.querySelector<HTMLElement>('[data-step-list]');
    if (!root || !list) return;
    const prev = this.last;
    const rowEls = Array.from(list.querySelectorAll<HTMLElement>('[data-step]'));
    const keys = new Set(rowEls.map((r) => r.dataset.step ?? ''));
    // rows that are about to be marked new because they came back from a branch still grow in
    this.rows.sync(list);
    const at = list.getBoundingClientRect();
    const branchEls = Array.from(list.querySelectorAll<HTMLElement>('[data-branch]'));
    this.last = {
      rows: new Map(
        rowEls.map((r) => [
          r.dataset.step ?? '',
          {
            h: r.offsetHeight,
            tile: r.querySelector('[data-rail-node]')?.getBoundingClientRect() ?? null,
          },
        ]),
      ),
      branches: new Set(branchEls.map((b) => b.dataset.branch ?? '')),
      note: s.note,
      at,
    };
    if (!prev || prefersReducedMotion()) return;
    if (s.note !== prev.note) {
      const text = root.querySelector('[data-footer-text]');
      if (can(text))
        text.animate(
          [
            { opacity: 0, transform: 'translateY(4px)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 340, easing: AGENT_EASE },
        );
    }
    for (const card of branchEls) {
      const key = card.dataset.branch ?? '';
      if (prev.branches.has(key)) continue;
      const gone = (card.dataset.branchSteps ?? '')
        .split(',')
        .filter((k) => prev.rows.has(k) && !keys.has(k));
      const from = gone.reduce((sum, k) => sum + (prev.rows.get(k)?.h ?? 0), 0);
      if (can(card)) {
        const h = card.offsetHeight;
        card.animate(
          from
            ? [
                { height: `${from}px`, overflow: 'hidden' },
                { height: `${h}px`, overflow: 'hidden' },
              ]
            : [
                { height: '0px', opacity: 0, overflow: 'hidden' },
                { height: `${h}px`, opacity: 0.2, offset: 0.3, overflow: 'hidden' },
                { height: `${h}px`, opacity: 1, overflow: 'hidden' },
              ],
          { duration: from ? 560 : 520, easing: AGENT_EASE },
        );
      }
      // each kept step's tile flies from its row into the card's stack
      const stack = Array.from(card.querySelector('[data-branch-stack]')?.children ?? []);
      gone.slice(0, stack.length).forEach((k, i) => {
        const fromBox = prev.rows.get(k)?.tile;
        const to = stack[i] as HTMLElement | undefined;
        if (!fromBox || !can(to)) return;
        const box = to.getBoundingClientRect();
        const ghost = to.cloneNode(true) as HTMLElement;
        const host = list.offsetParent instanceof HTMLElement ? list.offsetParent : list;
        const hb = host.getBoundingClientRect();
        // the rows were where they were before this render; the list may have moved since
        const dxList = at.left - prev.at.left;
        const dyList = at.top - prev.at.top;
        const fx = fromBox.left + dxList - hb.left + (fromBox.width - box.width) / 2;
        const fy = fromBox.top + dyList - hb.top + (fromBox.height - box.height) / 2;
        Object.assign(ghost.style, {
          position: 'absolute',
          left: `${fx}px`,
          top: `${fy}px`,
          width: `${box.width}px`,
          height: `${box.height}px`,
          margin: '0',
          zIndex: '3',
          pointerEvents: 'none',
        });
        host.append(ghost);
        to.style.opacity = '0';
        const k0 = fromBox.width / box.width;
        const dx = box.left - hb.left - fx;
        const dy = box.top - hb.top - fy;
        const done = () => {
          ghost.remove();
          to.style.opacity = '';
          if (can(to))
            to.animate([{ transform: 'scale(.9)' }, { transform: 'none' }], {
              duration: 380,
              easing: AGENT_SOFT,
            });
        };
        ghost
          .animate(
            [
              { transform: `scale(${k0})`, opacity: 0.55 },
              {
                transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 6}px) scale(${(1 + k0) / 2})`,
                opacity: 1,
                offset: 0.5,
              },
              { transform: `translate(${dx}px, ${dy}px)`, opacity: 1 },
            ],
            { duration: 680, delay: 60 + i * 70, easing: AGENT_GLIDE, fill: 'both' },
          )
          .finished.then(done, done);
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
            [
              { transform: 'none' },
              { transform: 'scale(.9)', offset: 0.35 },
              { transform: 'none' },
            ],
            { duration: 520, delay: i * 80, easing: AGENT_SOFT },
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
            { duration: 450, easing: AGENT_EASE },
          );
          row.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: AGENT_EASE });
        }
        if (prev.found.has(key)) continue; // shown again by a filter, not new
        const tile = tileOf(node);
        if (can(tile))
          tile.animate(
            [
              { opacity: 0, transform: 'scale(.72)', filter: 'blur(3px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 620, delay: 180, easing: AGENT_SOFT, fill: 'backwards' },
          );
        const badge = row.querySelector('[data-si="corner"]');
        if (can(badge))
          badge.animate(
            [
              { opacity: 0, transform: 'scale(.4)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 380, delay: 560, easing: AGENT_SOFT, fill: 'backwards' },
          );
        const title = main?.children[0];
        if (can(title))
          title.animate(
            [
              { opacity: 0, transform: 'translateY(4px)', filter: 'blur(2px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 460, delay: 160, easing: AGENT_EASE, fill: 'backwards' },
          );
        // the agent that found it reacts in its place
        const src = agents.get(agentOf.get(key) ?? '');
        const srcTile = markOf(src)?.firstElementChild;
        if (can(srcTile))
          srcTile.animate(
            [
              { transform: 'none' },
              { transform: 'scale(.94)', offset: 0.35 },
              { transform: 'none' },
            ],
            { duration: 520, delay: 60, easing: AGENT_SOFT },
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
            { duration: 1300, easing: 'ease-in-out' },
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
              { opacity: 0, transform: 'scale(.5)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 420, delay: 120, easing: AGENT_SOFT, fill: 'backwards' },
          );
        const meta = main?.children[1];
        if (can(meta))
          meta.animate(
            [
              { opacity: 0, transform: 'translateX(6px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 360, delay: 140, easing: AGENT_EASE, fill: 'backwards' },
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
          { duration: 360, easing: AGENT_EASE },
        );
      // the count badge follows the finding by 560ms: pops on, or bumps when it changes
      const count = a.querySelector('[data-agent-count]');
      const had = prev.counts.get(key) ?? '';
      const has = count?.textContent ?? '';
      if (can(count) && has !== had) {
        if (!had)
          count.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
            duration: 320,
            delay: 560,
            easing: 'cubic-bezier(.3,1.4,.5,1)',
            fill: 'backwards',
          });
        else
          count.animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
            duration: 380,
            delay: 560,
            easing: AGENT_SOFT,
          });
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
          { duration: 340, easing: AGENT_EASE },
        );
    }
  }
}

/** A sub-agent or step that turns up later: it grows open, then its tile comes
 *  into focus (fleet.js `grow`, 560ms, and the node's blur-to-focus spring). */
export function growIn(
  row: Element | null | undefined,
  tile?: Element | null,
  duration = 560,
): void {
  if (can(row)) {
    const h = row.offsetHeight;
    row.animate(
      [
        { height: '0px', opacity: 0, overflow: 'hidden' },
        { height: `${h}px`, opacity: 0.2, offset: 0.35, overflow: 'hidden' },
        { height: `${h}px`, opacity: 1, overflow: 'hidden' },
      ],
      { duration, easing: AGENT_EASE },
    );
  }
  if (can(tile))
    tile.animate(
      [
        { opacity: 0, transform: 'scale(.7)', filter: 'blur(3px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0)' },
      ],
      { duration: 620, delay: 180, easing: AGENT_SOFT, fill: 'backwards' },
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
            { opacity: 0, transform: 'scale(.94)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 420, easing: AGENT_SOFT },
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
            { duration: 380, easing: AGENT_EASE },
          );
      }
    }
    if (now.tree !== prev.tree) {
      // another lead: its rows settle in where they belong, top to bottom
      const head = card?.querySelector('[data-tree-head]');
      if (can(head))
        head.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: AGENT_EASE });
      subs.forEach((row, i) => {
        if (can(row))
          row.animate(
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 480, delay: 60 + i * 55, easing: AGENT_EASE, fill: 'backwards' },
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
          word.animate(
            [
              { opacity: 0, filter: 'blur(2px)' },
              { opacity: 1, filter: 'blur(0)' },
            ],
            { duration: 380, easing: AGENT_EASE },
          );
        if (BADGE_ON.has(cur.status)) {
          const badge = mark?.querySelector(
            cur.status === 'waiting' ? '[data-si="dot"]' : '[data-si="corner"]',
          );
          if (can(badge))
            badge.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
              duration: 520,
              easing: AGENT_SOFT,
            });
        }
        if (cur.status === 'done') {
          const tile = tileOf(mark);
          if (can(tile))
            tile.animate(
              [
                { transform: 'none' },
                { transform: 'scale(.92)', offset: 0.3 },
                { transform: 'none' },
              ],
              { duration: 600, easing: AGENT_SOFT },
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
            { duration: 420, easing: AGENT_EASE },
          );
      }
    }
  }
}

interface CursorBody {
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: number;
  fy: number;
  fvx: number;
  fvy: number;
  rot: number;
  clicks: string;
}

/**
 * The Agent cursors' motion (ac.js). Each pointer rides a light spring to
 * where its agent works and leans a little into the way it moves; its flag
 * trails on a stiffer spring of its own. Pointers come in from the page's
 * edges. A click presses the pointer in and opens one ring from its tip. A
 * new margin tile comes into focus, a row's line swaps in place, and at review
 * the rows' tiles glide up into the faces. The change window opens from just
 * above. Marks: each cursor `data-cursor` (its key) with its target in
 * `data-x` / `data-y` and a click counter in `data-clicks`, its pointer
 * `data-cursor-pointer` and flag `data-cursor-flag`; each margin tile
 * `data-cursor-mark`; each header row `data-who` (with AgentRow's parts) and
 * each face `data-face` (keys); the window `data-cursor-pop` (the change).
 */
export class AgentCursorsMotion {
  private bodies = new Map<string, CursorBody>();
  private raf = 0;
  private last = 0;
  private root: HTMLElement | null = null;
  private seen: {
    marks: Set<string>;
    who: Map<string, string>;
    tiles: Map<string, DOMRect>;
    pop: string;
    status: string;
  } | null = null;

  sync(root: HTMLElement | null | undefined, s: { status: string }): void {
    if (!root) return;
    this.root = root;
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
      let b = this.bodies.get(key);
      if (!b) {
        // they come in from the page's edges: below, the left, the right
        const [x, y] =
          reduce || !this.seen
            ? [tx, ty]
            : ([
                [W * 0.5, H + 30],
                [-30, H * 0.2],
                [W + 30, H * 0.45],
              ][i % 3] as [number, number]);
        b = {
          x,
          y,
          vx: 0,
          vy: 0,
          fx: x,
          fy: y,
          fvx: 0,
          fvy: 0,
          rot: 0,
          clicks: el.dataset.clicks ?? '',
        };
        this.bodies.set(key, b);
      }
      if (reduce) {
        el.style.transform = `translate(${tx}px, ${ty}px)`;
        return;
      }
      el.style.transition = `opacity 0.4s ${AGENT_EASE}`;
      this.paint(el, b);
      const clicks = el.dataset.clicks ?? '';
      if (clicks !== b.clicks) {
        b.clicks = clicks;
        this.press(el);
      }
    });
    for (const k of Array.from(this.bodies.keys())) if (!keys.has(k)) this.bodies.delete(k);
    if (!reduce && cursors.length && !this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }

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
        m.animate(
          [
            { opacity: 0, transform: 'scale(.6)', filter: 'blur(2px)' },
            { opacity: 1, transform: 'none', filter: 'blur(0)' },
          ],
          { duration: 520, easing: AGENT_SOFT },
        );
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
            { duration: 480, easing: AGENT_EASE },
          );
        const tile = row.querySelector('[data-row-mark]');
        if (can(tile))
          tile.animate(
            [
              { opacity: 0, transform: 'scale(.7)', filter: 'blur(3px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 560, easing: AGENT_SOFT },
          );
        return;
      }
      if (prev.who.get(key) !== who.get(key)) {
        const word = row.querySelector('[data-row-status]');
        if (can(word))
          word.animate(
            [
              { opacity: 0, transform: 'translateY(5px)', filter: 'blur(2px)' },
              { opacity: 1, transform: 'none', filter: 'blur(0)' },
            ],
            { duration: 380, easing: AGENT_EASE },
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
          {
            duration: 640,
            delay: i * 60,
            easing: AGENT_GLIDE,
            fill: 'backwards',
          },
        );
      });
    }
    if (now.pop && now.pop !== prev.pop && can(popEl))
      popEl.animate(
        [
          { opacity: 0, transform: 'translateY(-4px) scale(.97)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 300, easing: AGENT_EASE },
      );
  }

  private paint(el: HTMLElement, b: CursorBody): void {
    el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px)`;
    const ptr = el.querySelector<HTMLElement>('[data-cursor-pointer]');
    if (ptr) {
      ptr.style.transformOrigin = '4px 3px';
      ptr.style.rotate = `${b.rot.toFixed(2)}deg`;
    }
    const flag = el.querySelector<HTMLElement>('[data-cursor-flag]');
    if (flag) flag.style.translate = `${(b.fx - b.x).toFixed(1)}px ${(b.fy - b.y).toFixed(1)}px`;
  }

  /** A click: the pointer presses in and one ring opens from its tip. */
  private press(el: HTMLElement): void {
    const ptr = el.querySelector('[data-cursor-pointer]');
    if (can(ptr))
      ptr.animate([{ scale: '1' }, { scale: '.8', offset: 0.35 }, { scale: '1' }], {
        duration: 380,
        easing: AGENT_SOFT,
      });
    if (!can(el)) return;
    const ring = document.createElement('span');
    ring.setAttribute('aria-hidden', 'true');
    Object.assign(ring.style, {
      position: 'absolute',
      left: '-10px',
      top: '-10px',
      width: '20px',
      height: '20px',
      borderRadius: '999px',
      boxShadow: '0 0 0 1.5px var(--orvain-agent-ink-surface)',
      opacity: '0',
      pointerEvents: 'none',
    });
    el.append(ring);
    ring
      .animate(
        [
          { opacity: 0.55, transform: 'scale(.3)' },
          { opacity: 0, transform: 'scale(1.7)' },
        ],
        { duration: 560, easing: AGENT_EASE },
      )
      .finished.then(
        () => ring.remove(),
        () => ring.remove(),
      );
  }

  private frame = (now: number): void => {
    const root = this.root;
    const cursors = root?.isConnected
      ? Array.from(root.querySelectorAll<HTMLElement>('[data-cursor]'))
      : [];
    if (!cursors.length || prefersReducedMotion()) {
      this.raf = 0;
      return;
    }
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    for (const el of cursors) {
      const b = this.bodies.get(el.dataset.cursor ?? '');
      if (!b) continue;
      const tx = Number(el.dataset.x ?? 0);
      const ty = Number(el.dataset.y ?? 0);
      b.vx += ((tx - b.x) * 150 - b.vx * 23) * dt;
      b.vy += ((ty - b.y) * 150 - b.vy * 23) * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      // the pointer leans a little into the way it moves
      const lean = Math.max(-14, Math.min(14, b.vx * 0.03));
      b.rot += (lean - b.rot) * Math.min(1, dt * 10);
      // the flag trails on its own, stiffer spring
      b.fvx += ((b.x - b.fx) * 210 - b.fvx * 25) * dt;
      b.fvy += ((b.y - b.fy) * 210 - b.fvy * 25) * dt;
      b.fx += b.fvx * dt;
      b.fy += b.fvy * dt;
      this.paint(el, b);
    }
    this.raf = requestAnimationFrame(this.frame);
  };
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
              { opacity: 0, transform: 'scale(.6)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 380, easing: AGENT_SOFT },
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
          { duration: 1300, delay: 500, easing: 'ease-in-out' },
        );
    }
    for (const l of lanes) {
      const key = l.dataset.lane ?? '';
      const word = l.querySelector('[data-row-status]');
      if (prev.words.has(key) && prev.words.get(key) !== (word?.textContent ?? '') && can(word))
        word.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: AGENT_EASE });
    }
    if (s.now !== prev.now) {
      const had = new Set(prev.now.split(','));
      const apps = s.now.split(',');
      let n = 0;
      Array.from(root.querySelector('[data-lanes-now]')?.children ?? []).forEach((tile, i) => {
        if (!had.has(apps[i] ?? '') && can(tile))
          tile.animate(
            [
              { opacity: 0, transform: 'scale(.6)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 420, delay: n++ * 40, easing: AGENT_SOFT, fill: 'backwards' },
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
          { duration: 340, easing: AGENT_EASE },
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
            badge.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
              duration: 520,
              easing: AGENT_SOFT,
            });
        }
        if (was.status === 'running' && status === 'done' && can(tile))
          tile.animate(
            [{ transform: 'none' }, { transform: 'scale(.9)', offset: 0.3 }, { transform: 'none' }],
            { duration: 600, easing: AGENT_SOFT },
          );
        if (was.status === 'pending' && can(tile))
          tile.animate([{ transform: 'scale(.86)' }, { transform: 'none' }], {
            duration: 560,
            easing: AGENT_SOFT,
          });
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
            { duration: 460, delay: 120, easing: AGENT_EASE, fill: 'backwards' },
          );
        continue;
      }
      if (title !== was.title) swapIn(sub.children[1]?.children[0]);
      if (was.status !== status && (status === 'done' || status === 'failed')) {
        const dot = sub.firstElementChild;
        if (can(dot))
          dot.animate([{ transform: 'scale(.6)' }, { transform: 'none' }], {
            duration: 480,
            easing: AGENT_SOFT,
          });
        if (end && can(receipt))
          receipt.animate(
            [
              { opacity: 0, transform: 'translateX(-4px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 420, easing: AGENT_EASE, fill: 'backwards' },
          );
      }
    }
  }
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
              { opacity: 0, transform: 'translateY(4px) scale(.7)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 560, delay: 680 + i * 90, easing: AGENT_SOFT, fill: 'backwards' },
          );
      });
      root.querySelectorAll('[data-step]').forEach((row, i) => {
        if (can(row))
          row.animate(
            [
              { opacity: 0, transform: 'translateY(6px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 480, delay: 200 + i * 45, easing: AGENT_EASE, fill: 'backwards' },
          );
      });
      // the brief writes itself in, two letters every 22ms, into the node the framework owns
      const text = brief?.firstChild;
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
            { opacity: 0, transform: 'scale(.94)' },
            { opacity: 1, transform: 'none' },
          ],
          { duration: 420, easing: AGENT_SOFT },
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
            badge.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
              duration: 520,
              easing: AGENT_SOFT,
            });
          const tile = node?.firstElementChild?.firstElementChild;
          if (can(tile))
            tile.animate(
              [
                { transform: 'none' },
                { transform: 'scale(.92)', offset: 0.3 },
                { transform: 'none' },
              ],
              { duration: 600, easing: AGENT_SOFT },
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

  /** `footer`: how the footer's line comes in, 4px over 340ms (tw.js) or 3px over 420ms (cw.js). */
  constructor(private o: { footer?: { y: number; duration: number } } = {}) {}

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
        { duration: 450, easing: AGENT_EASE },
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
        { duration: 380, easing: AGENT_EASE },
      );
    this.slowest = slow;
    const foot = root.querySelector('[data-footer-text]');
    const text = foot?.textContent ?? '';
    const f = this.o.footer ?? { y: 4, duration: 340 };
    if (this.foot !== null && text && text !== this.foot && !reduced && can(foot))
      foot.animate(
        [
          { opacity: 0, transform: `translateY(${f.y}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: f.duration, easing: AGENT_EASE },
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
          { duration: 420, easing: AGENT_EASE },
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
            { duration: 480, delay: 100 + i * 40, easing: AGENT_EASE, fill: 'backwards' },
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
            { duration: 520, delay: 120, easing: AGENT_EASE, fill: 'backwards' },
          );
        const pill = root.querySelector(`[data-agent-pill="${row.dataset.agent ?? ''}"]`);
        if (can(pill))
          pill.animate(
            [{ transform: 'scale(1)' }, { transform: 'scale(1.15)', offset: 0.35 }, { transform: 'scale(1)' }],
            { duration: 520, easing: AGENT_SOFT },
          );
        return;
      }
      if (ans && !was) {
        const mark = row.children[2]?.lastElementChild?.firstElementChild;
        if (can(mark))
          mark.animate(
            [
              { opacity: 0, transform: 'scale(.4)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 520, easing: AGENT_SOFT },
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
          { duration: moved ? 420 : 300, easing: AGENT_EASE },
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
