import { useEffect, useRef, useState } from 'react';
import { iconCheck, iconLayers02, iconCommand } from '@orvain/icons';
import { clsx } from 'clsx';
import type { OrvainTranslate } from '@orvain/utils';
import { SegmentedControl } from '../../../SegmentedControl';
import { AvatarButton } from '../../../AvatarButton';
import { IconBase } from '../../../Icon/IconBase';
import { FlatButton } from '../../../FlatButton';
import { styles } from './styles';
import type { TourTargetName } from './types';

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
    timer.current = setTimeout(() => setCopied(false), 1800);
    onCopy?.();
  };
  const label = (d: TourDevice) => t(`data.tourSpotlight.${d}`);
  return (
    <>
      <div className={styles.bar}>
        <span className={styles.bm} aria-hidden="true"><IconBase icon={iconLayers02} size={16} /></span>
        <span className={styles.crumbs}><span>{t('data.tourSpotlight.blocks')}</span><b>{t('data.tourSpotlight.pageTitle')}</b></span>
        <FlatButton variant="soft" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} swapLeftIcon={<i className={styles.wnDot} aria-hidden="true" />} ref={setTarget('whatsNew')} className={styles.wn} onClick={(e) => onWhatsNew(e.currentTarget)}>{t('data.tourSpotlight.whatsNew')}</FlatButton>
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
          fullWidth={false}
          aria-label={t('data.tourSpotlight.previewWidth')}
          items={DEVICES.map((d) => ({ value: d, label: label(d) }))}
          value={device}
          onValueChange={(v) => pick(v as TourDevice)}
        />
        <span className={styles.sp} />
        <FlatButton variant="soft" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} swapLeftIcon={<IconBase icon={copied ? iconCheck : iconCommand} size={16} />} ref={setTarget('copy')} className={styles.gbtn} aria-label={copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode')} onClick={copy}>
          <span className={styles.lb}>{copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode')}</span>
        </FlatButton>
      </div>
      <div className={styles.pv} role="tabpanel" aria-label={t('data.tourSpotlight.preview')}>
        <div className={clsx(styles.pvf, device === 'tablet' && styles.pvfTablet, device === 'phone' && styles.pvfPhone)}>
          <div className={styles.price}>
            <span className={styles.ovl}>{t('data.tourSpotlight.planTeam')}</span>
            <div className={styles.amt}>{t('data.tourSpotlight.price')} <small>{t('data.tourSpotlight.perSeat')}</small></div>
            <ul className={styles.feats}>
              {(['featUnlimited', 'featLibrary', 'featSupport'] as const).map((k) => (
                <li key={k}><IconBase icon={iconCheck} size={16} />{t(`data.tourSpotlight.${k}`)}</li>
              ))}
            </ul>
            <FlatButton variant="primary" intent="neutral" size="xsm" pill leftIcon={false} rightIcon={false} className={styles.pbtn}>{t('data.tourSpotlight.startTrial')}</FlatButton>
          </div>
        </div>
      </div>
    </>
  );
}
