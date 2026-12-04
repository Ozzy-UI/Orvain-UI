import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';
import type { PartProps } from './TourCard';

export interface TourCardGuideProps extends PartProps {
  /** The guide's picture (36px round). Without it, their initial. */
  image?: string | undefined;
  name?: string | undefined;
  /** A line under the name (their role). */
  role?: string | undefined;
}

/** The guide header: a face, a name and a role, leaving room for the close button. Children replace the face and words. */
export function TourCardGuide({ image, name, role, className, children }: TourCardGuideProps) {
  return (
    <div className={clsx(styles.guide, className)}>
      {children ?? (
        <>
          {image ? <img className={styles.face} src={image} alt="" width={36} height={36} /> : <span className={styles.face} aria-hidden="true">{typeof name === 'string' ? name.slice(0, 1) : null}</span>}
          {name != null ? (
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
