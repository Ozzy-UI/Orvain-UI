/* eslint-disable jsx-a11y/interactive-supports-focus -- APG grid: keys land on the roving stop and bubble to the grid */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { iconShare, iconTrash } from '@orvain/icons';
import {
  tableDayNumber,
  tableFormatDate,
  tableNextSort,
  tablePrune,
  tableTabCounts,
  tableToggle,
  tableToggleAll,
  tableTri,
  tableVisible,
  type TableSelection,
  type TableSort,
  enDataTablesTb,
  prefersReducedMotion,
} from '@orvain/utils';
import { useCopyDone } from '../../../../internal/useCopyDone';
import { useMessages } from '../../../../internal/useMessages';
import { IconButton } from '../../../IconButton';
import { ListToast } from '../../lists/ListParts/ListToast';
import { TableBarButton } from '../TableParts/TableBarButton';
import { TableCheck } from '../TableParts/TableCheck';
import { TableHeaderRow, type HeaderCol } from '../TableParts/TableHeaderRow';
import { TableEmpty } from '../TableParts/TableEmpty';
import { TableMenu } from '../TableParts/TableMenu';
import { TableSelectionBar } from '../TableParts/TableSelectionBar';
import { TableSkeleton } from '../TableParts/TableSkeleton';
import { TableToolbar } from '../TableParts/TableToolbar';
import { flipRows, rowTops } from '../TableParts/flipRows';
import { Text } from '../../../Text';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';
import styles from '@orvain/styles/components/blocks/tables/CompactRowsBlock/CompactRowsBlock.module.css';
import { CompactBlank } from './CompactBlank';
import { CompactTip } from './CompactTip';
import { useRovingGrid } from './useRovingGrid';
import type { CompactProject, CompactRowsBlockProps, CompactTab } from './types';
import { VisuallyHidden } from '../../../VisuallyHidden';
const REFRESHING_MS = 1100;

const TABS: CompactTab[] = ['all', 'active', 'inactive'];
const TAB_LABEL = { all: 'data.tablesTb.crTabAll', active: 'data.tablesTb.crTabActive', inactive: 'data.tablesTb.crTabInactive' } as const;
const SORT_NAME = { name: 'data.tablesTb.crSortProject', due: 'data.tablesTb.crSortDeadline', owner: 'data.tablesTb.crSortOwner' } as const;
const SORT_ITEM = {
  'name-asc': 'data.tablesTb.crSortProjectAsc',
  'name-desc': 'data.tablesTb.crSortProjectDesc',
  'due-asc': 'data.tablesTb.crSortDeadlineAsc',
  'due-desc': 'data.tablesTb.crSortDeadlineDesc',
  'owner-asc': 'data.tablesTb.crSortOwnerAsc',
  'owner-desc': 'data.tablesTb.crSortOwnerDesc',
} as const;
type SortKey = keyof typeof SORT_NAME;
/** Blank values sort after every real one (none before not set). */
const dueKey = (r: CompactProject) => (r.due ? tableDayNumber(r.due) : r.due === null ? 9e9 : 9e9 + 1);
const ownerKey = (r: CompactProject) => (r.owner ? r.owner.toLowerCase() : r.owner === null ? 'zzzz1' : 'zzzz2');

/**
 * Compact rows (refined): the same 48px table with every control working.
 * Tabs with counts in a sliding capsule, a pill search that filters as you
 * type, headers that sort (aria-sort and an arrow that flips), "—" for none
 * and "Not set" for a gap, quiet row actions with delayed tooltips (Delete
 * folds the row and the footer offers Undo; Share copies the link and the
 * icon turns into a check), Shift-click ranges and a sticky header. The grid
 * is one tab stop with a roving focus (APG grid). On a phone each row is a
 * card and a row of sort chips replaces the header.
 */
