import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type DragEvent as _DE, type RefObject } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { taReducedMotion, type TaStore, motionMs } from '@orvain/utils';

/** Follows a controller's snapshot. */
export function useStore<S extends object>(store: TaStore<S>): S {
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

/** Keeps a panel mounted for its exit animation. */
export function usePresence(open: boolean, ms?: number) {
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      setLeaving(false);
      return undefined;
    }
    if (!mounted) return undefined;
    if (taReducedMotion()) {
      setMounted(false);
      return undefined;
    }
    setLeaving(true);
    const t = setTimeout(() => {
      setMounted(false);
      setLeaving(false);
    }, ms ?? motionMs(undefined, 'exit'));
    return () => clearTimeout(t);
  }, [open]);
  return { mounted: mounted || open, leaving: leaving && !open };
}

/** True while the element is narrower than `max` px (the cards dock to the block's width). */
export function useNarrow(ref: RefObject<HTMLElement | null>, max = 560): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const apply = () => setNarrow(el.clientWidth <= max);
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, max]);
  return narrow;
}

/** Calls `onDismiss` when a pointer or focus lands outside every element while `open`. */
export function useDismiss(open: boolean, els: (HTMLElement | null)[], onDismiss: () => void) {
  const elsRef = useRef(els);
  elsRef.current = els;
  const fn = useRef(onDismiss);
  fn.current = onDismiss;
  useEffect(() => {
    if (!open) return undefined;
    const out = (e: Event) => {
      const t = e.target as Node | null;
      if (t && elsRef.current.some((el) => el?.contains(t))) return;
      fn.current();
    };
    document.addEventListener('pointerdown', out);
    document.addEventListener('focusin', out);
    return () => {
      document.removeEventListener('pointerdown', out);
      document.removeEventListener('focusin', out);
    };
  }, [open]);
}

/** The offset of `el` inside `host`, in layout pixels. */
function offsetWithin(el: HTMLElement, host: HTMLElement) {
  let x = 0;
  let y = 0;
  let n: HTMLElement | null = el;
  while (n && n !== host) {
    x += n.offsetLeft;
    y += n.offsetTop;
    n = n.offsetParent as HTMLElement | null;
  }
  return { x, y };
}

export interface GlideBox {
  x: number;
  y: number;
  w: number;
  h: number;
  on: boolean;
  still: boolean;
}

/** One highlight that slides to the active row of `host`; re-placed when rows resize. */
export function useGlide(host: RefObject<HTMLElement | null>, activeId: string | null | undefined, deps: unknown[] = []) {
  const [box, setBox] = useState<GlideBox>({ x: 0, y: 0, w: 0, h: 0, on: false, still: true });
  const was = useRef(false);
  const place = useCallback(
    (still: boolean) => {
      const h = host.current;
      const el = activeId && h ? h.querySelector<HTMLElement>(`[data-k="${activeId}"]`) : null;
      if (!h || !el) {
        was.current = false;
        setBox((b) => ({ ...b, on: false }));
        return;
      }
      const at = offsetWithin(el, h);
      const jump = still || !was.current || taReducedMotion();
      was.current = true;
      setBox({ x: at.x, y: at.y, w: el.offsetWidth, h: el.offsetHeight, on: true, still: jump });
    },
    [host, activeId],
  );
  useIsomorphicLayoutEffect(() => place(false), [place, ...deps]);
  useEffect(() => {
    const h = host.current;
    if (!h || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => place(true));
    ro.observe(h);
    h.querySelectorAll('[role="option"], [role^="menuitem"]').forEach((r) => ro.observe(r));
    return () => ro.disconnect();
  }, [host, place, ...deps]);
  return box;
}

/** Scrolls `el` into view inside `host` when it sits outside the visible rows. */
export function keepInView(host: HTMLElement | null, el: HTMLElement | null) {
  if (!host || !el || host.scrollHeight <= host.clientHeight) return;
  const { y } = offsetWithin(el, host);
  if (y < host.scrollTop + 6) host.scrollTop = y - 6;
  else if (y + el.offsetHeight > host.scrollTop + host.clientHeight - 6) host.scrollTop = y + el.offsetHeight - host.clientHeight + 6;
}

/** A polite live region: `say` announces a message to assistive tech. */
export function useLive() {
  const [msg, setMsg] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const say = useCallback((m: string) => {
    setMsg('');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(m), 30);
  }, []);
  useEffect(() => () => timer.current && clearTimeout(timer.current), []);
  return { say, text: msg };
}

/** The "Sent · notified Pam" chip under a block, with Undo; it leaves after a few seconds. */
export function useRan(ms = 4200) {
  const [ran, setRan] = useState<{ id: number; text: string; undo?: (() => void) | undefined } | null>(null);
  const n = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const hide = useCallback(() => setRan(null), []);
  const show = useCallback(
    (text: string, undo?: () => void) => {
      if (timer.current) clearTimeout(timer.current);
      n.current += 1;
      setRan({ id: n.current, text, undo });
      timer.current = setTimeout(hide, ms);
    },
    [hide, ms],
  );
  useEffect(() => () => timer.current && clearTimeout(timer.current), []);
  return { ran, show, hide };
}

import { TaAttachments, type TaFileSource } from '@orvain/utils';

/** The attachments of a composer: one controller per block, followed as a snapshot. */
export function useAttachments(initial: readonly TaFileSource[] = []) {
  const [store] = useState(() => new TaAttachments(initial));
  const { items } = useStore(store);
  useEffect(() => () => store.dispose(), [store]);
  return { store, items, busy: items.some((x) => !x.done) };
}

/** Files dropped on a box are attached; `dropping` styles the dashed outline. */
export function useDrop(store: TaAttachments) {
  const [dropping, setDropping] = useState(false);
  return {
    dropping,
    props: {
      onDragOver: (e: _DE) => {
        if ([...(e.dataTransfer?.types ?? [])].includes('Files')) {
          e.preventDefault();
          setDropping(true);
        }
      },
      onDragLeave: (e: _DE) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropping(false);
      },
      onDrop: (e: _DE) => {
        e.preventDefault();
        setDropping(false);
        [...e.dataTransfer.files].forEach((f) => void store.addReal(f));
      },
    },
  };
}
