import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { iconCalendar, iconCheck, iconUserAdd } from '@orvain/icons';
import {
  tableDayNumber,
  tableDeadlinePresets,
  tableFormatDate,
  tableNextSort,
  tableVisible,
  type TableSort,
  enDataTablesTb,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Avatar } from '../../../Avatar';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { SegmentedControl } from '../../../SegmentedControl';
import { SegmentedProgress } from '../../../SegmentedProgress';
import { TableEmpty } from '../TableParts/TableEmpty';
import { TableHeaderRow, type HeaderCol } from '../TableParts/TableHeaderRow';
import { TableSkeleton } from '../TableParts/TableSkeleton';
import { flipRows, rowTops } from '../TableParts/flipRows';
import { Text } from '../../../Text';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';
import styles from '@orvain/styles/components/blocks/tables/CompactRowsBlock/CompactRowsBlock.module.css';
import { CompactPopover, type CompactPopItem } from './CompactPopover';
import type { CompactProject, CompactRowsFillBlockProps } from './types';
import { VisuallyHidden } from '../../../VisuallyHidden';
const FRESH_MS = 1600;
const JUST_MS = 1300;

const SORT_NAME = { name: 'data.tablesTb.crSortProject', due: 'data.tablesTb.crSortDeadline', owner: 'data.tablesTb.crSortOwner' } as const;
type SortKey = keyof typeof SORT_NAME;
const localToday = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const dueKey = (r: CompactProject) => (r.due ? tableDayNumber(r.due) : r.due === null ? 9e9 : 9e9 + 1);
const ownerKey = (r: CompactProject) => (r.owner ? r.owner.toLowerCase() : r.owner === null ? 'zzzz1' : 'zzzz2');
const complete = (r: CompactProject) => r.owner !== undefined && r.due !== undefined;
const NONE = '__none';

/**
 * Compact rows (to-do): the blanks become the to-do list. A gap is a dashed
 * Assign or Set date pill that opens a menu in place; "—" stays as a decision
 * ("No owner"). The header counts what is complete in a meter, and the
 * capsule filters to Needs attention: a row that has just been filled flashes
 * green once and then leaves the filtered view. The menu flips above the pill
 * when there is no room below, and moves with Up, Down, Enter, type-ahead and
 * Escape (which returns focus).
 */
