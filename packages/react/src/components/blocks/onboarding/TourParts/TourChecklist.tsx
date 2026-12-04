import { forwardRef, useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { DropdownMenuItem } from '../../../DropdownMenuItem';
import { Divider } from '../../../Divider';
import { FlatButton } from '../../../FlatButton';
import { tourParts } from './styles';

/** One row of the checklist menu: a step that asks you to do something, or the replay row. */
export interface TourChecklistItem {
  key: string;
  label: string | undefined;
  secondLine?: string | undefined;
  /** Ticked: done by hand. */
  done?: boolean;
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
  /** The last row, under the divider: replay or start the tour. */
  replay: Omit<TourChecklistItem, 'key' | 'done'>;
  /** The square before a step's label (the family's icon square). */
  leading: (item: TourChecklistItem) => ReactNode;
  /** The square before the replay row's label. */
  replayLeading: ReactNode;
  /** The menu opened (a running tour pauses). */
  onOpen?: () => void;
  /** The family's placement of the pill. */
  className?: string;
  /** The family's placement and surface of the menu. */
  menuClassName?: string;
  /** Data attributes the family's engine reads on the pill (and on the menu with `keep`). */
  keep?: boolean;
  /** Marks the pill as where focus returns when the tour ends (`data-return`). */
  returnHere?: boolean;
}

/**
 * The checklist dock of the hands-on tours: a pill with a progress ring that counts what you did, and a menu to
 * jump to any step or replay. Opening it pauses the tour; arrows, Home and End move through the rows; Escape
 * closes it and returns to the pill. Shared by the three tour families.
 */
export const TourChecklist = forwardRef<HTMLButtonElement | null, TourChecklistProps>(function TourChecklist(
  { title, pillCount, headCount, description, progress, items, replay, leading, replayLeading, onOpen, className, menuClassName, keep = false, returnHere = false },
  ref,
) {
  const [open, setOpen] = useState(false);
  const pill = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useImperativeHandle<HTMLButtonElement | null, HTMLButtonElement | null>(ref, () => pill.current, []);
  const close = (focus: boolean) => {
    setOpen(false);
    if (focus) pill.current?.focus();
  };
  const show = () => {
    onOpen?.();
    setOpen(true);
  };
  useEffect(() => {
    if (open) menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const el = e.target as Node;
      if (!menu.current?.contains(el) && !pill.current?.contains(el)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  const rowKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const rows = Array.from(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const j = rows.indexOf(e.currentTarget);
    let to: HTMLElement | undefined;
    if (e.key === 'ArrowDown') to = rows[(j + 1) % rows.length];
    else if (e.key === 'ArrowUp') to = rows[(j - 1 + rows.length) % rows.length];
    else if (e.key === 'Home') to = rows[0];
    else if (e.key === 'End') to = rows[rows.length - 1];
    else if (e.key === 'Escape') {
      e.preventDefault();
      close(true);
    } else if (e.key === 'Tab') close(false);
    if (to) {
      e.preventDefault();
      to.focus();
    }
  };
  const pick = (row: Pick<TourChecklistItem, 'onSelect'>) => {
    close(false);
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
        progressDuration={600}
        className={className}
        {...keepAttr}
        {...(returnHere ? { 'data-return': '' } : {})}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-description={description}
        onClick={() => (open ? close(true) : show())}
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
        <div ref={menu} className={clsx(tourParts.clist, menuClassName)} {...keepAttr} role="menu" aria-label={title}>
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
              leading={leading(row)}
              done={row.done ?? false}
              onKeyDown={rowKey}
              onClick={() => pick(row)}
            />
          ))}
          <Divider className={tourParts.msep} />
          <DropdownMenuItem showCheckbox={false} rowSize={44} label={replay.label} secondLine={replay.secondLine} leading={replayLeading} onKeyDown={rowKey} onClick={() => pick(replay)} />
        </div>
      ) : null}
    </>
  );
});
