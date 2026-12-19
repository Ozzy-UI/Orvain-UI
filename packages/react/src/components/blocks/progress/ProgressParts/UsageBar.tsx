import { usageBar, type UsageTargetMeter } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { ProgressBar } from '../../../ProgressBar';
import { useProgressText } from './useProgressText';

export interface UsageBarProps {
  meter: UsageTargetMeter;
  goal: number;
  tag?: boolean;
  /** Where the meter will land: drawn as the bar's ghost, after the used part. */
  ghost?: number;
  /** The used part grows in when the bar first shows. */
  grow?: boolean;
}

/** The meter bar (a ProgressBar meter): used, what is past the target, the target line with its label, and the projection's ghost. Internal to the usage blocks. */
export function UsageBar({ meter, goal, tag = true, ghost, grow }: UsageBarProps) {
  const t = useProgressText();
  const b = usageBar(t, meter, goal);
  return (
    <ProgressBar
      dir="ltr"
      className={styles.usageBar}
      role="meter"
      aria-label={t('data.progress.usage.used', { name: meter.title })}
      trackStyle="striped"
      value={meter.used}
      max={meter.total}
      formatValue={() => b.valueText}
      values={[
        { value: b.over ? goal : meter.used },
        { value: b.over ? meter.used - goal : 0, color: 'var(--p-warn-solid)' },
      ]}
      target={goal}
      {...(tag ? { targetLabel: b.tagText, targetLabelStyle: 'tag' as const } : {})}
      {...(ghost == null ? {} : { ghost })}
      {...(grow ? { grow } : {})}
    />
  );
}
