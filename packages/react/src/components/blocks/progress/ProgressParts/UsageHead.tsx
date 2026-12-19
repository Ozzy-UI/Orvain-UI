import { type UsageTargetMeter } from '@orvain/utils';
import base from '@orvain/styles/components/blocks/progress/ProgressBase/ProgressBase.module.css';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { ProgressMeta } from './ProgressMeta';
import { RangeSegmented } from './RangeSegmented';
import { useProgressText } from './useProgressText';
import { Heading } from '../../../Heading';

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
    <div className={base.hd}>
      <div className={styles.tt}>
        <Heading level={3} size={16} weight="semiBold" leading={20}>{title}</Heading>
        <ProgressMeta>{meta}</ProgressMeta>
      </div>
      <div>
        <RangeSegmented label={t('data.progress.usage.meter')} options={meters.map((m) => ({ value: m.key, text: m.title }))} value={value} onChange={onChange} />
      </div>
    </div>
  );
}
