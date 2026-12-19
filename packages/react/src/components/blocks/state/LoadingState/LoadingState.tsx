import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Skeleton } from '../../../Skeleton';
import styles from '@orvain/styles/components/blocks/state/LoadingState/LoadingState.module.css';

export type LoadingPreset = 'card' | 'list' | 'table' | 'page' | 'avatar';

export interface LoadingStateProps extends HTMLAttributes<HTMLDivElement> {
  /** Pre-built skeleton layout. Defaults to 'card'. */
  preset?: LoadingPreset;
  /** How many repeat rows for list/table presets. Defaults to 3. */
  rows?: number;
}

const TABLE_COLUMNS = 4;

/** One table row: a Skeleton text bar per column, in a hairline row. */
const TableRow = () => (
  <div className={styles.tableRow}>
    {Array.from({ length: TABLE_COLUMNS }).map((_, c) => (
      <div key={c} className={styles.cell}>
        <Skeleton intent="text" width="100%" />
      </div>
    ))}
  </div>
);

/**
 * Loading placeholders built from the library Skeleton layouts (card, avatar
 * row, text bars); this component only arranges them.
 */
export const LoadingState = forwardRef<HTMLDivElement, LoadingStateProps>(
  ({ preset = 'card', rows = 3, className, ...rest }, ref) => {
    return (
      <div ref={ref} className={clsx(styles.root, className)} aria-busy="true" aria-live="polite" {...rest}>
        {preset === 'card' ? <Skeleton intent="card" width="100%" /> : null}
        {preset === 'list' ? (
          <div className={styles.list}>
            {Array.from({ length: rows }).map((_, i) => (
              <Skeleton key={i} intent="avatar" width="100%" />
            ))}
          </div>
        ) : null}
        {preset === 'avatar' ? <Skeleton intent="avatar" width="100%" /> : null}
        {preset === 'table' ? (
          <div className={styles.table}>
            <TableRow />
            {Array.from({ length: rows }).map((_, i) => (
              <TableRow key={i} />
            ))}
          </div>
        ) : null}
        {preset === 'page' ? (
          <div className={styles.page}>
            <Skeleton intent="text" lines={2} width="100%" />
            <Skeleton intent="card" width="100%" />
            <Skeleton intent="card" width="100%" />
          </div>
        ) : null}
      </div>
    );
  },
);
LoadingState.displayName = 'LoadingState';
