import { useMemo } from 'react';
import { Asset } from '../../../Asset';
import { REACTIONS } from '../../textareas/TaggingThreadBlock/reactions';

export interface NfEmojiProps {
  /** `heart`, `grin` or `smile`. */
  id: string;
  size?: number;
}

/** The design system's emoji of a reaction. Internal to the notifications blocks. */
export function NfEmoji({ id, size = 16 }: NfEmojiProps) {
  const def = useMemo(() => REACTIONS.find((r) => r.id === id), [id]);
  return def ? <Asset asset={def.asset} size={size} /> : null;
}
