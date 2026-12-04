import { forwardRef, type MouseEvent, type ReactNode } from 'react';
import type { IconSource } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { tourParts } from './styles';

export interface TourReplayProps {
  /** The family's refresh glyph. */
  icon: IconSource;
  /** Faded out and out of reach while a tour runs. */
  hidden: boolean;
  /** "Replay tour", or "Resume tour · 3 of 4". */
  children: ReactNode;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  /** `data-tour-keep` (the family's engine keeps it out of the dim). */
  keep?: boolean;
  /** Marks it as where focus returns when the tour ends (`data-return`). */
  returnHere?: boolean;
}

/**
 * The replay pill at the foot of a tour stage, shown once the tour is left: replay from the start, or resume
 * where it was left. Shared by the three tour families; a family sets its layer with --tour-replay-z.
 */
export const TourReplay = forwardRef<HTMLButtonElement, TourReplayProps>(function TourReplay({ icon, hidden, children, onClick, keep = false, returnHere = false }, ref) {
  return (
    <FlatButton
      ref={ref}
      variant="primary"
      intent="neutral"
      size="xsm"
      pill
      rightIcon={false}
      swapLeftIcon={<IconBase icon={icon} size={16} />}
      className={tourParts.replay}
      {...(keep ? { 'data-tour-keep': '' } : {})}
      {...(returnHere ? { 'data-return': '' } : {})}
      hidden={hidden}
      onClick={onClick}
    >
      {children}
    </FlatButton>
  );
});
