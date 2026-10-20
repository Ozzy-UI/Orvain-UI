import {
  createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
  type KeyboardEvent, type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { iconInbox } from '@orvain/icons';
import { LinkButton } from '../../../LinkButton';
import { CloseButton } from '../../../../internal/CloseButton';
import { measureList, slideList, type ListPositions } from '../../../../internal/slideList';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';

export type ToastIntent = 'info' | 'success' | 'warning' | 'error';

export interface ToastInput {
  title: ReactNode;
  description?: ReactNode;
  intent?: ToastIntent;
  /** Duration in ms. Defaults to 5000 (or sticky — `null` — when `action` is set). */
  duration?: number | null;
  /** Optional action button label + handler. */
  action?: { label: string; onClick: () => void };
}

export interface ToastItem extends ToastInput {
  id: string;
}

interface ToastActionsValue {
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
}

// Actions and the toast list are split into two contexts because they change on
// very different cadences — `toast`/`dismiss` are stable, but `toasts` changes
// every add, every manual dismiss, and every auto-expiry. Merged, a
// `<SaveButton>` calling `useToast()` purely for `toast()` re-rendered on
// every unrelated toast lifecycle event across the whole subtree.
const ToastActionsContext = createContext<ToastActionsValue | null>(null);
const ToastListContext = createContext<ToastItem[] | null>(null);

export const useToast = () => {
  const ctx = useContext(ToastActionsContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider />');
  return ctx;
};
/** For the viewport / display code only — subscribing to this list re-renders
 *  on every toast change. Application code should call `useToast()`. */
export const useToastList = () => {
  const list = useContext(ToastListContext);
  if (!list) throw new Error('useToastList must be used inside <ToastProvider />');
  return list;
};

/** Props of `ToastProvider` (named after its Toast file, as every component's props are). */
export interface ToastProps {
  children: ReactNode;
  /** Max simultaneous toasts visible. Older ones drop off. Defaults to 5. */
  max?: number;
  /** Corner anchor. Defaults to 'bottom-right'. */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

// Figma 4878:20555 draws no per-intent glyphs: the tile carries Icons/inbox
// (24px, stroke 1.5) in the intent colour, set on `.icon` via --t-accent.
const GLYPH = <IconBase icon={iconInbox} size={24} />;

/* The text action takes the intent's Link Button colour. */
const ACTION_INTENT = { info: 'brand', success: 'success', warning: 'warning', error: 'error' } as const;

/** A rendered toast; `leaving` ones play their exit animation and are no longer listed. */
interface RenderedToast extends ToastItem {
  leaving?: boolean;
}

/** Removes a leaving toast if its exit animation never reports an end (motion.duration.exit is 160ms). */
const EXIT_FALLBACK_MS = 400;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface TimerState {
  timerId: ReturnType<typeof setTimeout> | null;
  remaining: number;
  startedAt: number;
  hovered: boolean;
  focused: boolean;
}

// Ids are generated per provider instance (via a ref), not from a module-scoped
// counter. A module-scoped counter is shared across every request in a
// long-lived Node process — toasts are client-created today so the counter
// hasn't reached server HTML, but that's a latent SSR hazard.
export const ToastProvider = ({ children, max = 5, position = 'bottom-right' }: ToastProps) => {
  const [toasts, setToasts] = useState<RenderedToast[]>([]);
  // Leaving toasts stay rendered until their exit ends, but are already gone
  // from the list that `useToastList()` reports.
  const live = useMemo<ToastItem[]>(() => toasts.filter((t) => !t.leaving), [toasts]);
  const timerStates = useRef<Map<string, TimerState>>(new Map());
  const seqRef = useRef(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '');
  const titleId = (id: string) => `ods-toast-${uid}-${id}`;
  // Element that had focus when each toast was created (usually the trigger button).
  const openers = useRef<Map<string, HTMLElement | null>>(new Map());
  // Where the toasts sat before the stack last changed: they slide from there.
  const slideFrom = useRef<ListPositions | null>(null);
  const measureStack = useCallback(() => {
    slideFrom.current ??= measureList(viewportRef.current, 'data-toast-id');
  }, []);

  const remove = useCallback((id: string) => {
    measureStack();
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, [measureStack]);

  const dismiss = useCallback((id: string) => {
    // Only restore focus when the toast being closed actually held it — a toast
    // that times out must never steal focus from wherever the user is.
    const el = viewportRef.current?.querySelector(`[data-toast-id="${id}"]`);
    const hadFocus = !!el?.contains(document.activeElement);
    const opener = openers.current.get(id);
    openers.current.delete(id);
    if (prefersReducedMotion()) {
      remove(id);
    } else {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    }
    const state = timerStates.current.get(id);
    if (state?.timerId) clearTimeout(state.timerId);
    timerStates.current.delete(id);
    if (hadFocus) {
      requestAnimationFrame(() => {
        const next = viewportRef.current?.querySelector<HTMLElement>('output:not([data-leaving]) button[aria-label="Dismiss"]');
        (next ?? (opener?.isConnected ? opener : null))?.focus();
      });
    }
  }, [remove]);

  const startTimer = useCallback((item: ToastItem) => {
    if (item.duration == null) return;
    timerStates.current.set(item.id, {
      timerId: setTimeout(() => dismiss(item.id), item.duration!),
      remaining: item.duration!,
      startedAt: Date.now(),
      hovered: false,
      focused: false,
    });
  }, [dismiss]);

  const toast = useCallback((input: ToastInput) => {
    const id = `t-${++seqRef.current}`;
    const defaultDuration = input.action ? null : 5000;
    const item: ToastItem = { id, intent: 'info', duration: defaultDuration, ...input };
    openers.current.set(id, document.activeElement as HTMLElement | null);
    const reduce = prefersReducedMotion();
    measureStack();
    setToasts((prev) => {
      // The oldest listed toasts drop off (playing their exit like a dismiss).
      const listed = prev.filter((t) => !t.leaving);
      const dropped = new Set(listed.slice(0, Math.max(0, listed.length - max + 1)).map((t) => t.id));
      const kept = reduce
        ? prev.filter((t) => !dropped.has(t.id))
        : prev.map((t) => (dropped.has(t.id) ? { ...t, leaving: true } : t));
      return [...kept, item];
    });
    startTimer(item);
    return id;
  }, [max, startTimer, measureStack]);

  const pauseTimer = useCallback((id: string) => {
    const state = timerStates.current.get(id);
    if (!state?.timerId) return;
    clearTimeout(state.timerId);
    state.timerId = null;
    state.remaining -= Date.now() - state.startedAt;
  }, []);

  const resumeTimer = useCallback((id: string) => {
    const state = timerStates.current.get(id);
    if (!state || state.hovered || state.focused || state.timerId) return;
    if (state.remaining <= 0) { dismiss(id); return; }
    state.startedAt = Date.now();
    state.timerId = setTimeout(() => dismiss(id), state.remaining);
  }, [dismiss]);

  const handleMouseEnter = useCallback((id: string) => {
    const state = timerStates.current.get(id);
    if (!state) return;
    state.hovered = true;
    pauseTimer(id);
  }, [pauseTimer]);
  const handleMouseLeave = useCallback((id: string) => {
    const state = timerStates.current.get(id);
    if (!state) return;
    state.hovered = false;
    resumeTimer(id);
  }, [resumeTimer]);
  const handleFocus = useCallback((id: string) => {
    const state = timerStates.current.get(id);
    if (!state) return;
    state.focused = true;
    pauseTimer(id);
  }, [pauseTimer]);
  const handleBlur = useCallback((id: string) => {
    const state = timerStates.current.get(id);
    if (!state) return;
    state.focused = false;
    resumeTimer(id);
  }, [resumeTimer]);

  // The others close up when a toast leaves, and make room when one arrives.
  useIsomorphicLayoutEffect(() => {
    if (!slideFrom.current) return;
    slideList(viewportRef.current, 'data-toast-id', slideFrom.current);
    slideFrom.current = null;
  }, [toasts]);

  // Exit animations end in onAnimationEnd; this catches one that never reports.
  useEffect(() => {
    const ids = new Set(toasts.filter((t) => t.leaving).map((t) => t.id));
    if (!ids.size) return;
    const timer = setTimeout(() => {
      measureStack();
      setToasts((prev) => prev.filter((t) => !ids.has(t.id)));
    }, EXIT_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [toasts, measureStack]);

  useEffect(() => () => {
    timerStates.current.forEach((s) => { if (s.timerId) clearTimeout(s.timerId); });
    timerStates.current.clear();
  }, []);

  // Actions are stable (both useCallback), so this identity only changes when
  // `dismiss` or `toast` legitimately change (i.e. never after mount for a
  // given `max`). The toast list is a separate provider.
  const actions = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  // Escape on a toast's button (its only focusable parts) closes that toast;
  // focus then follows dismiss().
  const escapeCloses = (id: string) => (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    dismiss(id);
  };

  return (
    <ToastActionsContext.Provider value={actions}>
      <ToastListContext.Provider value={live}>
      {children}
      <div ref={viewportRef} className={clsx(styles.viewport, styles[`pos-${position}`])} role="region" aria-label="Notifications">
        {toasts.map((t) => (
          <output
            key={t.id}
            data-toast-id={t.id}
            data-leaving={t.leaving || undefined}
            aria-hidden={t.leaving || undefined}
            className={clsx(styles.toast, styles[`intent-${t.intent ?? 'info'}`])}
            role={t.intent === 'error' ? 'alert' : undefined}
            aria-labelledby={titleId(t.id)}
            onAnimationEnd={(e) => {
              if (t.leaving && e.target === e.currentTarget) remove(t.id);
            }}
            onMouseEnter={() => handleMouseEnter(t.id)}
            onMouseLeave={() => handleMouseLeave(t.id)}
            onFocus={() => handleFocus(t.id)}
            onBlur={() => handleBlur(t.id)}
          >
            <span className={styles.icon}>{GLYPH}</span>
            <div className={styles.body}>
              <div id={titleId(t.id)} className={styles.title}>{t.title}</div>
              {t.description ? <div className={styles.desc}>{t.description}</div> : null}
              {t.action ? (
                <LinkButton
                  className={styles.action!}
                  intent={ACTION_INTENT[t.intent ?? 'info']}
                  defaultUnderline
                  leftIcon={false}
                  rightIcon={false}
                  label={t.action.label}
                  onClick={() => { t.action!.onClick(); dismiss(t.id); }}
                  onKeyDown={escapeCloses(t.id)}
                />
              ) : null}
            </div>
            <CloseButton label="Dismiss" pill onClick={() => dismiss(t.id)} onKeyDown={escapeCloses(t.id)} />
          </output>
        ))}
      </div>
      </ToastListContext.Provider>
    </ToastActionsContext.Provider>
  );
};
