// Shared by StatusIcon (React) and StatusIcon.vue: the word for each status.
import type { AgentStatus, OrvainMessageKey } from '@orvain/utils';

const KEYS = {
  pending: 'general.agent.status.pending',
  running: 'general.agent.status.running',
  waiting: 'general.agent.status.waiting',
  done: 'general.agent.status.done',
  failed: 'general.agent.status.failed',
  paused: 'general.agent.status.paused',
  skipped: 'general.agent.status.skipped',
  critical: 'general.agent.severity.critical',
  warning: 'general.agent.severity.warning',
  note: 'general.agent.severity.note',
} as const satisfies Record<AgentStatus, OrvainMessageKey>;

export function statusWordKey(status: AgentStatus): OrvainMessageKey {
  return KEYS[status];
}
