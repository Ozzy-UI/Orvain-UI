import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { Badge, type BadgeIntent } from '../../../Badge';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

export interface AgentPillProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The run state it shows: `running` (warm dot), `waiting` (amber), `failed`, `done`, `clock` (a time, no dot); anything else is a quiet grey dot. */
  tone: string;
  children?: ReactNode;
}

const INTENT: Record<string, BadgeIntent> = { waiting: 'warning', failed: 'error', done: 'black' };

/** The run pill in an agent block's ink header: the on-dark Badge with a status dot. Internal. */
export function AgentPill({ tone, className, children, ...rest }: AgentPillProps) {
  return (
    <Badge
      appearance="onDark"
      intent={INTENT[tone] ?? 'neutral'}
      statusDot={tone !== 'clock'}
      dotColor={tone === 'running' ? 'var(--orvain-agent-accent-default)' : undefined}
      className={clsx(shell.pill, className)}
      data-tone={tone}
      {...rest}
    >
      {children}
    </Badge>
  );
}