export function CompactRowsBlock({ rows, title, defaultTab = 'all', loading: loadingProp = false, error = false, onRetry, className, ...events }: CompactRowsBlockProps) {
  const t = useMessages(enDataTablesTb);
  const uid = useId();
  const heading = title ?? t('data.tablesTb.crProjects');
  const sortName = (k: string) => t(SORT_NAME[k as SortKey]);
  const plural = (n: number) => t(n === 1 ? 'data.tablesTb.crProjectOne' : 'data.tablesTb.crProjectMany', { count: n });
  const dirWord = (dir: 'asc' | 'desc') => t(dir === 'asc' ? 'data.tablesTb.ascending' : 'data.tablesTb.descending');
  const [all, setAll] = useState<CompactProject[]>(rows);
  const [tab, setTab] = useState<string>(defaultTab);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<TableSort | null>({ key: 'due', dir: 'asc' });
  const [sel, setSel] = useState<TableSelection>({ keys: new Set(), anchor: null });
  const [say, setSay] = useState('');
  const [gone, setGone] = useState<{ list: CompactProject[]; at: number[]; label: string } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const sortAnchor = useRef<HTMLElement | null>(null);
  const [leaving, setLeaving] = useState<ReadonlySet<string>>(new Set());
  const [sharedId, setSharedId] = useState<string | null>(null);
  const shareCopy = useCopyDone();
  const shared = shareCopy.done ? sharedId : null;
  const [scrolled, setScrolled] = useState(false);
  const refreshTimer = useRef<number | null>(null);
  const before = useRef<Map<string, number> | null>(null);

  const announce = useCallback((m: string) => setSay(m), []);

  const find = useMemo(
    () => ({
      query,
      tab,
      sort,
      text: (r: CompactProject) => `${r.name} ${r.description} ${r.owner ?? ''}`,
      tabOf: (r: CompactProject) => (r.active ? 'active' : 'inactive'),
      sorts: { name: (r: CompactProject) => r.name.toLowerCase(), due: dueKey, owner: ownerKey },
    }),
    [query, tab, sort],
  );
  const shown = useMemo(() => tableVisible(all, find), [all, find]);
  const shownKeys = useMemo(() => shown.map((r) => r.id), [shown]);
  const counts = useMemo(() => tableTabCounts(all, TABS, (r) => (r.active ? 'active' : 'inactive')), [all]);
  const selected = all.filter((r) => sel.keys.has(r.id));
  const triAll = shownKeys.length ? tableTri(shownKeys, sel.keys) : false;

  useEffect(() => {
    setSel((s) => tablePrune(s, shownKeys));
  }, [shownKeys]);

  const toggle = (id: string, shift: boolean) => setSel((s) => tableToggle(s, shownKeys, id, shift));
  const toggleAll = () => setSel((s) => tableToggleAll(s, shownKeys));
  const grid = useRovingGrid({
    onToggle: toggle,
    onToggleAll: toggleAll,
    onSelectAll: () => {
      setSel({ keys: new Set(shownKeys), anchor: null });
      announce(t('data.tablesTb.crSelectedAnn', { label: plural(shownKeys.length) }));
    },
  });

  /* glide rows to their new place after a sort */
  useEffect(() => {
    if (before.current && grid.gridRef.current) flipRows(grid.gridRef.current, before.current);
    before.current = null;
  }, [shown, grid.gridRef]);

  const headSort = (key: string) => {
    if (grid.gridRef.current) before.current = rowTops(grid.gridRef.current);
    const next = tableNextSort(sort, key);
    setSort(next);
    announce(t('data.tablesTb.sortedBy', { name: sortName(key), dir: dirWord(next.dir) }));
  };

  useEffect(
    () => () => {
      if (refreshTimer.current) window.clearTimeout(refreshTimer.current);
    },
    [],
  );
  const loading = loadingProp || refreshing;
  const refresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    announce(t('data.tablesTb.crRefreshing'));
    refreshTimer.current = window.setTimeout(() => setRefreshing(false), REFRESHING_MS);
  };

  const remove = (ids: string[]) => {
    const list = all.filter((r) => ids.includes(r.id));
    const at = list.map((r) => all.indexOf(r));
    setLeaving(new Set(ids));
    const reduced = prefersReducedMotion();
    window.setTimeout(() => {
      setAll((a) => a.filter((r) => !ids.includes(r.id)));
      setLeaving(new Set());
      setSel((s) => ({ keys: new Set([...s.keys].filter((k) => !ids.includes(k))), anchor: null }));
      const label = list.length === 1 ? `“${list[0]?.name}”` : plural(list.length);
      setGone({ list, at, label });
      announce(t('data.tablesTb.crDeletedAnn', { label }));
      events.onDelete?.(list);
    }, reduced ? 0 : 200);
  };
  const undo = () => {
    if (!gone) return;
    const g = gone;
    setAll((a) => {
      const next = a.slice();
      g.list.forEach((r, i) => next.splice(Math.min(g.at[i] ?? next.length, next.length), 0, r));
      return next;
    });
    events.onRestore?.(g.list);
    setGone(null);
    announce(t('data.tablesTb.crRestoredLabel', { label: g.label }));
  };
  const share = (r: CompactProject) => {
    shareCopy.copy(`${window.location.href.split('#')[0]}#project-${r.id}`);
    events.onShare?.(r);
    setSharedId(r.id);
    announce(t('data.tablesTb.crLinkCopied'));
  };

  const sub = sel.keys.size
    ? t('data.tablesTb.crOfSelected', { count: sel.keys.size, total: all.length })
    : [plural(shown.length), query.trim() ? t('data.tablesTb.crMatching', { query: query.trim() }) : '']
        .filter(Boolean)
        .join(' ')
        .concat(sort ? ` · ${t('data.tablesTb.crSortedByLine', { name: sortName(sort.key) })}` : '');

  const heads: HeaderCol[] = [
    { key: 'name', label: t('data.tablesTb.crColProject'), sort: true },
    { key: 'desc', label: t('data.tablesTb.crColDescription'), passive: true },
    { key: 'team', label: t('data.tablesTb.crColTeam'), passive: true },
    { key: 'due', label: t('data.tablesTb.crColDeadline'), sort: true },
    { key: 'owner', label: t('data.tablesTb.crColOwner'), sort: true },
    { key: 'act', label: '', act: true },
  ];
  const sortItems = (Object.keys(SORT_ITEM) as (keyof typeof SORT_ITEM)[]).map((k) => ({ key: k, label: t(SORT_ITEM[k]), checked: !!sort && k === `${sort.key}-${sort.dir}` }));
  const pickSort = (k: string) => {
    const [key, dir] = k.split('-') as [string, 'asc' | 'desc'];
    if (grid.gridRef.current) before.current = rowTops(grid.gridRef.current);
    setSort({ key, dir });
    announce(t('data.tablesTb.sortedBy', { name: sortName(key), dir: dirWord(dir) }));
  };
  const tipFor = (id: string) => (shared === id ? t('data.tablesTb.crLinkCopied') : t('data.tablesTb.crCopyLink'));
  const barOn = selected.length > 0;

  return (
    <div className={clsx(parts.root, className)}>
      <div className={clsx(parts.card, styles.colsRefined)}>
        <TableToolbar
          title={heading}
          titleId={`${uid}-t`}
          line={sub}
          tabs={TABS.map((k) => ({ value: k, label: `${t(TAB_LABEL[k])} ${counts[k] ?? 0}` }))}
          tab={tab}
          onTabChange={setTab}
          searchLabel={t('data.tablesTb.crSearchProjects')}
          query={query}
          onQueryChange={setQuery}
          sortLabel={sort ? sortName(sort.key).replace(/^./, (c) => c.toUpperCase()) : t('data.tablesTb.crSortGroup')}
          sortOpen={sortOpen}
          onSort={(el) => {
            sortAnchor.current = el;
            setSortOpen(true);
          }}
          loading={loading}
          onRefresh={refresh}
          tri={triAll}
          onToggleAll={toggleAll}
          shown={shown.length}
          selectAllLabel={t('data.tablesTb.crSelectAllShown')}
        />
        <div className={parts.tbl}>
          <div
            ref={grid.gridRef}
            className={clsx(parts.gx, scrolled && parts.gxScrolled)}
            role="grid"
            aria-multiselectable="true"
            aria-busy={loading}
            aria-labelledby={`${uid}-t`}
            aria-rowcount={shown.length + 1}
            onKeyDown={grid.onKeyDown}
            onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 2)}
          >
            <TableHeaderRow selectAllLabel={t('data.tablesTb.crSelectAllShown')} cols={heads} sort={sort} onSort={headSort} tri={triAll} onToggleAll={toggleAll} />
            {error ? (
              <TableEmpty tone="error" onRetry={onRetry} />
            ) : loading ? (
              <TableSkeleton cells={6} passiveAt={[1, 2]} />
            ) : shown.length === 0 ? (
              <TableEmpty
                query={query}
                tab={tab}
                hasRows={all.length > 0}
                title={query ? t('data.tablesTb.crNoMatch', { query }) : undefined}
                hint={query ? t('data.tablesTb.crTrySearch') : undefined}
                onClearQuery={() => setQuery('')}
                onShowAll={() => setTab('all')}
              />
            ) : (
              shown.map((r) => {
                const on = sel.keys.has(r.id);
                const stop = (col: number) => ({ 'data-stop': '', tabIndex: -1, onFocus: () => grid.setCur({ row: r.id, col }) });
                return (
                  <div
                    key={r.id}
                    id={`project-${r.id}`}
                    className={clsx(parts.gr, parts.grBody, styles.row, grid.cur.row === r.id && parts.grCur, leaving.has(r.id) && parts.grGone)}
                    role="row"
                    data-row={r.id}
                    aria-selected={on}
                  >
                    <div className={clsx(parts.c, parts.cCb)} role="gridcell">
                      <TableCheck checked={on} label={t('data.tablesTb.crSelectRow', { name: r.name })} onToggle={(shift) => toggle(r.id, shift)} />
                    </div>
                    <div className={clsx(parts.c, parts.cStop, styles.cName)} role="rowheader" {...stop(1)}>
                      <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover className={styles.leadName}>{r.name}</Text>
                    </div>
                    <div className={clsx(parts.c, parts.passive, parts.cStop, styles.mut)} role="gridcell" {...stop(2)}>
                      <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover>{r.description}</Text>
                    </div>
                    <div className={clsx(parts.c, parts.passive, parts.cStop, styles.mut, parts.num)} role="gridcell" {...stop(3)}>
                      {t(r.team === 1 ? 'data.tablesTb.crPersonOne' : 'data.tablesTb.crPersonMany', { count: r.team })}
                    </div>
                    <div className={clsx(parts.c, parts.cStop, parts.num, styles.cDue)} role="gridcell" {...stop(4)}>
                      <CompactBlank value={r.due} what={t('data.tablesTb.crColDeadline')}>{(d) => <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover>{tableFormatDate(d)}</Text>}</CompactBlank>
                    </div>
                    <div className={clsx(parts.c, parts.cStop, styles.cOwn)} role="gridcell" {...stop(5)}>
                      <CompactBlank value={r.owner} what={t('data.tablesTb.crColOwner')} />
                    </div>
                    <div className={clsx(parts.c, parts.act, styles.cActs)} role="gridcell">
                      <span className={clsx(parts.qa, styles.qaRest)}>
                        <CompactTip label={t('data.tablesTb.crDelete')}>
                          <IconButton shape="round" icon={iconTrash} data-stop="" tabIndex={-1} aria-label={t('data.tablesTb.crDeleteRow', { name: r.name })} onClick={() => remove([r.id])} />
                        </CompactTip>
                        <CompactTip label={tipFor(r.id)}>
                          <IconButton data-stop="" tabIndex={-1} shape="round" icon={iconShare} done={shared === r.id} aria-label={t('data.tablesTb.crCopyLinkTo', { name: r.name })} onClick={() => share(r)} />
                        </CompactTip>
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
        <div className={styles.foot}>
          <span>{t('data.tablesTb.crShiftHint')}</span>
        </div>
        <div className={clsx(parts.slot, (barOn || gone) && parts.slotOn)} />
        <TableSelectionBar count={selected.length} label={t('data.tablesTb.crSelectedProjects')} onClear={() => setSel({ keys: new Set(), anchor: null })}>
          <TableBarButton icon={iconTrash} label={t('data.tablesTb.crDeleteCount', { count: selected.length })} onPress={() => remove(selected.map((r) => r.id))} />
        </TableSelectionBar>
        {gone && !barOn ? <ListToast message={t('data.tablesTb.crDeletedLabel', { label: gone.label })} undoable onUndo={undo} onDone={() => setGone(null)} /> : null}
        <VisuallyHidden live>{say}</VisuallyHidden>
      </div>
      {sortOpen ? <TableMenu anchor={sortAnchor.current} label={t('data.tablesTb.crSortGroup')} align="start" items={sortItems} onPick={pickSort} onClose={() => setSortOpen(false)} /> : null}
    </div>
  );
}
