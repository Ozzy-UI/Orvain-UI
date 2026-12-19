import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { Skeleton } from '../../../Skeleton';

const RADIUS_CARD = 'calc(var(--orvain-border-radius-xl) * 1px)';
const RADIUS_BAR = 'calc(var(--orvain-border-radius-md-plus) * 1px)';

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
        <Skeleton still shape="rect" height={96} radius={RADIUS_CARD} />
        <Skeleton still shape="rect" height={96} radius={RADIUS_CARD} />
        <Skeleton still shape="rect" height={96} radius={RADIUS_CARD} />
        <Skeleton still shape="rect" height={180} radius={RADIUS_CARD} className={styles.w} />
      </div>
    );
  }
  return (
    <div className={styles.pageG} aria-hidden="true">
      <Skeleton still shape="rect" height={32} radius={RADIUS_BAR} className={styles.h} />
      {double ? <Skeleton still shape="rect" height={32} radius={RADIUS_BAR} className={styles.h2} /> : null}
      <Skeleton still shape="rect" height={16} className={styles.t} />
      {lines > 1 ? <Skeleton still shape="rect" height={16} className={styles.t2} /> : null}
    </div>
  );
}
