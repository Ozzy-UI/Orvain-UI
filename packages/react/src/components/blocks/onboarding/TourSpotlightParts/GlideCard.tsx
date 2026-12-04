import { tourCarouselOffset, tourProgress } from '@orvain/utils';
import type { OrvainTranslate } from '@orvain/utils';
import { TourCardDescription, TourCardTitle } from '../../../TourCard';
import { TourGlide } from '../TourParts';
import { Hero } from './Hero';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

const pad = (n: number) => String(n).padStart(2, '0');

export interface GlideCardProps {
  ctl: TourController;
  t: OrvainTranslate;
  titleId: string;
  bodyId: string;
  heroSrc?: string | undefined;
}

/** The glide card: an inset picture strip that slides in step with the card, a rolling counter, a progress line, a round Back and an ink Next. */
export function GlideCard({ ctl, t, titleId, bodyId, heroSrc }: GlideCardProps) {
  const { step, shown: k, n, steps } = ctl;
  return (
    <>
      <div className={styles.media} aria-hidden="true">
        <div className={styles.strip} style={{ transform: `translateX(${tourCarouselOffset(k)}%)` }}>
          {steps.map((s) => <div key={s.key}><Hero kind={s.hero} src={heroSrc} copied={t('data.tourSpotlight.copied')} /></div>)}
        </div>
      </div>
      <TourGlide
        index={k}
        total={n}
        stepWord={t('data.tourSpotlight.stepWord')}
        of={`/ ${pad(n)}`}
        skipLabel={t('data.tourSpotlight.skip')}
        backLabel={t('data.tourSpotlight.back')}
        nextLabel={t('data.tourSpotlight.next')}
        finishLabel={t('data.tourSpotlight.finish')}
        progress={tourProgress(k, n)}
        onSkip={ctl.skip}
        onBack={ctl.back}
        onNext={ctl.next}
        marks
      >
        <TourCardTitle key={`t${k}`} id={titleId} swap>{step.title}</TourCardTitle>
        <TourCardDescription key={`b${k}`} id={bodyId} swap>{step.body}</TourCardDescription>
      </TourGlide>
    </>
  );
}
