import { Badge } from '../../../Badge';

export type TagTone = 'new' | 'ent' | 'ok' | 'plain';
const INTENT = { new: 'brand', ent: 'purple', ok: 'success', plain: 'neutral' } as const;

export interface TagProps {
  tone?: TagTone | undefined;
  label: string;
}

/** A dot tag of the radio blocks: a 2xs pill Badge with its status dot. */
export function Tag({ tone = 'plain', label }: TagProps) {
  return <Badge appearance="soft" intent={INTENT[tone]} size="2xs" pill label={label} />;
}
