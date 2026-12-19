import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { createTypeahead, focusQuietly, keyToMove, moveIndex, type LinkAccess } from '@orvain/utils';
import { StatusIcon } from '../../../StatusIcon';
import { AccessSquare } from './AccessSquare';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useDismiss } from '../../../../internal/useDismiss';
import { usePresence } from '../../../../internal/usePresence';
import popStyles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';
import { styles } from './styles';

export interface ShareListboxRow {
  id: string;
  /** For type-ahead. */
  text: string;
  selected: boolean;
  /** The row's name. */
  title: string;
  /** What it means, in a muted second line. */
  meta?: string | undefined;
  /** An icon square before the text: the access setting it stands for. */
  access?: LinkAccess | undefined;
}

export interface ShareListboxProps {
  open: boolean;
  /** The row or chip the list hangs from; a press on it does not dismiss. */
  anchor: HTMLElement | null;
  label: string;
  rows: ShareListboxRow[];
  /** Default `bottom`. */
  side?: 'bottom' | 'top';
  align?: 'start' | 'end';
  /** A 220px list (roles) instead of the 320px one (who can open). */
  narrow?: boolean | undefined;
  /** Enter, Space or a click on a row; the list closes after it. */
  onPick: (id: string) => void;
  /** The list asks to close; `returnFocus` is true for Escape and a pick (focus goes back to the anchor). */
  onClose: (returnFocus: boolean) => void;
}

/**
 * A listbox hung from a row or a chip, owned by the card it opens from. APG
 * listbox: focus on the list, the active row named by aria-activedescendant
 * and marked by one soft highlight; arrows, Home, End and
 * type-ahead move, Enter and Space choose, Escape closes this layer only (the
 * card stays), Tab closes it. Placed with the shared floating engine, so it
 * flips and shifts to stay inside the window and is never clipped.
 */
export function ShareListbox({ open, anchor, label, rows, side = 'bottom', align = 'start', narrow, onPick, onClose }: ShareListboxProps) {
  const panel = useRef<HTMLDivElement | null>(null);
  const { present } = usePresence(open, panel);
  const anchorRef = useRef<HTMLElement | null>(anchor);
  anchorRef.current = anchor;
  useFloating({ open: present, anchor: anchorRef, floating: panel, side, align, offset: 6 });
  useDismiss({
    open,
    ignore: [panel, anchorRef],
    focusOut: true,
    onDismiss: (reason) => onClose(reason === 'escape'),
  });
  if (!present) return null;
  return (
    <div ref={panel} className={clsx(floatingClass, styles.lbPop, popStyles.cardMotion, narrow && styles.lbNarrow)} data-side={side}>
      <Rows label={label} rows={rows} onPick={onPick} onClose={onClose} />
    </div>
  );
}

function Rows({
  label,
  rows,
  onPick,
  onClose,
}: {
  label: string;
  rows: ShareListboxRow[];
  onPick: (id: string) => void;
  onClose: (returnFocus: boolean) => void;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(() => Math.max(0, rows.findIndex((r) => r.selected)));
  const typeahead = useMemo(() => createTypeahead(), []);
  const id = `lk-lb-${useId().replace(/:/g, '')}`;

  useEffect(() => {
    focusQuietly(box.current, { preventScroll: true });
  }, []);

  const go = (i: number) => setActive(Math.max(0, Math.min(rows.length - 1, i)));
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const move = keyToMove(e.key, 'vertical');
    if (move) {
      e.preventDefault();
      go(moveIndex(move, active, rows.length, () => false, false));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const row = rows[active];
      if (row) {
        onPick(row.id);
        onClose(true);
      }
    } else if (e.key === 'Tab') {
      onClose(false);
    } else if (!e.metaKey && !e.ctrlKey && !e.altKey) {
      const j = typeahead.handle(e.key, active, rows.length, (k) => rows[k]!.text, () => false);
      if (j != null && j >= 0) go(j);
    }
  };

  return (
    <div
      ref={box}
      id={id}
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={rows[active] ? `${id}-${rows[active]!.id}` : undefined}
      className={styles.lb}
      onKeyDown={onKeyDown}
      onPointerMove={(e) => {
        const row = (e.target as HTMLElement).closest<HTMLElement>('[role="option"]');
        if (row && Number(row.dataset.i) !== active) go(Number(row.dataset.i));
      }}
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).closest('[role="option"]')) e.preventDefault();
      }}
      onClick={(e) => {
        const row = (e.target as HTMLElement).closest<HTMLElement>('[role="option"]');
        if (!row) return;
        onPick(rows[Number(row.dataset.i)]!.id);
        onClose(true);
      }}
    >
      {rows.map((r, i) => (
        <div key={r.id} id={`${id}-${r.id}`} role="option" data-i={i} aria-selected={r.selected} className={clsx(styles.opt, i === active && styles.optAct)}>
          <span className={styles.optHead}>
            {r.access ? <AccessSquare access={r.access} /> : null}
            <span className={styles.optT}>
              <b>{r.title}</b>
              {r.meta ? <small>{r.meta}</small> : null}
            </span>
            {r.selected ? <StatusIcon status="done" label="" className={styles.optCk} aria-hidden="true" /> : null}
          </span>
        </div>
      ))}
    </div>
  );
}
