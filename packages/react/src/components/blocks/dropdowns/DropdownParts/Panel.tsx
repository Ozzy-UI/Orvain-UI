import {
  forwardRef,
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { observeNarrow } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { Scrim } from '../../../Scrim';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';

/** The panel card (a bottom sheet in a narrow block), with its scrim. */
export interface PanelProps {
  leaving: boolean;
  /** Width of the card on a wide block. Default: the width of what it hangs from. */
  width?: number | string;
  /** @deprecated The card no longer grows from a point (it fades and rises 4px). Kept so callers still compile. */
  origin?: number;
  sheetTitle?: string;
  role?: string;
  label?: string;
  labelledBy?: string;
  className?: string;
  /** The card of a menu of rows: the panel has no role of its own (the list inside it has). */
  menu?: boolean;
  /**
   * Place the card with `useFloating` on a wide block (top layer, flips, shifts, never clipped by a
   * parent). A block narrower than 560px keeps the bottom sheet. Off by default: a host that places the card itself (breadcrumb menus) keeps its own CSS.
   * Default `false`.
   */
  floating?: boolean;
  /** Extra classes for the scrim. */
  scrimClassName?: string;
  onScrim: () => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  onPointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  children: ReactNode;
}

export const Panel = forwardRef<HTMLDivElement, PanelProps>(
  (
    {
      leaving,
      width,
      sheetTitle,
      role,
      label,
      labelledBy,
      className,
      menu = false,
      floating = false,
      scrimClassName,
      onScrim,
      onKeyDown,
      onPointerDown,
      children,
    },
    ref,
  ) => {
    const el = useRef<HTMLDivElement | null>(null);
    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        el.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref],
    );
    // A block narrower than 560px draws the card as a bottom sheet inside it (position: absolute, set by CSS).
    const [sheet, setSheet] = useState(false);
    useIsomorphicLayoutEffect(() => {
      const root = el.current?.closest<HTMLElement>(`.${styles.root}`);
      if (!floating || !root) return undefined;
      return observeNarrow(root, 560, setSheet);
    }, [floating]);
    const placed = floating && !sheet;
    useFloating({
      open: placed,
      anchor: () => el.current?.parentElement ?? null,
      floating: el,
      offset: 8,
    });
    // Back in the sheet: drop the coordinates the floating placement left on the card.
    useIsomorphicLayoutEffect(() => {
      if (!placed && el.current) {
        el.current.style.removeProperty('left');
        el.current.style.removeProperty('top');
      }
    }, [placed]);

    const style = {
      ...(width != null ? { '--dd-w': typeof width === 'number' ? `${width}px` : width } : null),
    } as CSSProperties;
    return (
      <>
        <Scrim
          className={clsx(styles.scrim, scrimClassName)}
          onPointerDown={(e) => {
            e.preventDefault();
            onScrim();
          }}
        />
        {/* The panel only relays the keys and pointer presses of the widgets inside it (menu keys, focus kept on the combobox). */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
        <div
          ref={setRef}
          className={clsx(
            styles.panel,
            menu ? styles.panelMenu : styles.panelCard,
            placed ? floatingClass : !floating && styles.panelAbs,
            leaving && styles.panelOut,
            className,
          )}
          style={style}
          {...(role != null || menu ? { role: role ?? 'none' } : {})}
          aria-label={label}
          aria-labelledby={labelledBy}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
        >
          <span className={styles.grab} aria-hidden="true" />
          {sheetTitle ? (
            <div className={styles.sheetTitle} aria-hidden="true">
              {sheetTitle}
            </div>
          ) : null}
          {children}
        </div>
      </>
    );
  },
);
Panel.displayName = 'Panel';
