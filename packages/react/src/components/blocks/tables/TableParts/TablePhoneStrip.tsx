import { enDataTables } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { TableCheck } from './TableCheck';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

/** The select-all strip that stands in for the header once the table is a list of cards. */
export interface TablePhoneStripProps {
  tri: boolean | 'mixed';
  onToggleAll: () => void;
  shown: number;
  /** The box's accessible name. Default "Select all shown rows". */
  selectAllLabel?: string;
  /** The word after the count. Default "shown". */
  countLabel?: string;
}

export function TablePhoneStrip({ tri, onToggleAll, shown, selectAllLabel, countLabel }: TablePhoneStripProps) {
  const tr = useMessages(enDataTables);
  return (
    <div className={parts.psel}>
      <TableCheck checked={tri} label={selectAllLabel ?? tr('data.tables.selectAllShownRows')} onToggle={onToggleAll} stop={false} tabIndex={0} />
      <span>{tr('data.tables.selectAll')}</span>
      <span className={parts.pcount}>{shown} {countLabel ?? tr('data.tables.shownWord')}</span>
    </div>
  );
}
