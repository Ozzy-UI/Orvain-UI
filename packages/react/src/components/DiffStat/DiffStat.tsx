import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { enEditorCodeSnippet } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/DiffStat/DiffStat.module.css';

export interface DiffStatProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Lines added, shown as `+N` in the success colour. */
  additions: number;
  /** Lines removed, shown as `−N` in the error colour. */
  deletions: number;
  /** Accessible name. Default `editor.codeSnippet.diffStat` ("N lines added, M lines removed"). */
  label?: string | undefined;
}

/**
 * DiffStat — "+12 −3": the lines a change adds and removes, in tabular
 * figures. Sits in a code header, a checkpoint row or a file list. Colours,
 * gap, size and weight can be set through the `--diff-stat-*` variables on
 * `className`.
 */
export const DiffStat = forwardRef<HTMLSpanElement, DiffStatProps>(({ additions, deletions, label, className, ...rest }, ref) => {
  const t = useMessages(enEditorCodeSnippet);
  return (
    <span
      ref={ref}
      role="img"
      aria-label={label ?? t('editor.codeSnippet.diffStat', { additions, deletions })}
      className={clsx(styles.root, className)}
      {...rest}
    >
      <span className={styles.add} aria-hidden="true">{`+${additions}`}</span>
      <span className={styles.del} aria-hidden="true">{`−${deletions}`}</span>
    </span>
  );
});

DiffStat.displayName = 'DiffStat';
