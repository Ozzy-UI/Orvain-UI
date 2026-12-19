import { enDataMetricParts } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FlatButton } from '../../../FlatButton';

export interface RetryPillProps {
  onRetry?: (() => void) | undefined;
  /** `3xs` (default) under a failed state; `xs` beside other `xs` buttons in a row (an error row, a failed step's actions). The look stays the same. */
  size?: '3xs' | 'xs';
  className?: string | undefined;
}

/** Internal: the one Retry pill (secondary, neutral, pill) that BlockBodyState and ChartState show under a failed state, and failed steps and rows show in place. */
export function RetryPill({ onRetry, size = '3xs', className }: RetryPillProps) {
  const t = useMessages(enDataMetricParts);
  return <FlatButton variant="secondary" intent="neutral" size={size} pill leftIcon={false} rightIcon={false} label={t('data.metricParts.retry')} {...(className ? { className } : {})} onClick={() => onRetry?.()} />;
}
