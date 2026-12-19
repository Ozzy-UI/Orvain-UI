import { forwardRef } from 'react';
import { enDataFormBlocks, formSummaryTitle, type FormSummary } from '@orvain/utils';
import { SegmentedProgress } from '../../../SegmentedProgress';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

export interface ErrorSummaryProps {
  summary: FormSummary;
  /** The message each field shows, read out with its segment. */
  errors: Record<string, string>;
  /** A segment jumps to its field. */
  onJump: (key: string) => void;
}

/**
 * The shared error summary: a title line ("2 fields need a look" and a quiet rolling "N of M fixed")
 * over the DS Segmented Progress (labelled look), one segment per field that failed, named under its
 * bar. A segment is red until its field is fixed, then green; tapping one jumps to its field. It folds
 * away when the last is fixed. It is an alert region and takes focus when it opens.
 */
export const ErrorSummary = forwardRef<HTMLElement, ErrorSummaryProps>(function ErrorSummary({ summary, errors, onJump }, ref) {
  const t = useMessages(enDataFormBlocks);
  const fixed = summary.total - summary.left;
  return (
    <section ref={ref} className={styles.sum} tabIndex={-1} role="alert" aria-labelledby="fm-sum-title">
      <span className={styles.sumHead}>
        <span id="fm-sum-title" className={styles.sumTitle}>{formSummaryTitle(summary)}</span>
        <span className={styles.sumCount}>
          <RollText look="chars" value={String(fixed)} className={styles.rollText} />
          {' '}
          {t('data.formBlocks.ofFixed', { total: summary.total })}
        </span>
      </span>
      <SegmentedProgress
        appearance="labelled"
        size="sm"
        label={t('data.formBlocks.fieldsToFix')}
        segments={summary.items.map((it) => ({
          key: it.key,
          label: it.short,
          caption: it.short,
          ...(!it.fixed && errors[it.key] ? { description: errors[it.key] } : {}),
          status: it.fixed ? 'done' : 'failed',
          intent: it.fixed ? 'success' : 'error',
        }))}
        onSegmentClick={(key) => onJump(key)}
      />
    </section>
  );
});
