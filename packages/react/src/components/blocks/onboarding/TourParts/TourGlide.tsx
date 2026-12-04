import type { ReactNode } from 'react';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { IconButton } from '../../../IconButton';
import { RollText } from '../../../RollText';
import { TourCardCounter, TourCardFooter, TourCardHeader, TourCardLine, TourCardSection } from '../../../TourCard';
import { rollClass } from '../../checkboxes/CheckboxParts/styles';

const pad = (v: number) => String(v).padStart(2, '0');

export interface TourGlideProps {
  /** The step shown, from 0. */
  index: number;
  total: number;
  /** "Step" before the rolling digits. */
  stepWord: string;
  /** What follows the digits ("/ 04"). */
  of: string;
  skipLabel: string;
  backLabel: string;
  nextLabel: string;
  finishLabel: string;
  /** How much of the progress line is filled, 0 to 100. */
  progress: number;
  onSkip: () => void;
  onBack: () => void;
  onNext: () => void;
  /** Something before the counter (the family's step square). */
  lead?: ReactNode;
  /** `data-act` on Skip and Back too, for families whose engine reads it. */
  marks?: boolean;
  /** A class on Next for the last step. */
  lastClassName?: string | undefined;
  /** The step's title and words. */
  children: ReactNode;
}

/**
 * The body of the Glide tour card: "Step 02 / 04" with rolling digits and Skip, the step's words, then a round Back,
 * a progress line and an ink Next (Finish on the last step). Shared by the three tour families.
 */
export function TourGlide({ index, total, stepWord, of, skipLabel, backLabel, nextLabel, finishLabel, progress, onSkip, onBack, onNext, lead, marks = false, lastClassName, children }: TourGlideProps) {
  const last = index === total - 1;
  return (
    <TourCardSection tight>
      <TourCardHeader>
        {lead}
        <TourCardCounter label={stepWord} value={<RollText look="digits" value={pad(index + 1)} className={rollClass} />} of={of} />
        <FlatButton variant="tertiary" intent="neutral" size="2xs" pill leftIcon={false} rightIcon={false} {...(marks ? { 'data-act': 'skip' } : {})} onClick={onSkip}>{skipLabel}</FlatButton>
      </TourCardHeader>
      {children}
      <TourCardFooter look="bare">
        <IconButton size={36} look="soft" shape="round" icon={iconChevronLeft} {...(marks ? { 'data-act': 'back' } : {})} aria-label={backLabel} data-tip={backLabel} data-kc="←" disabled={index === 0} onClick={onBack} />
        <TourCardLine value={progress} />
        <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} swapRightIcon={last ? null : <IconBase icon={iconChevronRight} size={16} />} className={last ? lastClassName : undefined} data-act="next" onClick={onNext}>{last ? finishLabel : nextLabel}</FlatButton>
      </TourCardFooter>
    </TourCardSection>
  );
}
