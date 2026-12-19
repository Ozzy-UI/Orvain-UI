import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconClose } from '@orvain/icons';
import { enDataTables } from '@orvain/utils';

import { IconButton } from '../../../IconButton';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import { useMessages } from '../../../../internal/useMessages';
import { inertProps } from '../../../../internal/inert';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

export interface TableSelectionBarProps {
  /** How many rows are selected; the bar shows from 1. */
  count: number;
  /** The toolbar's accessible name. */
  label: string;
  /** Called by the clear (x) button. */
  onClear?: (() => void) | undefined;
  /** Drops the clear (x) button (the actions do the job). */
  noClear?: boolean | undefined;
  /** The word after the count. Default "selected". */
  selectedLabel?: string | undefined;
  /** The word after the count, as markup (wins over `selectedLabel`). */
  selected?: ReactNode;
  /** Shows the bar regardless of `count` (it shows from a count of 1 otherwise). */
  open?: boolean | undefined;
  /** Replaces the count and its word (a short status such as "Saved"). */
  summary?: ReactNode;
  /** Buttons keep their glyph and drop their words: `true` always, `false` never, left out only on a narrow card. */
  iconOnly?: boolean;
  className?: string;
  /** The actions: `TableBarButton`s. */
  children: ReactNode;
}

/** The one ink bar that rises when rows are selected (count, clear, actions). Its buttons are `TableBarButton`s. */
export function TableSelectionBar({ count, label, onClear, noClear, selectedLabel, selected, open, summary, iconOnly, className, children }: TableSelectionBarProps) {
  const tr = useMessages(enDataTables);
  const on = open ?? count > 0;
  return (
    <div className={clsx(parts.selbar, on && parts.selbarOn, iconOnly === true && parts.barIcons, iconOnly === false && parts.barKeep, className)} role="toolbar" aria-label={label} {...inertProps(!on)}>
      {!noClear && <IconButton size={28} look="inverse" shape="round" icon={iconClose} aria-label={tr('data.tables.clearSelection')} onClick={onClear} />}
      <span className={parts.selCnt}>
        {summary ?? (
          <>
            <RollText look="digits" className={listRollClass} value={String(count)} /> {selected ?? selectedLabel ?? tr('data.tables.selectedWord')}
          </>
        )}
      </span>
      <span className={parts.selSep} aria-hidden="true" />
      {children}
    </div>
  );
}
