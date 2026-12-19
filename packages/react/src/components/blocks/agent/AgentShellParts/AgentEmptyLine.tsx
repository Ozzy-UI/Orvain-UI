import type { ReactNode } from 'react';
import type { IllustrationName } from '@orvain/assets';
import { EmptyState } from '../../state/EmptyState';

export interface AgentEmptyLineProps {
  children: ReactNode;
  /** The isometric picture beside the line (default `tasks-filled-floor`, the one every agent block's empty line shares). */
  illustration?: IllustrationName | undefined;
}

/** The one calm line a block shows in place of its list when it has nothing to list yet: the shared EmptyState `line` with its isometric picture. Internal. */
export function AgentEmptyLine({ children, illustration = 'tasks-filled-floor' }: AgentEmptyLineProps) {
  return <EmptyState line illustration={illustration} title={children} />;
}
