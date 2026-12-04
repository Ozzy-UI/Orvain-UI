 
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import { Menu } from '../../../Menu';
import { keepInView, useDismiss, useGlide, usePresence } from './hooks';

const ITEMS = '[role^="menuitem"], [role="option"]';

export interface PopMenuProps {
  open: boolean;
  /** Close; `restore` puts focus back on the trigger (Escape, a pick). */
  onClose: (restore: boolean) => void;
  /** The element that holds the trigger and the card (`position: relative`). */
  anchor: HTMLElement | null;
  trigger: HTMLElement | null;
  label: string;
  /** `menu` (default), `listbox` or `dialog`. */
  role?: 'menu' | 'listbox' | 'dialog' | undefined;
  /** Opens above the trigger (default) or below. */
  below?: boolean | undefined;
  /** Aligns the card's right edge to the trigger. */
  alignEnd?: boolean | undefined;
  /** Spans the whole block instead of a fixed width (a narrow block). */
  dock?: boolean | undefined;
  className?: string | undefined;
  header?: ReactNode | undefined;
  footer?: ReactNode | undefined;
  /** Rows are drawn by the caller inside; the sliding highlight follows hover and focus. */
  children: ReactNode;
  /** Focus a row on open (default). A dialog sets false and manages focus itself. */
  focusRows?: boolean | undefined;
  /** The row that is current when the card opens, by `data-k`. */
  current?: string | undefined;
  /** `x`: rows sit in a line and move with Left / Right. */
  axis?: 'x' | undefined;
}

/**
 * The popover card of the text-area blocks, drawn on the Menu surface: a list with a gliding highlight and
 * the APG menu keys (arrows, Home, End, type-ahead, Escape, Tab). It hangs inside the
 * block, never fixed to the window, and keeps mounted for its exit animation.
 */
export function PopMenu({ open, onClose, anchor, trigger, label, role = 'menu', below = false, alignEnd = false, dock = false, className, header, footer, children, focusRows = true, current, axis }: PopMenuProps) {
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const { mounted, leaving } = usePresence(open);
  const [active, setActive] = useState<string | null>(null);
  const type = useRef({ buf: '', t: 0 as unknown as ReturnType<typeof setTimeout> });
  const glide = useGlide(list, active, [mounted, open]);
  useDismiss(open, [anchor], () => onClose(false));

  const rows = () => [...(list.current?.querySelectorAll<HTMLElement>(ITEMS) ?? [])].filter((x) => x.getAttribute('aria-disabled') !== 'true');
  const focusRow = (el: HTMLElement | undefined) => {
    if (!el) return;
    rows().forEach((x) => {
      x.tabIndex = -1;
    });
    el.tabIndex = 0;
    el.focus({ preventScroll: true });
    setActive(el.dataset.k ?? null);
    keepInView(list.current, el);
  };

  useIsomorphicLayoutEffect(() => {
    if (!open || !mounted) return;
    const rs = rows();
    rs.forEach((x) => {
      x.tabIndex = -1;
    });
    const sel = rs.find((x) => x.getAttribute('aria-checked') === 'true' || x.getAttribute('aria-selected') === 'true') ?? rs.find((x) => x.dataset.k === current) ?? rs[0];
    if (focusRows) focusRow(sel);
    else if (role === 'dialog') panel.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    else setActive(sel?.dataset.k ?? null);
  }, [open, mounted]);

  useEffect(() => {
    if (!open) setActive(null);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const L = rows();
    const i = L.indexOf(document.activeElement as HTMLElement);
    const horizontal = axis === 'x';
    const next = horizontal ? 'ArrowRight' : 'ArrowDown';
    const prev = horizontal ? 'ArrowLeft' : 'ArrowUp';
    if (e.key === next || e.key === prev) {
      e.preventDefault();
      focusRow(L[(i + (e.key === next ? 1 : -1) + L.length) % L.length]);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      focusRow(L[e.key === 'Home' ? 0 : L.length - 1]);
    } else if ((e.key === 'Enter' || e.key === ' ') && i >= 0 && L[i]!.tagName !== 'BUTTON') {
      e.preventDefault();
      L[i]!.click();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose(true);
      trigger?.focus({ preventScroll: true });
    } else if (e.key === 'Tab') onClose(false);
    else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && role !== 'dialog') {
      clearTimeout(type.current.t);
      type.current.buf += e.key.toLowerCase();
      type.current.t = setTimeout(() => {
        type.current.buf = '';
      }, 600);
      const from = type.current.buf.length > 1 ? i : i + 1;
      const hit = [...L.slice(from), ...L.slice(0, from)].find((x) => (x.dataset.label ?? x.textContent ?? '').trim().toLowerCase().startsWith(type.current.buf));
      if (hit) focusRow(hit);
    }
  };

  if (!mounted) return null;
  return (
    <Menu
      ref={panel}
      flush
      className={clsx(styles.pop, below ? styles.popBelow : styles.popAbove, alignEnd && styles.popEnd, dock && styles.popDock, leaving && styles.popOut, className)}
      role={role === 'dialog' ? 'dialog' : 'presentation'}
      aria-label={role === 'dialog' ? label : undefined}
      onKeyDown={onKeyDown}
    >
      {header}
      <div
        ref={list}
        className={clsx(styles.lst, axis === 'x' && styles.lstRow)}
        role={role === 'dialog' ? undefined : role}
        aria-label={role === 'dialog' ? undefined : label}
        onPointerOver={(e) => {
          const el = (e.target as HTMLElement).closest<HTMLElement>(ITEMS);
          if (el) setActive(el.dataset.k ?? null);
        }}
        onPointerLeave={() => setActive(list.current?.contains(document.activeElement) ? ((document.activeElement as HTMLElement).dataset.k ?? null) : null)}
      >
        <span className={clsx(styles.glide, glide.on && styles.glideOn, glide.still && styles.glideStill)} style={{ width: glide.w, height: glide.h, transform: `translate(${glide.x}px, ${glide.y}px)` }} aria-hidden="true" />
        {children}
      </div>
      {footer}
    </Menu>
  );
}
