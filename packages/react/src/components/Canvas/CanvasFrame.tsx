import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { offsetWithin } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { Badge } from '../Badge';
import { CanvasPort, type CanvasPortSide } from './CanvasPort';
import styles from '@orvain/styles/components/Canvas/CanvasFrame.module.css';

export interface CanvasFrameProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
  /** The frame's name, above it ("Home"). */
  name: string;
  /** Quiet text after the name ("Desktop · 1440"). */
  meta?: string;
  /** Where it sits in the world, in px. */
  x?: number;
  y?: number;
  /** Its width in world px. */
  width: number;
  /** Its least height (an empty page). */
  minHeight?: number;
  /** The selected part: the `data-frame-part` key of an element inside. */
  selected?: string | null;
  /** The selection's name tag. Default: the key. */
  selectedLabel?: string;
  /** A click on a `data-frame-part` element. Parts show a hover outline while set. */
  onSelect?: (key: string) => void;
  /** Its key for the Canvas fit and minimap. Default `frame`. */
  frameKey?: string;
  /** The page. Mark the parts you can point at with `data-frame-part="key"`. */
  children?: ReactNode;
}

const HANDLES: CanvasPortSide[] = ['top-start', 'top-end', 'bottom-start', 'bottom-end'];
/** The tag sits inside the frame when the part is this close to its top edge, in px (a tag's height plus its gap). */
const TAG_ROOM = 26;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Canvas.Frame — a page placed on the Canvas: its name and size above it,
 * its own content inside (it keeps its own design in both themes), and a
 * selection you can point at: a 1px ink outline, four small square handles
 * (the shared CanvasPort) and a soft neutral name tag. The selection follows the part while it changes size.
 */
export const CanvasFrame = forwardRef<HTMLDivElement, CanvasFrameProps>(
  ({ name, meta, x = 0, y = 0, width, minHeight, selected, selectedLabel, onSelect, frameKey = 'frame', children, className, style, ...rest }, ref) => {
    const body = useRef<HTMLDivElement | null>(null);
    const [box, setBox] = useState<Box | null>(null);
    const measure = useCallback(() => {
      const root = body.current;
      const el = selected ? root?.querySelector<HTMLElement>(`[data-frame-part="${CSS.escape(selected)}"]`) : null;
      if (!root || !el) return setBox(null);
      const b = offsetWithin(el, root);
      setBox((p) => (p && p.x === b.x && p.y === b.y && p.w === b.w && p.h === b.h ? p : b));
    }, [selected]);
    useIsomorphicLayoutEffect(() => {
      measure();
      const root = body.current;
      if (!root) return;
      root.querySelectorAll('[data-frame-selected]').forEach((n) => n.removeAttribute('data-frame-selected'));
      if (selected) root.querySelector(`[data-frame-part="${CSS.escape(selected)}"]`)?.setAttribute('data-frame-selected', '');
    });
    useEffect(() => {
      const root = body.current;
      if (!root || typeof ResizeObserver === 'undefined') return;
      const ro = new ResizeObserver(() => measure());
      ro.observe(root);
      const el = selected ? root.querySelector(`[data-frame-part="${CSS.escape(selected)}"]`) : null;
      if (el) ro.observe(el);
      return () => ro.disconnect();
    }, [selected, measure]);

    // One delegated listener picks the part under a click (the parts are the page's own markup).
    const selectRef = useRef(onSelect);
    selectRef.current = onSelect;
    useEffect(() => {
      const el = body.current;
      if (!el) return;
      const onClick = (e: MouseEvent) => {
        const pick = selectRef.current;
        if (!pick) return;
        const part = (e.target as HTMLElement).closest<HTMLElement>('[data-frame-part]');
        if (part && el.contains(part)) {
          e.stopPropagation();
          pick(part.dataset.framePart ?? '');
        }
      };
      el.addEventListener('click', onClick);
      return () => el.removeEventListener('click', onClick);
    }, []);

    return (
      <div
        ref={ref}
        className={clsx(styles.root, className)}
        role="group"
        aria-label={meta != null ? `${name}, ${meta}` : name}
        data-canvas-node={frameKey}
        data-selectable={onSelect ? '' : undefined}
        style={{ left: x, top: y, width, ...style }}
        {...rest}
      >
        <div className={styles.label} aria-hidden="true">
          <b>{name}</b>
          {meta != null && <span>{meta}</span>}
        </div>
        <div ref={body} className={styles.body} data-canvas-card="" style={minHeight != null ? { minHeight } : undefined}>
          {children}
        </div>
        <div
          className={styles.sel}
          aria-hidden="true"
          data-hidden={box ? undefined : ''}
          data-tag-inside={box && box.y < TAG_ROOM ? '' : undefined}
          style={box ? { left: box.x, top: box.y, width: box.w, height: box.h } : undefined}
        >
          {HANDLES.map((side) => (
            <CanvasPort key={side} className={styles.handle} side={side} shape="square" tone="ink" />
          ))}
          {box && <Badge className={styles.tag} size="2xs" intent="neutral" appearance="soft" pill label={selectedLabel ?? selected} />}
        </div>
      </div>
    );
  },
);
CanvasFrame.displayName = 'CanvasFrame';
