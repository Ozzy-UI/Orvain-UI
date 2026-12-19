import type { ReactNode } from 'react';
import { enDataTablesTb } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/tables/CompactRowsBlock/CompactRowsBlock.module.css';
import { CompactTip } from './CompactTip';

export interface CompactBlankProps {
  value: string | null | undefined;
  what: string;
  children?: (value: string) => ReactNode;
}

/**
 * A value that can be a text, "none" or not filled in. `null` is a decision:
 * a dash read as "None". `undefined` is a gap: "Not set" in faint ink. Internal
 * to the compact rows blocks.
 */
export function CompactBlank({ value, what, children }: CompactBlankProps) {
  const t = useMessages(enDataTablesTb);
  if (value === null) {
    return (
      <CompactTip label={t('data.tablesTb.crNoneRecorded', { what })}>
        <span className={styles.none} role="img" aria-label={t('data.tablesTb.crNone')}>—</span>
      </CompactTip>
    );
  }
  if (value === undefined) return <span className={styles.unset}>{t('data.tablesTb.crNotSet')}</span>;
  return <>{children ? children(value) : <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate fullTextOnHover>{value}</Text>}</>;
}
