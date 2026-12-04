import type { ReactNode } from 'react';
import { Badge, type BadgeIntent } from '../../../Badge';
import { IconBase } from '../../../Icon/IconBase';
import type { IconSource } from '@orvain/icons';
import { styles } from './styles';

export type TagTone = 'new' | 'ent' | 'ok' | 'err' | 'plain' | 'changed';
/** A dot-tag; `icon` swaps the dot for an icon. A Badge, kept as a name the checkbox and switch blocks already use. */
export interface DotTagProps {
  tone?: TagTone | undefined;
  icon?: IconSource | undefined;
  pop?: boolean | undefined;
  children: ReactNode;
}

const INTENT: Record<TagTone, BadgeIntent> = { new: 'brand', ent: 'purple', ok: 'success', err: 'error', plain: 'neutral', changed: 'neutral' };

export function DotTag({ tone = 'plain', icon, pop, children }: DotTagProps) {
  const cls = pop ? styles.dtPop : undefined;
  // "New" is the library's light blue badge (the one a card's `badge` slot draws): no dot.
  if (tone === 'new' && !icon) {
    return (
      <Badge size="2xs" pill appearance="lighter" intent="brand" className={cls}>
        {children}
      </Badge>
    );
  }
  return icon ? (
    <Badge size="2xs" pill appearance="soft" intent={INTENT[tone]} type="leftIcon" leadingIcon={<IconBase icon={icon} size={12} />} className={cls}>
      {children}
    </Badge>
  ) : (
    <Badge size="2xs" pill appearance="soft" intent={INTENT[tone]} statusDot dotColor={tone === 'changed' ? 'brand' : undefined} className={cls}>
      {children}
    </Badge>
  );
}
