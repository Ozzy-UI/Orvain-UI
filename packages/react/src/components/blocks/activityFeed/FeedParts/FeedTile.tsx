import { FileTile } from '../../../FileTile';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface FeedTileProps {
  name: string;
  type: string;
  meta?: string | undefined;
  /** Pressing it opens the link. */
  onOpen: () => void;
}

/** The feed's attachment: the base File Tile as a button that opens its link. Internal to the activity feed blocks. */
export function FeedTile({ name, type, meta, onOpen }: FeedTileProps) {
  return <FileTile surface="light" className={styles.tile} name={name} type={type} meta={meta} onClick={onOpen} />;
}
