import type { IllustrationName } from '@orvain/assets';
import { clsx } from 'clsx';
import { enDataMetricParts } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { EmptyState } from '../EmptyState';
import { ErrorState } from '../ErrorState';
import { RetryPill } from '../RetryPill';
import { LoadingState, type LoadingPreset } from '../LoadingState';
import styles from '@orvain/styles/components/blocks/state/BlockBodyState/BlockBodyState.module.css';

/** The three states a block shows in place of its body. */
export type BlockBodyStateName = 'loading' | 'empty' | 'error';

export interface BlockBodyStateProps {
  state: BlockBodyStateName;
  /** The skeleton that matches the block's body. Default `list`. */
  preset?: LoadingPreset | undefined;
  /** Skeleton rows while loading. */
  rows?: number | undefined;
  /** The picture of the empty state. */
  illustration?: IllustrationName | undefined;
  /** The block's own short empty copy. */
  emptyTitle: string;
  emptyText?: string | undefined;
  /** Default: the shared "Couldn't load". */
  errorTitle?: string | undefined;
  errorText?: string | undefined;
  /** The Retry pill of the error state; it shows when this is set. */
  onRetry?: (() => void) | undefined;
  /** Hide the Retry pill while the block has no handler to run (default true). */
  retryable?: boolean | undefined;
  className?: string | undefined;
}

/**
 * Internal: what any block shows in place of its body while it loads, has nothing or
 * failed. The shared LoadingState, EmptyState (compact) and ErrorState (compact, its own
 * picture) with the same Retry pill as ChartState. The block keeps its header and frame.
 */
export function BlockBodyState({ state, preset = 'list', rows, illustration, emptyTitle, emptyText, errorTitle, errorText, onRetry, retryable = true, className }: BlockBodyStateProps) {
  const t = useMessages(enDataMetricParts);
  return (
    <div className={clsx(styles.root, className)} data-state={state} role={state === 'error' ? 'alert' : undefined}>
      {state === 'loading' && <LoadingState preset={preset} {...(rows != null ? { rows } : {})} />}
      {state === 'empty' && <EmptyState compact {...(illustration ? { illustration } : {})} title={emptyTitle} {...(emptyText ? { description: emptyText } : {})} />}
      {state === 'error' && (
        <ErrorState
          compact
          title={errorTitle ?? t('data.metricParts.loadFailed')}
          {...(errorText ? { description: errorText } : {})}
          actions={retryable ? <RetryPill onRetry={onRetry} /> : undefined}
        />
      )}
    </div>
  );
}