export function CompactRowsFillBlock({ rows, people, title, today: todayProp, loading = false, error = false, onRetry, className, ...events }: CompactRowsFillBlockProps) {
  const t = useMessages(enDataTablesTb);
  const uid = useId();
  const heading = title ?? t('data.tablesTb.crProjects');
  const today = todayProp ?? localToday();
  const [all, setAll] = useState<CompactProject[]>(rows);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState<TableSort | null>({ key: 'due', dir: 'asc' });
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());
  const [pop, setPop] = useState<{ id: string; kind: 'owner' | 'due' } | null>(null);
  const [just, setJust] = useState<string | null>(null);
  const [say, setSay] = useState('');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const before = useRef<Map<string, number> | null>(null);
  const focusAfter = useRef<{ id: string; kind: string } | null>(null);
  const timers = useRef<number[]>([]);

  const announce = useCallback((m: string) => setSay(m), []);
  const find = useMemo(
    () => ({
      tab: filter,
      sort,
      text: () => '',
      tabOf: (r: CompactProject) => (complete(r) && !fresh.has(r.id) ? 'done' : 'need'),
      sorts: { name: (r: CompactProject) => r.name.toLowerCase(), due: dueKey, owner: ownerKey },
    }),
    [filter, sort, fresh],
  );
  const shown = useMemo(() => tableVisible(all, { ...find, tab: filter === 'need' ? 'need' : 'all' }), [all, find, filter]);
  const doneCount = all.filter(complete).length;
  const full = all.length > 0 && doneCount === all.length;

  useEffect(() => {
    if (before.current && gridRef.current) flipRows(gridRef.current, before.current);
    before.current = null;
  }, [shown]);
  useEffect(() => {
    const f = focusAfter.current;
    if (!f) return;
    focusAfter.current = null;
    gridRef.current?.querySelector<HTMLElement>(`[data-row="${typeof CSS !== 'undefined' ? CSS.escape(f.id) : f.id}"] [data-pick="${f.kind}"]`)?.focus();
  });
  useEffect(() => () => timers.current.forEach((tm) => window.clearTimeout(tm)), []);

  const headSort = (key: string) => {
    if (gridRef.current) before.current = rowTops(gridRef.current);
    const next = tableNextSort(sort, key);
    setSort(next);
    announce(t('data.tablesTb.sortedBy', { name: t(SORT_NAME[key as SortKey]), dir: t(next.dir === 'asc' ? 'data.tablesTb.ascending' : 'data.tablesTb.descending') }));
  };

  const row = pop ? all.find((r) => r.id === pop.id) : undefined;
  const items: CompactPopItem[] = useMemo(() => {
    if (!pop || !row) return [];
    if (pop.kind === 'owner') {
      return [
        ...people.map((p) => ({
          key: p.name,
          text: p.name,
          checked: row.owner === p.name,
          content: (
            <>
              <Avatar variant="text" size={24} name={p.name} />
              <span className={styles.popOne}>{p.name}</span>
              <small>{p.role}</small>
            </>
          ),
        })),
        { key: 'sep', text: '', separator: true, content: null },
        { key: NONE, text: t('data.tablesTb.crNoOwner'), checked: row.owner === null, content: (<><Avatar variant="icon" size={24} aria-hidden="true" /><span className={styles.popOne}>{t('data.tablesTb.crNoOwner')}</span><small>{t('data.tablesTb.crShowsDash')}</small></>) },
      ];
    }
    return [
      ...tableDeadlinePresets(today).map((d) => ({
        key: d.iso,
        text: d.label,
        checked: row.due === d.iso,
        content: (<><span className={styles.popOne}>{d.label}</span><small>{tableFormatDate(d.iso)}</small></>),
      })),
      { key: 'sep', text: '', separator: true, content: null },
      { key: NONE, text: t('data.tablesTb.crNoDeadline'), checked: row.due === null, content: (<><span className={styles.popOne}>{t('data.tablesTb.crNoDeadline')}</span><small>{t('data.tablesTb.crShowsDash')}</small></>) },
    ];
  }, [pop, row, people, today, t]);

  const choose = (key: string) => {
    if (!pop || !row) return;
    const was = complete(row);
    const next: CompactProject = pop.kind === 'owner' ? { ...row, owner: key === NONE ? null : key } : { ...row, due: key === NONE ? null : key };
    setAll((a) => a.map((r) => (r.id === row.id ? next : r)));
    if (pop.kind === 'owner') events.onAssign?.(row, next.owner ?? null);
    else events.onSetDeadline?.(row, next.due ?? null);
    if (!was && complete(next)) {
      setFresh((f) => new Set(f).add(row.id));
      const tm = window.setTimeout(() => setFresh((f) => { const n = new Set(f); n.delete(row.id); return n; }), FRESH_MS);
      timers.current.push(tm);
    }
    focusAfter.current = { id: row.id, kind: pop.kind };
    setJust(`${row.id}:${pop.kind}`);
    const t2 = window.setTimeout(() => setJust(null), JUST_MS);
    timers.current.push(t2);
    const nowDone = all.filter((r) => (r.id === row.id ? complete(next) : complete(r))).length;
    announce(`${t('data.tablesTb.crAnnSet', { what: t(pop.kind === 'owner' ? 'data.tablesTb.crColOwner' : 'data.tablesTb.crColDeadline') })}. ${!was && complete(next) ? `${t('data.tablesTb.crAnnIsComplete', { name: row.name })}. ` : ''}${t('data.tablesTb.crAnnCount', { done: nowDone, total: all.length })}`);
    setPop(null);
  };

  const open = (r: CompactProject, kind: 'owner' | 'due', el: HTMLElement) => {
    if (pop && pop.id === r.id && pop.kind === kind) {
      setPop(null);
      return;
    }
    setAnchor(el);
    setPop({ id: r.id, kind });
  };
  const closePop = useCallback((refocus: boolean) => {
    setPop((p) => {
      if (p && refocus) focusAfter.current = { id: p.id, kind: p.kind };
      return null;
    });
  }, []);

  const ownerCell = (r: CompactProject) => {
    const expanded = pop?.id === r.id && pop.kind === 'owner';
    const common = { 'aria-haspopup': 'menu' as const, 'aria-expanded': expanded, 'data-pick': 'owner', onClick: (e: React.MouseEvent<HTMLButtonElement>) => open(r, 'owner', e.currentTarget) };
    if (r.owner === undefined) {
      return (
        <FlatButton variant="tertiary" intent="neutral" pill dashed size="3xs" rightIcon={false} swapLeftIcon={<IconBase icon={iconUserAdd} size={14} />} aria-label={t('data.tablesTb.crAssignOwnerFor', { name: r.name })} {...common}>
          {t('data.tablesTb.crAssign')}
        </FlatButton>
      );
    }
    if (r.owner === null) {
      return (
        <FlatButton pill variant="quiet" intent="neutral" size="sm" inherit iconMotion="reveal" leftIcon={false} chevron expanded={expanded} aria-label={t('data.tablesTb.crOwnerNone', { name: r.name })} {...common}>
          <span aria-hidden="true">—</span>
          <VisuallyHidden>{t('data.tablesTb.crNoOwner')}</VisuallyHidden>
        </FlatButton>
      );
    }
    return (
      <FlatButton pill variant="quiet" intent="neutral" size="sm" inherit iconMotion="reveal" chevron expanded={expanded} avatar={<Avatar variant="text" size={24} name={r.owner} />} aria-description={t('data.tablesTb.crOwnerIs', { owner: r.owner, name: r.name })} {...common}>
        <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover>{r.owner}</Text>
      </FlatButton>
    );
  };
  const dueCell = (r: CompactProject) => {
    const expanded = pop?.id === r.id && pop.kind === 'due';
    const common = { 'aria-haspopup': 'menu' as const, 'aria-expanded': expanded, 'data-pick': 'due', onClick: (e: React.MouseEvent<HTMLButtonElement>) => open(r, 'due', e.currentTarget) };
    if (r.due === undefined) {
      return (
        <FlatButton variant="tertiary" intent="neutral" pill dashed size="3xs" rightIcon={false} swapLeftIcon={<IconBase icon={iconCalendar} size={14} />} aria-description={t('data.tablesTb.crSetDeadlineFor', { name: r.name })} {...common}>
          {t('data.tablesTb.crSetDate')}
        </FlatButton>
      );
    }
    if (r.due === null) {
      return (
        <FlatButton className={styles.pickDue} pill variant="quiet" intent="neutral" size="sm" inherit iconMotion="reveal" leftIcon={false} chevron expanded={expanded} aria-label={t('data.tablesTb.crDeadlineNone', { name: r.name })} {...common}>
          <span aria-hidden="true">—</span>
          <VisuallyHidden>{t('data.tablesTb.crNoDeadline')}</VisuallyHidden>
        </FlatButton>
      );
    }
    return (
      <FlatButton className={styles.pickDue} pill variant="quiet" intent="neutral" size="sm" inherit iconMotion="reveal" leftIcon={false} chevron expanded={expanded} aria-label={t('data.tablesTb.crDeadlineIs', { date: tableFormatDate(r.due), name: r.name })} {...common}>
        <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" numeric truncate fullTextOnHover>{tableFormatDate(r.due)}</Text>
      </FlatButton>
    );
  };
  const statusOf = (r: CompactProject) => {
    if (complete(r)) return <span className={clsx(styles.stat, styles.statOk)}><IconBase icon={iconCheck} size={14} />{t('data.tablesTb.crComplete')}</span>;
    const noOwner = r.owner === undefined;
    const noDate = r.due === undefined;
    return <span className={styles.stat}>{t(noOwner && noDate ? 'data.tablesTb.crMissingBoth' : noOwner ? 'data.tablesTb.crMissingOwner' : 'data.tablesTb.crMissingDate')}</span>;
  };

  const [doneBefore = '', doneAfter = ''] = t('data.tablesTb.crCompleteCount', { done: '\u0001', total: all.length }).split('\u0001');
  const heads: HeaderCol[] = [
    { key: 'name', label: t('data.tablesTb.crColProject'), sort: true },
    { key: 'desc', label: t('data.tablesTb.crColDescription'), passive: true },
    { key: 'due', label: t('data.tablesTb.crColDeadline'), sort: true },
    { key: 'owner', label: t('data.tablesTb.crColOwner'), sort: true },
    { key: 'st', label: t('data.tablesTb.crColStatus'), end: true },
  ];

  return (
    <div className={clsx(parts.root, className)}>
      <div className={clsx(parts.card, styles.colsFill)}>
        <div className={parts.hd}>
          <div className={parts.hdText}>
            <h4 className={parts.hdTitle} id={`${uid}-t`}>{heading}</h4>
            <p className={parts.hdLine}>{t('data.tablesTb.crFillLine')}</p>
          </div>
          <div className={styles.act}>
            <span className={styles.cmp}>
              <span className={styles.meter}>
                <SegmentedProgress size="sm" intent={full ? 'success' : 'ink'} label={t('data.tablesTb.crCompleteCount', { done: doneCount, total: all.length })} segments={all.map((r, i) => ({ key: r.id, status: i < doneCount ? ('done' as const) : ('pending' as const) }))} />
              </span>
              <span>{doneBefore}<b>{doneCount}</b>{doneAfter}</span>
            </span>
            <span className={parts.seg}>
              <SegmentedControl size="2xs" pill fullWidth={false} aria-label={t('data.tablesTb.show')} value={filter} onValueChange={(v) => { setFilter(v); setFresh(new Set()); }} items={[{ value: 'all', label: t('data.tablesTb.crTabAll') }, { value: 'need', label: t('data.tablesTb.crNeedsAttention') }]} />
            </span>
          </div>
        </div>
        <div className={parts.tbl}>
          <div ref={gridRef} className={parts.gx} role="table" aria-labelledby={`${uid}-t`} aria-busy={loading} aria-rowcount={shown.length + 1}>
            <TableHeaderRow check={false} tabbable className={styles.row} cols={heads} sort={sort} onSort={headSort} />
            {error ? (
              <TableEmpty tone="error" onRetry={onRetry} />
            ) : loading ? (
              <TableSkeleton cells={4} passiveAt={[1]} check={false} tile={false} />
            ) : shown.length === 0 ? (
              <TableEmpty cell="cell" illustration={all.length === 0 ? 'inbox-filled-floor' : 'success-filled-floor'} title={all.length === 0 ? t('data.tablesTb.crNoneHere') : t('data.tablesTb.crFillEmpty')} hint="" />
            ) : (
              shown.map((r) => (
                <div key={r.id} className={clsx(parts.gr, parts.grBody, styles.row, styles.fillRow)} role="row" data-row={r.id}>
                  <div className={clsx(parts.c, styles.cName)} role="cell"><Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover className={styles.leadName}>{r.name}</Text></div>
                  <div className={clsx(parts.c, parts.passive, styles.mut)} role="cell"><Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover>{r.description}</Text></div>
                  <div className={clsx(parts.c, styles.cDue, just === `${r.id}:due` && styles.just)} role="cell">{dueCell(r)}</div>
                  <div className={clsx(parts.c, styles.cOwn, just === `${r.id}:owner` && styles.just)} role="cell">{ownerCell(r)}</div>
                  <div className={clsx(parts.c, parts.cEnd, styles.cStat)} role="cell">{statusOf(r)}</div>
                </div>
              ))
            )}
          </div>
        </div>
        <VisuallyHidden live>{say}</VisuallyHidden>
      </div>
      {pop && row ? (
        <CompactPopover anchor={anchor} label={t(pop.kind === 'owner' ? 'data.tablesTb.crPopOwnerFor' : 'data.tablesTb.crPopDeadlineFor', { name: row.name })} heading={t(pop.kind === 'owner' ? 'data.tablesTb.crPopAssign' : 'data.tablesTb.crPopSetDeadline')} items={items} onPick={choose} onClose={closePop} />
      ) : null}
    </div>
  );
}
