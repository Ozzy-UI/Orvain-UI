import { clsx } from 'clsx';
import { Checkbox } from '../../../Checkbox';
import styles from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

/** The table's checkbox: the library Checkbox is the control (a real input, tri-state, a roving-focus stop) with the
 *  `--tbl-cell-check` click area. Shift-click keeps the range. Internal to the table blocks. */
export interface TableCheckProps {
  checked: boolean | 'mixed';
  label: string;
  onToggle: (shift: boolean) => void;
  /** Marks it as a stop of the grid's roving focus. */
  stop?: boolean;
  tabIndex?: number;
  className?: string;
}

export function TableCheck({ checked, label, onToggle, stop = true, tabIndex = -1, className }: TableCheckProps) {
  return (
    <Checkbox
      size={18}
      brand
      hitArea="large"
      checked={checked === true}
      indeterminate={checked === 'mixed'}
      aria-label={label}
      tabIndex={tabIndex}
      data-stop={stop ? '' : undefined}
      className={clsx(styles.cbs, className)}
      onChange={() => {}}
      onClick={(e) => {
        e.stopPropagation();
        onToggle(e.shiftKey);
      }}
      onKeyDown={(e) => {
        if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
        if (e.key === 'Enter') {
          e.preventDefault();
          onToggle(e.shiftKey);
        }
      }}
    />
  );
}
