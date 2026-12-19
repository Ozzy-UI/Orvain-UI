import { type CSSProperties } from 'react';
import { clsx } from 'clsx';
import { ChartState, type ChartStateFamily } from '../Chart/ChartState';
import styles from '@orvain/styles/components/ChartFrame/ChartFrame.module.css';

/** What a chart shows: its data (`ready`), a placeholder (`loading`), or a message (`empty`, `error`). */
export type ChartFrameStateName = 'ready' | 'loading' | 'empty' | 'error';

export interface ChartFrameStateProps {
  /** The state to show (`ready` renders nothing). */
  state: ChartFrameStateName;
  /** Skeleton shape: the chart's family: `bars` (default), `line`, `radial` or `table`; a dense `line` is one soft stripe (a sparkline). */
  shape?: ChartStateFamily;
  /** A line of text high: the messages shrink to one inline line. */
  dense?: boolean;
  /** Empty: the heading (default "No data"). */
  emptyTitle?: string | undefined;
  /** Empty: the line under it. */
  emptyText?: string | undefined;
  /** Error: the heading (default "Couldn't load"). */
  errorTitle?: string | undefined;
  /** Error: the line under it. */
  errorText?: string | undefined;
  /** Error: shows a neutral "Retry" pill that calls it. */
  onRetry?: (() => void) | undefined;
  className?: string;
  style?: CSSProperties;
}

/**
 * The loading, empty and error body of a chart: the shared ChartState (the
 * DS Skeleton, EmptyState and ErrorState), sized as the chart so nothing jumps
 * when the data arrives.
 */
export function ChartFrameState({ state, shape = 'bars', dense = false, emptyTitle, emptyText, errorTitle, errorText, onRetry, className, style }: ChartFrameStateProps) {
  if (state === 'ready') return null;
  return (
    <ChartState
      state={state}
      family={shape}
      dense={dense}
      emptyTitle={emptyTitle}
      emptyText={emptyText}
      errorTitle={errorTitle}
      errorText={errorText}
      retry={!!onRetry}
      onRetry={onRetry}
      className={clsx(styles.stateBox, className)}
      style={style}
    />
  );
}
