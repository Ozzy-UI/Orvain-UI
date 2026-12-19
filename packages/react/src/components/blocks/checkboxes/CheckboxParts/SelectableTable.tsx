import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Divider } from '../../../Divider';
import { EmptyState } from '../../state/EmptyState';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { Badge } from '../../../Badge';
import { SegmentedControl } from '../../../SegmentedControl';
import { RollText } from '../../../RollText';
import { KeyValueList, KeyValueItem } from '../../../KeyValueList';
import { IconBase } from '../../../Icon/IconBase';
import { iconArchive, iconCheck, iconDownload, iconUndo, iconClose, type IconSource } from '@orvain/icons';
import {
  emptySelection,
  enCommon,
  enDataCheckboxes,
  formatMoney,
  pruneSelection,
  reducedMotion,
  ROLL_TEXT_MARK,
  rowsIn,
  rowsOut,
  selectionMark,
  sumRows,
  toggleAllRows,
  toggleRow,
  toggleRowGroup,
  type RowSelection,
  type TransactionRow,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { inertProps } from '../../../../internal/inert';
import { IconSquare } from './IconSquare';
import { Panel } from './Panel';
import { checkboxEvents, checkedProps, markProps, useAnnounce } from './useCheckboxes';
import { styles } from './styles';
import { LiveRegion } from '../../../LiveRegion';
import { Checkbox } from '../../../Checkbox';
import { IslandToast } from '../../alerts/ToastParts/IslandToast';
const UNDO_MS = 5000;

export type SelectableTableLook = 'refined' | 'bar' | 'total';

export interface SelectableTableGroup {
  key: string;
  /** "This week" */
  label: string;
  /** "Mar 9–15" */
  range: string;
}

export interface SelectableTableProps {
  look: SelectableTableLook;
  title: string;
  description?: string | undefined;
  rows: TransactionRow<IconSource>[];
  /** `total` look: the week groups the rows' `group` names. */
  groups?: SelectableTableGroup[] | undefined;
  locale?: string | undefined;
  onExport?: (rows: TransactionRow<IconSource>[]) => void;
  onArchive?: (rows: TransactionRow<IconSource>[]) => void;
  onReconcile?: (rows: TransactionRow<IconSource>[]) => void;
  className?: string | undefined;
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reducedMotion() ? 0 : ms));

