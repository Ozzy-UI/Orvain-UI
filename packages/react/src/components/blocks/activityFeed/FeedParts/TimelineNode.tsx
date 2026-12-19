import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { IconTile, type IconTileIntent } from '../../../IconTile';
import { TimelineConnectorLine } from '../../data/TimelineConnectorLine';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedPieces.module.css';

export interface TimelineNodeProps {
  /** The glyph in the node (a soft Icon Tile, 28 round). */
  icon?: IconSource | undefined;
  /** The tile's colour. Default `neutral`. */
  intent?: IconTileIntent | undefined;
  /** Replaces the tile: a face, a still mark. It sits on the same 28 round node. */
  children?: ReactNode;
  /** The rail starts at the node. */
  first?: boolean | undefined;
  /** The rail ends at the node. */
  last?: boolean | undefined;
  /** Hides the rail (a node with nothing under it). */
  noRail?: boolean | undefined;
  className?: string | undefined;
}

/**
 * TimelineNode: a 28 round node (a soft Icon Tile) on a one-pixel rail (the library Timeline Connector Line).
 * Stack them in a column, one per row, with `first` on the top one and `last` on the bottom one; the rail runs the full height
 * of the row between them. Internal to the activity feed and notification blocks.
 */
export function TimelineNode({ icon, intent = 'neutral', children, first = false, last = false, noRail = false, className }: TimelineNodeProps) {
  return (
    <span className={clsx(styles.tnode, className)} data-first={first ? '' : undefined} data-last={last ? '' : undefined} aria-hidden="true">
      {noRail ? null : <TimelineConnectorLine className={styles.rail} orientation="vertical" ends="square" />}
      <span className={styles.node}>{children ?? <IconTile appearance="soft" intent={intent} size={28} shape="circle" {...(icon ? { icon } : {})} iconSize={16} />}</span>
    </span>
  );
}
