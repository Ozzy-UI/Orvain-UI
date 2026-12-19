import { clsx } from 'clsx';
import type { ReactNode } from 'react';
import type { LinkPerson } from '@orvain/utils';
import { linkInitials } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { IconTile } from '../../../IconTile';
import { AvatarGroup } from '../../../AvatarGroup';
import { PERSON_TONE, iconCalendar03 } from './icons';
import popStyles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';
import { styles } from './styles';

export interface DocCardProps {
  name: string;
  /** "Edited 2 min ago by Maya" */
  edited: string;
  people: readonly LinkPerson[];
  peopleLabel: string;
  /** The Share button with its popover. */
  action: ReactNode;
}

/** The page the card opens from: a document header with the people who can open it and the Share button, and a few grey lines of content. */
export function DocCard({ name, edited, people, peopleLabel, action }: DocCardProps) {
  return (
    <div className={clsx(styles.app, popStyles.stageCard)}>
      <div className={styles.appH}>
        <IconTile appearance="tone" intent="brand" size={36}>
          <IconBase icon={iconCalendar03} size={16} />
        </IconTile>
        <div className={styles.appTtl}>
          <b>{name}</b>
          <small>{edited}</small>
        </div>
        <div className={styles.acts}>
          <AvatarGroup
            className={styles.avs}
            size={28}
            max={3}
            showMore={false}
            avatars={people.map((p) => ({ id: p.id, variant: 'text', initials: linkInitials(p.name), tone: PERSON_TONE[p.tone] }))}
            role="img"
            aria-label={peopleLabel}
          />
          {action}
        </div>
      </div>
      <div className={styles.ghost} aria-hidden="true">
        <i style={{ width: '72%' }} />
        <i />
        <i style={{ width: '88%' }} />
        <i style={{ width: '54%' }} />
        <i />
        <i style={{ width: '66%' }} />
      </div>
    </div>
  );
}
