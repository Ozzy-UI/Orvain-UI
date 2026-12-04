import { useContext } from 'react';
import type { CmFace } from '@orvain/utils';
import { AvatarGroup } from '../../../AvatarGroup';
import { CommandMenuEmpty } from '../../../CommandMenu/CommandMenuEmpty';
import { CmFacesContext, cmFace } from './faces';

export interface CmEmptyProps {
  title: string;
  help: string;
  faces?: readonly CmFace[];
}

/** The empty state: a few faces and "+9", then what is missing and what to try. */
export function CmEmpty({ title, help, faces }: CmEmptyProps) {
  const photos = useContext(CmFacesContext);
  return (
    <CommandMenuEmpty
      title={title}
      description={help}
      icon={
        faces ? (
          <AvatarGroup
            variant="tight"
            size={32}
            avatars={faces.map((f) => cmFace(f, photos[f]))}
            max={faces.length}
            total={faces.length + 9}
            aria-hidden="true"
          />
        ) : undefined
      }
    />
  );
}