/** The three selectable tables: one selection model (set, range anchor, visible rows), three looks. */
export function SelectableTable({ look, title, description, rows: initial, groups = [], locale = 'en-US', onExport, onArchive, onReconcile, className }: SelectableTableProps) {
  const t = useMessages(enCommon, enDataCheckboxes);
  const refined = look === 'refined';
  const bar = look === 'bar';
  const total = look === 'total';
  const [rows, setRows] = useState(initial);
  const [sel, setSel] = useState<RowSelection>(emptySelection);
  const [filter, setFilter] = useState('all');
  const [gone, setGone] = useState<string[]>([]);
  const [undo, setUndo] = useState<TransactionRow<IconSource>[] | null>(null);
  const [exported, setExported] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const { say, text: liveText } = useAnnounce();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(setTimeout(fn, ms));
  };

  const visible = rows.filter((r) => filter === 'all' || (filter === 'in' ? r.amount > 0 : r.amount < 0));
  const keys = visible.map((r) => r.key);
  const picked = rows.filter((r) => sel.keys.includes(r.key));
  const n = picked.length;
  const pick = (key: string, shift: boolean) => setSel((s) => toggleRow(s, keys, key, shift));
  const money = (a: number, signed = false) => formatMoney(a, signed, locale);

  const doExport = () => {
    if (!n) return;
    setExported(true);
    onExport?.(picked);
    say(t('data.checkboxes.exportedCount', { count: n }));
    later(() => setExported(false), bar ? 1600 : 1800);
  };
  const doArchive = async () => {
    if (!n) return;
    const ks = [...sel.keys];
    const out = rows.filter((r) => ks.includes(r.key));
    setGone(ks);
    await wait(240);
    setRows((rs) => rs.filter((r) => !ks.includes(r.key)));
    setSel(emptySelection());
    setGone([]);
    setUndo(out);
    onArchive?.(out);
    say(t('data.checkboxes.archivedCount', { count: out.length }));
    if (bar) later(() => setUndo(null), UNDO_MS);
  };
  const restore = () => {
    if (!undo) return;
    const order = initial.map((r) => r.key);
    setRows((rs) => [...rs, ...undo].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)));
    setSel({ keys: undo.map((r) => r.key), anchor: null });
    setUndo(null);
    say(t('data.checkboxes.restored'));
  };
  const reconcile = () => {
    if (!n) return;
    setDone((d) => [...new Set([...d, ...sel.keys])]);
    onReconcile?.(picked);
    setSel(emptySelection());
    say(t('data.checkboxes.reconciledCount', { count: n }));
  };
  const clear = () => {
    setSel(emptySelection());
    say(t('data.checkboxes.selectionCleared'));
  };
  const setFilterTo = (v: string) => {
    setFilter(v);
    const vis = rows.filter((r) => v === 'all' || (v === 'in' ? r.amount > 0 : r.amount < 0)).map((r) => r.key);
    setSel((s) => pruneSelection(s, vis));
  };

  const header = (
    <div className={styles.tblHd}>
      <div className={styles.tblHdTx}>
        <h4>{title}</h4>
        {refined ? (
          <p><RollText look="digits" sentence={t('data.checkboxes.selectedOf', { count: ROLL_TEXT_MARK, total: rows.length })} value={n} className={styles.roll} /></p>
        ) : description ? (
          <p>{description}</p>
        ) : null}
      </div>
      {refined ? (
        <div className={styles.tblAct}>
          <FlatButton
            variant="primary"
            intent="ink"
            size="sm"
            pill
            rightIcon={false} swapLeftIcon={<IconBase icon={iconDownload} size={14} />}
            done={exported}
            doneLabel={`${t('data.checkboxes.exported')} ${n}`}
            disabled={!n}
            onClick={doExport}
          >
            {t('data.checkboxes.export')}
          </FlatButton>
          <FlatButton variant="secondary" intent="neutral" size="sm" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconArchive} size={14} />} disabled={!n} onClick={doArchive}>
            {t('data.checkboxes.archive')}
          </FlatButton>
        </div>
      ) : null}
      {bar ? (
        <SegmentedControl
          size="2xs"
          pill
          fit="content"
          fullWidth={false}
          aria-label={t('data.checkboxes.filterLabel')}
          value={filter}
          onValueChange={(v) => setFilterTo(v)}
          items={[
            { value: 'all', label: t('data.checkboxes.filterAll') },
            { value: 'in', label: t('data.checkboxes.filterIn') },
            { value: 'out', label: t('data.checkboxes.filterOut') },
          ]}
        />
      ) : null}
    </div>
  );

  const allMark = selectionMark(sel, keys);
  const headRow = (
    <div className={clsx(styles.tr, styles.trTh, total && styles.trGrouped)}>
      <span className={styles.c}>
        <span
          className={styles.cbrow}
          {...checkedProps(allMark)}
          title={t('data.checkboxes.rangeHint')}
          aria-description={t('data.checkboxes.rangeHint')}
          aria-label={total ? t('data.checkboxes.selectEvery') : bar ? t('data.checkboxes.selectAllShown') : t('data.checkboxes.selectAllRows')}
          {...checkboxEvents(() => setSel((s) => toggleAllRows(s, keys)))}
        >
          <Checkbox decorative size={18} brand {...markProps(allMark)} className={styles.mark} />
          <span>{t('data.checkboxes.colTransaction')}</span>
        </span>
      </span>
      {!total ? <span className={clsx(styles.c, styles.hdate)}>{t('data.checkboxes.colDate')}</span> : null}
      <span className={clsx(styles.c, styles.cR, styles.hamt)}>{t('data.checkboxes.colAmount')}</span>
    </div>
  );

  const body = (r: TransactionRow<IconSource>) => {
    const on = sel.keys.includes(r.key);
    const signed = bar || total;
    const pos = signed && r.amount > 0;
    const date = r.date.replace(/, \d{4}$/, '');
    return (
      <div
        key={r.key}
        className={clsx(styles.tr, styles.trBody, total && styles.trGrouped, on && styles.trSel, gone.includes(r.key) && styles.trGone)}
        {...checkedProps(on)}
        aria-label={`${r.name}, ${money(r.amount, signed)}, ${total && r.category ? `${r.category}, ` : ''}${r.date}`}
        {...checkboxEvents((e) => pick(r.key, e.shiftKey))}
      >
        <span className={styles.c}>
          <span className={styles.cbrow}>
            <Checkbox decorative size={18} brand {...markProps(on)} className={styles.mark} />
            {total ? <IconSquare icon={r.icon} tone={r.tone} size="sm" /> : null}
            {total ? (
              <span className={styles.who}>
                <span className={styles.nm}>{r.name}</span>
                <span className={styles.whoSm}>
                  {r.category} · {date}
                  {done.includes(r.key) ? <Badge appearance="soft" intent="success" size="2xs" pill className={styles.dtPop} label={t('data.checkboxes.reconciled')} /> : null}
                </span>
              </span>
            ) : (
              <span className={styles.nm}>{r.name}</span>
            )}
          </span>
        </span>
        {!total ? <span className={clsx(styles.c, styles.cMut, styles.dateC)}>{r.date}</span> : null}
        <span className={clsx(styles.c, styles.cR, styles.num, styles.amt, pos && styles.pos)}>{money(r.amount, signed)}</span>
      </div>
    );
  };

  const tbody = total ? (
    groups.map((g) => {
      const gr = rows.filter((r) => r.group === g.key);
      const gk = gr.map((r) => r.key);
      return (
        <div key={g.key} style={{ display: 'contents' }}>
          <div className={styles.grp}>
            <span
              className={styles.cbrow}
              {...checkedProps(selectionMark(sel, gk))}
              aria-label={t('data.checkboxes.selectGroup', { name: g.label.toLowerCase(), range: g.range })}
              {...checkboxEvents(() => setSel((s) => toggleRowGroup(s, gk)))}
            >
              <Checkbox decorative size={18} brand {...markProps(selectionMark(sel, gk))} className={styles.mark} />
              <span className={styles.ovl}>{g.label} · {g.range}</span>
            </span>
            <span className={styles.grpSum}>{money(sumRows(gr), true)}</span>
          </div>
          {gr.map(body)}
        </div>
      );
    })
  ) : visible.length ? (
    visible.map(body)
  ) : (
    <EmptyState compact illustration="search-filled-floor" title={bar && rows.length ? t('data.checkboxes.nothingHere') : t('data.checkboxes.everythingArchived')} />
  );

  const sumIn = sumRows(rowsIn(picked));
  const sumOut = sumRows(rowsOut(picked));
  const sum = sumRows(picked);
  return (
    <Panel
      width={683}
      className={className}
      onKeyDown={(e) => {
        if (bar && e.key === 'Escape' && n) {
          e.preventDefault();
          clear();
        }
      }}
    >
      <LiveRegion role="status" message={liveText} />
      {header}
      <Divider className={styles.hr} />
      <div className={styles.tb}>
        {headRow}
        {tbody}
      </div>
      {refined && undo ? (
        <footer className={styles.ft}>
          <span className={styles.ftEnd}>
            {undo ? (
              <span className={styles.undo} key="undo">
                {t('data.checkboxes.archivedCount', { count: undo.length })}
                <FlatButton variant="secondary" intent="neutral" size="xs" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconUndo} size={14} />} onClick={restore}>
                  {t('data.checkboxes.undo')}
                </FlatButton>
              </span>
            ) : null}
          </span>
        </footer>
      ) : null}
      {total ? (
        <div className={styles.tot}>
          <KeyValueList className={styles.totLab} size="xl">
            <KeyValueItem label={t('data.checkboxes.selectedTotal')}>
              <span className={clsx(sum > 0 && styles.pos)}><RollText look="digits" value={money(sum, true)} className={styles.roll} /></span>
            </KeyValueItem>
          </KeyValueList>
          <div className={styles.totSplit}>
            <span>{t('data.checkboxes.totalIn')} <b>{money(sumIn)}</b></span>
            <span>{t('data.checkboxes.totalOut')} <b>{money(sumOut)}</b></span>
          </div>
          <div className={styles.totEnd}>
            <FlatButton variant="primary" intent="ink" size="sm" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconCheck} size={14} />} disabled={!n} onClick={reconcile}>
              {t('data.checkboxes.markReconciled')}
            </FlatButton>
          </div>
        </div>
      ) : null}
      {bar ? (
        <>
          <div className={clsx(styles.padSpace, (n > 0 || undo) && styles.padOn)} />
          <div className={clsx(styles.selbar, n > 0 && styles.selbarOn)} role="toolbar" aria-label={t('data.checkboxes.selectedRows')} {...inertProps(n === 0)}>
            <IconButton icon={iconClose} size={28} look="tertiary" surface="ink" shape="round" aria-label={t('data.checkboxes.clearSelection')} onClick={clear} />
            <span className={styles.selCnt}><RollText look="digits" sentence={t('data.checkboxes.selectedCount', { count: ROLL_TEXT_MARK })} value={n} className={styles.roll} /></span>
            <span className={styles.selSep} aria-hidden="true" />
            <FlatButton
              variant="primary"
              intent="inverseOnDark"
              size="xs"
              pill
              rightIcon={false} swapLeftIcon={<IconBase icon={iconDownload} size={14} />}
              done={exported}
              doneLabel={t('data.checkboxes.exported')}
              className={styles.selBtn}
              onClick={doExport}
            >
              <span className={styles.selLbl}>{t('data.checkboxes.export')}</span>
            </FlatButton>
            <FlatButton variant="tertiary" intent="inverseOnDark" size="xs" pill rightIcon={false} swapLeftIcon={<IconBase icon={iconArchive} size={14} />} className={styles.selBtn} onClick={doArchive}>
              <span className={styles.selLbl}>{t('data.checkboxes.archive')}</span>
            </FlatButton>
          </div>
          {undo && !n ? (
            <div className={styles.toastSlot} role="status">
              <IslandToast
                duration={UNDO_MS}
                title={t('data.checkboxes.archivedCount', { count: undo.length })}
                action={t('data.checkboxes.undo')}
                actionIcon={<IconBase icon={iconUndo} size={14} />}
                onAction={restore}
                dismissLabel={t('common.dismiss')}
                onDismiss={() => setUndo(null)}
              />
            </div>
          ) : null}
        </>
      ) : null}
    </Panel>
  );
}
