import type { ReactNode } from 'react';
import type { IconDefinition } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { TourCardEyebrow, TourCardFooter, TourCardHeader, TourCardProgress, TourCardSection, TourCardTask } from '../../../TourCard';

export interface TourHandsProps {
  /** The step shown, from 0. */
  index: number;
  total: number;
  /** "Try it" on a step that asks you to do something, "Step 2" otherwise. */
  eyebrow: string;
  /** The thing to do (or, once done, the well-done line); none on a step that only shows. */
  task?: string | undefined;
  taskDone?: boolean;
  /** The task row's icon while it waits (TourCardTask's magic wand by default). */
  taskIcon?: IconDefinition | undefined;
  /** The step still waits for you: Next becomes a quiet "Skip step". */
  waiting: boolean;
  backLabel: string;
  skipTourLabel: string;
  nextLabel: string;
  finishLabel: string;
  skipStepLabel: string;
  skipFinishLabel: string;
  onBack: () => void;
  onSkip: () => void;
  onNext: () => void;
  /** `data-act` on Back and Skip too, for families whose engine reads it. */
  marks?: boolean;
  /** The step's title and words. */
  children: ReactNode;
}

/**
 * The body of the Hands-on tour card: "Try it" with the step pips, the step's words and the task row, then Back,
 * Skip tour and Next (a quiet "Skip step" while the task waits). Shared by the three tour families.
 */
export function TourHands({ index, total, eyebrow, task, taskDone = false, taskIcon, waiting, backLabel, skipTourLabel, nextLabel, finishLabel, skipStepLabel, skipFinishLabel, onBack, onSkip, onNext, marks = false, children }: TourHandsProps) {
  const last = index === total - 1;
  return (
    <>
      <TourCardSection tight>
        <TourCardHeader>
          <TourCardEyebrow>{eyebrow}</TourCardEyebrow>
          <TourCardProgress current={index} total={total} />
        </TourCardHeader>
        {children}
        {task != null ? <TourCardTask done={taskDone} icon={taskIcon}>{task}</TourCardTask> : null}
      </TourCardSection>
      <TourCardFooter look="row">
        <FlatButton variant="tertiary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} {...(marks ? { 'data-act': 'back' } : {})} disabled={index === 0} onClick={onBack}>{backLabel}</FlatButton>
        <FlatButton variant="tertiary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} {...(marks ? { 'data-act': 'skip' } : {})} onClick={onSkip}>{skipTourLabel}</FlatButton>
        {waiting ? (
          <FlatButton variant="tertiary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} data-act="next" onClick={onNext}>{last ? skipFinishLabel : skipStepLabel}</FlatButton>
        ) : (
          <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} data-act="next" onClick={onNext}>{last ? finishLabel : nextLabel}</FlatButton>
        )}
      </TourCardFooter>
    </>
  );
}
