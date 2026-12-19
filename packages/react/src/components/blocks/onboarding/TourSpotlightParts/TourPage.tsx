import { useEffect, useRef, useState } from 'react';
import { iconCheck, iconLayers02, iconCommand } from '@orvain/icons';
import { clsx } from 'clsx';
import type { OrvainTranslate } from '@orvain/utils';
import { SegmentedControl } from '../../../SegmentedControl';
import { AvatarButton } from '../../../AvatarButton';
import { IconBase } from '../../../Icon/IconBase';
import { Card } from '../../../Card';
import { FlatButton } from '../../../FlatButton';
import { PriceTag } from '../../../PriceTag';
import { Text } from '../../../Text';
import { TourIcon, tourParts } from '../TourParts';
import { styles } from './styles';
import type { TourTargetName } from './types';
const COPIED_MS = 1800;

export type TourDevice = 'desktop' | 'tablet' | 'phone';
const DEVICES: readonly TourDevice[] = ['desktop', 'tablet', 'phone'];

export interface TourPageProps {
  t: OrvainTranslate;
  avatarSrc?: string | undefined;
  setTarget: (name: TourTargetName) => (el: unknown) => void;
  /** The "What's new" button: starts the tour. */
  onWhatsNew: (button: HTMLElement) => void;
  onDevice?: ((device: TourDevice) => void) | undefined;
  onCopy?: (() => void) | undefined;
}

/** The block page the tour walks over: a bar with "What's new", a width switch, Copy code and a pricing card. */
export function TourPage({ t, avatarSrc, setTarget, onWhatsNew, onDevice, onCopy }: TourPageProps) {
  const [device, setDevice] = useState<TourDevice>('desktop');
  const [copied, setCopied] = useState(false);
  const group = useRef<HTMLDivElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const pick = (d: TourDevice) => {
    setDevice(d);
    onDevice?.(d);
  };
  const copy = () => {
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), COPIED_MS);
    onCopy?.();
  };
  const label = (d: TourDevice) => t(`data.tourSpotlight.${d}`);
  return (
    <>
      <div className={tourParts.bar}>
        <TourIcon icon={iconLayers02} />
        <span className={styles.crumbs}><Text as="span" size={14} weight="semiBold" tone="muted">{t('data.tourSpotlight.blocks')}</Text><Text as="b" size={14} weight="bold">{t('data.tourSpotlight.pageTitle')}</Text></span>
        <FlatButton variant="soft" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} ref={setTarget('whatsNew')} className={styles.wn} onClick={(e) => onWhatsNew(e.currentTarget)}>{t('data.tourSpotlight.whatsNew')}</FlatButton>
        <AvatarButton
          size={32}
          presence="online"
          {...(avatarSrc ? { src: avatarSrc } : {})}
          aria-label={t('data.tourSpotlight.profile')}
          data-tip={t('data.tourSpotlight.yourStatus')}
        />
      </div>
      <div className={styles.tools}>
        <SegmentedControl
          ref={(el) => { group.current = el as HTMLDivElement | null; setTarget('device')(el); }}
          size="36"
          tabs
          pill
          fullWidth={false}
          aria-label={t('data.tourSpotlight.previewWidth')}
          items={DEVICES.map((d) => ({ value: d, label: label(d) }))}
          value={device}
          onValueChange={(v) => pick(v as TourDevice)}
        />
        <span className={tourParts.sp} />
        <FlatButton variant="soft" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} swapLeftIcon={<IconBase icon={copied ? iconCheck : iconCommand} size={16} />} ref={setTarget('copy')} className={styles.gbtn} aria-label={copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode')} onClick={copy}>
          <span className={styles.lb}>{copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode')}</span>
        </FlatButton>
      </div>
      <div className={styles.pv} role="tabpanel" aria-label={t('data.tourSpotlight.preview')}>
        <div className={clsx(styles.pvf, device === 'tablet' && styles.pvfTablet, device === 'phone' && styles.pvfPhone)}>
          <Card variant="flat" radius="xl" padding="md" className={styles.price}>
            <Text size={12} weight="semiBold" tone="muted">{t('data.tourSpotlight.planTeam')}</Text>
            <PriceTag amount={Number.parseFloat(t('data.tourSpotlight.price').replace(/[^\d.]/g, '')) || 0} symbol={t('data.tourSpotlight.price').replace(/[\d\s.,]/g, '')} unit={t('data.tourSpotlight.perSeat')} size="lg" animate={false} />
            <ul className={styles.feats}>
              {(['featUnlimited', 'featLibrary', 'featSupport'] as const).map((k) => (
                <li key={k}><IconBase icon={iconCheck} size={16} /><Text size={12} weight="medium" tone="secondary">{t(`data.tourSpotlight.${k}`)}</Text></li>
              ))}
            </ul>
            <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} className={styles.pbtn}>{t('data.tourSpotlight.startTrial')}</FlatButton>
          </Card>
        </div>
      </div>
    </>
  );
}
