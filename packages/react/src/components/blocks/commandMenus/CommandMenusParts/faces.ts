import { createContext, type CSSProperties } from 'react';
import type { CmFace } from '@orvain/utils';
import type { AvatarGroupItem } from '../../../AvatarGroup';

/** The faces of the demo people (a name to an image). Without it the faces draw initials. */
export const CmFacesContext = createContext<Partial<Record<CmFace, string>>>({});

/** Each person's soft tint behind the face. */
const TINT: Record<CmFace, string> = {
  ava: '#fff0e8',
  cara: '#fff0e8',
  ethan: '#e9f6ec',
  noah: '#ebf2ff',
  ryan: '#f3eafb',
  yellena: '#fff7d6',
};

const NAMES: Record<CmFace, string> = {
  ava: 'Ava Martinez',
  cara: 'Cara Brook',
  ethan: 'Ethan Cole',
  noah: 'Noah Reed',
  ryan: 'Ryan Mills',
  yellena: 'Yellena Thorn',
};

/** The soft Avatar of a demo person: their tint, their initials and, when there is one, their photo.
 *  Decorative: the row or the list around it names the person. */
export function cmFace(face: CmFace, src: string | undefined): AvatarGroupItem {
  return {
    variant: 'soft',
    initials: NAMES[face]
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2),
    ...(src ? { src } : {}),
    style: { '--avatar-bg': TINT[face] } as CSSProperties,
    'aria-hidden': true,
  };
}
