import { useIsClient } from '../../../../internal/useIsClient';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useNavbarEnv } from './context';
import { useLeave } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { popoverPosition } from '@orvain/utils';
import { clsx } from 'clsx';
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Drawer } from '../../overlay/Drawer';
import { Menu } from '../../../Menu';

export interface NavPopoverProps {
  open: boolean;
  trigger: HTMLElement | null;
  kind: 'menu' | 'dialog';
  label: string;
  width: number;
  className?: string | undefined;
  /** Which control takes focus when it opens. */
  focus?: 'first' | 'last';
  onClose: (restoreFocus: boolean) => void;
  /** An item (a `[role=menuitem]` or `[data-pi]` row) was activated. */
  onPick?: (item: HTMLElement) => void;
  children: ReactNode;
}

const itemsOf = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[role="menuitem"], [data-pi]')].filter((x) => x.offsetParent !== null);

/**
 * The account menu and the notifications: the shared 20px card with its caret, 8px
 * under the bar; on a phone a floating bottom Drawer contained in the block root.
 * Internal to the navbar blocks.
 */
export function NavPopover({ open, trigger, kind, label, width, className, focus = 'first', onClose, onPick, children }: NavPopoverProps) {
  const { root, fit } = useNavbarEnv();
  const { mounted, leaving } = useLeave(open, 170);
  const el = useRef<HTMLDivElement>(null);
  /** The phone sheet (a Drawer): a press or focus anywhere in it is not outside. */
  const sheetEl = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [pos, setPos] = useState({ left: 0, top: 0, origin: 0 });
  // A trigger inside the phone nav sheet opens a sheet too.
  const inRoot = !!trigger && !!root.current?.contains(trigger) && !trigger.closest('[data-nav-sheet]');
  const sheet = fit.sheet || !inRoot;

  useEffect(() => {
    if (!open || !trigger) return;
    trigger.setAttribute('aria-controls', id);
    return () => trigger.removeAttribute('aria-controls');
  }, [open, trigger, id]);

  useIsomorphicLayoutEffect(() => {
    if (!open || sheet || !trigger || !root.current) return;
    const bar = trigger.closest<HTMLElement>('[data-bar]');
    setPos(popoverPosition(root.current, bar, trigger, width));
  }, [open, sheet, trigger, root, width]);

  // Focus moves in on open; a click or focus elsewhere closes.
  useEffect(() => {
    if (!open || !el.current) return;
    const items = itemsOf(el.current);
    const f = focus === 'last' ? items[items.length - 1] : (items[0] ?? el.current.querySelector<HTMLElement>('button'));
    f?.focus({ preventScroll: true });
    const inside = (t: Node) => !!(el.current?.contains(t) || sheetEl.current?.contains(t) || trigger?.contains(t));
    const down = (e: PointerEvent) => {
      if (!inside(e.target as Node)) onClose(false);
    };
    const focusin = (e: FocusEvent) => {
      if (!inside(e.target as Node)) onClose(false);
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('focusin', focusin);
    return () => {
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('focusin', focusin);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const isClient = useIsClient();
  const host = root.current;
  if (!isClient) return null;
  if (!mounted) return null;
  if (sheet && !host) return null;

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const items = el.current ? itemsOf(el.current) : [];
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose(true);
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      (e.key === 'Home' ? items[0] : items[items.length - 1])?.focus();
    } else if (e.key === 'Tab' && kind !== 'dialog') {
      onClose(false);
    } else if (kind !== 'dialog' && e.key.length === 1 && /\S/.test(e.key)) {
      const k = e.key.toLowerCase();
      const from = items.slice(i + 1).concat(items.slice(0, i + 1));
      from.find((x) => (x.textContent ?? '').trim().toLowerCase().startsWith(k))?.focus();
    }
  };
  // The account menu is the Menu card; the notifications dialog keeps the panel card. On a phone
  // the Drawer is the card.
  const Card = kind === 'menu' && !sheet ? Menu : 'div';
  const card = (
    <Card
      ref={el}
      id={id}
      {...(sheet ? {} : { role: kind === 'dialog' ? 'dialog' : 'none' })}
      aria-label={kind === 'dialog' && !sheet ? label : undefined}
      className={clsx(styles.pop, kind !== 'menu' && !sheet && styles.popCard, styles.cr, sheet && styles.sheet, leaving && styles.out, className)}
      style={sheet ? undefined : ({ left: pos.left, top: pos.top, width, '--ox': `${pos.origin}px` } as CSSProperties)}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        const it = (e.target as Element).closest<HTMLElement>('[role="menuitem"], [data-pi]');
        if (it) onPick?.(it);
      }}
    >
      {children}
    </Card>
  );
  if (!sheet) return card;
  // The phone sheet is the real Drawer, shown inside the block root: its Scrim and the sheet fill that box.
  return createPortal(
    <Drawer
      ref={sheetEl}
      contained
      side="bottom"
      appearance="floating"
      handle
      showCloseButton={false}
      dismissOnBackdrop={false}
      open={!leaving}
      aria-label={label}
      className={styles.sheetDrawer}
      onOpenChange={(o) => { if (!o) onClose(true); }}
      onPointerDown={(e) => {
        if (!(e.target as HTMLElement).hasAttribute('data-scrim')) return;
        e.preventDefault();
        onClose(true);
      }}
    >
      {card}
    </Drawer>,
    host!,
  );
}
