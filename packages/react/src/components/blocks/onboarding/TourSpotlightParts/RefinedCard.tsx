import { iconArrowUpRight } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { TourCardClose, TourCardDescription, TourCardFooter, TourCardProgress, TourCardSection, TourCardText, TourCardTitle } from '../../../TourCard';
import { Hero } from './Hero';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';
import { FlatButton } from '../../../FlatButton';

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
    <div>
      <div className={styles.hero}><Hero kind={step.hero} src={heroSrc} copied={t('data.tourSpotlight.copied')} /></div>
      <TourCardSection className={styles.rcSpot}>
        <TourCardText align="center">
          <TourCardTitle id={titleId} size="lg">{step.title}</TourCardTitle>
          <TourCardDescription id={bodyId}>{step.body}</TourCardDescription>
          <a className={styles.lm} href={learnMoreHref ?? '#learn-more'} onClick={learnMoreHref ? undefined : (e) => e.preventDefault()}>{t('data.tourSpotlight.learnMore')}<IconBase icon={iconArrowUpRight} size={15} /></a>
        </TourCardText>
      </TourCardSection>
      <TourCardFooter progress={<TourCardProgress current={k} total={n} label={t('data.tourSpotlight.stepOf', { current: k + 1, total: n })} className={styles.prog} />}>
        <FlatButton variant="tertiary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} data-act="back" disabled={k === 0} onClick={ctl.back}>{t('data.tourSpotlight.back')}</FlatButton>
        <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} data-act="next" onClick={ctl.next}>{k === n - 1 ? t('data.tourSpotlight.gotIt') : t('data.tourSpotlight.next')}</FlatButton>
      </TourCardFooter>
      <TourCardClose look="soft" aria-label={t('data.tourSpotlight.skipTour')} data-tip={t('data.tourSpotlight.skipTour')} data-kc={t('data.tourSpotlight.shortcutEsc')} onClick={ctl.skip} />
    </div>
  );
}
