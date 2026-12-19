import { forwardRef, useCallback, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useDismiss } from '../../../../internal/useDismiss';
import { usePresence } from '../../../../internal/usePresence';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { PopoverPanel } from '../Popover/PopoverPanel';
import popStyles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';
import { styles } from './styles';

export type PasswordCardDismiss = 'escape' | 'outside';

export interface PasswordCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'role'> {
  open: boolean;
  /** The field's box the card hangs from. */
  anchor: () => HTMLElement | null;
  /** The side of the box it opens on, before it flips. Default `bottom`. */
  side?: 'bottom' | 'right';
  /** Distance from the box in px. Default 8. */
  offset?: number;
  /** Where the caret lands, in px from the card's start edge, on the top and bottom sides. Default 20. */
  tail?: number;
  /** `anchor` follows the box's width; a number is px. Default `anchor`. */
  width?: 'anchor' | number;
  /** The card's accessible name. */
  label: string;
  /** Escape or a press outside asks to close it. The card is passed so focus inside can go back to the field. */
  onDismiss: (reason: PasswordCardDismiss, card: Element | null) => void;
  /** Elements that count as inside besides the card (the box and its chips), as getters. */
  ignore?: ReadonlyArray<() => Element | null>;
  children: ReactNode;
}

/**
 * The one floating card of the Password popover blocks: a non-modal group that
 * describes the password field (the field points at it with `aria-describedby`,
 * focus never leaves the field), with a caret that lands on the box. It flips
 * to the other side and shifts to stay inside the block, in the top layer so
 * nothing clips it. Escape or a press outside asks to close it. Internal to the
 * Password popover blocks.
 */
export const PasswordCard = forwardRef<HTMLDivElement, PasswordCardProps>(function PasswordCard(
  { open, anchor, side = 'bottom', offset = 8, tail, width = 'anchor', label, onDismiss, ignore = [], className, style, children, ...rest },
  ref,
) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const { present } = usePresence(open, panelRef);
  const setRef = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  const [boxWidth, setBoxWidth] = useState(0);
  useIsomorphicLayoutEffect(() => {
    if (!present || width !== 'anchor') return undefined;
    const el = anchor();
    if (!el) return undefined;
    const read = () => setBoxWidth(el.offsetWidth);
    read();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(read) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
    // `anchor` is a stable getter per block.
  }, [present, width]);

  const layout = useFloating({
    open: present,
    anchor: () => anchor(),
    floating: panelRef,
    side,
    align: side === 'right' ? 'center' : 'start',
    offset,
    flip: side === 'right' ? ['bottom', 'top'] : ['top'],
    shift: true,
    padding: 8,
    arrowInset: 20,
    boundary: 'clippingAncestors',
    rtl: false,
  });

  useDismiss({
    open,
    ignore: [panelRef, ...ignore.map((get) => ({ get current() { return get(); } }))],
    onDismiss: (reason) => onDismiss(reason === 'escape' ? 'escape' : 'outside', panelRef.current),
  });

  if (!present) return null;
  const resolved = layout?.side ?? side;
  const w = width === 'anchor' ? (boxWidth ? `${boxWidth}px` : undefined) : `${width}px`;
  const vars = {
    ...(w ? { '--pw-pop-width': w } : null),
    ...(tail != null && (resolved === 'bottom' || resolved === 'top') ? { '--pw-tail': `${tail}px` } : null),
    ...(layout?.arrow != null && (resolved === 'right' || resolved === 'left') ? { '--pw-tail': `${layout.arrow}px` } : null),
  } as CSSProperties;
  return (
    // not an action: the mousedown only keeps focus in the input
    <PopoverPanel
      ref={setRef}
      role="group"
      aria-label={label}
      data-side={resolved}
      className={clsx(floatingClass, styles.pop, popStyles.cardMotion, className)}
      style={{ ...vars, ...style }}
      // A press on plain text keeps focus in the field the card describes.
      onMouseDown={(e) => {
        if (!(e.target as Element).closest('button, input, [tabindex]')) e.preventDefault();
      }}
      {...rest}
    >
      {children}
    </PopoverPanel>
  );
});
