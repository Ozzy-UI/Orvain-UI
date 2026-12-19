import { clsx } from 'clsx';
import { Avatar } from '../../../Avatar';
import type { AvatarProps } from '../../../Avatar';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/** A person on a board: a photo or persona, else the initials of the name. */
export interface KanbanPerson {
  name: string;
  src?: string | undefined;
  persona?: string | undefined;
}

/** The Avatar props of a person: their photo (or persona), else filled initials. */
export function kanbanFaceProps(person: KanbanPerson): AvatarProps {
  return {
    variant: person.src || person.persona ? 'image' : 'text',
    name: person.name,
    alt: '',
    ...(person.src ? { src: person.src } : {}),
    ...(person.persona ? { persona: person.persona as NonNullable<AvatarProps['persona']> } : {}),
  };
}

export interface KanbanFaceProps {
  person: KanbanPerson | undefined;
  /** 20 on a card (default), 24 in a menu row. */
  size?: 20 | 24 | undefined;
  className?: string | undefined;
}

/** KanbanFace: one person as an Avatar at the ladder size (20 on cards, 24 in menus). Nothing without a person. */
export function KanbanFace({ person, size = 20, className }: KanbanFaceProps) {
  if (!person) return null;
  return <Avatar size={size} {...kanbanFaceProps(person)} className={clsx(styles.face, className)} />;
}
