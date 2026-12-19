import type { CmFace } from '@orvain/utils';
import type { AvatarGroupItem } from '../../../AvatarGroup';

const NAMES: Record<CmFace, string> = {
  ava: 'Ava Martinez',
  cara: 'Cara Brook',
  ethan: 'Ethan Cole',
  noah: 'Noah Reed',
  ryan: 'Ryan Mills',
  yellena: 'Yellena Thorn',
};

/** The Avatar of a demo person: two-letter initials on the library fill, nothing else.
 *  Decorative: the row or the list around it names the person. */
export function cmFace(face: CmFace): AvatarGroupItem {
  return {
    variant: 'text',
    initials: NAMES[face]
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2),
    'aria-hidden': true,
  };
}
