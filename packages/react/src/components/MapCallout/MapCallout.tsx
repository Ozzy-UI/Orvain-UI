import { forwardRef, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { mapCalloutPlacement, type MapRect, type ScreenPoint } from '@orvain/utils';
import { cssLength } from '../../internal/cssLength';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { useGeoMap } from '../GeoMap/context';
import styles from '@orvain/styles/components/MapCallout/MapCallout.module.css';

export interface MapCalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The point it belongs to: lon/lat on a world map, plan units on an area or plan. */
  at: [number, number];
  /** `beside` (default): above, below, right or left, wherever it covers least.
   *  `above`: centred above on a hairline stem, flipping below when there is no room. */
  placement?: 'beside' | 'above' | undefined;
  /** `beside`: screen points it should keep clear of (a route). */
  avoid?: ScreenPoint[] | undefined;
  /** `beside`: screen rectangles it must not cover (the header numerals). MapControls are always kept clear. */
  block?: MapRect[] | undefined;
  /** Px between the point and the card. Default 16 beside, 20 above. */
  gap?: number | undefined;
  /** Its width: px as a number, or a CSS length such as a layout token (`var(--orvain-map-layout-courier-callout-width)`). Default `--orvain-map-layout-callout-width` (224). */
  width?: number | string | undefined;
  /** What it is, for assistive tech ("City details"). */
  label: string;
  children?: ReactNode;
}

/**
 * MapCallout — the small card a selected marker or zone opens on a GeoMap,
 * placed beside its point or above it on a stem, clear of the controls. One
 * solid card with a hairline and the soft lift; it settles 4px into place.
 */
export const MapCallout = forwardRef<HTMLDivElement, MapCalloutProps>(
  ({ at, placement = 'beside', avoid, block, gap, width, label, className, style, children, ...rest }, ref) => {
    const map = useGeoMap();
    const el = useRef<HTMLDivElement | null>(null);
    const [size, setSize] = useState<[number, number]>([typeof width === 'number' ? width : 0, 120]);
    useIsomorphicLayoutEffect(() => {
      const e = el.current;
      if (!e) return;
      const s: [number, number] = [e.offsetWidth, e.offsetHeight];
      if (s[0] !== size[0] || s[1] !== size[1]) setSize(s);
    });
    if (!map) return null;
    const { camera, width: W, height: H, root } = map;
    const p = camera.project(at);
    const off = !p || p[0] < -20 || p[0] > W + 20 || p[1] < -20 || p[1] > H + 20;
    const [w, h] = size;
    let pos: { left: number; top: number; flipped?: boolean; stem?: number; gap?: number } = { left: 0, top: 0 };
    if (p && !off) {
      if (placement === 'beside') {
        const blocks: MapRect[] = [...(block ?? [])];
        const ctl = root?.querySelector('[data-map-controls]');
        if (ctl && root) {
          const r = ctl.getBoundingClientRect();
          const m = root.getBoundingClientRect();
          blocks.push([r.left - m.left - 8, r.top - m.top - 8, r.right - m.left + 8, r.bottom - m.top + 8]);
        }
        const b = mapCalloutPlacement(p, w, h, W, H, { gap: gap ?? 16, avoid, block: blocks });
        pos = { left: b.x, top: b.y };
      } else {
        const g = gap ?? 20;
        const flipped = p[1] - h - g - 4 < 8;
        const x = Math.max(w / 2 + 10, Math.min(W - w / 2 - 10, p[0]));
        pos = { left: x, top: flipped ? p[1] + g : p[1] - g, flipped, stem: p[0] - x, gap: g };
      }
    }
    return (
      <div
        ref={(n) => {
          el.current = n;
          if (typeof ref === 'function') ref(n);
          else if (ref) ref.current = n;
        }}
        role="dialog"
        aria-label={label}
        data-map-ui=""
        className={clsx(styles.root, className)}
        data-placement={placement}
        data-surface={map.surface}
        data-flipped={pos.flipped ? '' : undefined}
        data-hidden={off ? '' : undefined}
        style={{ ...style, left: pos.left, top: pos.top, '--map-callout-w': width != null ? cssLength(width) : undefined, '--map-stem-n': Number((pos.stem ?? 0).toFixed(1)), '--map-callout-gap': pos.gap } as CSSProperties}
        onPointerDown={(e) => e.stopPropagation()}
        {...rest}
      >
        {children}
      </div>
    );
  },
);
MapCallout.displayName = 'MapCallout';
