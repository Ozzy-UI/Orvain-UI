import {
  createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState,
  type CSSProperties, type KeyboardEvent, type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Alert } from '../../../Alert';
import { CountdownRing } from '../../alerts/ToastParts/CountdownRing';
import { ProgressBar } from '../../../ProgressBar';
import { FlatButton } from '../../../FlatButton';
import { ToastFace } from '../../alerts/ToastParts/ToastFace';
import { enCommon, HoldClock, HOLD_FOCUS, HOLD_HOVER, prefersReducedMotion, motionMs } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { measureList, slideList, type ListPositions } from '../../../../internal/slideList';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/blocks/overlay/Toast/Toast.module.css';

export type ToastIntent = 'info' | 'success' | 'warning' | 'error';
export type ToastAppearance = 'default' | 'island';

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

const ToastActionsContext = createContext<ToastActionsValue | null>(null);

export const useToast = () => {
  const ctx = useContext(ToastActionsContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider />');
  return ctx;
};
/** Props of `ToastProvider` (named after its Toast file, as every component's props are). */
export interface ToastProps {
  children: ReactNode;
  /** Max simultaneous toasts visible. Older ones drop off. Defaults to 5. */
  max?: number;
  /** Corner anchor. Defaults to 'bottom-right'. */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
  /**
   * `default`: the toast card, a raised Alert (status square, title, at most one pill action, dismiss,
   * timer line). `island`: one ink
   * pill at a time (intent ring, words, at most one action, dismiss); a newer toast takes the pill
   * over and its words fade in, so `max` does not apply.
   */
  appearance?: ToastAppearance;
  /**
   * Shows the toasts inside the provider's own box instead of the page corner: the provider wraps its
   * children in a `position: relative` box and the viewport is placed absolutely within it at `position`.
   */
  contained?: boolean;
  /** With `contained`: a class for the wrapping box. A block that must keep its own layout gives it `display: contents`, so the viewport sits in the block's own positioned box. */
  containedClass?: string;
}

/** A rendered toast; `leaving` ones play their exit animation and are no longer listed. */
interface RenderedToast extends ToastItem {
  leaving?: boolean;
}

/** Removes a leaving toast if its exit animation never reports an end (motion.duration.exit is 160ms). */

// Ids are generated per provider instance (via a ref), not from a module-scoped
// counter. A module-scoped counter is shared across every request in a
// long-lived Node process — toasts are client-created today so the counter
// hasn't reached server HTML, but that's a latent SSR hazard.
export const ToastProvider = ({ children, max = 5, position = 'bottom-right', appearance = 'default', contained = false, containedClass }: ToastProps) => {
  const island = appearance === 'island';
  const t = useMessages(enCommon);
  const [toasts, setToasts] = useState<RenderedToast[]>([]);
  // One hold clock per timed toast: it runs down unless the pointer or focus is on the toast.
  const clocks = useRef<Map<string, HoldClock>>(new Map());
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
    clocks.current.get(id)?.clear();
    clocks.current.delete(id);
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
    const clock = new HoldClock(() => dismiss(item.id));
    clocks.current.set(item.id, clock);
    clock.start(item.duration);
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
      // The island holds one toast: the newest takes the pill over (no exit for the one it replaces).
      if (island) return [...prev.filter((t) => t.leaving), item];
      const dropped = new Set(listed.slice(0, Math.max(0, listed.length - max + 1)).map((t) => t.id));
      const kept = reduce
        ? prev.filter((t) => !dropped.has(t.id))
        : prev.map((t) => (dropped.has(t.id) ? { ...t, leaving: true } : t));
      return [...kept, item];
    });
    // The island's pill stays put, so a pointer or focus on it carries over to the toast that takes it over.
    const held = new HoldClock();
    if (island) {
      // The replaced toast's clock stops with it.
      clocks.current.forEach((c) => { held.adopt(c); c.clear(); });
      clocks.current.clear();
      openers.current.forEach((_, key) => { if (key !== id) openers.current.delete(key); });
    }
    startTimer(item);
    clocks.current.get(id)?.adopt(held);
    return id;
  }, [max, island, startTimer, measureStack]);

  const holdBy = (id: string, by: typeof HOLD_HOVER | typeof HOLD_FOCUS) => clocks.current.get(id)?.hold(by);
  const releaseBy = (id: string, by: typeof HOLD_HOVER | typeof HOLD_FOCUS) => clocks.current.get(id)?.release(by);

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
    }, motionMs(undefined, 'slower'));
    return () => clearTimeout(timer);
  }, [toasts, measureStack]);

  useEffect(() => () => {
    clocks.current.forEach((c) => c.clear());
    clocks.current.clear();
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
          const intent = item.intent ?? 'info';
          return (
          <output
            // The island keeps one pill: a newer toast takes it over (its words change in place).
            key={island && !item.leaving ? 'island' : item.id}
            data-toast-id={item.id}
            data-appearance={island ? appearance : undefined}
            data-leaving={item.leaving || undefined}
            data-timed={item.duration != null ? '' : undefined}
            aria-hidden={item.leaving || undefined}
            className={clsx(styles.toast, styles[`intent-${intent}`], island ? styles.island : styles.card)}
            style={item.duration != null ? ({ '--t-duration': `${item.duration}ms` } as CSSProperties) : undefined}
            role={item.intent === 'error' ? 'alert' : undefined}
            aria-labelledby={titleId(item.id)}
            onAnimationEnd={(e) => {
              if (item.leaving && e.target === e.currentTarget) remove(item.id);
            }}
            onMouseEnter={() => holdBy(item.id, HOLD_HOVER)}
            onMouseLeave={() => releaseBy(item.id, HOLD_HOVER)}
            onFocus={() => holdBy(item.id, HOLD_FOCUS)}
            onBlur={() => releaseBy(item.id, HOLD_FOCUS)}
            {...(island ? {} : { onKeyDown: escapeCloses(item.id) })}
          >
            {island ? (
              <ToastFace
                look="island"
                title={item.title}
                titleId={titleId(item.id)}
                description={item.description}
                mark={<CountdownRing key={item.id} status={intent} />}
                textKey={item.id}
                action={item.action?.label}
                onAction={() => { item.action!.onClick(); dismiss(item.id); }}
                dismissLabel={t('common.dismiss')}
                onDismiss={() => dismiss(item.id)}
                dismissAttrs={{ 'data-toast-dismiss': '' }}
                onEscape={() => dismiss(item.id)}
              />
            ) : (
              <Alert
                look="card"
                intent={intent}
                title={<span id={titleId(item.id)}>{item.title}</span>}
                {...(item.action
                  ? {
                      actions: (
                        <FlatButton variant="soft" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={() => { item.action!.onClick(); dismiss(item.id); }}>
                          {item.action.label}
                        </FlatButton>
                      ),
                      actionsPlacement: 'inline' as const,
                    }
                  : {})}
                onDismiss={() => dismiss(item.id)}
                dismissAriaLabel={t('common.dismiss')}
                dismissAttrs={{ 'data-toast-dismiss': '' }}
                after={item.duration != null ? <div className={styles.faceBar} aria-hidden="true"><ProgressBar size="2" value={0} duration={item.duration} aria-hidden="true" /></div> : undefined}
              >
                {item.description}
              </Alert>
            )}
          </output>
          );
        })}
      </div>
  );

  return (
    <ToastActionsContext.Provider value={actions}>
      {contained ? <div className={clsx(styles.contained, containedClass)}>{children}{viewport}</div> : <>{children}{viewport}</>}
    </ToastActionsContext.Provider>
  );
};
