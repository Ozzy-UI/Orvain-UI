import { useRef, useState, type ReactNode } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { usageBar, usageTagLeft, type UsageTargetMeter } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { ProgressBar } from '../../../ProgressBar';
import { useElementWidth } from './useElementWidth';
import { useProgressText } from './useProgressText';

export interface UsageBarProps {
  meter: UsageTargetMeter;
  goal: number;
  tag?: boolean;
  children?: ReactNode;
}

/** The meter bar (a ProgressBar meter): used, what is past the target, the target line and its tag. `children` draw first (the projection's ghost). Internal to the usage blocks. */
export function UsageBar({ meter, goal, tag = true, children }: UsageBarProps) {
  const t = useProgressText();
  const bar = useRef<HTMLDivElement>(null);
  const tagEl = useRef<HTMLSpanElement>(null);
  const barWidth = useElementWidth(bar);
  const [tagWidth, setTagWidth] = useState(0);
  const b = usageBar(t, meter, goal);
  // Measured after every render; the state only changes when the tag's width does.
   
  useIsomorphicLayoutEffect(() => {
    const w = tagEl.current?.offsetWidth ?? 0;
    setTagWidth((prev) => (prev === w ? prev : w));
  });
  return (
    <ProgressBar
      dir="ltr"
      ref={bar}
      className={styles.usageBar}
      role="meter"
      aria-label={t('data.progress.usage.used', { name: meter.title })}
      value={meter.used}
      max={meter.total}
      formatValue={() => b.valueText}
      values={[
        { value: b.over ? goal : meter.used, className: styles.usageUsed },
        { value: b.over ? meter.used - goal : 0, color: 'var(--p-warn-solid)' },
      ]}
      target={goal}
    >
      {children}
      {tag ? (
        <span ref={tagEl} className={styles.ttag} style={{ transform: `translateX(${usageTagLeft(b.targetAt / 100, barWidth, tagWidth)}px)` }}>
          {b.tagText}
        </span>
      ) : null}
    </ProgressBar>
  );
}
