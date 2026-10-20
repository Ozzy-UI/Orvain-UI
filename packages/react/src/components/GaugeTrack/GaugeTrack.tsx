import type { SVGAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/GaugeTrack/GaugeTrack.module.css';
import { RATING_BAR_ITEM_ARTWORK, type GaugeTrackType, type GaugeTrackState } from './artwork';

export type { GaugeTrackType, GaugeTrackState };

export interface GaugeTrackProps extends Omit<SVGAttributes<SVGSVGElement>, 'children' | 'type'> {
  type?: GaugeTrackType;
  state?: GaugeTrackState;
  className?: string;
}

export function GaugeTrack({
  type = 'vehicle',
  state = 'empty',
  className,
  ...rest
}: GaugeTrackProps) {
  const artwork = RATING_BAR_ITEM_ARTWORK[type][state];
  const isDecorative = !rest['aria-label'];

  return (
    <svg
      role="img"
      aria-hidden={isDecorative ? true : undefined}
      viewBox={artwork.viewBox}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      className={clsx(styles.root, styles.svg, type === 'vehicle' ? styles.typeVehicle : styles.typeWave, className)}
      dangerouslySetInnerHTML={{ __html: artwork.body }}
      {...rest}
    />
  );
}
