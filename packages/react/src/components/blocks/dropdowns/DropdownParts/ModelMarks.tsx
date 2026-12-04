import type { DDMark } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { clsx } from 'clsx';
import { ModelTile } from '../../../ModelTile';

export interface ModelMarksProps {
  marks: readonly DDMark[];
  added?: number;
}

/** The model chip's face: the stacked marks of what is on, and its name. */
export function ModelMarks({ marks, added = -1 }: ModelMarksProps) {
  return (
    <span className={styles.marks}>
      {marks.slice(0, 3).map((m, i) => (
        <ModelTile key={`${m}${i}`} model={m} size="sm" className={clsx(styles.mt, i === added && styles.sqIn)} />
      ))}
    </span>
  );
}
