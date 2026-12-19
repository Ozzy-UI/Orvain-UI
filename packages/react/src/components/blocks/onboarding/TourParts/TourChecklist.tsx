import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent } from 'react';
import type { IconSource } from '@orvain/icons';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem } from '@orvain/utils';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { FlatButton } from '../../../FlatButton';
import { Menu } from '../../../Menu';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useDismiss } from '../../../../internal/useDismiss';
import { clsx } from 'clsx';
import { TourIcon, type TourTone } from './TourIcon';
import { tourParts } from './styles';

/** One row of the checklist menu: a step that asks you to do something, or the replay row. */
export interface TourChecklistItem {
  key: string;
  label: string | undefined;
  secondLine?: string | undefined;
  /** Ticked: done by hand. */
  done?: boolean;
  /** The row's icon, drawn as a TourIcon. */
  icon: IconSource;
  tone?: TourTone | undefined;
  onSelect: () => void;
}

export interface TourChecklistProps {
  /** The pill's label, the menu's title and its accessible name. */
  title: string;
  /** The count on the pill, after the label ("2/3"). */
  pillCount: string;
  /** The count in the menu's head ("2 of 3 done"). */
  headCount: string;
  /** The pill's accessible description (what the ring counts). */
  description: string;
  /** How much of the ring is filled, 0 to 100. */
  progress: number;
  items: readonly TourChecklistItem[];
  /** The last row: replay or start the tour. */
  replay: Omit<TourChecklistItem, 'key' | 'done' | 'tone'>;
  /** The menu opened (a running tour pauses). */
  onOpen?: () => void;
  /** Data attribute the family's engine reads on the pill and the menu (`data-tour-keep`). */
  keep?: boolean;
  /** Marks the pill as where focus returns when the tour ends (`data-return`). */
  returnHere?: boolean;
}

/**
 * The checklist dock of the hands-on tours: a pill with a progress ring that counts what you did, and the shared
 * Menu (DropdownMenuItem rows) above it, placed by useFloating, to jump to any step or replay. Opening it pauses
 * the tour; arrows, Home and End move through the rows; Escape or a press outside closes it. The pill is pinned
 * by the kit (`.dock`).
 */
export const TourChecklist = forwardRef<HTMLButtonElement | null, TourChecklistProps>(function TourChecklist(
  { title, pillCount, headCount, description, progress, items, replay, onOpen, keep = false, returnHere = false },
  ref,
) {
  const [open, setOpen] = useState(false);
  const pill = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(ref, () => pill.current, []);
  useFloating({
    open,
    anchor: pill,
    floating: menu,
    side: 'top',
    align: 'end',
    flip: true,
    shift: 'both',
    measure: (el) => {
      const gap = parseFloat(getComputedStyle(el).getPropertyValue('--tp-gap')) || 0;
      return { offset: gap, padding: gap };
    },
  });
  useEffect(() => {
    if (!open || !menu.current) return;
    setMenuRovingItem(menu.current);
    focusMenuItem(menu.current, 'first');
  }, [open]);
  useDismiss({
    open,
    ignore: [menu, pill],
    onDismiss: (reason) => {
      const had = menu.current?.contains(document.activeElement) ?? false;
      setOpen(false);
      if (reason === 'escape' && had) pill.current?.focus();
    },
  });
  const show = () => {
    onOpen?.();
    setOpen(true);
  };
  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!menu.current) return;
    if (handleMenuKeydown(e.nativeEvent, menu.current)) return;
    if (e.key === 'Tab') setOpen(false);
  };
  const pick = (row: Pick<TourChecklistItem, 'onSelect'>) => {
    setOpen(false);
    row.onSelect();
  };
  const keepAttr = keep ? { 'data-tour-keep': '' } : {};
  return (
    <>
      <FlatButton
        ref={pill}
        variant="secondary"
        intent="neutral"
        size="sm"
        pill
        rightIcon={false}
        progress={progress}
        className={tourParts.dock}
        {...keepAttr}
        {...(returnHere ? { 'data-return': '' } : {})}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-description={description}
        onClick={() => (open ? (setOpen(false), pill.current?.focus()) : show())}
        onKeyDown={(e) => {
          if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !open) {
            e.preventDefault();
            show();
          }
        }}
      >
        <span className={tourParts.lb}>{title}</span>
        <span className={tourParts.dockCn}>{pillCount}</span>
      </FlatButton>
      {open ? (
        <Menu ref={menu} aria-label={title} tabIndex={-1} className={clsx(floatingClass, tourParts.clist)} {...keepAttr} onKeyDown={onMenuKey}>
          <div className={tourParts.ch}>
            <b>{title}</b>
            <span className={tourParts.cnt}>{headCount}</span>
          </div>
          {items.map((row) => (
            <DropdownMenuItem
              showCheckbox={false}
              key={row.key}
              rowSize={44}
              label={row.label}
              secondLine={row.secondLine}
              leading={<TourIcon icon={row.icon} tone={row.tone} />}
              done={row.done ?? false}
              onClick={() => pick(row)}
            />
          ))}
          <DropdownMenuItem showCheckbox={false} rowSize={44} label={replay.label} secondLine={replay.secondLine} leading={<TourIcon icon={replay.icon} />} onClick={() => pick(replay)} />
        </Menu>
      ) : null}
    </>
  );
});
