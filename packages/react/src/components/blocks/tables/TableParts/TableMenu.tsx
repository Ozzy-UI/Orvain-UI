import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { useIsClient } from '../../../../internal/useIsClient';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { IconBase } from '../../../Icon/IconBase';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { Menu, MenuSeparator } from '../../../Menu';
import type { TableMenuItem } from './types';
import styles from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

/**
 * A menu button's popup (APG menu): the shared Menu card with DropdownMenuItem rows, placed under its
 * button by `useFloating` (it flips above and shifts when there is no room). Arrow keys move, Home/End jump,
 * Enter/Space pick, Escape or Tab close and give focus back. Groups are split by the Menu's group gap
 * (an item with `separator`). Internal to the table blocks.
 */
export interface TableMenuProps {
  anchor: HTMLElement | null;
  items: TableMenuItem[];
  label: string;
  /** Which edge of the button the menu lines up with. Default `end`. */
  align?: 'start' | 'end';
  onPick: (key: string) => void;
  onClose: () => void;
}

export function TableMenu({ anchor, items, label, align = 'end', onPick, onClose }: TableMenuProps) {
  const client = useIsClient();
  const ref = useRef<HTMLDivElement | null>(null);
  const actionable = items.filter((i) => !i.separator);
  const [cur, setCur] = useState(() => Math.max(0, actionable.findIndex((i) => i.checked)));

  useFloating({ open: client && !!anchor, anchor: () => anchor, floating: ref, side: 'bottom', align, offset: 6, flip: true, shift: true });

  useEffect(() => {
    const els = ref.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]');
    els?.[cur]?.focus();
  }, [cur, client]);

  useEffect(() => {
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!ref.current?.contains(t) && !anchor?.contains(t)) onClose();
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
    else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.stopPropagation();
      e.preventDefault();
      onClose();
      anchor?.focus();
      return;
    } else return;
    e.preventDefault();
  };

  const radio = items.some((i) => i.checked !== undefined);
  let idx = -1;
  if (!client) return null;
  return createPortal(
    <Menu ref={ref} aria-label={label} className={clsx(floatingClass, styles.menu)} onKeyDown={key}>
      {items.map((it) => {
        if (it.separator) return <MenuSeparator key={it.key} />;
        idx += 1;
        const at = idx;
        return (
          <DropdownMenuItem
            key={it.key}
            label={it.label}
            {...(radio ? { selection: 'single' as const, checked: !!it.checked } : {})}
            showCheckbox={false}
            showLeading={!!it.icon}
            {...(it.icon ? { leading: <IconBase icon={it.icon} size={16} /> } : {})}
            {...(it.danger ? { application: 'error' as const } : {})}
            tabIndex={at === cur ? 0 : -1}
            onClick={() => {
              onPick(it.key);
              onClose();
              anchor?.focus();
            }}
          />
        );
      })}
    </Menu>,
    document.body,
  );
}
