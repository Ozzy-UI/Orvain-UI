import { onBeforeUnmount, onMounted, ref, shallowRef, watch, nextTick } from 'vue';
import { placeTourCard, reducedMotion, tourHole, tourKeyAction, tourMarkDone, tourMove, tourTabWrap, tourVeils, type OrvainTranslate, type TourPlacement, type TourSpotlightRect } from '@orvain/utils';
import type { TourEndReason, TourSpotlightStep, TourTargetName } from './types';

export interface UseTourSpotlightOptions {
  steps: () => readonly TourSpotlightStep[];
  t: OrvainTranslate;
  /** `glide`: the card glides to the next target and swaps its words in place; otherwise it fades out and in at the new spot. */
  glide?: boolean;
  /** The card's width when there is room. */
  width: number;
  /** Space kept free at the bottom of the stage (the hands-on dock). */
  reserve?: number;
  autoStart?: () => boolean;
  onStepChange?: (index: number) => void;
  onEnd?: (reason: TourEndReason) => void;
  onStepDone?: (key: string) => void;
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
  const { t, glide = false } = o;
  const steps = () => o.steps();
  const stage = ref<HTMLElement | null>(null);
  const layer = ref<HTMLElement | null>(null);
  const card = ref<HTMLElement | null>(null);
  const inner = ref<HTMLElement | null>(null);
  const targets: Partial<Record<TourTargetName, HTMLElement | null>> = {};
  const active = ref(false);
  const index = ref(0);
  const shown = ref(0);
  const out = ref(false);
  const on = ref(false);
  const ended = ref(false);
  const resumeAt = ref(0);
  const done = shallowRef<ReadonlySet<string>>(new Set());
  const live = ref('');
  const tick = ref(0);
  const asked = ref(0);
  const layout = shallowRef<Layout | null>(null);
  let engaged = false;
  let ret: HTMLElement | null = null;
  let busy: ReturnType<typeof setTimeout> | undefined;
  let liveTimer: ReturnType<typeof setTimeout> | undefined;
  let instant = false;
  const n = () => steps().length;

