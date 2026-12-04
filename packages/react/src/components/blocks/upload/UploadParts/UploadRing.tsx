import { clsx } from 'clsx';
import { ProgressRing } from '../../../ProgressRing';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

export interface UploadRingProps {
  size: number;
  strokeWidth: number;
  /** 0 to 100. */
  pct: number;
  /** White strokes (over a photo or a dark fill). */
  onDark?: boolean;
  className?: string;
}

/** A progress ring: a quiet track and a stroke that fills clockwise, drawn with the shared ProgressRing. Decorative; the block names the progress. Internal. */
export function UploadRing({ size, strokeWidth, pct, onDark, className }: UploadRingProps) {
  return <ProgressRing className={clsx(styles.rg, onDark && styles.rgOn, className)} width={size} height={size} value={pct} max={100} size={size} strokeWidth={strokeWidth} />;
}
