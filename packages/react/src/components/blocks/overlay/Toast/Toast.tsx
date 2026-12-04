import {
  createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { ALERT_CARD_GLYPHS } from '../../../Alert/glyphs';
import { FlatButton } from '../../../FlatButton';
import { IconTile } from '../../../IconTile';
import { ProgressBar } from '../../../ProgressBar';
import { ProgressRing } from '../../../ProgressRing';
import { PremiumBanner } from '../PremiumBanner';
import { CloseButton } from '../../../../internal/CloseButton';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { measureList, slideList, type ListPositions } from '../../../../internal/slideList';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';

export type ToastIntent = 'info' | 'success' | 'warning' | 'error';
export type ToastAppearance = 'default' | 'tint' | 'island';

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
  /**
   * `default`: the toast card. `tint`: every toast is a Premium Banner (Tint / Lighter,
   * pill, label) in the toast's intent, with at most one action and a dismiss. `island`: one ink
   * pill at a time (intent ring, words, at most one action, dismiss); a newer toast takes the pill
   * over and its words blur in, so `max` does not apply.
   */
  appearance?: ToastAppearance;
  /**
   * Shows the toasts inside the provider's own box instead of the page corner: the provider wraps its
   * children in a `position: relative` box and the viewport is placed absolutely within it at `position`.
   */
  contained?: boolean;
}

