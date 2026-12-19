import { forwardRef, type HTMLAttributes, type ReactNode, type RefObject } from 'react';
import { Spotlight, type SpotlightHole, type SpotlightRect } from '../../../Spotlight';
import { TourCard, type TourCardPlace } from '../../../TourCard';

export interface TourLayerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  open: boolean;
  /** The card is on its way out between steps. */
  leaving?: boolean | undefined;
  /** Moves without transitions (first placement, resize). */
  instant?: boolean | undefined;
  /** The card glides to the next target. */
  glide?: boolean | undefined;
  hole: SpotlightHole | null;
  veils?: readonly SpotlightRect[] | undefined;
  place?: TourCardPlace | null | undefined;
  width?: number | undefined;
  origin?: string | undefined;
  side?: string | undefined;
  tail?: { x: number; y: number } | null | false | undefined;
  /** The Spotlight layer, for the engine. */
  layerRef?: RefObject<HTMLDivElement | null> | undefined;
  /** The TourCard's inner panel (it clips the content to the card's corners), for the engine. */
  innerRef?: RefObject<HTMLDivElement | null> | undefined;
  children: ReactNode;
}

/**
 * The tour over the app, one copy for the three families: the Spotlight (hole, veils) and the TourCard (a
 * non-modal dialog placed by the engine, with a tail). The ref is the card; `innerRef` hands out its inner panel.
 */
export const TourLayer = forwardRef<HTMLDivElement, TourLayerProps>(function TourLayer(
  { open, leaving, instant, glide, hole, veils, place, width, origin, side, tail, layerRef, innerRef, children, ...card },
  ref,
) {
  return (
    <Spotlight ref={layerRef as RefObject<HTMLDivElement>} open={open} instant={instant} hole={hole} veils={veils}>
      <TourCard ref={ref} innerRef={innerRef as RefObject<HTMLDivElement>} open={open} glide={glide} leaving={leaving} place={place} width={width} origin={origin} side={side} tail={tail} {...card}>
        {children}
      </TourCard>
    </Spotlight>
  );
});
