import { forwardRef, useRef, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useIsClient } from '../../../../internal/useIsClient';
import { clsx } from 'clsx';
import { Drawer } from '../../overlay/Drawer';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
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
  const a = anchor ?? trigger;
  const rtl = !!root && typeof getComputedStyle !== 'undefined' && getComputedStyle(root).direction === 'rtl';
  const w = root ? Math.min(width ?? a?.getBoundingClientRect().width ?? root.clientWidth, root.clientWidth) : undefined;
  // under the anchor, kept inside the block root (a menu is centred and flips above when it would leave the root)
  useFloating({
    open: !phone && !!root && !!a,
    anchor: () => a,
    floating: own,
    offset: 6,
    align: menu ? 'center' : 'start',
    flip: menu,
    padding: 0,
    measure: () => (root ? { boundary: root } : {}),
  });
  const style: CSSProperties | undefined = phone ? undefined : ({ ...(w !== undefined ? { width: w, ['--au-ox' as string]: `${rtl && w ? w - 24 : 24}px` } : {}) } as CSSProperties);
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
      className={clsx(floatingClass, styles.pop, !menu && styles.popCard)} data-closing={out ? '' : undefined} style={style} {...(menu ? { role: 'menu' } : {})} aria-label={menu ? title : undefined}>
      <span className={styles.grab} aria-hidden="true" />
      <span className={styles.shT}>{title}</span>
      {children}
    </Card>
  );
  // the card lives in the block root, which is the positioned box it was measured against
  if (root) return createPortal(card, root);
  return card;
});
