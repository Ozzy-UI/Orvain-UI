import { Logo } from '../../../Asset/Logo';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface SourceLogoProps {
  source: string;
  small?: boolean;
}

/** The source's mark on its white tile (the base Logo tile). Only Slack ships. */
export function SourceLogo({ source, small = false }: SourceLogoProps) {
  return <Logo name="slack" appearance="tile" tileTone="light" tileSize={small ? 'xs' : 'lg'} label={source} className={styles.logoTile} />;
}
