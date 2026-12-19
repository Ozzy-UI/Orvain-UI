import { useCallback, useEffect, useRef, useState, type FocusEvent, type PointerEvent } from 'react';

/** A tip waiting on a control: its words, its shortcut and the control it hangs from. */
export interface TourTipState {
  text: string;
  /** The shortcut shown after the words. */
  kc?: string | undefined;
  target: HTMLElement;
  /** `right` for a control in a vertical tab list, else above. */
  side: 'top' | 'right';
}

const HOVER_MS = 500;
const FOCUS_MS = 350;

/**
 * The one tip hook of the tour blocks: controls marked `data-tip` (and `data-kc`) show a tip after a pause
 * (hover 500ms, keyboard focus 350ms); a press, blur, leave or Escape hides it. Placement is the TourTip's
 * (useFloating). Spread `tipProps` on the stage.
 */
export function useTourTip() {
  const [tip, setTip] = useState<TourTipState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cur = useRef<HTMLElement | null>(null);
  const hide = useCallback(() => {
    clearTimeout(timer.current);
    cur.current = null;
    setTip(null);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  const show = (b: HTMLElement, delay: number) => {
    hide();
    cur.current = b;
    timer.current = setTimeout(() => {
      if (cur.current !== b || !b.isConnected) return;
      const side = b.closest('[role="tablist"][aria-orientation="vertical"]') ? 'right' : 'top';
      setTip({ text: b.dataset.tip ?? '', kc: b.dataset.kc, target: b, side });
    }, delay);
  };
  const find = (t: EventTarget | null) => (t instanceof Element ? t.closest<HTMLElement>('[data-tip]') : null);
  const tipProps = {
    onPointerOver: (e: PointerEvent) => {
      const b = find(e.target);
      if (b && b !== cur.current) show(b, HOVER_MS);
      else if (!b && cur.current) hide();
    },
    onPointerLeave: hide,
    onPointerDownCapture: hide,
    onFocus: (e: FocusEvent) => {
      const b = find(e.target);
      if (b && b.matches(':focus-visible')) show(b, FOCUS_MS);
      else hide();
    },
    onBlur: hide,
    onKeyDownCapture: (e: { key: string }) => {
      if (e.key === 'Escape') hide();
    },
  };
  return { tip, hideTip: hide, tipProps };
}
