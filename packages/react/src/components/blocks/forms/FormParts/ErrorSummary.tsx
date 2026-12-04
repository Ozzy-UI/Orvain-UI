import { forwardRef, type Ref } from 'react';
import { enDataFormBlocks, formChipLabel, formSummaryTitle, type FormSummary } from '@orvain/utils';
import { iconAlert, iconCheck } from '@orvain/icons';
import { Alert } from '../../../Alert';
import { Badge } from '../../../Badge';
import { Tag } from '../../../Tag';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

export interface ErrorSummaryProps {
  summary: FormSummary;
  /** The message each field shows, for the chips' names. */
  errors: Record<string, string>;
  /** A chip jumps to its field. */
  onJump: (key: string) => void;
}

/**
 * The shared error summary: a DS Alert (neutral tint, red or green only on its icon) with a rolling "N of M fixed" badge and one chip per field that
 * failed. A chip jumps to its field; fixed ones tick green and drop out; the banner folds away when
 * the last is fixed. It is an alert region and takes focus when it opens.
 */
export const ErrorSummary = forwardRef<HTMLElement, ErrorSummaryProps>(function ErrorSummary({ summary, errors, onJump }, ref) {
  const t = useMessages(enDataFormBlocks);
  const fixed = summary.total - summary.left;
  return (
    <Alert
      ref={ref as Ref<HTMLDivElement>}
      look="tint"
      appearance="neutral"
      intent={summary.done ? 'success' : 'error'}
      className={styles.sum}
      tabIndex={-1}
      role="alert"
      aria-labelledby="fm-sum-title"
      icon={<span className={styles.sumIcon}><IconBase icon={summary.done ? iconCheck : iconAlert} size={20} /></span>}
      title={<span id="fm-sum-title" className={styles.sumTitle}>{formSummaryTitle(summary)}</span>}
      action={
        <Badge appearance="soft" intent={summary.done ? 'success' : 'neutral'} pill size="sm">
          <span className={styles.sumCount}>
            <RollText look="chars" value={String(fixed)} className={styles.rollText} />
            {' '}
            {t('data.formBlocks.ofFixed', { total: summary.total })}
          </span>
        </Badge>
      }
    >
      <ul className={styles.chips} aria-label={t('data.formBlocks.fieldsToFix')}>
        {summary.items.map((it) => (
          <li key={it.key} className={styles.chip}>
            <Tag
              variant="soft"
              action
              size="md"
              shape="pill"
              tone={it.fixed ? 'success' : 'neutral'}
              dot={false}
              leading={it.fixed ? <IconBase icon={iconCheck} size={12} strokeWidth={2.4} /> : undefined}
              aria-label={formChipLabel(it, errors[it.key] ?? '')}
              aria-disabled={it.fixed || undefined}
              onClick={() => !it.fixed && onJump(it.key)}
            >
              {it.short}
            </Tag>
          </li>
        ))}
      </ul>
    </Alert>
  );
});
