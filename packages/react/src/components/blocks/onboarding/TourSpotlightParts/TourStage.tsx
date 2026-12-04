import { iconRefreshRounded } from '@orvain/icons';
import { useId, type ReactNode } from 'react';
import { clsx } from 'clsx';

import type { OrvainTranslate } from '@orvain/utils';
import { TourLayer } from './TourLayer';
import { TourPage, type TourDevice } from './TourPage';
import { TourReplay, TourTip } from '../TourParts';
import { cb, styles } from './styles';
import { useTourTip } from './useTourTip';
import type { TourController } from './useTourSpotlight';
import { LiveRegion } from '../../../LiveRegion';

export interface TourCardContext {
  titleId: string;
  bodyId: string;
}

export interface TourStageProps {
  ctl: TourController;
  t: OrvainTranslate;
  glide?: boolean;
  hands?: boolean;
  avatarSrc?: string | undefined;
  /** The replay pill shows once the tour has ended (the hands-on tour has its dock instead). */
  replay?: boolean;
  className?: string | undefined;
  onDevice?: ((device: TourDevice) => void) | undefined;
  onCopy?: (() => void) | undefined;
  /** The step card's content. */
  card: (ids: TourCardContext) => ReactNode;
  /** Anything else that sits on the page (the dock). */
  children?: ReactNode;
}

/** The block's frame: the page, the tour layer, the replay pill and the tooltips, with the live region for "Step n of m". */
export function TourStage({ ctl, t, glide, hands, avatarSrc, replay = true, className, onDevice, onCopy, card, children }: TourStageProps) {
  const id = useId();
  const ids = { titleId: `${id}t`, bodyId: `${id}d` };
  const { tip, tipRef, tipProps } = useTourTip(ctl.stage);
  return (
    <div className={clsx(cb.root, styles.root, className)}>
      <LiveRegion role="status" message={ctl.live} />
      <div className={styles.mock}>
        {/* The stage hears Escape, the arrows and Tab for the tour running over it; every control inside is a real button. */}
        {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
        <div
          ref={ctl.stage}
          className={styles.app}
          onKeyDown={(e) => { ctl.onKeyDown(e); }}
          onKeyDownCapture={tipProps.onKeyDownCapture}
          onFocus={(e) => { ctl.onFocus(e); tipProps.onFocus(e); }}
          onBlur={tipProps.onBlur}
          onPointerOver={tipProps.onPointerOver}
          onPointerDown={tipProps.onPointerDown}
        >
          <TourPage t={t} avatarSrc={avatarSrc} setTarget={ctl.setTarget} onWhatsNew={(b) => ctl.start(b, 0)} onDevice={onDevice} onCopy={onCopy} />
          <TourLayer ctl={ctl} glide={glide} hands={hands} {...ids}>{card(ids)}</TourLayer>
          {replay ? (
            <TourReplay icon={iconRefreshRounded} returnHere hidden={!ctl.ended} onClick={(e) => ctl.start(e.currentTarget, ctl.resumeAt)}>{ctl.resumeAt > 0 ? t('data.tourSpotlight.resume', { current: ctl.resumeAt + 1, total: ctl.n }) : t('data.tourSpotlight.replay')}</TourReplay>
          ) : null}
          {children}
          <TourTip ref={tipRef} tip={tip} />
        </div>
      </div>
    </div>
  );
}
