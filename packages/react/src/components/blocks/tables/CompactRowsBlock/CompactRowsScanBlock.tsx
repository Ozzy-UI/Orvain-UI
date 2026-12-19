import {useCallback, useEffect, useId, useMemo, useRef, useState} from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import { iconCheck, iconLink, iconTrash } from '@orvain/icons';
import {
  tableDayNumber,
  tableDeadlineTone,
  tableDeadlineWords,
  tableNextSort,
  tableShortDate,
  tableToggle,
  tableTri,
  tableVisible,
  type TableSelection,
  type TableSort,
  enDataTablesTb,
} from '@orvain/utils';
import { useCopyDone } from '../../../../internal/useCopyDone';
import { useMessages } from '../../../../internal/useMessages';
import { Badge } from '../../../Badge';
import { Checkbox } from '../../../Checkbox';
import { ListToast } from '../../lists/ListParts/ListToast';
import { TableEmpty } from '../TableParts/TableEmpty';
import { TableHeaderRow, type HeaderCol } from '../TableParts/TableHeaderRow';
import { TableSelectionBar } from '../TableParts/TableSelectionBar';
import { TableSkeleton } from '../TableParts/TableSkeleton';
import { TableBarButton } from '../TableParts/TableBarButton';
import { flipRows, rowTops } from '../TableParts/flipRows';
import { Text } from '../../../Text';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';
import styles from '@orvain/styles/components/blocks/tables/CompactRowsBlock/CompactRowsBlock.module.css';
import { CompactBlank } from './CompactBlank';
import { CompactTip } from './CompactTip';
import type { CompactProject, CompactRowsScanBlockProps } from './types';
import { VisuallyHidden } from '../../../VisuallyHidden';
const DONE_MS = 900;

const SORT_NAME = { name: 'data.tablesTb.crSortProject', due: 'data.tablesTb.crSortDeadline', owner: 'data.tablesTb.crSortOwner' } as const;
type SortKey = keyof typeof SORT_NAME;
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dueKey = (r: CompactProject) => (r.due ? tableDayNumber(r.due) : r.due === null ? 9e9 : 9e9 + 1);
const ownerKey = (r: CompactProject) => (r.owner ? r.owner.toLowerCase() : r.owner === null ? 'zzzz1' : 'zzzz2');

/**
 * Compact rows (no chrome): a table that rests as pure text. Boxes, hover
 * tint and actions only appear on the row you are on; a soft cursor slides
 * from row to row under the pointer or the arrow keys. The body is one tab
 * stop (APG grid rows): Up, Down, Home and End move the cursor, Space or
 * Enter selects, Shift with the arrows extends, Escape clears. A dot says what
 * matters in the deadline: red "Overdue" with the day count in its tooltip,
 * blue for this week, faint for later. Select anything and the ink bar rises
 * with Mark done, Share link and Delete (a toast with Undo).
 */
