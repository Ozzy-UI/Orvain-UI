import type { ReactNode } from 'react';
import { Badge, type BadgeIntent } from '../../../Badge';

export interface NewTagProps {
  children: ReactNode;
  tone?: 'ok' | 'mute' | undefined;
}

const INTENT: Record<'ok' | 'mute', BadgeIntent> = { ok: 'success', mute: 'neutral' };

/** The "New" tag: a soft Badge. */
export function NewTag({ children, tone }: NewTagProps) {
  return <Badge appearance="soft" intent={tone ? INTENT[tone] : 'neutral'} size="2xs" pill label={children} />;
}
