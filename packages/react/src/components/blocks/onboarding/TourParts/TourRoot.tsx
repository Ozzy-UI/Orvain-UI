import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { LiveRegion } from '../../../LiveRegion';
import { tourParts } from './styles';

export interface TourRootProps {
  /** The announcement ("Step 2 of 4"). */
  live: string;
  className?: string | undefined;
  children: ReactNode;
}

/** The block's frame, shared by the three families: the root (container, tokens), a live region and the mock's width. */
export function TourRoot({ live, className, children }: TourRootProps) {
  return (
    <div className={clsx(tourParts.root, className)}>
      <LiveRegion role="status" message={live} />
      <div className={tourParts.mock}>{children}</div>
    </div>
  );
}
