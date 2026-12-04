import { clsx } from 'clsx';
import { SegmentedProgress } from '../SegmentedProgress';
import { stepPips } from '@orvain/utils';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';

export interface TourCardProgressProps {
  /** The step on show, from 0. */
  current: number;
  total: number;
  /** Words after the segments ("2 of 4"). */
  label?: string | undefined;
  /** Draw the segments. Defaults to true; false shows the words only. */
  segments?: boolean | undefined;
  className?: string | undefined;
}

/** Segmented progress: one pill per step, the done and current ones in ink; with `label`, the words after them. */
export function TourCardProgress({ current, total, label, segments = true, className }: TourCardProgressProps) {
  const segs = !segments ? null : <SegmentedProgress appearance="pills" segments={stepPips(current, total)} className={clsx(styles.segs, label == null && className)} aria-hidden="true" />;
  if (label == null) return segs;
  return (
    <span className={clsx(styles.progress, className)}>
      {segs}
      <span className={styles.progressText}>{label}</span>
    </span>
  );
}
