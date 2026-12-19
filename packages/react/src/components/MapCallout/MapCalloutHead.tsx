import type { HTMLAttributes, ReactNode } from 'react';
import { clsx } from 'clsx';
import { CloseButton } from '../../internal/CloseButton';
import { useGeoMap } from '../GeoMap/context';
import { Text } from '../Text';
import styles from '@orvain/styles/components/MapCallout/MapCalloutParts.module.css';

export interface MapCalloutHeadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The name ("Lisbon"). */
  title: ReactNode;
  /** What it belongs to ("Portugal"). */
  meta?: ReactNode;
  /** Shows the close button. */
  onClose?: (() => void) | undefined;
}

/** A callout's head: the title, a quiet meta and a CloseButton (on the ink surface it is the on-dark one). */
export function MapCalloutHead({ title, meta, onClose, className, ...rest }: MapCalloutHeadProps) {
  const map = useGeoMap();
  return (
    <div className={clsx(styles.head, className)} {...rest}>
      <Text as="b" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate fullTextOnHover className={styles.title}>{title}</Text>
      {meta != null && <Text as="span" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate fullTextOnHover className={styles.meta}>{meta}</Text>}
      {onClose && <CloseButton size="2xs" glyph={16} intent={map?.surface === 'ink' ? 'inverseOnDark' : 'neutral'} className={styles.close} onClick={onClose} />}
    </div>
  );
}
