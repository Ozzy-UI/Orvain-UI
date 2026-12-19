import { Avatar, type AvatarPresence } from '../../../Avatar';
import { AvatarGroup } from '../../../AvatarGroup';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

/** The sizes a feed face takes (the Avatar ladder). */
export type FeedFaceSize = 16 | 20 | 24 | 28 | 36;

export interface FeedFaceProps {
  /** A memoji or photo. Without it, the face shows the initials of `name`. */
  src?: string | undefined;
  /** The person's name: the initials (two letters) when there is no `src`. */
  name?: string | undefined;
  /** Two faces (image sources) folded into one library Avatar Group. Wins over `src`. */
  faces?: readonly string[] | undefined;
  /** Default 36. */
  size?: FeedFaceSize | undefined;
  /** A presence dot cut out of the surface behind (single face only). */
  presence?: AvatarPresence | undefined;
  className?: string | undefined;
}

/**
 * FeedFace: the one face of the feed. A library Avatar (a memoji, or two initials) on the
 * Avatar ladder, or an Avatar Group of two folded over each other. No CSS scale, no hand-sized box.
 * Decorative (`aria-hidden`): the sentence carries the name. Internal to the activity feed and notification blocks.
 */
export function FeedFace({ src, name, faces, size = 36, presence, className }: FeedFaceProps) {
  if (faces && faces.length > 1) {
    return (
      <AvatarGroup
        size={size}
        ring
        showMore={false}
        {...(className ? { className } : {})}
        aria-hidden="true"
        avatars={faces.map((f) => ({ variant: 'memoji' as const, src: f, 'aria-hidden': true }))}
      />
    );
  }
  const first = faces?.[0] ?? src;
  return (
    <span className={className ? `${styles.face} ${className}` : styles.face} aria-hidden="true">
      {first ? (
        <Avatar variant="memoji" src={first} size={size} {...(presence ? { presence } : {})} aria-hidden />
      ) : (
        <Avatar variant="text" size={size} {...(name ? { name } : {})} {...(presence ? { presence } : {})} aria-hidden />
      )}
    </span>
  );
}
