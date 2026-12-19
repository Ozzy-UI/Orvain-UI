import { useMemo } from 'react';
import { TOUR_CARD_WIDTH, enDataTourSpotlight } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { defaultSteps, RefinedCard, TourStage, useTourSpotlight, type TourEndReason, type TourSpotlightStep } from '../TourSpotlightParts';


export interface TourSpotlightBlockProps {
  /** The steps of the tour; each one names the control it points at, its picture and its words. Defaults to the three-step "What's new". */
  steps?: readonly TourSpotlightStep[] | undefined;
  /** The photo of the first step. */
  heroSrc?: string | undefined;
  /** The profile picture in the page's bar. */
  avatarSrc?: string | undefined;
  /** Where "Learn more" goes. */
  learnMoreHref?: string | undefined;
  /** Start the tour on mount. Default true. */
  autoStart?: boolean | undefined;
  /** Fires when a step is shown, with its index. */
  onStepChange?: ((index: number) => void) | undefined;
  /** Fires when the tour ends: finished, skipped or paused. */
  onEnd?: ((reason: TourEndReason) => void) | undefined;

  className?: string | undefined;
}

/** Tour Spotlight: the image card as a three-step "What's new". Every step has its own picture (the block's photo, then pictures drawn in the product's style) and its own target; the cut-out slides from one control to the next and the card flips and shifts to stay inside the stage. Focus moves into the card, Back and Next keep it there, Escape ends the tour and returns focus. */
export function TourSpotlightBlock({ steps, heroSrc, avatarSrc, learnMoreHref, autoStart = true, onStepChange, onEnd, className }: TourSpotlightBlockProps) {
  const t = useMessages(enDataTourSpotlight);
  const list = useMemo(() => steps ?? defaultSteps(t), [steps, t]);
  const ctl = useTourSpotlight({ steps: list, t, width: TOUR_CARD_WIDTH, autoStart, onStepChange, onEnd });
  return (
    <TourStage
      ctl={ctl}
      t={t}
      avatarSrc={avatarSrc}
      className={className}
      card={(ids) => <RefinedCard ctl={ctl} t={t} titleId={ids.titleId} bodyId={ids.bodyId} heroSrc={heroSrc} learnMoreHref={learnMoreHref} />}
    />
  );
}
