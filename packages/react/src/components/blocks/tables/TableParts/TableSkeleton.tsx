import { clsx } from 'clsx';
import { Skeleton } from '../../../Skeleton';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

/** Placeholder rows (library Skeleton shapes) while a table loads. `passiveAt` lists the cell indexes that leave as the table narrows. */
const CHECK = 'calc(var(--orvain-global-spacing-5) * 1px)';
const TILE = 'calc(var(--orvain-global-spacing-8) * 1px)';
const BAR = 'calc(var(--orvain-global-spacing-2-5) * 1px)';
const R_CHECK = 'calc(var(--orvain-border-radius-tag) * 1px)';
const R_TILE = 'calc(var(--orvain-border-radius-md-plus) * 1px)';

export interface TableSkeletonProps {
  cells: number;
  passiveAt: number[];
  /** How many rows. Default 5. */
  rows?: number;
  /** A checkbox column first. Default `true`. */
  check?: boolean;
  /** A tile beside the first cell's lines. Default `true`. */
  tile?: boolean;
  /** The last cell stays blank (a row-actions column). Default `true`; `false` when every column holds data. */
  actions?: boolean;
}

export function TableSkeleton({ cells, passiveAt, rows = 5, check = true, tile = true, actions = true }: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={clsx(parts.gr, parts.grBody, parts.skel)} aria-hidden="true">
          {check ? <div className={parts.c}><Skeleton shape="rect" width={CHECK} height={CHECK} radius={R_CHECK} /></div> : null}
          {Array.from({ length: cells }, (_, ci) => (
            <div key={ci} className={clsx(parts.c, passiveAt.includes(ci) && parts.passive)}>
              {actions && ci === cells - 1 ? null : (
                <>
                  {ci === 0 && tile ? <Skeleton shape="rect" className={parts.skC32} width={TILE} height={TILE} radius={R_TILE} /> : null}
                  <div className={parts.skW}>
                    <Skeleton shape="text" width={ci === 0 ? '62%' : '70%'} height={BAR} />
                    {ci === 0 ? <Skeleton shape="text" width="38%" height={BAR} /> : null}
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
