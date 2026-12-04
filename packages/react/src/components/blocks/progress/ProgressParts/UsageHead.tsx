import { type UsageTargetMeter } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { RangeSegmented } from './RangeSegmented';
import { useProgressText } from './useProgressText';
import { Heading } from '../../../Heading';
import { Text } from '../../../Text';

export interface UsageHeadProps {
  title: string;
  meta: string;
  meters: readonly UsageTargetMeter[];
  value: string;
  onChange: (key: string) => void;
}

/** The card's title and meta, with the meter switch. Internal to the usage blocks. */
export function UsageHead({ title, meta, meters, value, onChange }: UsageHeadProps) {
  const t = useProgressText();
  return (
    <div className={styles.hd}>
      <div className={styles.tt}>
        <Heading level={3} size={16} weight="semiBold" leading={20}>{title}</Heading>
        <Text as="span" size={12} weight="medium" leading={1.45} tone="mutedOnFill" numeric className={styles.meta}>{meta}</Text>
      </div>
      <div>
        <RangeSegmented label={t('data.progress.usage.meter')} options={meters.map((m) => ({ value: m.key, text: m.title }))} value={value} onChange={onChange} />
      </div>
    </div>
  );
}
