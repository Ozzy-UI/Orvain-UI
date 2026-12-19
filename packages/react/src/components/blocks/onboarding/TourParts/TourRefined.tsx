import type { ReactNode } from 'react';
import { FlatButton } from '../../../FlatButton';
import { TourCardClose, TourCardFooter, TourCardProgress, TourCardSection, TourCardText } from '../../../TourCard';

/** The words of a Refined card. */
export interface TourRefinedCopy {
  back: string;
  next: string;
  /** Next on the last step ("Finish", "Got it"). */
  last: string;
  skipTour: string;
  /** The progress's accessible name ("2 of 4"). */
  progress: string;
  /** The key hint on the close tip. */
  closeKey: string;
}

export interface TourRefinedProps {
  /** The step shown, from 0. */
  index: number;
  total: number;
  copy: TourRefinedCopy;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  /** `data-act` on Back, Next and the close, for families whose engine reads it. */
  marks?: boolean;
  /** A picture over the words (Spotlight). */
  hero?: ReactNode;
  /** The guide before the words (a TourCardGuide). */
  guide?: ReactNode;
  /** Centre the words (a card with a picture). */
  centered?: boolean;
  /** The close as a soft button, after the footer in the tab order (a card with a picture). */
  softClose?: boolean;
  /** The step's title, description (and link). */
  children: ReactNode;
}

/**
 * The Refined tour card, shared by the three families: an optional picture or guide, the words, a close, then the
 * segments with "2 of 4", Back and Next (the last label on the last step).
 */
export function TourRefined({ index, total, copy, onBack, onNext, onSkip, marks = false, hero, guide, centered = false, softClose = false, children }: TourRefinedProps) {
  const last = index === total - 1;
  const close = <TourCardClose {...(softClose ? { look: 'soft' as const } : {})} {...(marks ? { 'data-act': 'skip' } : {})} aria-label={copy.skipTour} data-tip={copy.skipTour} data-kc={copy.closeKey} onClick={onSkip} />;
  return (
    <>
      {hero}
      <TourCardSection>
        {guide}
        <TourCardText {...(centered ? { align: 'center' as const } : {})}>{children}</TourCardText>
        {softClose ? null : close}
      </TourCardSection>
      <TourCardFooter progress={<TourCardProgress current={index} total={total} label={copy.progress} />}>
        <FlatButton variant="tertiary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} {...(marks ? { 'data-act': 'back' } : {})} disabled={index === 0} onClick={onBack}>{copy.back}</FlatButton>
        <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} data-act="next" onClick={onNext}>{last ? copy.last : copy.next}</FlatButton>
      </TourCardFooter>
      {softClose ? close : null}
    </>
  );
}