export function CompactRowsScanBlock({ rows, title, today: todayProp, loading = false, error = false, onRetry, className, ...events }: CompactRowsScanBlockProps) {
  const t = useMessages(enDataTablesTb);
  const uid = useId();
  const heading = title ?? t('data.tablesTb.crProjects');
  const plural = (n: number) => t(n === 1 ? 'data.tablesTb.crProjectOne' : 'data.tablesTb.crProjectMany', { count: n });
  const linkPlural = (n: number) => t(n === 1 ? 'data.tablesTb.crLinkOne' : 'data.tablesTb.crLinkMany', { count: n });
  const sortName = (k: string) => t(SORT_NAME[k as SortKey]);
  const today = todayProp ?? localToday();
  const [all, setAll] = useState<CompactProject[]>(rows);
  const [sort, setSort] = useState<TableSort | null>({ key: 'due', dir: 'asc' });
  const [sel, setSel] = useState<TableSelection>({ keys: new Set(), anchor: null });
  const [curId, setCurId] = useState<string | null>(null);
  const [kb, setKb] = useState(false);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [box, setBox] = useState({ y: 0, h: 48 });
  const [say, setSay] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const linkCopy = useCopyDone();
  const [toast, setToast] = useState<{ message: string; snapshot: CompactProject[]; gone: CompactProject[] } | null>(null);
  const rowRefs = useRef(new Map<string, HTMLDivElement>());
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const before = useRef<Map<string, number> | null>(null);
  const doneTimer = useRef<number | null>(null);

  const announce = useCallback((m: string) => setSay(m), []);
  const find = useMemo(() => ({ sort, text: () => '', sorts: { name: (r: CompactProject) => r.name.toLowerCase(), due: dueKey, owner: ownerKey } }), [sort]);
  const shown = useMemo(() => tableVisible(all, find), [all, find]);
  const keys = useMemo(() => shown.map((r) => r.id), [shown]);
  const curKey = curId && keys.includes(curId) ? curId : (keys[0] ?? null);
  const selected = shown.filter((r) => sel.keys.has(r.id));
  const n = selected.length;
  const tri = keys.length ? tableTri(keys, sel.keys) : false;
  const overdue = shown.filter((r) => r.due && tableDeadlineTone(r.due, today) === 'late').length;

  /* the cursor follows the current row */
  useIsomorphicLayoutEffect(() => {
    const measure = () => {
      const el = curKey ? rowRefs.current.get(curKey) : null;
      if (el) setBox({ y: el.offsetTop, h: el.offsetHeight });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [curKey, shown]);
  useEffect(() => {
    if (before.current && gridRef.current) flipRows(gridRef.current, before.current);
    before.current = null;
  }, [shown]);
  useEffect(() => () => { if (doneTimer.current) window.clearTimeout(doneTimer.current); }, []);

  const go = (id: string, focus: boolean) => {
    setCurId(id);
    if (focus) rowRefs.current.get(id)?.focus();
  };
  const select = (id: string, shift: boolean) => setSel((s) => tableToggle(s, keys, id, shift));
  const clear = (refocus = true) => {
    setSel({ keys: new Set(), anchor: null });
    announce(t('data.tablesTb.crSelectionCleared'));
    if (refocus && curKey) window.setTimeout(() => rowRefs.current.get(curKey)?.focus(), 0);
  };

  const onRowKey = (e: React.KeyboardEvent, id: string) => {
    const i = keys.indexOf(id);
    let j: number | null = null;
    if (e.key === 'ArrowDown') j = i + 1;
    else if (e.key === 'ArrowUp') j = i - 1;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = keys.length - 1;
    else if (e.key === 'PageDown') j = i + 5;
    else if (e.key === 'PageUp') j = i - 5;
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setKb(true);
      select(id, false);
      announce(t(sel.keys.has(id) ? 'data.tablesTb.crRowNotSelected' : 'data.tablesTb.crRowSelected', { name: shown[i]?.name ?? '' }));
      return;
    } else if (e.key === 'Escape') {
      if (sel.keys.size) {
        e.preventDefault();
        setKb(true);
        clear();
      }
      return;
    } else if ((e.key === 'a' || e.key === 'A') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      setKb(true);
      setSel({ keys: new Set(keys), anchor: null });
      return;
    }
    if (j == null) return;
    e.preventDefault();
    j = Math.max(0, Math.min(keys.length - 1, j));
    const to = keys[j] as string;
    setKb(true);
    if (e.shiftKey) setSel((s) => ({ keys: new Set([...s.keys, id, to]), anchor: s.anchor ?? id }));
    go(to, true);
  };

  const headSort = (key: string) => {
    if (gridRef.current) before.current = rowTops(gridRef.current);
    const next = tableNextSort(sort, key);
    setSort(next);
    announce(t('data.tablesTb.sortedBy', { name: sortName(key), dir: t(next.dir === 'asc' ? 'data.tablesTb.ascending' : 'data.tablesTb.descending') }));
  };

  const removeSel = () => {
    const gone = selected;
    const snapshot = all;
    setAll((a) => a.filter((r) => !sel.keys.has(r.id)));
    setSel({ keys: new Set(), anchor: null });
    setToast({ message: t('data.tablesTb.crDeletedLabel', { label: plural(gone.length) }), snapshot, gone });
    events.onDelete?.(gone);
  };
  const undo = () => {
    if (!toast) return;
    setAll(toast.snapshot);
    events.onRestore?.(toast.gone);
    setToast(null);
    announce(t('data.tablesTb.crRestored'));
  };
  const morph = (k: string, after?: () => void) => {
    setDone(k);
    if (doneTimer.current) window.clearTimeout(doneTimer.current);
    doneTimer.current = window.setTimeout(() => {
      setDone(null);
      after?.();
    }, DONE_MS);
  };

  const dueCell = (r: CompactProject) => {
    if (!r.due) return <CompactBlank value={r.due} what={t('data.tablesTb.crColDeadline')} />;
    const tone = tableDeadlineTone(r.due, today);
    const words = tableDeadlineWords(r.due, today);
    return (
      <CompactTip label={words}>
        <Badge appearance="soft" size="xs" pill intent={tone === 'late' ? 'error' : tone === 'soon' ? 'brand' : 'neutral'}>
          {tone === 'late' ? t('data.tablesTb.crOverdue') : tableShortDate(r.due)}
          <VisuallyHidden>, {words}</VisuallyHidden>
        </Badge>
      </CompactTip>
    );
  };

  const heads: HeaderCol[] = [
    { key: 'name', label: t('data.tablesTb.crColProject'), sort: true },
    { key: 'desc', label: t('data.tablesTb.crColDescription'), passive: true },
    { key: 'team', label: t('data.tablesTb.crColTeam'), passive: true },
    { key: 'due', label: t('data.tablesTb.crColDeadline'), sort: true },
    { key: 'owner', label: t('data.tablesTb.crColOwner'), sort: true },
  ];

  const cursorOn = kb ? focused : hover;
  const curRow = curKey ? shown.find((r) => r.id === curKey) : undefined;

  return (
    <div className={clsx(parts.root, className)}>
      <div className={clsx(parts.card, styles.colsScan, n > 0 && styles.hasSel)}>
        <div className={parts.hd}>
          <div className={parts.hdText}>
            <h4 className={parts.hdTitle} id={`${uid}-t`}>{heading}</h4>
            <p className={parts.hdLine}>
              {t('data.tablesTb.crProjectMany', { count: all.length })} · {t('data.tablesTb.crOverdueCount', { count: overdue })}{sort ? ` · ${t('data.tablesTb.crSortedByLine', { name: sortName(sort.key) })}` : ''}
            </p>
          </div>
        </div>
        <div className={parts.tbl}>
          <div
            ref={gridRef}
            className={parts.gx}
            role="grid"
            aria-multiselectable="true"
            aria-labelledby={`${uid}-t`}
            aria-busy={loading}
            aria-rowcount={shown.length + 1}
          >
            <TableHeaderRow
              className={clsx(styles.row, styles.headGut)}
              checkClassName={styles.gutBox as string}
              tabbable
              selectAllLabel={t('data.tablesTb.crSelectAll')}
              cols={heads}
              sort={sort}
              onSort={headSort}
              tri={tri}
              onToggleAll={() => setSel((s) => (keys.every((k) => s.keys.has(k)) ? { keys: new Set(), anchor: null } : { keys: new Set(keys), anchor: null }))}
            />
            {error ? (
              <TableEmpty tone="error" onRetry={onRetry} />
            ) : loading ? (
              <TableSkeleton cells={5} passiveAt={[1, 2]} />
            ) : shown.length === 0 ? (
              <TableEmpty />
            ) : (
            <div
              ref={bodyRef}
              className={styles.scanBody}
              role="rowgroup"
              onPointerLeave={() => setHover(false)}
              onPointerMove={(e) => {
                const row = (e.target as HTMLElement).closest<HTMLElement>('[data-row]');
                if (!row) return;
                setKb(false);
                setHover(true);
                if (row.dataset.row !== curKey) setCurId(row.dataset.row as string);
              }}
            >
              <div aria-hidden="true" className={clsx(styles.cursor, cursorOn && styles.cursorOn, kb && focused && styles.cursorKb, curRow && sel.keys.has(curRow.id) && styles.cursorSel)} style={{ transform: `translateY(${box.y}px)`, height: box.h }} />
              {shown.map((r) => {
                const on = sel.keys.has(r.id);
                return (
                  <div
                    key={r.id}
                    ref={(el) => {
                      if (el) rowRefs.current.set(r.id, el);
                      else rowRefs.current.delete(r.id);
                    }}
                    className={clsx(parts.gr, parts.grBody, styles.row, styles.scanRow)}
                    role="row"
                    data-row={r.id}
                    aria-selected={on}
                    tabIndex={r.id === curKey ? 0 : -1}
                    onFocus={() => {
                      setFocused(true);
                      setCurId(r.id);
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.parentElement?.contains(e.relatedTarget as Node | null)) setFocused(false);
                    }}
                    onKeyDown={(e) => onRowKey(e, r.id)}
                    onClick={(e) => {
                      setKb(false);
                      select(r.id, e.shiftKey);
                      go(r.id, true);
                    }}
                  >
                    <div className={clsx(parts.c, parts.cCb)} role="gridcell">
                      <span className={clsx(parts.cbs, styles.gutBox)} aria-hidden="true">
                        <Checkbox decorative size={18} brand checked={on} />
                      </span>
                    </div>
                    <div className={clsx(parts.c, styles.cName)} role="gridcell"><Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover className={styles.leadName}>{r.name}</Text></div>
                    <div className={clsx(parts.c, parts.passive, styles.mut)} role="gridcell"><Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover>{r.description}</Text></div>
                    <div className={clsx(parts.c, parts.passive, styles.mut, parts.num)} role="gridcell">{t('data.tablesTb.crPersonMany', { count: r.team })}</div>
                    <div className={clsx(parts.c, styles.cDue)} role="gridcell">{dueCell(r)}</div>
                    <div className={clsx(parts.c, styles.cOwn)} role="gridcell"><CompactBlank value={r.owner} what={t('data.tablesTb.crColOwner')} /></div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        </div>
        <div className={clsx(parts.slot, (n > 0 || toast) && parts.slotOn)} />
        <TableSelectionBar count={n} label={t('data.tablesTb.crSelectedProjects')} onClear={() => clear()}>
          <TableBarButton primary done={done === 'done'} icon={iconCheck} label={done === 'done' ? t('data.tablesTb.crDone') : t('data.tablesTb.crMarkDone')} onPress={() => {
            const list = selected;
            setAll((a) => a.map((r) => (sel.keys.has(r.id) ? { ...r, active: false } : r)));
            events.onMarkDone?.(list);
            announce(t('data.tablesTb.crMarkedDone', { label: plural(list.length) }));
            morph('done', () => clear());
          }} />
          <TableBarButton done={linkCopy.done} icon={linkCopy.done ? iconCheck : iconLink} label={linkCopy.done ? t('data.tablesTb.crCopied') : t('data.tablesTb.crShareLink')} onPress={() => {
            linkCopy.copy(selected.map((r) => `${window.location.href.split('#')[0]}#project-${r.id}`).join('\n'));
            events.onCopyLinks?.(selected);
            announce(t('data.tablesTb.crLinksCopied', { label: linkPlural(selected.length) }));
          }} />
          <TableBarButton icon={iconTrash} label={t('data.tablesTb.crDelete')} onPress={removeSel} />
        </TableSelectionBar>
        {toast && n === 0 ? <ListToast message={toast.message} undoable onUndo={undo} onDone={() => setToast(null)} /> : null}
        <VisuallyHidden live>{say}</VisuallyHidden>
      </div>
    </div>
  );
}
