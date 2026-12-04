import type { ReactNode } from 'react';
import { Badge, type BadgeIntent } from '../../../Badge';

const INTENT: Record<string, BadgeIntent> = { acc: 'brand', b: 'brand', ok: 'success', or: 'warning' };

export interface DotTagProps {
  children: ReactNode;
  tint?: string;
}

/** A tag: a word in a soft Badge pill (no dot). Kept as the name the dropdown blocks already use. */
export function DotTag({ children, tint = '' }: DotTagProps) {
  return (
    <Badge size="2xs" pill appearance="soft" intent={INTENT[tint] ?? 'neutral'}>
      {children}
    </Badge>
  );
}
