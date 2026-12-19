import { KanbanCard } from '../../../KanbanCard';
import { Skeleton } from '../../../Skeleton';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

const SK_LINE = 'calc(var(--orvain-global-spacing-3) * 1px)';
const SK_TAG_H = 'calc(var(--orvain-global-spacing-5) * 1px)';
const SK_TAG_W: readonly [string, string] = ['calc(var(--orvain-global-spacing-12) * 1px)', 'var(--orvain-kanban-layout-skeleton-tag-width-short)'] as const;
const SK_PILL = 'calc(var(--orvain-border-radius-full) * 1px)';

export interface KanbanSkeletonCardProps {
  /** Lines of title. Default 2. */
  lines?: number | undefined;
  /** A cover image on top. Default off. */
  cover?: boolean | undefined;
  className?: string | undefined;
}

/** KanbanSkeletonCard: a card of Skeleton shapes (title lines, two tags, a face) shown while a board loads. */
export function KanbanSkeletonCard({ lines = 2, cover = false, className }: KanbanSkeletonCardProps) {
  return (
    <KanbanCard
      padded
      className={className}
      aria-hidden="true"
      {...(cover ? { cover: <Skeleton shape="rect" width="100%" height="100%" radius={0} /> } : {})}
    >
      <div className={styles.skeletonBody}>
        <Skeleton shape="text" lines={lines} height={SK_LINE} />
        <div className={styles.skeletonMeta}>
          <Skeleton shape="rect" width={SK_TAG_W[0]} height={SK_TAG_H} radius={SK_PILL} />
          <Skeleton shape="rect" width={SK_TAG_W[1]} height={SK_TAG_H} radius={SK_PILL} />
          <span className={styles.skeletonGrow} />
          <Skeleton shape="circle" width="var(--kb-face)" />
        </div>
      </div>
    </KanbanCard>
  );
}
