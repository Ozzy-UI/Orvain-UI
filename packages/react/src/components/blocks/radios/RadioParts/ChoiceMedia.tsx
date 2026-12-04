import type { DefaultChoice } from '@orvain/utils';
import { MarkTile } from './MarkTile';
import { RadioAvatar } from './RadioAvatar';

/** The picture or mark of a choice. */
export interface ChoiceMediaProps {
  choice: DefaultChoice;
  size?: 22 | 32 | 52 | undefined;
}

export function ChoiceMedia({ choice: o, size }: ChoiceMediaProps) {
  if (o.mark) return <MarkTile mark={o.mark} size={size} />;
  return <RadioAvatar src={o.src} initials={o.initials} {...(size === 22 ? { size: 24 as const } : {})} />;
}
