import {useEffect, useRef, useState, type ReactNode} from 'react';
import { useIsClient } from '../../../../internal/useIsClient';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { tableTypeahead } from '@orvain/utils';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { Menu, MenuSeparator } from '../../../Menu';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/tables/CompactRowsBlock/CompactRowsBlock.module.css';
const DWELL_600_MS = 600;

export interface CompactPopItem {
  key: string;
  /** What the item shows. */
  content: ReactNode;
  /** The text type-ahead matches against. */
  text: string;
  checked?: boolean;
  /** The gap between two groups of items (Menu's group space, no rule). */
  separator?: boolean;
}

export interface CompactPopoverProps {
  anchor: HTMLElement | null;
  label: string;
  heading: string;
  items: CompactPopItem[];
  onPick: (key: string) => void;
  /** `refocus` is false after a pick (the cell redraws and the caller moves focus). */
  onClose: (refocus: boolean) => void;
}

/**
 * The menu behind Assign and Set date (APG menu of radio items): Menu and
 * DropdownMenuItem as they are, placed under the pill by useFloating (it flips
 * above when the window has no room below). Up, Down, Home, End, type-ahead,
 * Escape returns focus. Internal to the compact rows blocks.
 */
export function CompactPopover({ anchor, label, heading, items, onPick, onClose }: CompactPopoverProps) {
  const client = useIsClient();
  const ref = useRef<HTMLDivElement | null>(null);
  const actionable = items.filter((i) => !i.separator);
  const [cur, setCur] = useState(() => Math.max(0, actionable.findIndex((i) => i.checked)));
  const typed = useRef({ text: '', t: 0 });
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useFloating({ open: client && mounted, anchor: () => anchor, floating: ref, offset: 6, align: 'start' });

  useEffect(() => {
    const els = ref.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]');
    els?.[cur]?.focus({ preventScroll: true });
  }, [cur, mounted]);

  useEffect(() => {
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !anchor?.contains(t)) onClose(false);
    };
    document.addEventListener('pointerdown', down, true);
    return () => document.removeEventListener('pointerdown', down, true);
  }, [anchor, onClose]);

  const key = (e: React.KeyboardEvent) => {
    const n = actionable.length;
    if (e.key === 'ArrowDown') setCur((cur + 1) % n);
    else if (e.key === 'ArrowUp') setCur((cur - 1 + n) % n);
    else if (e.key === 'Home') setCur(0);
    else if (e.key === 'End') setCur(n - 1);
    else if (e.key === 'Escape') {
      e.stopPropagation();
      e.preventDefault();
      onClose(true);
      return;
    } else if (e.key === 'Tab') {
      onClose(false);
      return;
    } else if (e.key.length === 1 && /\S/.test(e.key) && !e.ctrlKey && !e.metaKey) {
      const ty = typed.current;
      window.clearTimeout(ty.t);
      ty.text += e.key.toLowerCase();
      ty.t = window.setTimeout(() => { ty.text = ''; }, DWELL_600_MS);
      const k = tableTypeahead(actionable.map((i) => i.text), ty.text);
      if (k >= 0) setCur(k);
    } else return;
    e.preventDefault();
  };

  let idx = -1;
  if (!client) return null;
  return createPortal(
    <Menu ref={ref} aria-label={label} className={clsx(floatingClass, styles.pop)} onKeyDown={key}>
      <Text as="div" variant="caption" weight="medium" className={styles.popHead} aria-hidden="true">{heading}</Text>
      {items.map((it) => {
        if (it.separator) return <MenuSeparator key={it.key} />;
        idx += 1;
        const at = idx;
        return (
          <DropdownMenuItem
            key={it.key}
            selection="single"
            rowSize={44}
            checked={!!it.checked}
            label={it.content}
            tabIndex={at === cur ? 0 : -1}
            onPointerMove={() => at !== cur && setCur(at)}
            onClick={() => onPick(it.key)}
          />
        );
      })}
    </Menu>,
    document.body,
  );
}
