import { useIsClient } from '../../../../internal/useIsClient';
import { useDismiss } from '../../../../internal/useDismiss';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useNavbarEnv } from './context';
import { NAV_MS, useLeave } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { createTypeahead, focusQuietly, keyToMove, moveIndex } from '@orvain/utils';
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
  const { mounted, leaving } = useLeave(open, NAV_MS.popover);
  const el = useRef<HTMLDivElement>(null);
  /** The phone sheet (a Drawer): a press or focus anywhere in it is not outside. */
  const sheetEl = useRef<HTMLDialogElement>(null);
  const id = useId();
  const triggerRef = useRef<HTMLElement | null>(trigger);
  triggerRef.current = trigger;
  const [typeahead] = useState(() => createTypeahead());
  // A trigger inside the phone nav sheet opens a sheet too.
  const inRoot = !!trigger && !!root.current?.contains(trigger) && !trigger.closest('[data-nav-sheet]');
  const sheet = fit.sheet || !inRoot;

  useEffect(() => {
    if (!open || !trigger) return;
    trigger.setAttribute('aria-controls', id);
    return () => trigger.removeAttribute('aria-controls');
  }, [open, trigger, id]);

  const isClient = useIsClient();
  // Right-aligned 8px under the bar, inside the block; the caret follows the trigger.
  const layout = useFloating({
    open: !sheet && mounted && isClient,
    anchor: () => {
      const t = triggerRef.current;
      if (!t) return null;
      const bar = t.closest<HTMLElement>('[data-bar]');
      return {
        contextElement: t,
        getBoundingClientRect: () => {
          const r = t.getBoundingClientRect();
          const bottom = Math.max(r.bottom, bar?.getBoundingClientRect().bottom ?? 0);
          return { left: r.left, top: r.top, width: r.width, height: bottom - r.top };
        },
      };
    },
    floating: el,
    side: 'bottom',
    align: 'end',
    offset: 8,
    flip: false,
    padding: 0,
    boundary: 'clippingAncestors',
    arrowInset: 20,
    updateOn: [isClient, trigger != null],
  });

  // Focus moves in on open; a press or focus elsewhere, or Escape, closes.
  useEffect(() => {
    if (!open || !el.current) return;
    const items = itemsOf(el.current);
    const f = focus === 'last' ? items[items.length - 1] : (items[0] ?? el.current.querySelector<HTMLElement>('button'));
    focusQuietly(f, { preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useDismiss({ open, onDismiss: (reason) => onClose(reason === 'escape'), ignore: [el, sheetEl, triggerRef], focusOut: true });

  const host = root.current;
  if (!isClient) return null;
  if (!mounted) return null;
  if (sheet && !host) return null;

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const items = el.current ? itemsOf(el.current) : [];
    const i = items.indexOf(document.activeElement as HTMLElement);
    const move = keyToMove(e.key, 'vertical');
    if (move) {
      e.preventDefault();
      items[moveIndex(move, i, items.length, () => false, true)]?.focus();
    } else if (e.key === 'Tab' && kind !== 'dialog') {
      onClose(false);
    } else if (kind !== 'dialog') {
      const hit = typeahead.handle(e.key, i, items.length, (n) => items[n]?.textContent ?? '', () => false);
      if (hit != null && hit >= 0) items[hit]?.focus();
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
      data-closing={leaving ? '' : undefined}
      className={clsx(!sheet && floatingClass, !sheet && styles.pop, kind !== 'menu' && !sheet && styles.popCard, styles.cr, sheet && styles.sheet, leaving && styles.out, className)}
      style={sheet ? undefined : ({ width, '--ox': layout?.arrow != null ? `${layout.arrow}px` : undefined } as CSSProperties)}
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
