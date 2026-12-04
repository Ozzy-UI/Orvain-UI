import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { Skeleton } from '../../../Skeleton';

export interface PageGhostProps {
  app?: boolean;
  lines?: number;
  double?: boolean;
}

/** A grey page under the bar: says "a page lives here" without competing. Resting Skeleton shapes (no shimmer). */
export function PageGhost({ app, lines = 2, double }: PageGhostProps) {
  if (app) {
    return (
      <div className={clsx(styles.pageG, styles.app)} aria-hidden="true">
        <Skeleton still shape="rect" height={96} radius={16} />
        <Skeleton still shape="rect" height={96} radius={16} />
        <Skeleton still shape="rect" height={96} radius={16} />
        <Skeleton still shape="rect" height={180} radius={16} className={styles.w} />
      </div>
    );
  }
  return (
    <div className={styles.pageG} aria-hidden="true">
      <Skeleton still shape="rect" height={32} radius={10} className={styles.h} />
      {double ? <Skeleton still shape="rect" height={32} radius={10} className={styles.h2} /> : null}
      <Skeleton still shape="rect" height={16} className={styles.t} />
      {lines > 1 ? <Skeleton still shape="rect" height={16} className={styles.t2} /> : null}
    </div>
  );
}
