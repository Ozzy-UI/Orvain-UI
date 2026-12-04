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
  onClear: () => void;
  /** The word after the count. Default "selected". */
  selectedLabel?: string;
  /** Buttons keep their glyph and drop their words: `true` always, `false` never, left out only on a narrow card. */
  iconOnly?: boolean;
  className?: string;
  /** The actions: `TableBarButton`s. */
  children: ReactNode;
}

/** The one ink bar that rises when rows are selected (count, clear, actions). Its buttons are `TableBarButton`s. */
export function TableSelectionBar({ count, label, onClear, selectedLabel, iconOnly, className, children }: TableSelectionBarProps) {
  const tr = useMessages(enDataTables);
  const on = count > 0;
  return (
    <div className={clsx(parts.selbar, on && parts.selbarOn, iconOnly === true && parts.barIcons, iconOnly === false && parts.barKeep, className)} role="toolbar" aria-label={label} {...inertProps(!on)}>
      <IconButton size={28} look="inverse" shape="round" icon={iconClose} aria-label={tr('data.tables.clearSelection')} onClick={onClear} />
      <span className={parts.selCnt}>
        <RollText look="digits" className={listRollClass} value={String(count)} /> {selectedLabel ?? tr('data.tables.selectedWord')}
      </span>
      <span className={parts.selSep} aria-hidden="true" />
      {children}
    </div>
  );
}
