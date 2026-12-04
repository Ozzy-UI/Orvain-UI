import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { KbdKey } from '../../../KbdKey';
import { Tooltip } from '../../../Tooltip';
import { tourParts } from './styles';

/** A tip the family's engine placed: the words, the shortcut, where it sits and whether it has faded in. */
export interface TourTipState {
  text: string;
  /** The shortcut shown after the words. */
  kc?: string | undefined;
  x: number;
  y: number;
  on: boolean;
}

export interface TourTipProps {
  tip: TourTipState | null;
}

/**
 * The hover tip of the tour blocks: the base Tooltip with the shortcut inside, at the place the family's engine
 * worked out. Hidden from assistive tech (the control has its own name). Shared by the three tour families.
 */
export const TourTip = forwardRef<HTMLDivElement, TourTipProps>(function TourTip({ tip }, ref) {
  if (!tip) return null;
  return (
    <Tooltip
      ref={ref}
      data-tourtip=""
      tail={false}
      className={clsx(tourParts.tip, tip.on && tourParts.tipOn)}
      style={{ left: tip.x, top: tip.y }}
      aria-hidden="true"
      shortcut={tip.kc ? <KbdKey size="xs" label={tip.kc} className={tourParts.tipKey} /> : undefined}
    >
      {tip.text}
    </Tooltip>
  );
});
