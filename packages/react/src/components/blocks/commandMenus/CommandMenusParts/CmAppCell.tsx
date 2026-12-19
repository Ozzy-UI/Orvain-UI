import { clsx } from 'clsx';
import type { CmAppKey, CmRow } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { CmGl } from './CmGl';
import { CmLeadView, CM_LEAD_PX } from './CmLeadView';
import type { CmOptionProps } from './CmList';

export interface CmAppCellProps {
  /** The option props of the cell (`cmOption(..., styles.cell, ...)`). */
  option: Omit<CmOptionProps, 'className'> & { className?: string };
  row: CmRow;
  /** The app is connected; off it is drawn quiet with a "Connect" word. */
  on: boolean;
  /** The app is connecting (the ring runs). */
  busy: boolean;
  /** The app just connected (the tick shows). */
  just: boolean;
  /** The word under an app that is not connected. */
  connectLabel: string;
  /** The cell's description for assistive tech. */
  description: string;
}

/** One app of the launcher grid: the app tile with its progress ring and done tick, its name and, when off, "Connect".
 *  The one cell part: it takes hover, active and focus from the same row tokens as a command row. */
export function CmAppCell({ option, row, on, busy, just, connectLabel, description }: CmAppCellProps) {
  const { className, ...rest } = option;
  return (
    <div
      {...rest}
      className={clsx(className, !on && styles.off, busy && styles.busy, just && styles.just)}
      aria-description={description}
    >
      <span className={styles.tw}>
        <CmLeadView lead={{ tile: row.tile as CmAppKey }} px={CM_LEAD_PX.cell} />
        <svg className={styles.ring} viewBox="0 0 58 58" aria-hidden="true">
          <circle cx="29" cy="29" r="27" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
        </svg>
        <span className={styles.okdot}>
          <CmGl name="tick" />
        </span>
      </span>
      <span className={styles.nm}>{row.t}</span>
      {on ? null : <span className={styles.st}>{connectLabel}</span>}
    </div>
  );
}
