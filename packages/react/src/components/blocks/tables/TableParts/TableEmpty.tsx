import type { ReactNode } from 'react';
import type { IllustrationName } from '@orvain/assets';
import { enDataTables } from '@orvain/utils';
import { FlatButton } from '../../../FlatButton';
import { EmptyState } from '../../state/EmptyState';
import { useMessages } from '../../../../internal/useMessages';

export interface TableEmptyProps {
  /** Replaces the headline of the current state. */
  title?: string | undefined;
  /** Replaces the line under the headline. */
  hint?: string | undefined;
  /** `error` is the "could not load" state: the title, the hint and a Try again button (`onRetry`). Default `neutral`. */
  tone?: 'neutral' | 'error';
  /** The Try again button of the error tone. */
  onRetry?: (() => void) | undefined;
  /** Your own button or link under the text. */
  action?: ReactNode;
  /** Replaces the picture of the neutral states (an isometric name). */
  illustration?: IllustrationName;
  /** `cell` when the grid is `role="table"`. Default `gridcell`. */
  cell?: 'cell' | 'gridcell';
  /** Outside a grid: a `status` region, without the row and cell roles. */
  standalone?: boolean;
  /** The search text: with it the empty grid says nothing matches. */
  query?: string;
  /** The open tab (`all` is every row). */
  tab?: string;
  /** There are rows, just not in this tab. */
  hasRows?: boolean;
  onClearQuery?: () => void;
  onShowAll?: () => void;
}

/** The empty grid: could not load, no match for the query, an empty tab, or nothing at all. Neutral wording; pass `title` and `hint` for yours. */
export function TableEmpty({ title, hint, tone = 'neutral', onRetry, action, illustration, cell = 'gridcell', standalone = false, query = '', tab = 'all', hasRows = false, onClearQuery, onShowAll }: TableEmptyProps) {
  const tr = useMessages(enDataTables);
  const error = tone === 'error';
  const inTab = !error && !query && tab !== 'all' && hasRows;
  const head = title ?? (error ? tr('data.tables.loadFailed') : query ? tr('data.tables.emptyNoMatch', { query }) : inTab ? tr('data.tables.emptyNoneInTab', { tab: tab.toLowerCase() }) : tr('data.tables.emptyNone'));
  const line = hint ?? (error ? tr('data.tables.loadFailedHint') : query ? tr('data.tables.emptySearchHint') : inTab ? tr('data.tables.everythingInAnotherTab') : tr('data.tables.emptyNoneHint'));
  const btn = (label: string, onClick: () => void) => (
    <FlatButton variant="secondary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} onClick={onClick}>{label}</FlatButton>
  );
  const actions = error ? (onRetry ? btn(tr('data.tables.retry'), onRetry) : null) : query && onClearQuery ? btn(tr('data.tables.clearSearch'), onClearQuery) : inTab && onShowAll ? btn(tr('data.tables.showAll'), onShowAll) : null;
  const picture: IllustrationName = illustration ?? (error ? 'something-went-wrong-filled-floor' : query ? 'search-filled-floor' : 'inbox-filled-floor');
  return (
    <div role={standalone ? 'status' : 'row'} data-tone={tone}>
      <div role={standalone ? undefined : cell}>
        <EmptyState
          compact
          illustration={picture}
          title={head}
          description={line || undefined}
          actions={actions || action ? <>{actions}{action}</> : undefined}
        />
      </div>
    </div>
  );
}
