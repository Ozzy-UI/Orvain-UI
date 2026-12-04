import { useCallback, useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react';
import { placeTourCard, reducedMotion, tourHole, tourKeyAction, tourMarkDone, tourMove, tourTabWrap, tourVeils, type OrvainTranslate, type TourPlacement, type TourSpotlightRect } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import type { TourEndReason, TourSpotlightStep, TourTargetName } from './types';

export interface UseTourSpotlightOptions {
  steps: readonly TourSpotlightStep[];
  t: OrvainTranslate;
  /** `glide`: the card glides to the next target and swaps its words in place; otherwise it fades out and in at the new spot. */
  glide?: boolean;
  /** The card's width when there is room. */
  width: number;
  /** Space kept free at the bottom of the stage (the hands-on dock). */
  reserve?: number;
  autoStart?: boolean;
  onStepChange?: ((index: number) => void) | undefined;
  onEnd?: ((reason: TourEndReason) => void) | undefined;
  onStepDone?: ((key: string) => void) | undefined;
}

/** Whether a control can take focus back: still in the document and not hidden. */
const isShown = (el: HTMLElement | null): el is HTMLElement => {
  if (!el || !el.isConnected || el.hidden) return false;
  const cs = getComputedStyle(el);
  return cs.display !== 'none' && cs.visibility !== 'hidden';
};

interface Layout {
  hole: TourSpotlightRect & { r: number };
  veils: TourSpotlightRect[];
  place: TourPlacement | null;
}

/**
 * The tour's state machine and its measuring: which step is running and which one the card shows, the cut-out
 * around the target, the card's place inside the stage (the maths is in `@orvain/utils`), focus in and back
 * out, Escape, the arrows, and the hands-on steps that finish when the target is really used.
 */
export function useTourSpotlight(o: UseTourSpotlightOptions) {
  const { steps, t, glide = false } = o;
  const n = steps.length;
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const targets = useRef<Partial<Record<TourTargetName, HTMLElement | null>>>({});
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const [out, setOut] = useState(false);
  const [on, setOn] = useState(false);
  const [ended, setEnded] = useState(false);
  const [resumeAt, setResumeAt] = useState(0);
  const [done, setDone] = useState<ReadonlySet<string>>(() => new Set());
  const [live, setLive] = useState('');
  const [tick, setTick] = useState(0);
  const [asked, setAsked] = useState(0);
  const [layout, setLayout] = useState<Layout | null>(null);
  const engaged = useRef(false);
  const ret = useRef<HTMLElement | null>(null);
  const busy = useRef<ReturnType<typeof setTimeout>>();
  const instant = useRef(false);
  const live$ = useRef<ReturnType<typeof setTimeout>>();
  const cur = useRef({ active: false, index: 0 });
  cur.current = { active, index };
  const opts = useRef(o);
  opts.current = o;

  const say = useCallback((text: string) => {
    setLive('');
    clearTimeout(live$.current);
    live$.current = setTimeout(() => setLive(text), 30);
  }, []);
  useEffect(() => () => { clearTimeout(busy.current); clearTimeout(live$.current); }, []);

  const setTarget = useCallback((name: TourTargetName) => (el: unknown) => { targets.current[name] = el as HTMLElement | null; }, []);

  /** The cut-out of step k, in stage coordinates. */
  const holeOf = useCallback((k: number): (TourSpotlightRect & { r: number }) | null => {
    const s = stage.current;
    const el = targets.current[steps[k]?.target as TourTargetName];
    if (!s || !el) return null;
    const a = s.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const br = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    return tourHole({ x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }, 6, br);
  }, [steps]);

  // Re-measure when the stage or the card's content changes size (a resize, a font, a longer text).
  useEffect(() => {
    const s = stage.current;
    const c = inner.current;
    if (!s || typeof ResizeObserver === 'undefined') return;
    const resized = new ResizeObserver(() => {
      if (!cur.current.active) return;
      instant.current = true;
      setTick((v) => v + 1);
    });
    const grown = new ResizeObserver(() => {
      if (cur.current.active) setTick((v) => v + 1);
    });
    resized.observe(s);
    if (c) grown.observe(c);
    return () => { resized.disconnect(); grown.disconnect(); };
  }, []);

  // The cut-out follows the step that is running.
  useIsomorphicLayoutEffect(() => {
    if (!active) return;
    const s = stage.current;
    const h = holeOf(index);
    if (!s || !h) return;
    if (instant.current) layer.current?.setAttribute('data-instant', '');
    setLayout((l) => ({ hole: h, veils: tourVeils(h, s.clientWidth, s.clientHeight), place: l?.place ?? null }));
  }, [active, index, tick, holeOf]);

  // The card sits next to the target of the step it shows.
  useIsomorphicLayoutEffect(() => {
    if (!active) return;
    const s = stage.current;
    const c = card.current;
    const tin = inner.current;
    const h = holeOf(shown);
    if (!s || !c || !tin || !h) return;
    const step = steps[shown]!;
    if (instant.current) layer.current?.setAttribute('data-instant', '');
    const measure = (w: number) => {
      const before = c.style.width;
      c.style.width = `${w}px`;
      const height = tin.offsetHeight;
      c.style.width = before;
      return height;
    };
    const place = placeTourCard({ hole: h, stage: { w: s.clientWidth, h: s.clientHeight }, side: step.side ?? 'bottom', align: step.align, width: o.width, reserve: o.reserve, measure });
    setLayout((l) => ({ hole: l?.hole ?? h, veils: l?.veils ?? tourVeils(h, s.clientWidth, s.clientHeight), place }));
  }, [active, shown, tick, steps, holeOf]);

  // Once the instant layout is in, let transitions back in and fade the layer up.
  useIsomorphicLayoutEffect(() => {
    if (!active || !layout?.place) return;
    const l = layer.current;
    if (instant.current && l) {
      void l.offsetHeight;
      l.removeAttribute('data-instant');
      instant.current = false;
    }
    if (on) return undefined;
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, [active, layout, on]);

  const focusIn = useCallback(() => {
    if (!engaged.current) return;
    const tin = inner.current;
    const f = tin?.querySelector<HTMLElement>('[data-focus]') ?? tin?.querySelector<HTMLElement>('[data-act="next"]') ?? card.current;
    f?.focus({ preventScroll: true });
  }, []);

  // Opening or advancing moves focus into the card, once it is visible.
  useEffect(() => {
    if (active && on) focusIn();
  }, [active, on, shown, asked, focusIn]);

  const go = useCallback((k: number) => {
    if (k < 0 || k >= n) return;
    const first = !cur.current.active;
    clearTimeout(busy.current);
    setIndex(k);
    setActive(true);
    setEnded(false);
    setResumeAt(k);
    opts.current.onStepChange?.(k);
    say(t('data.tourSpotlight.liveStep', { current: k + 1, total: n, title: steps[k]!.title }));
    if (first) {
      instant.current = true;
      setOn(false);
      setShown(k);
      setOut(false);
    } else if (glide) {
      setShown(k);
    } else {
      setOut(true);
      busy.current = setTimeout(() => {
        // Swap the words and the place while the card is still hidden, then let it fade in.
        instant.current = true;
        setShown(k);
        requestAnimationFrame(() => setOut(false));
      }, reducedMotion() ? 0 : 150);
    }
  }, [n, say, steps, t, glide]);

  /** Starts (or restarts) the tour from the control that asked for it, so ending it can hand focus back there. */
  const start = useCallback((from?: HTMLElement | null, at = 0) => {
    engaged.current = true;
    if (from) ret.current = from;
    go(at);
    setAsked((v) => v + 1);
  }, [go]);

  const end = useCallback((why: TourEndReason) => {
    if (!cur.current.active) return;
    clearTimeout(busy.current);
    setActive(false);
    setOn(false);
    setEnded(true);
    say(why === 'done' ? t('data.tourSpotlight.finished') : t('data.tourSpotlight.closed'));
    const a = document.activeElement;
    const hadFocus = !!a && !!stage.current?.contains(a);
    setResumeAt(why === 'done' ? 0 : cur.current.index);
    const r = ret.current;
    ret.current = null;
    const back = !!r && isShown(r) && !layer.current?.contains(r);
    if (why !== 'pause' && hadFocus && engaged.current) setTimeout(() => (back ? r : stage.current?.querySelector<HTMLElement>('[data-return]'))?.focus({ preventScroll: true }), 20);
    opts.current.onEnd?.(why);
  }, [say, t]);

  const next = useCallback(() => {
    engaged.current = true;
    const m = tourMove('next', cur.current.index, n);
    if (m.kind === 'go') go(m.index);
    else end('done');
  }, [end, go, n]);
  const back = useCallback(() => {
    engaged.current = true;
    const m = tourMove('back', cur.current.index, n);
    if (m.kind === 'go') go(m.index);
  }, [go, n]);
  const skip = useCallback(() => { engaged.current = true; end('skip'); }, [end]);

  const doneRef = useRef<ReadonlySet<string>>(done);
  doneRef.current = done;
  /** A hands-on target was really used: tick the step, say so, then move on. */
  const hit = useCallback((key: string) => {
    const s = steps[cur.current.index];
    if (!cur.current.active || !s || s.key !== key || !s.act || doneRef.current.has(key)) return;
    const nd = tourMarkDone(doneRef.current, key);
    doneRef.current = nd;
    setDone(nd);
    engaged.current = true;
    opts.current.onStepDone?.(key);
    say(t('data.tourSpotlight.sentence', { text: s.okText ?? t('data.tourSpotlight.done') }));
    clearTimeout(busy.current);
    busy.current = setTimeout(() => { if (cur.current.active && cur.current.index === steps.indexOf(s)) next(); }, reducedMotion() ? 500 : 950);
  }, [next, say, steps, t]);

  const resetDone = useCallback(() => { doneRef.current = new Set(); setDone(new Set()); }, []);

  // Tour engine boot: the tour starts once the page is on screen (never during server rendering).
  useEffect(() => {
    if (o.autoStart ?? true) go(0);
  }, []);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!cur.current.active) return;
    const c = card.current;
    const inCard = !!c && c.contains(document.activeElement);
    const act = tourKeyAction(e.key, inCard);
    if (act === 'end' && !e.defaultPrevented) {
      e.preventDefault();
      engaged.current = true;
      end('skip');
    } else if (act === 'next') {
      e.preventDefault();
      next();
    } else if (act === 'back') {
      e.preventDefault();
      back();
    } else if (e.key === 'Tab' && c && !c.contains(e.target as Node)) {
      // Tab from the target goes into the card.
      const tgt = targets.current[steps[cur.current.index]!.target];
      if (!tgt?.contains(document.activeElement)) return;
      const list = [...c.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')];
      if (!list.length) return;
      e.preventDefault();
      (e.shiftKey ? list[list.length - 1]! : list[0]!).focus();
    }
  };
  const onCardKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== 'Tab') return;
    const c = card.current;
    if (!c) return;
    const list = [...c.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')];
    const tgt = targets.current[steps[cur.current.index]!.target];
    const f = tgt ? (tgt.matches('button,input') ? tgt : (tgt.querySelector<HTMLElement>('[aria-selected="true"]') ?? tgt.querySelector<HTMLElement>('button,input'))) : null;
    if (f) list.unshift(f);
    const to = tourTabWrap(list.indexOf(document.activeElement as HTMLElement), list.length, e.shiftKey);
    if (to === null) return;
    e.preventDefault();
    list[to]!.focus();
  };
  // Tabbing into a running tour moves focus into the step.
  const onFocus = (e: FocusEvent<HTMLElement>) => {
    if (!cur.current.active || engaged.current || layer.current?.contains(e.target)) return;
    const from = e.relatedTarget as Node | null;
    if (from && stage.current?.contains(from)) return;
    engaged.current = true;
    ret.current = e.target as HTMLElement;
    focusIn();
  };

  return {
    stage, layer, card, inner, setTarget,
    active, index, shown, out, on, ended, resumeAt, done, live, layout, step: steps[shown]!, steps, n,
    go, start, next, back, skip, end, hit, resetDone, engage: () => { engaged.current = true; },
    onKeyDown, onCardKeyDown, onFocus,
    pointerDown: () => { engaged.current = true; },
  };
}

export type TourController = ReturnType<typeof useTourSpotlight>;
