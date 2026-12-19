import { clsx } from 'clsx';
import { Avatar } from '../Avatar';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

export interface TourCardGuideProps extends PartProps {
  /** The guide's photo. Without it, their two initials. */
  image?: string | undefined;
  name?: string | undefined;
  /** A line under the name (their role). */
  role?: string | undefined;
}

/** The guide header: the library Avatar (36), a name and a role, leaving room for the close button. Children replace the face and words. */
export function TourCardGuide({ image, name, role, className, children }: TourCardGuideProps) {
  return (
    <div className={clsx(styles.guide, className)}>
      {children ?? (
        <>
          {image ? <Avatar variant="image" size={36} src={image} aria-hidden="true" /> : name ? <Avatar variant="text" size={36} name={name} aria-hidden="true" /> : null}
          {name ? (
            <span className={styles.who}>
              <b>{name}</b>
              {role ? <small>{role}</small> : null}
            </span>
          ) : null}
        </>
      )}
    </div>
  );
}
