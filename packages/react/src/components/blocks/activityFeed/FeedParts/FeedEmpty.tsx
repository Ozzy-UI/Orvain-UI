import { useEffect, useRef, useState } from 'react';
import { enDataActivityFeed, enDataMetricParts } from '@orvain/utils';
import { ChartState } from '../../../Chart/ChartState';
import { FlatButton } from '../../../FlatButton';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { useMessages } from '../../../../internal/useMessages';
import type { FeedBlockState } from './types';

export interface FeedEmptyProps {
  /** `loading`: a Skeleton table. `empty`: a title and a line. `error`: the same with a Retry pill. */
  state: Exclude<FeedBlockState, 'ready'>;
  /** The Retry pill of the error look. It shows its loading state until the block leaves `error`. */
  onRetry?: (() => void) | undefined;
  /** Replace the words of the current look. */
  title?: string | undefined;
  hint?: string | undefined;
}

/** How long the Retry pill keeps its loading state if the block never leaves `error` (a retry that fails again). */
const RETRY_MAX_MS = 4000;

/** The body of a feed card that has no rows to show: loading, empty or could not load. One look (ChartState) for every activity feed and notification block. Internal. */
export function FeedEmpty({ state, onRetry, title, hint }: FeedEmptyProps) {
  const t = useMessages(enDataActivityFeed, enDataMetricParts);
  const error = state === 'error';
  const [retrying, setRetrying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    if (!error) {
      clearTimeout(timer.current);
      setRetrying(false);
    }
  }, [error]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const retry = () => {
    if (retrying) return;
    setRetrying(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setRetrying(false), RETRY_MAX_MS);
    onRetry?.();
  };
  return (
    <>
      <ChartState
        state={state}
        family="rows"
        illustration="comments-filled-floor"
        height="var(--orvain-chart-layout-state-height-sm)"
        emptyTitle={title ?? t('data.activityFeed.emptyTitle')}
        emptyText={hint ?? t('data.activityFeed.emptyHint')}
        errorTitle={title ?? t('data.activityFeed.errorTitle')}
        errorText={hint ?? t('data.activityFeed.errorHint')}
        actions={error ? <FlatButton variant="secondary" intent="neutral" size="3xs" pill leftIcon={false} rightIcon={false} loading={retrying} label={t('data.metricParts.retry')} onClick={retry} /> : undefined}
      />
      <VisuallyHidden as="span" live>
        {retrying ? t('data.activityFeed.fdRetrying') : ''}
      </VisuallyHidden>
    </>
  );
}
