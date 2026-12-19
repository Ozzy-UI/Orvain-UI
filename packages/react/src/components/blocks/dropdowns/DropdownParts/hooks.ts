import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';
import {
  attachDropdownGlider,
  keepInView,
  observeNarrow,
  reducedMotionNow,
  type DDStore,
  type GliderApi,
  type GliderOptions,
  motionMs,
} from '@orvain/utils';

/** Follows a controller's snapshot. */
export function useStore<S extends object>(store: DDStore<S>): S {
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
    if (reducedMotionNow()) {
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

/** True while the block is narrower than `max` (the panel becomes a bottom sheet). */
export function useNarrow(ref: RefObject<HTMLElement | null>, max = 560): boolean {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    return observeNarrow(el, max, setNarrow);
  }, [ref, max]);
  return narrow;
}

/** Calls `onDismiss` when a pointer or focus lands outside every ref while `open`. */
export function useDismiss(
  open: boolean,
  refs: RefObject<HTMLElement | null>[],
  onDismiss: () => void,
) {
  const fn = useRef(onDismiss);
  fn.current = onDismiss;
  useEffect(() => {
    if (!open) return undefined;
    const out = (e: Event) => {
      const t = e.target as Node | null;
      if (t && refs.some((r) => r.current?.contains(t))) return;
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

/** One highlight that slides to the row you point at; `to` drives it for select-style lists. */
export function useGlider(
  host: RefObject<HTMLElement | null>,
  gl: RefObject<HTMLElement | null>,
  opts: GliderOptions,
  live: boolean,
): RefObject<GliderApi | null> {
  const api = useRef<GliderApi | null>(null);
  useEffect(() => {
    if (!live || !host.current || !gl.current) return undefined;
    api.current = attachDropdownGlider(host.current, gl.current, opts);
    return () => {
      api.current?.destroy();
      api.current = null;
    };
  }, [live]);
  return api;
}

/** Slides the highlight to the row at `index` (keyboard or pointer active row) and keeps it in view. */
export function useGlideTo(
  api: RefObject<GliderApi | null>,
  scroller: RefObject<HTMLElement | null>,
  rows: () => HTMLElement[],
  index: number,
  live: boolean,
  scroll: boolean,
  tick?: unknown,
) {
  const first = useRef(true);
  useEffect(() => {
    if (!live) {
      first.current = true;
      return;
    }
    const el = rows()[index];
    if (!el) {
      api.current?.off();
      return;
    }
    api.current?.to(el, first.current);
    first.current = false;
    if (scroll && scroller.current) keepInView(scroller.current, el);
  }, [index, live, scroll, tick]);
}

/**
 * A block that opens in its demo state closes while it is narrow (it would be a
 * sheet) and opens again when it is wide, until the reader touches it. Spread the
 * returned handler on the root's pointer-down and key-down capture.
 */
export function useDemoOpen(
  defaultOpen: boolean,
  narrow: boolean,
  open: () => void,
  close: () => void,
): () => void {
  const demo = useRef(defaultOpen);
  const fns = useRef({ open, close });
  fns.current = { open, close };
  useEffect(() => {
    if (narrow) fns.current.close();
    else if (demo.current) fns.current.open();
  }, [narrow]);
  return useCallback(() => {
    demo.current = false;
  }, []);
}
