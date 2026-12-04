import { ContentDivider } from '../../../ContentDivider';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The hairline between sections of a colour card: the shared divider, run out to the card's edges. */
export const Hr = () => <ContentDivider className={styles.hr} aria-hidden="true" />;
