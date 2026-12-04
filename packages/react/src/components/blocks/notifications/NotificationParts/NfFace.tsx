import { Avatar } from '../../../Avatar';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';

export interface NfFaceProps {
  /** The memoji image. */
  src: string;
  /** `md` 36 or `sm` 24. */
  size?: 'md' | 'sm';
}

/** A memoji face: the base Avatar at 36 (a row) or 24 (a list of people). Internal to the notifications blocks. */
export function NfFace({ src, size = 'md' }: NfFaceProps) {
  return <Avatar className={styles.av} variant="memoji" src={src} size={size === 'sm' ? 24 : 36} aria-hidden />;
}
