import type { OrvainTranslate } from '@orvain/utils';
import { Link } from '../../../Link';
import { TourCardDescription, TourCardTitle } from '../../../TourCard';
import { TourRefined } from '../TourParts';
import { Hero } from './Hero';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

export interface RefinedCardProps {
  ctl: TourController;
  t: OrvainTranslate;
  titleId: string;
  bodyId: string;
  heroSrc?: string | undefined;
  /** Where "Learn more" goes. */
  learnMoreHref?: string | undefined;
}

/** The refined card: a picture, a centred title and description, a Learn more link, segments, Back and Next (Got it at the end). */
export function RefinedCard({ ctl, t, titleId, bodyId, heroSrc, learnMoreHref }: RefinedCardProps) {
  const { step, shown: k, n } = ctl;
  return (
    <TourRefined
      index={k}
      total={n}
      marks
      centered
      softClose
      copy={{ back: t('data.tourSpotlight.back'), next: t('data.tourSpotlight.next'), last: t('data.tourSpotlight.gotIt'), skipTour: t('data.tourSpotlight.skipTour'), progress: t('data.tourSpotlight.stepOf', { current: k + 1, total: n }), closeKey: t('data.tourSpotlight.shortcutEsc') }}
      onBack={ctl.back}
      onNext={ctl.next}
      onSkip={ctl.skip}
      hero={<div className={styles.hero}><Hero kind={step.hero} src={heroSrc} copied={t('data.tourSpotlight.copied')} /></div>}
    >
      <TourCardTitle id={titleId} size="lg">{step.title}</TourCardTitle>
      <TourCardDescription id={bodyId}>{step.body}</TourCardDescription>
      <Link size={13} underline="hover" href={learnMoreHref ?? '#learn-more'} trailingIcon="external" {...(learnMoreHref ? {} : { onClick: (e: { preventDefault: () => void }) => e.preventDefault() })}>{t('data.tourSpotlight.learnMore')}</Link>
    </TourRefined>
  );
}
