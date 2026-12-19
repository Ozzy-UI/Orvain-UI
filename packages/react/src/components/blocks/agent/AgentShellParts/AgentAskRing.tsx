import type { HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { StatusIcon } from '../../../StatusIcon';
import ring from '@orvain/styles/components/blocks/agent/AgentAskRing.module.css';

/**
 * The waiting badge on the corner of its child (an app tile, a node mark): "it will ask before it acts".
 * No ring. Shared by Agent trail and Flow connector. Internal.
 */
export function AgentAskRing({ className, children, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={clsx(ring.root, className)} data-ask-ring="" {...rest}>
      {children}
      <StatusIcon className={ring.badge} status="waiting" appearance="badge" aria-hidden="true" />
    </span>
  );
}
