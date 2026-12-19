import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Badge, type BadgeIntent } from '../../../Badge';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentPillProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The run state it shows: `running` (neutral), `waiting` (warning), `failed` (error), `done` (success) or `clock` (a time, neutral); anything else is neutral. */
  tone: string;
  children?: ReactNode;
}

const INTENT: Record<string, BadgeIntent> = { waiting: 'warning', failed: 'error', done: 'success' };

/**
 * The run pill in an agent block's ink header: a soft, round Badge with no dot.
 * It sits on a dark island (`data-theme="dark"`), so the soft fills and labels read on the
 * ink surface in light and dark mode. Internal.
 *
 * @example <AgentPill tone="waiting">Needs you</AgentPill>
 */
export function AgentPill({ tone, className, children, ...rest }: AgentPillProps) {
  return (
    <Badge
      appearance="soft"
      pill
      intent={INTENT[tone] ?? 'neutral'}
      className={clsx(shell.pill, className)}
      data-theme="dark"
      data-tone={tone}
      {...rest}
    >
      {children}
    </Badge>
  );
}