  const say = (text: string) => {
    live.value = '';
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => (live.value = text), 30);
  };
  onBeforeUnmount(() => { clearTimeout(busy); clearTimeout(liveTimer); });

  const setTarget = (name: TourTargetName) => (el: unknown) => { targets[name] = ((el as { $el?: HTMLElement } | null)?.$el ?? (el as HTMLElement | null)) ?? null; };
  const targetOf = (k: number) => targets[steps()[k]?.target as TourTargetName];

  /** The cut-out of step k, in stage coordinates. */
  const holeOf = (k: number): (TourSpotlightRect & { r: number }) | null => {
    const s = stage.value;
    const el = targetOf(k);
    if (!s || !el) return null;
    const a = s.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const br = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    return tourHole({ x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }, 6, br);
  };

  let resized: ResizeObserver | undefined;
  let grown: ResizeObserver | undefined;
  onMounted(() => {
    if (typeof ResizeObserver !== 'undefined') {
      resized = new ResizeObserver(() => {
        if (!active.value) return;
        instant = true;
        tick.value++;
      });
      grown = new ResizeObserver(() => { if (active.value) tick.value++; });
      if (stage.value) resized.observe(stage.value);
      if (inner.value) grown.observe(inner.value);
    }
    if (o.autoStart?.() ?? true) go(0);
  });
  // The card's panel can arrive after mount (it comes up through the TourCard's exposed ref): watch it.
  watch(inner, (el, old) => {
    if (old) grown?.unobserve(old);
    if (el) grown?.observe(el);
  });
  onBeforeUnmount(() => { resized?.disconnect(); grown?.disconnect(); });

  // The cut-out follows the step that is running.
  watch([active, index, tick], () => {
    if (!active.value) return;
    const s = stage.value;
    const h = holeOf(index.value);
    if (!s || !h) return;
    if (instant) layer.value?.setAttribute('data-instant', '');
    layout.value = { hole: h, veils: tourVeils(h, s.clientWidth, s.clientHeight), place: layout.value?.place ?? null };
  }, { flush: 'post' });

  // The card sits next to the target of the step it shows.
  watch([active, shown, tick], () => {
    if (!active.value) return;
    const s = stage.value;
    const c = card.value;
    const tin = inner.value;
    const h = holeOf(shown.value);
    if (!s || !c || !tin || !h) return;
    const step = steps()[shown.value]!;
    if (instant) layer.value?.setAttribute('data-instant', '');
    const measure = (w: number) => {
      const before = c.style.width;
      c.style.width = `${w}px`;
      const height = tin.offsetHeight;
      c.style.width = before;
      return height;
    };
    const place = placeTourCard({ hole: h, stage: { w: s.clientWidth, h: s.clientHeight }, side: step.side ?? 'bottom', align: step.align, width: o.width, reserve: o.reserve, measure });
    layout.value = { hole: layout.value?.hole ?? h, veils: layout.value?.veils ?? tourVeils(h, s.clientWidth, s.clientHeight), place };
  }, { flush: 'post' });

  // Once the instant layout is in, let transitions back in and fade the layer up.
  let raf = 0;
  watch([active, layout], () => {
    if (!active.value || !layout.value?.place) return;
    const l = layer.value;
    if (instant && l) {
      void l.offsetHeight;
      l.removeAttribute('data-instant');
      instant = false;
    }
    if (!on.value) {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => (on.value = true));
    }
  }, { flush: 'post' });
  onBeforeUnmount(() => cancelAnimationFrame(raf));

  const focusIn = () => {
    if (!engaged) return;
    const tin = inner.value;
    const f = tin?.querySelector<HTMLElement>('[data-focus]') ?? tin?.querySelector<HTMLElement>('[data-act="next"]') ?? card.value;
    f?.focus({ preventScroll: true });
  };
  // Opening or advancing moves focus into the card, once it is visible.
  watch([active, on, shown, asked], () => { if (active.value && on.value) nextTick(focusIn); }, { flush: 'post' });

  function go(k: number) {
    if (k < 0 || k >= n()) return;
    const first = !active.value;
    clearTimeout(busy);
    index.value = k;
    active.value = true;
    ended.value = false;
    resumeAt.value = k;
    o.onStepChange?.(k);
    say(t('data.tourSpotlight.liveStep', { current: k + 1, total: n(), title: steps()[k]!.title }));
    if (first) {
      instant = true;
      on.value = false;
      shown.value = k;
      out.value = false;
    } else if (glide) {
      shown.value = k;
    } else {
      out.value = true;
      busy = setTimeout(() => {
        // Swap the words and the place while the card is still hidden, then let it fade in.
        instant = true;
        shown.value = k;
        requestAnimationFrame(() => (out.value = false));
      }, reducedMotion() ? 0 : 150);
    }
  }

  /** Starts (or restarts) the tour from the control that asked for it, so ending it can hand focus back there. */
  const start = (from?: HTMLElement | null, at = 0) => {
    engaged = true;
    if (from) ret = from;
    go(at);
    asked.value++;
  };

  const end = (why: TourEndReason) => {
    if (!active.value) return;
    clearTimeout(busy);
    active.value = false;
    on.value = false;
    ended.value = true;
    say(why === 'done' ? t('data.tourSpotlight.finished') : t('data.tourSpotlight.closed'));
    const a = document.activeElement;
    const hadFocus = !!a && !!stage.value?.contains(a);
    resumeAt.value = why === 'done' ? 0 : index.value;
    const r = ret;
    ret = null;
    const back = !!r && isShown(r) && !layer.value?.contains(r);
    if (why !== 'pause' && hadFocus && engaged) setTimeout(() => (back ? r : stage.value?.querySelector<HTMLElement>('[data-return]'))?.focus({ preventScroll: true }), 20);
    o.onEnd?.(why);
  };

  const next = () => {
    engaged = true;
    const m = tourMove('next', index.value, n());
    if (m.kind === 'go') go(m.index);
    else end('done');
  };
  const back = () => {
    engaged = true;
    const m = tourMove('back', index.value, n());
    if (m.kind === 'go') go(m.index);
  };
  const skip = () => { engaged = true; end('skip'); };

  /** A hands-on target was really used: tick the step, say so, then move on. */
  const hit = (key: string) => {
    const s = steps()[index.value];
    if (!active.value || !s || s.key !== key || !s.act || done.value.has(key)) return;
    done.value = tourMarkDone(done.value, key);
    engaged = true;
    o.onStepDone?.(key);
    say(t('data.tourSpotlight.sentence', { text: s.okText ?? t('data.tourSpotlight.done') }));
    clearTimeout(busy);
    busy = setTimeout(() => { if (active.value && steps()[index.value] === s) next(); }, reducedMotion() ? 500 : 950);
  };
  const resetDone = () => { done.value = new Set(); };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!active.value) return;
    const c = card.value;
    const inCard = !!c && c.contains(document.activeElement);
    const act = tourKeyAction(e.key, inCard);
    if (act === 'end' && !e.defaultPrevented) {
      e.preventDefault();
      engaged = true;
      end('skip');
    } else if (act === 'next') {
      e.preventDefault();
      next();
    } else if (act === 'back') {
      e.preventDefault();
      back();
    } else if (e.key === 'Tab' && c && !c.contains(e.target as Node)) {
      // Tab from the target goes into the card.
      const tgt = targetOf(index.value);
      if (!tgt?.contains(document.activeElement)) return;
      const list = [...c.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')];
      if (!list.length) return;
      e.preventDefault();
      (e.shiftKey ? list[list.length - 1]! : list[0]!).focus();
    }
  };
  const onCardKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const c = card.value;
    if (!c) return;
    const list = [...c.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')];
    const tgt = targetOf(index.value);
    const f = tgt ? (tgt.matches('button,input') ? tgt : (tgt.querySelector<HTMLElement>('[aria-selected="true"]') ?? tgt.querySelector<HTMLElement>('button,input'))) : null;
    if (f) list.unshift(f);
    const to = tourTabWrap(list.indexOf(document.activeElement as HTMLElement), list.length, e.shiftKey);
    if (to === null) return;
    e.preventDefault();
    list[to]!.focus();
  };
  // Tabbing into a running tour moves focus into the step.
  const onFocusIn = (e: FocusEvent) => {
    if (!active.value || engaged || layer.value?.contains(e.target as Node)) return;
    const from = e.relatedTarget as Node | null;
    if (from && stage.value?.contains(from)) return;
    engaged = true;
    ret = e.target as HTMLElement;
    focusIn();
  };

  return {
    bind: {
      stage: (el: unknown) => { stage.value = el as HTMLElement | null; },
      layer: (el: unknown) => { layer.value = el as HTMLElement | null; },
      card: (el: unknown) => { card.value = el as HTMLElement | null; },
      inner: (el: unknown) => { inner.value = el as HTMLElement | null; },
    },
    stageEl: () => stage.value,
    layerEl: () => layer.value,
    setTarget,
    get steps() { return steps(); },
    get n() { return n(); },
    get active() { return active.value; },
    get index() { return index.value; },
    get shown() { return shown.value; },
    get step() { return steps()[shown.value]!; },
    get out() { return out.value; },
    get on() { return on.value; },
    get ended() { return ended.value; },
    get resumeAt() { return resumeAt.value; },
    get done() { return done.value; },
    get live() { return live.value; },
    get layout() { return layout.value; },
    go, start, next, back, skip, end, hit, resetDone,
    engage: () => { engaged = true; },
    onKeyDown, onCardKeyDown, onFocusIn,
    pointerDown: () => { engaged = true; },
  };
}

export type TourController = ReturnType<typeof useTourSpotlight>;