/* The status square of the card carries the intent's glyph (the same ones the Alert card draws). */
const GLYPH = {
  info: ALERT_CARD_GLYPHS['info-circle'],
  success: ALERT_CARD_GLYPHS['check-circle-01'],
  warning: ALERT_CARD_GLYPHS.warning,
  error: ALERT_CARD_GLYPHS['warning-octagon'],
} as const;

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
export const ToastProvider = ({ children, max = 5, position = 'bottom-right', appearance = 'default', contained = false }: ToastProps) => {
  const island = appearance === 'island';
  const t = useMessages(enCommon);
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
        const next = viewportRef.current?.querySelector<HTMLElement>('output:not([data-leaving]) button[data-toast-dismiss]')
          ?? Array.from(viewportRef.current?.querySelectorAll<HTMLElement>('output[data-appearance]:not([data-leaving]) button') ?? []).pop();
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

  const pauseTimer = useCallback((id: string) => {
    const state = timerStates.current.get(id);
    if (!state?.timerId) return;
    clearTimeout(state.timerId);
    state.timerId = null;
    state.remaining -= Date.now() - state.startedAt;
  }, []);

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
      // The island holds one toast: the newest takes the pill over (no exit for the one it replaces).
      if (island) return [...prev.filter((t) => t.leaving), item];
      const dropped = new Set(listed.slice(0, Math.max(0, listed.length - max + 1)).map((t) => t.id));
      const kept = reduce
        ? prev.filter((t) => !dropped.has(t.id))
        : prev.map((t) => (dropped.has(t.id) ? { ...t, leaving: true } : t));
      return [...kept, item];
    });
    // The island's pill stays put, so a pointer or focus on it carries over to the toast that takes it over.
    let held = { hovered: false, focused: false };
    if (island) {
      // The replaced toast's clock stops with it.
      timerStates.current.forEach((s) => {
        if (s.timerId) clearTimeout(s.timerId);
        held = { hovered: held.hovered || s.hovered, focused: held.focused || s.focused };
      });
      timerStates.current.clear();
      openers.current.forEach((_, key) => { if (key !== id) openers.current.delete(key); });
    }
    startTimer(item);
    const state = timerStates.current.get(id);
    if (state && (held.hovered || held.focused)) {
      Object.assign(state, held);
      pauseTimer(id);
    }
    return id;
  }, [max, island, startTimer, pauseTimer, measureStack]);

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

  const viewport = (
      <div ref={viewportRef} className={clsx(styles.viewport, styles[`pos-${position}`], island && styles.islands)} role="region" aria-label={t('common.notifications')}>
        {toasts.map((item) => {
          const tint = appearance === 'tint';
          const intent = item.intent ?? 'info';
          return (
          <output
            // The island keeps one pill: a newer toast takes it over (its words change in place).
            key={island && !item.leaving ? 'island' : item.id}
            data-toast-id={item.id}
            data-appearance={tint || island ? appearance : undefined}
            data-leaving={item.leaving || undefined}
            data-timed={!tint && item.duration != null ? '' : undefined}
            aria-hidden={item.leaving || undefined}
            className={clsx(styles.toast, tint ? styles.tint : styles[`intent-${intent}`], island && styles.island, !tint && !island && styles.card)}
            style={!tint && item.duration != null ? ({ '--t-duration': `${item.duration}ms` } as CSSProperties) : undefined}
            role={item.intent === 'error' ? 'alert' : undefined}
            aria-labelledby={titleId(item.id)}
            onAnimationEnd={(e) => {
              if (item.leaving && e.target === e.currentTarget) remove(item.id);
            }}
            onMouseEnter={() => handleMouseEnter(item.id)}
            onMouseLeave={() => handleMouseLeave(item.id)}
            onFocus={() => handleFocus(item.id)}
            onBlur={() => handleBlur(item.id)}
            {...(tint ? { onKeyDown: escapeCloses(item.id) } : {})}
          >
            {island ? (
              <>
                <span className={styles.islandRing} aria-hidden="true">
                  {/* Keyed by toast: a new toast's ring starts full. */}
                  <ProgressRing key={item.id} value={1} max={1} size={28} radius={11} />
                  <i />
                </span>
                <span key={item.id} className={styles.islandText}>
                  <span id={titleId(item.id)}>{item.title}</span>
                  {item.description ? <span className={styles.islandDesc}>{item.description}</span> : null}
                </span>
                {item.action ? (
                  <FlatButton variant="secondary" surface="ink" size="xs" pill leftIcon={false} rightIcon={false} className={styles.islandAction!} onClick={() => { item.action!.onClick(); dismiss(item.id); }} onKeyDown={escapeCloses(item.id)}>
                    {item.action.label}
                  </FlatButton>
                ) : null}
                <CloseButton label={t('common.dismiss')} data-toast-dismiss="" shape="round" intent="inverseOnDark" className={styles.islandClose!} onClick={() => dismiss(item.id)} onKeyDown={escapeCloses(item.id)} />
              </>
            ) : tint ? (
              <PremiumBanner
                appearance="tint"
                shape="pill"
                composition="label"
                intent={intent}
                title={<span id={titleId(item.id)}>{item.title}</span>}
                {...(item.action
                  ? { primaryAction: { label: item.action.label, onClick: () => { item.action!.onClick(); dismiss(item.id); } } }
                  : {})}
                onDismiss={() => dismiss(item.id)}
              >
                {item.description}
              </PremiumBanner>
            ) : (
              <>
            <IconTile appearance="tone" size={36} className={styles.sq!}><IconBase icon={GLYPH[intent]} size={18} strokeWidth={1.6} /></IconTile>
            <div className={styles.body}>
              <div id={titleId(item.id)} className={styles.title}>{item.title}</div>
              {item.description ? <div className={styles.desc}>{item.description}</div> : null}
            </div>
            {item.action ? (
              <FlatButton
                variant="soft"
                size="xs"
                pill
                leftIcon={false}
                rightIcon={false}
                className={styles.btn!}
                onClick={() => { item.action!.onClick(); dismiss(item.id); }}
                onKeyDown={escapeCloses(item.id)}
              >
                {item.action.label}
              </FlatButton>
            ) : null}
            <CloseButton label={t('common.dismiss')} data-toast-dismiss="" shape="round" onClick={() => dismiss(item.id)} onKeyDown={escapeCloses(item.id)} />
            {item.duration != null ? <ProgressBar className={styles.bar} size="2" value={0} duration={item.duration} aria-hidden="true" /> : null}
              </>
            )}
          </output>
          );
        })}
      </div>
  );

  return (
    <ToastActionsContext.Provider value={actions}>
      <ToastListContext.Provider value={live}>
      {contained ? <div className={styles.contained}>{children}{viewport}</div> : <>{children}{viewport}</>}
      </ToastListContext.Provider>
    </ToastActionsContext.Provider>
  );
};
