import type { CSSProperties } from 'react';
import { clsx } from 'clsx';
import { ChartState } from '../../../Chart/ChartState';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TimelineState.module.css';

export type TimelineStateName = 'loading' | 'empty' | 'error';

export interface TimelineStateProps {
  state: TimelineStateName;
  /** The grey Retry pill shows in the error state; default: when `onRetry` is set. */
  retry?: boolean | undefined;
  /** Retry was pressed (error state). */
  onRetry?: (() => void) | undefined;
  /** Read while loading. */
  name?: string | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** Loading, empty and error of a timeline, a feed or a tree: the shared in-block ChartState (rows family), at the list's height. Internal. */
export function TimelineState({ state, retry, onRetry, name, className, style }: TimelineStateProps) {
  return <ChartState illustration="tasks-filled-floor" state={state} family="rows" name={name} className={clsx(styles.box, className)} style={style} retry={retry ?? !!onRetry} onRetry={onRetry} />;
}
