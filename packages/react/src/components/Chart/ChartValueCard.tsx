import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { clsx } from 'clsx';
import { chartConstants, requestFloatingUpdate, type ChartTip, type ChartTone, type FloatingAnchor } from '@orvain/utils';
import { ChartTooltip } from '../ChartTooltip';
import { LegendMarker } from '../LegendMarker';
import { TONE_PAINT } from './tonePaint';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

/** What the card hangs from, in the plot's own coordinates (scroll included): the pointer (a point) or the focused mark (its box). */
export interface ChartTipAnchor {
  x: number;
  y: number;
  w: number;
  h: number;
  /** A mark's box (above it, 10px off) rather than the pointer (above it, 14px off). */
  mark: boolean;
}

export interface ChartValueCardProps {
  tip: ChartTip | undefined;
  /** Where the card hangs; `null` hides it. */
  at: ChartTipAnchor | null;
  /** The plot the anchor's coordinates belong to. */
  plot: HTMLElement | null;
}

const { pointerGap: POINTER_GAP, markGap: MARK_GAP } = chartConstants.CHART_SIZE;

/**
 * The value card that follows the pointer or the focused mark: the
 * ChartTooltip floated with `useFloating` from a virtual anchor, so it flips
 * and shifts at the viewport's edges and is never placed by hand.
 */
export const ChartValueCard = forwardRef<HTMLDivElement, ChartValueCardProps>(({ tip, at, plot }, ref) => {
  const panel = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panel.current as HTMLDivElement);
  const open = !!tip && !!at;
  const latest = useRef(at);
  latest.current = at;

  // A virtual anchor read on demand: the plot's box plus the stored spot, so a scroll keeps it in place.
  const anchor = useCallback((): FloatingAnchor | null => {
    const el = plot;
    if (!el || !latest.current) return null;
    return {
      contextElement: el,
      getBoundingClientRect: () => {
        const a = latest.current;
        const r = el.getBoundingClientRect();
        const left = r.left + (a?.x ?? 0) - el.scrollLeft;
        const top = r.top + (a?.y ?? 0);
        return { left, top, width: a?.w ?? 0, height: a?.h ?? 0 } as DOMRect;
      },
    };
  }, [plot]);

  useFloating({ open, anchor, floating: panel, side: 'top', align: 'center', offset: at?.mark ? MARK_GAP : POINTER_GAP, flip: true, shift: true });
  // the spot moved while the card stayed open: place it again
  useIsomorphicLayoutEffect(() => {
    if (open) requestFloatingUpdate();
  }, [open, at?.x, at?.y, at?.w, at?.h]);

  return (
    <ChartTooltip
      ref={panel}
      className={clsx(floatingClass, styles.tip, open && styles.tipShow)}
      aria-hidden="true"
      title={tip?.title}
      badge={tip?.badge ? { label: tip.badge.label, intent: tip.badge.tone ?? 'brand' } : undefined}
      items={tip?.rows.map((r) => ({ label: r.label, value: r.value, active: r.active, total: r.total, marker: !!r.swatch }))}
      marker={(_, i) => {
        const s = tip?.rows[i]?.swatch;
        // the shared legend key, painted with the series tone (a pattern swatch takes the neutral grey)
        return <LegendMarker type="flat-dot" color={s && !s.startsWith('p:') && s !== 'none' ? TONE_PAINT[s as Exclude<ChartTone, 'none'>] : 'grey'} />;
      }}
    />
  );
});
ChartValueCard.displayName = 'ChartValueCard';
