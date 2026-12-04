import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import { boxIn, placeTip } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { Tooltip } from '../../../Tooltip';

export interface ColorRootApi {
  /** Announces a message in the polite live region. */
  say: (message: string) => void;
  /** Shows a delayed dark tip above `anchor` (kept inside the block, never over a field's text); with `hold`, hides it after that many ms. */
  showTip: (anchor: HTMLElement, delay: number, text: string, hold?: number) => void;
  hideTip: () => void;
  /** The element popovers are placed in (never an overflow-hidden parent). */
  host: () => HTMLElement | null;
}
const Ctx = createContext<ColorRootApi | null>(null);
export function useColorRoot(): ColorRootApi {
  const c = useContext(Ctx);
  if (!c) throw new Error('ColorKit parts must sit inside <ColorRoot>');
  return c;
}

/** Tip handlers for one element: hover shows after 450 ms, keyboard focus after 250 ms. */
export function useTip() {
  const { showTip, hideTip } = useColorRoot();
  return useCallback(
    (text: string | undefined) =>
      text
        ? {
            onPointerEnter: (e: React.PointerEvent<HTMLElement>) => showTip(e.currentTarget, 450, text),
            onPointerLeave: hideTip,
            onFocus: (e: React.FocusEvent<HTMLElement>) => {
              if (e.currentTarget.matches(':focus-visible')) showTip(e.currentTarget, 250, text);
            },
            onBlur: hideTip,
          }
        : {},
    [showTip, hideTip],
  );
}

export interface ColorRootProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children?: ReactNode | undefined;
}

/** Root of every colour block: the container-query host, the live region and the tip layer. Internal. */
export function ColorRoot({ className, children, style, ...rest }: ColorRootProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const [live, setLive] = useState('');
  const [tip, setTip] = useState<{ text: string; anchor: HTMLElement } | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number; on: boolean } | null>(null);

  const say = useCallback((m: string) => {
    setLive('');
    window.setTimeout(() => setLive(m), 30);
  }, []);
  const hideTip = useCallback(() => {
    window.clearTimeout(timer.current);
    setTip(null);
    setPos(null);
  }, []);
  const showTip = useCallback((anchor: HTMLElement, delay: number, text: string, hold?: number) => {
    window.clearTimeout(timer.current);
    setTip(null);
    setPos(null);
    timer.current = window.setTimeout(() => {
      if (anchor.isConnected) setTip({ text, anchor });
      if (hold !== undefined) {
        timer.current = window.setTimeout(() => {
          setTip(null);
          setPos(null);
        }, hold);
      }
    }, delay);
  }, []);
  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    const el = tipRef.current;
    if (!tip || !host || !el) return;
    const p = placeTip({
      host: { w: host.clientWidth, h: host.clientHeight },
      anchor: boxIn(host, tip.anchor),
      tip: { w: el.offsetWidth, h: el.offsetHeight },
    });
    setPos({ ...p, on: false });
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setPos((x) => (x ? { ...x, on: true } : x))));
    return () => cancelAnimationFrame(id);
  }, [tip]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hideTip();
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      window.clearTimeout(timer.current);
    };
  }, [hideTip]);

  const api = useMemo<ColorRootApi>(() => ({ say, showTip, hideTip, host: () => hostRef.current }), [say, showTip, hideTip]);
  return (
    <Ctx.Provider value={api}>
      <div ref={hostRef} className={clsx(styles.root, className)} style={style as CSSProperties} {...rest}>
        {children}
        {tip ? (
          <div
            ref={tipRef}
            className={clsx(styles.tip, pos?.on && styles.tipOn)}
            style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, visibility: pos ? 'visible' : 'hidden' }}
            aria-hidden="true"
          >
            <Tooltip size="xs" theme="dark" tail={false}>{tip.text}</Tooltip>
          </div>
        ) : null}
        <VisuallyHidden live role={null}>{live}</VisuallyHidden>
      </div>
    </Ctx.Provider>
  );
}
