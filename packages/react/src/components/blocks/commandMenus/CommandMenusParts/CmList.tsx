import { Fragment, useRef, type CSSProperties, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { CmBase, CmRow, CmState } from '@orvain/utils';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useScrollEdges } from '../../../../internal/useScrollEdges';
import { GlideHost } from '../../dropdowns/DropdownParts';
import { CommandMenuGroup } from '../../../CommandMenu/CommandMenuGroup';
import { CommandMenuList } from '../../../CommandMenu/CommandMenuList';
import type { CommandMenuItemProps } from '../../../CommandMenu/CommandMenuItem';
import { scrollFadeRootClass } from '../../../ScrollFade/fadeClass';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';

/** The props one option (a row) of a palette's listbox carries. */
export interface CmOptionProps {
  id: string;
  role: 'option';
  'aria-selected': boolean;
  'data-key': string;
  className: string;
  /** `--cm-i`: the row's index, which staggers its entrance. */
  style: CSSProperties;
  onPointerMove: () => void;
  onPointerDown: (e: React.PointerEvent) => void;
  onClick: (e: React.MouseEvent) => void;
}

/** The option props of row `i`: the pointer moves the active row, a click runs it. */
export function cmOption(
  ctrl: CmBase<never> | CmBase,
  lid: string,
  s: CmState,
  row: CmRow,
  i: number,
  base: string = styles.mi!,
  extra?: string,
  /** The row's own action, drawn inside it as `[data-own]` (an option can't hold a button); the keyboard reaches it with the palette's own key. */
  onOwn?: () => void,
): CmOptionProps {
  return {
    id: `${lid}-${row.k}`,
    role: 'option',
    'aria-selected': i === s.act,
    'data-key': row.k,
    className: clsx(base, i === s.act && styles.act, extra),
    style: { '--cm-i': i } as CSSProperties,
    onPointerMove: () => ctrl.setActive(i),
    onPointerDown: (e) => {
      if (!(e.target as HTMLElement).closest('button')) e.preventDefault();
    },
    onClick: (e) => {
      if ((e.target as HTMLElement).closest('[data-own]')) {
        onOwn?.();
        return;
      }
      ctrl.run(i);
    },
  };
}

/** The CommandMenuItem props of row `i` (the command option row): the pointer moves the active row, a click runs it.
 *  The list draws the sliding highlight, so the row keeps no fill of its own. */
export function cmItem(
  ctrl: CmBase<never> | CmBase,
  lid: string,
  s: CmState,
  row: CmRow,
  i: number,
  extra?: string,
  /** The row's own action, drawn inside it as `[data-own]`; the keyboard reaches it with the palette's own key. */
  onOwn?: () => void,
): Pick<CommandMenuItemProps, 'id' | 'active' | 'activeFill' | 'className' | 'style' | 'onPointerMove' | 'onPointerDown' | 'onClick'> & {
  'data-key': string;
} {
  const { role: _role, 'aria-selected': selected, ...rest } = cmOption(ctrl, lid, s, row, i, styles.mi, extra, onOwn);
  return { ...rest, active: selected, activeFill: false };
}

export interface CmListProps {
  rows: readonly CmRow[];
  lid: string;
  label: string;
  /** The active row (the model's `act`). */
  active: number;
  renderRow: (row: CmRow, i: number) => ReactNode;
  /** A grid of cells instead of a column of rows. */
  grid?: boolean;
  /** Draw the sliding highlight (default). Off, the rows tint themselves. */
  glide?: boolean;
  /** A class for one group, by its label. */
  groupClass?: (g: string) => string | undefined;
  /** The wrapper of one group, by its label (the rail, the resume card). */
  className?: string;
  /** Columns of a grid (sets `--cm-cols`). */
  cols?: number;
  /** Change it to have the highlight placed again (a row finished unfolding). */
  refresh?: number;
}

/** A listbox of rows in labelled groups with one highlight that slides to the active row. */
export function CmList({
  rows,
  lid,
  label,
  active,
  renderRow,
  grid = false,
  glide = true,
  groupClass,
  className,
  cols,
  refresh,
}: CmListProps) {
  const style = cols ? ({ '--cm-cols': cols } as CSSProperties) : undefined;
  // The scrolling list fades out at an edge while more rows sit past it (the
  // shared ScrollFade mask), so the last row is never hard-cut by the footer.
  const scroller = useRef<HTMLElement | null>(null);
  useIsomorphicLayoutEffect(() => {
    scroller.current = typeof document === 'undefined' ? null : document.getElementById(lid);
  });
  const edges = useScrollEdges(scroller, 'vertical', glide);
  const groups: { g: string; rows: { row: CmRow; i: number }[] }[] = [];
  rows.forEach((row, i) => {
    const last = groups[groups.length - 1];
    if (last && last.g === row.g) last.rows.push({ row, i });
    else groups.push({ g: row.g, rows: [{ row, i }] });
  });
  const content = groups.map((g, gi) => (
    <CommandMenuGroup
      key={g.g}
      labelId={`${lid}-g${gi}`}
      label={g.g}
      className={groupClass?.(g.g)}
      labelClassName={grid ? styles.lgLabel : undefined}
    >
      {g.rows.map(({ row, i }) => (
        <Fragment key={row.k}>{renderRow(row, i)}</Fragment>
      ))}
    </CommandMenuGroup>
  ));
  const cls = clsx(grid ? styles.lgrid : styles.lst, className);
  if (!glide && !grid)
    return (
      <CommandMenuList id={lid} aria-label={label} className={className} style={style}>
        {content}
      </CommandMenuList>
    );
  if (!glide)
    return (
      <div role="listbox" id={lid} aria-label={label} className={cls} style={style}>
        {content}
      </div>
    );
  return (
    <GlideHost
      data-r={refresh}
      role="listbox"
      id={lid}
      aria-label={label}
      className={clsx(cls, scrollFadeRootClass)}
      style={style}
      data-fade-start={edges.start || undefined}
      data-fade-end={edges.end || undefined}
      itemSelector='[role="option"]'
      activeKey={rows[active]?.k ?? null}
      scroll
    >
      {content}
    </GlideHost>
  );
}
