import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import {
  ALERT_STATUSES,
  AlertMachine,
  DEFAULT_ALERT_COPY,
  DEFAULT_ALERT_LABELS,
  alertBlockLabels,
  alertHeightFrom as heightFrom,
  alertWatchVisible,
  enDataAlertBlocks,
  type AlertBlockCopy,
  type AlertBlockLabels,
  type AlertKind,
  type AlertLook,
  type AlertStatus,
} from '@orvain/utils';
import { Link } from '../../../Link';
import { SegmentedControl, type SegmentedControlDot } from '../../../SegmentedControl';
import { useMessages } from '../../../../internal/useMessages';
import type { AlertBlockProps } from './types';
import { AlertCard } from './AlertCard';
import { Gl } from './Gl';
import { useStore } from './useStore';
import shell from '@orvain/styles/components/blocks/alerts/AlertShell/AlertShell.module.css';
import styles from '@orvain/styles/components/blocks/alerts/AlertBlocks/AlertBlocks.module.css';
import { Avatar } from '../../../Avatar';
import { Text } from '../../../Text';

/**
 * Internal. One alert block: the status switch, the app screen and the alert in its slot. The state (status, timer,
 * job) lives in the framework-free AlertMachine of @orvain/utils; this draws it. Not exported: the blocks next to
 * it are the public components.
 */
export interface AlertViewProps extends AlertBlockProps {
  kind: AlertKind;
  look: AlertLook;
}

const BLOCK = { simple: 'simple', actions: 'actions', expandable: 'expandable' } as const;

const STATUS_DOT: Record<AlertStatus, SegmentedControlDot> = { success: 'success', info: 'brand', warning: 'warning', error: 'error' };

export function AlertView({
  kind,
  look,
  status = 'success',
  long = false,
  showStatusSwitch = true,
  copy,
  labels,
  className,
  ...events
}: AlertViewProps) {
  const t = useMessages(enDataAlertBlocks);
  const L: AlertBlockLabels = useMemo(
    () => ({ ...DEFAULT_ALERT_LABELS, ...alertBlockLabels(t), ...labels }),
    [t, labels],
  );
  const C = useMemo(() => ({ ...DEFAULT_ALERT_COPY, ...copy }) as AlertBlockCopy, [copy]);
  const machine = useMemo(
    () =>
      new AlertMachine({
        kind,
        look,
        status,
      }),
    // The machine reads status once; the effect below keeps it in step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kind, look],
  );
  useIsomorphicLayoutEffect(() => {
    machine.setOnEvent((e) => {
      if (e.type === 'status') events.onStatusSelect?.(e.status);
      else if (e.type === 'dismiss') events.onDismiss?.(e.status);
      else if (e.type === 'show-again') events.onShowAgain?.(e.status);
      else if (e.type === 'action') events.onAction?.(e.action ?? '', e.status);
      else if (e.type === 'toggle') events.onToggle?.(!!e.open, e.status);
    });
  });
  const snap = useStore(machine);
  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const againRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const oldH = useRef<number | null>(null);
  const getAl = useCallback(() => slotRef.current?.firstElementChild as HTMLElement | null, []);
  const applied = useRef({ status, long });

  useEffect(() => {
    machine.start();
    const stop = alertWatchVisible(machine.clock, rootRef.current as Element);
    return () => {
      stop();
      machine.destroy();
    };
  }, [machine]);

  useIsomorphicLayoutEffect(() => {
    machine.setHooks({
      hasFocus: () => !!getAl()?.contains(document.activeElement),
      willSwap: (animate) => {
        oldH.current = animate ? (slotRef.current?.offsetHeight ?? 0) : null;
      },
    });
  }, [machine, getAl]);

  useEffect(() => {
    if (applied.current.status === status) return;
    applied.current.status = status;
    machine.setStatus(status);
  }, [machine, status]);
  useEffect(() => {
    if (applied.current.long === long) return;
    applied.current.long = long;
    machine.setLong();
  }, [machine, long]);

  // After a redraw: tween the slot's height, find out whether focus is inside, paint the countdown.
  useIsomorphicLayoutEffect(() => {
    if (oldH.current !== null && slotRef.current) heightFrom(slotRef.current, oldH.current);
    oldH.current = null;
    const al = getAl();
    machine.setFocus(!!al && al.contains(document.activeElement) && document.activeElement !== al);
    machine.pushFrame();
  }, [machine, getAl, snap.gen, snap.inner, snap.closed]);
  useEffect(
    () =>
      machine.onFrame(({ f, prog }) => {
        const al = getAl();
        if (!al) return;
        al.style.setProperty('--f', f.toFixed(4));
        al.style.setProperty('--pr', prog.toFixed(4));
      }),
    [machine, getAl],
  );
  useEffect(() => {
    const r = snap.focusReq;
    if (r.to === 'alert') getAl()?.focus({ preventScroll: true });
    else if (r.to === 'again') againRef.current?.focus({ preventScroll: true });
    // Only a new request moves focus.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap.focusReq.n]);

  const block = BLOCK[kind];
  const sc = C.screens[block];
  const hint = C.hints[block];
  const startIdx = ALERT_STATUSES.indexOf(snap.base);

  return (
    <div className={clsx(shell.host, className)} ref={rootRef}>
      <div className={clsx(shell.mock, styles.mock)}>
        {showStatusSwitch ? (
          <div className={clsx(shell.bar, styles.bar)}>
            <SegmentedControl
              size="36"
              fullWidth={false}
              pill
              aria-label={L.statusGroup}
              items={ALERT_STATUSES.map((st) => ({ value: st, label: L[st], dot: STATUS_DOT[st] }))}
              value={ALERT_STATUSES[startIdx] as AlertStatus}
              onValueChange={(v) => machine.select(v as AlertStatus)}
            />
            <span className={styles.hint}>{hint}</span>
          </div>
        ) : null}
        <div className={clsx(shell.screen, styles.screen)}>
          <div className={shell.appbar}>
            <span className={shell.brandsq}>
              <Gl n="component" size={14} />
            </span>
            <div className={clsx(shell.crumbs, styles.crumbs)}>
              <span>{L.workspace}</span>
              <span className={clsx(shell.sep, styles.sep)}>/</span>
              <span className={styles.cur}>{sc.crumb}</span>
            </div>
            <Avatar variant="text" size={28} tone="brand" initials="CD" className={shell.av} aria-hidden="true" />
          </div>
          <div className={styles.sbody}>
            <div className={styles.slot} ref={slotRef}>
              {snap.closed ? (
                <div className={styles.gone}>
                  <span>{L.closed}</span>
                  <Link ref={againRef} onClick={() => machine.showAgain()}>
                    {L.showAgain}
                  </Link>
                </div>
              ) : (
                <AlertCard
                  key={snap.gen}
                  machine={machine}
                  look={look}
                  kind={kind}
                  long={long}
                  copy={C}
                  labels={L}
                />
              )}
            </div>
            <div className={styles.sc}>
              <div className={styles.row}>
                <Text as="span" variant="caption" weight="semiBold" tone="mutedOnFill" leading="auto">{sc.title}</Text>
              </div>
              {sc.rows.map(([n, mt]) => (
                <div className={styles.row} key={n}>
                  <span className={styles.dt} />
                  <span className={styles.nm}>{n}</span>
                  <span className={styles.mt}>{mt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
