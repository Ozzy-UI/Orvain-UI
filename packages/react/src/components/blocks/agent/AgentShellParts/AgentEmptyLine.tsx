import type { ReactNode } from 'react';
import { StatusIcon } from '../../../StatusIcon';
import { Text } from '../../../Text';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentEmptyLineProps {
  /** `pending` (default): nothing has started yet. `done`: nothing is left to look at. */
  status?: 'pending' | 'done';
  /** Outside a card: no side padding, a narrower icon column. */
  flush?: boolean;
  children: ReactNode;
}

/** The one calm line a block shows in place of its list when it has nothing to list yet. Internal. */
export function AgentEmptyLine({ status = 'pending', flush, children }: AgentEmptyLineProps) {
  return (
    <Text size={12} weight="inherit" leading={18} tone="inherit" family="inherit" className={shell.emptyLine} data-flush={flush ? '' : undefined}>
      <span className={shell.emptyIcon}>
        <StatusIcon status={status} aria-hidden="true" />
      </span>
      <span>{children}</span>
    </Text>
  );
}
