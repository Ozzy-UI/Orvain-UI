import type { ReactNode } from 'react';
import { iconChevronDown, iconRefresh, iconSortUpDown } from '@orvain/icons';
import { enDataTables } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { SearchField } from '../../../SearchField';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { Heading } from '../../../Heading';
import { Text } from '../../../Text';
import { SpinnerInline } from '../../../Spinner/SpinnerInline';
import { SegmentedControl } from '../../../SegmentedControl';
import { useMessages } from '../../../../internal/useMessages';
import { TablePhoneStrip } from './TablePhoneStrip';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

export interface TableToolbarProps {
  title: string;
  titleId: string;
  /** The line under the title. */
  line: ReactNode;
  /** Tabs with counts; leave out for a table with none. */
  tabs?: { value: string; label: string }[];
  /** The tab that is open. */
  tab?: string;
  onTabChange?: (v: string) => void;
  searchLabel: string;
  query: string;
  onQueryChange: (q: string) => void;
  sortLabel: string;
  sortOpen: boolean;
  onSort: (el: HTMLElement) => void;
  loading: boolean;
  onRefresh: () => void;
  /** The select-all strip of the phone layout. */
  tri: boolean | 'mixed';
  onToggleAll: () => void;
  shown: number;
  /** `false` leaves the strip out, for a block that draws it inside the table's own container. */
  strip?: boolean;
  /** The strip's select-all name; default "Select all shown rows". */
  selectAllLabel?: string;
  /** The tabs' accessible name; default "Filter rows". */
  tabsLabel?: string;
  /** Your own buttons, after Refresh (Add, Export…). */
  actions?: ReactNode;
}

/** Title, tabs, search, Sort by and Refresh, plus the phone's select-all strip. Internal to the table blocks. */
export function TableToolbar({ strip = true, ...rest }: TableToolbarProps) {
  const p = { strip, ...rest };
  const tr = useMessages(enDataTables);
  return (
    <>
      <div className={parts.hd}>
        <div className={parts.hdText}>
          <Heading as="h4" size={16} weight="semiBold" tracking="none" leading="snug" className={parts.hdTitle} id={p.titleId}>{p.title}</Heading>
          <Text as="p" size={14} tone="muted" className={parts.hdLine}>{p.line}</Text>
        </div>
      </div>
      <div className={parts.tools}>
        {p.tabs ? (
          <span className={parts.seg}>
            <SegmentedControl size="2xs" pill fullWidth={false} aria-label={p.tabsLabel ?? tr('data.tables.filterRows')} value={p.tab ?? p.tabs[0]?.value ?? ''} onValueChange={(v) => p.onTabChange?.(v)} items={p.tabs} />
          </span>
        ) : null}
        <span className={parts.grow} />
        <SearchField
          size={36}
          pill
          clearable
          hideActionButton
          className={parts.field}
          aria-label={p.searchLabel}
          clearLabel={tr('data.tables.clearSearch')}
          placeholder={p.searchLabel}
          autoComplete="off"
          spellCheck={false}
          value={p.query}
          onChange={(e) => p.onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && p.query) {
              e.preventDefault();
              e.stopPropagation();
              p.onQueryChange('');
            }
          }}
        />
        <FlatButton variant="secondary" intent="neutral" size="xsm" pill swapLeftIcon={<IconBase icon={iconSortUpDown} size={16} />} swapRightIcon={<IconBase icon={iconChevronDown} size={16} className={parts.sortChev} />} className={parts.sortBtn} aria-haspopup="menu" aria-expanded={p.sortOpen} onClick={(e) => p.onSort(e.currentTarget)}>
          {p.sortLabel}
        </FlatButton>
        <IconButton size={36} shape="round" look="secondary" icon={iconRefresh} aria-label={tr('data.tables.refresh')} aria-disabled={p.loading || undefined} onClick={p.onRefresh}>
          {p.loading ? <SpinnerInline type="arc" size={16} aria-hidden="true" /> : undefined}
        </IconButton>
        {p.actions}
      </div>
      {p.strip ? <TablePhoneStrip tri={p.tri} onToggleAll={p.onToggleAll} shown={p.shown} {...(p.selectAllLabel ? { selectAllLabel: p.selectAllLabel } : {})} /> : null}
    </>
  );
}
