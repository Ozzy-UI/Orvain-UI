import { iconCursor } from '@orvain/icons';
import { clsx } from 'clsx';
import type { OrvainTranslate } from '@orvain/utils';
import { TourCardDescription, TourCardTitle } from '../../../TourCard';
import { TourHands } from '../TourParts';
import { Hero } from './Hero';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

export interface HandsCardProps {
  ctl: TourController;
  t: OrvainTranslate;
  titleId: string;
  bodyId: string;
  heroSrc?: string | undefined;
}

/** The hands-on card: the picture, a try-it row that ticks when the target is really used, and Back, Skip tour and Next (Skip step while it is open). */
export function HandsCard({ ctl, t, titleId, bodyId, heroSrc }: HandsCardProps) {
  const { step, shown: k, n } = ctl;
  const done = ctl.done.has(step.key);
  return (
    <div>
      <div className={clsx(styles.hero, styles.heroSm)}><Hero kind={step.hero} src={heroSrc} copied={t('data.tourSpotlight.copied')} /></div>
      <TourHands
        index={k}
        total={n}
        eyebrow={step.act ? t('data.tourSpotlight.tryIt') : t('data.tourSpotlight.stepN', { current: k + 1 })}
        task={step.act ? (done ? (step.okText ?? t('data.tourSpotlight.done')) : step.act) : undefined}
        taskDone={done}
        taskIcon={iconCursor}
        waiting={!!step.act && !done}
        backLabel={t('data.tourSpotlight.back')}
        skipTourLabel={t('data.tourSpotlight.skipTour')}
        nextLabel={t('data.tourSpotlight.next')}
        finishLabel={t('data.tourSpotlight.finish')}
        skipStepLabel={t('data.tourSpotlight.skipStep')}
        skipFinishLabel={t('data.tourSpotlight.skipFinish')}
        onBack={ctl.back}
        onSkip={ctl.skip}
        onNext={ctl.next}
        marks
      >
        <TourCardTitle id={titleId}>{step.title}</TourCardTitle>
        <TourCardDescription id={bodyId}>{step.body}</TourCardDescription>
      </TourHands>
    </div>
  );
}
