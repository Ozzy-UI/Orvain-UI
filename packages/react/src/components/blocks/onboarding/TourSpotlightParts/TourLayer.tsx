import type { ReactNode, MutableRefObject, RefObject } from 'react';
import { Spotlight } from '../../../Spotlight';
import { TourCard } from '../../../TourCard';
import { styles } from './styles';
import { TONE } from './steps';
import type { TourController } from './useTourSpotlight';

/**
 * The tour over the stage: the Spotlight (blurred panes and a cut-out that takes the target's own shape, a
 * pulse on the target of a hands-on step) and the TourCard, a non-modal dialog with its tail. The card's
 * content comes in as children.
 */
export interface TourLayerProps {
  ctl: TourController;
  glide?: boolean | undefined;
  hands?: boolean | undefined;
  titleId: string;
  bodyId: string;
  children: ReactNode;
}

/** The TourCard's inner panel (it clips the content to the card's corners) rides on the card ref. */
const bindCard = (card: RefObject<HTMLDivElement>, inner: RefObject<HTMLDivElement>) => (el: HTMLDivElement | null) => {
  (card as MutableRefObject<HTMLDivElement | null>).current = el;
  (inner as MutableRefObject<HTMLDivElement | null>).current = el?.querySelector<HTMLDivElement>(':scope > [data-ods-tour-card-inner]') ?? null;
};

export function TourLayer({ ctl, glide = false, hands = false, titleId, bodyId, children }: TourLayerProps) {
  const { layout, step } = ctl;
  const act = hands && ctl.active && !!ctl.steps[ctl.index]?.act && !ctl.done.has(ctl.steps[ctl.index]!.key);
  const p = layout?.place;
  const h = layout?.hole;
  return (
    <Spotlight ref={ctl.layer} open={ctl.on} pulse={act} hole={h ? { x: h.x, y: h.y, w: h.w, h: h.h, radius: h.r } : null} veils={layout?.veils}>
      {/* The step card is a non-modal dialog: it wraps Tab inside itself and marks the tour as engaged. */}
      <TourCard
        ref={bindCard(ctl.card, ctl.inner)}
        open={ctl.on}
        glide={glide}
        leaving={ctl.out}
        place={p}
        origin={p ? `${p.origin.x}px ${p.origin.y}px` : undefined}
        side={p?.side}
        tail={p?.tail ?? null}
        className={styles.card}
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        data-tone={TONE[step.hero]}
        onKeyDown={ctl.onCardKeyDown}
        onPointerDown={ctl.pointerDown}
      >
        {children}
      </TourCard>
    </Spotlight>
  );
}
