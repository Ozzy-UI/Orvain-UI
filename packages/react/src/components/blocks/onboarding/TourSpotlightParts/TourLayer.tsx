import type { ReactNode } from 'react';
import { TourLayer as Layer } from '../TourParts';
import type { TourController } from './useTourSpotlight';

/** The tour over the stage: the shared TourLayer fed by this family's engine. The card's content comes in as children. */
export interface TourLayerProps {
  ctl: TourController;
  glide?: boolean | undefined;
  titleId: string;
  bodyId: string;
  children: ReactNode;
}

export function TourLayer({ ctl, glide = false, titleId, bodyId, children }: TourLayerProps) {
  const { layout } = ctl;
  const p = layout?.place;
  const h = layout?.hole;
  return (
    <Layer
      ref={ctl.card}
      layerRef={ctl.layer}
      innerRef={ctl.inner}
      open={ctl.on}
      glide={glide}
      leaving={ctl.out}
      hole={h ? { x: h.x, y: h.y, w: h.w, h: h.h, radius: h.r } : null}
      veils={layout?.veils}
      place={p}
      origin={p ? `${p.origin.x}px ${p.origin.y}px` : undefined}
      side={p?.side}
      tail={p?.tail ?? null}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onKeyDown={ctl.onCardKeyDown}
      onPointerDown={ctl.pointerDown}
    >
      {children}
    </Layer>
  );
}
