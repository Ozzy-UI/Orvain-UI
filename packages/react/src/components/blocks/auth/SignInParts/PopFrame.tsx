import { forwardRef, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useIsClient } from '../../../../internal/useIsClient';
import { clsx } from 'clsx';
import { Drawer } from '../../overlay/Drawer';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { usePhone, useShell, styles } from './shell';
import { Menu } from '../../../Menu';

export interface PopFrameProps {
  trigger: HTMLElement | null;
  anchor?: HTMLElement | null;
  width?: number;
  menu?: boolean;
  title: string;
  /** True while it plays its exit. */
  out: boolean;
  children: ReactNode;
  onScrimDown: () => void;
}

/** Where the card sits: under its anchor inside the block root (flipped above when it would leave the root), or, on a phone, a floating bottom Drawer contained in the block root. */
export const PopFrame = forwardRef<HTMLElement, PopFrameProps>(function PopFrame({ trigger, anchor, width, menu = false, title, out, children, onScrimDown }, ref) {
  const own = useRef<HTMLElement | null>(null);
  const { root } = useShell();
  const phone = usePhone();
  const client = useIsClient();
  const [pos, setPos] = useState<{ left: number; top: number; width: number; ox: number; flip: boolean } | null>(null);
  useIsomorphicLayoutEffect(() => {
    const a = anchor ?? trigger;
    if (phone || !a || !root) return;
    const r = a.getBoundingClientRect();
    const c = root.getBoundingClientRect();
    const w = Math.min(width ?? r.width, root.clientWidth);
    const rtl = getComputedStyle(root).direction === 'rtl';
    const mid = menu;
    let left = mid ? r.left - c.left + r.width / 2 - w / 2 : rtl ? r.right - c.left - w : r.left - c.left;
    left = Math.max(0, Math.min(left, root.clientWidth - w));
    const h = own.current?.offsetHeight ?? 0;
    const below = r.bottom - c.top + 6;
    const flip = mid && below + h > root.clientHeight + 24 && r.top - c.top - h - 6 >= 0;
    setPos({ left, top: flip ? r.top - c.top - h - 6 : below, width: w, ox: rtl ? w - 24 : 24, flip });
  }, [anchor, trigger, root, width, phone]);
  const style: CSSProperties | undefined = phone ? undefined : pos ? ({ left: pos.left, top: pos.top, width: pos.width, ['--au-ox' as string]: `${pos.ox}px`, ...(pos.flip ? { transformOrigin: '50% 100%' } : {}) } as CSSProperties) : { visibility: 'hidden' };
  // On a phone the ref is the Drawer: a press anywhere on the sheet (grabber, padding) is inside it.
  const setRef = (el: HTMLElement | null) => {
    own.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };
  if (phone) {
    if (!root || !client) return null;
    // The sheet is the real Drawer, shown inside the block root: its Scrim and the sheet fill that box.
    return createPortal(
      <Drawer
        ref={setRef}
        contained
        side="bottom"
        appearance="floating"
        handle
        showCloseButton={false}
        dismissOnBackdrop={false}
        open={!out}
        aria-label={title}
        className={styles.sheetDrawer}
        onOpenChange={(o) => { if (!o) onScrimDown(); }}
        onPointerDown={(e) => {
          if (!(e.target as HTMLElement).hasAttribute('data-scrim')) return;
          e.preventDefault();
          onScrimDown();
        }}
      >
        <div className={styles.sheet} role={menu ? 'menu' : undefined} aria-label={menu ? title : undefined}>
          <span className={styles.shT}>{title}</span>
          {children}
        </div>
      </Drawer>,
      root,
    );
  }
  const Card = menu ? Menu : 'div';
  const card = (
    <Card
      ref={setRef}
      className={clsx(styles.pop, !menu && styles.popCard, out && styles.popOut)} style={style} {...(menu ? { role: 'menu' } : {})} aria-label={menu ? title : undefined}>
      <span className={styles.grab} aria-hidden="true" />
      <span className={styles.shT}>{title}</span>
      {children}
    </Card>
  );
  // the card lives in the block root, which is the positioned box it was measured against
  if (root) return createPortal(card, root);
  return card;
});
