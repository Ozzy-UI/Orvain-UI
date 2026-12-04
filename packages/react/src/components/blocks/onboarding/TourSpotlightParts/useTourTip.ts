import { useEffect, useRef, useState, type FocusEvent, type PointerEvent, type RefObject } from 'react';
import { placeTourTip } from '@orvain/utils';

export interface TourTipState {
  text: string;
  kc: string | undefined;
  x: number;
  y: number;
  on: boolean;
}

/**
 * Tooltips for the controls that carry `data-tip` (and `data-kc` for the shortcut): they wait before showing
 * (longer for the pointer than for the keyboard), and sit above the control, flipped below it when there is
 * no room and shifted so none of the tip leaves the stage. Escape or a press hides them.
 */
export function useTourTip(stage: RefObject<HTMLElement>) {
  const [tip, setTip] = useState<TourTipState | null>(null);
  const el = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const cur = useRef<HTMLElement | null>(null);
  const pending = useRef<{ target: HTMLElement; text: string; kc: string | undefined } | null>(null);
  const hide = () => {
    clearTimeout(timer.current);
    cur.current = null;
    pending.current = null;
    setTip(null);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (target: HTMLElement, delay: number) => {
    hide();
    cur.current = target;
    timer.current = setTimeout(() => {
      if (cur.current !== target) return;
      pending.current = { target, text: target.dataset.tip ?? '', kc: target.dataset.kc };
      setTip({ text: pending.current.text, kc: pending.current.kc, x: 0, y: 0, on: false });
    }, delay);
  };
  // Place the tip once it is in the DOM (its own size is needed).
  useEffect(() => {
    const p = pending.current;
    const s = stage.current;
    const t = el.current;
    if (!tip || tip.on || !p || !s || !t) return;
    const a = s.getBoundingClientRect();
    const r = p.target.getBoundingClientRect();
    const { x, y } = placeTourTip({ anchor: { x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height }, stage: { w: a.width, h: a.height }, tip: { w: t.offsetWidth, h: t.offsetHeight } });
    const id = requestAnimationFrame(() => setTip((v) => (v && pending.current === p ? { ...v, x, y, on: true } : v)));
    return () => cancelAnimationFrame(id);
  }, [tip, stage]);
  const find = (e: { target: EventTarget | null }) => (e.target as HTMLElement | null)?.closest?.<HTMLElement>('[data-tip]') ?? null;
  return {
    tip,
    tipRef: el,
    tipProps: {
      onPointerOver: (e: PointerEvent<HTMLElement>) => {
        const b = find(e);
        if (b && b !== cur.current) show(b, 500);
        else if (!b && cur.current) hide();
      },
      onFocus: (e: FocusEvent<HTMLElement>) => {
        const b = find(e);
        if (b && b.matches(':focus-visible')) show(b, 350);
        else hide();
      },
      onBlur: hide,
      onPointerDown: hide,
      onKeyDownCapture: (e: { key: string }) => { if (e.key === 'Escape') hide(); },
    },
  };
}
