import type { ReactNode } from 'react';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { IconButton } from '../../../IconButton';
import { RollText } from '../../../RollText';
import { TourCardCounter, TourCardFooter, TourCardHeader, TourCardLine, TourCardSection } from '../../../TourCard';
import { rollClass } from '../../checkboxes/CheckboxParts/styles';

/** The words of a Glide card. */
export interface TourGlideCopy {
  /** "Step" before the rolling digits. */
  stepWord: string;
  /** What follows the digits ("of 4"). */
  of: string;
  skip: string;
  back: string;
  next: string;
  finish: string;
}

export interface TourGlideProps {
  /** The step shown, from 0. */
  index: number;
  total: number;
  copy: TourGlideCopy;
  /** How much of the progress line is filled, 0 to 100. */
  progress: number;
  onSkip: () => void;
  onBack: () => void;
  onNext: () => void;
  /** Something before the counter (the family's step icon). */
  lead?: ReactNode;
  /** `data-act` on Skip and Back too, for families whose engine reads it. */
  marks?: boolean;
  /** The step's title and words. */
  children: ReactNode;
}

/**
 * The body of the Glide tour card: "Step 2 of 4" with rolling digits and Skip, the step's words, then a round Back,
 * a progress line and an ink Next (Finish on the last step). Shared by the three tour families.
 */
export function TourGlide({ index, total, copy, progress, onSkip, onBack, onNext, lead, marks = false, children }: TourGlideProps) {
  const last = index === total - 1;
  return (
    <TourCardSection tight>
      <TourCardHeader>
        {lead}
        <TourCardCounter label={`${copy.stepWord} `} value={<RollText look="digits" value={String(index + 1)} className={rollClass} />} of={` ${copy.of}`} />
        <FlatButton variant="tertiary" intent="neutral" size="2xs" pill leftIcon={false} rightIcon={false} {...(marks ? { 'data-act': 'skip' } : {})} onClick={onSkip}>{copy.skip}</FlatButton>
      </TourCardHeader>
      {children}
      <TourCardFooter look="bare">
        <IconButton size={36} look="soft" shape="round" icon={iconChevronLeft} {...(marks ? { 'data-act': 'back' } : {})} aria-label={copy.back} data-tip={copy.back} data-kc="←" disabled={index === 0} onClick={onBack} />
        <TourCardLine value={progress} />
        <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} swapRightIcon={last ? null : <IconBase icon={iconChevronRight} size={16} />} data-act="next" onClick={onNext}>{last ? copy.finish : copy.next}</FlatButton>
      </TourCardFooter>
    </TourCardSection>
  );
}
