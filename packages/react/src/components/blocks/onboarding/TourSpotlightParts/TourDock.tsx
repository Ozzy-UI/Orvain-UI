import { useRef } from 'react';
import { iconGrid, iconTarget, iconCommand, iconRefreshRounded } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import { TourChecklist } from '../TourParts';
import type { TourController } from './useTourSpotlight';

const ICONS = [
  { icon: iconTarget, tone: 'blue' },
  { icon: iconGrid, tone: 'violet' },
  { icon: iconCommand, tone: 'green' },
] as const;

/**
 * The hands-on tour's checklist: the shared TourChecklist counting the steps done by hand; opening it pauses the
 * tour, and it can replay.
 */
export interface TourDockProps {
  ctl: TourController;
  t: OrvainTranslate;
}

export function TourDock({ ctl, t }: TourDockProps) {
  const pill = useRef<HTMLButtonElement | null>(null);
  const acts = ctl.steps.filter((s) => s.act);
  const total = acts.length;
  const count = ctl.done.size;
  const choose = (k: number | 'replay') => {
    ctl.engage();
    if (k === 'replay') {
      ctl.resetDone();
      ctl.start(pill.current, 0);
    } else ctl.start(pill.current, k);
  };
  return (
    <TourChecklist
      ref={pill}
      title={t('data.tourSpotlight.getStarted')}
      pillCount={`${count}/${total}`}
      headCount={t('data.tourSpotlight.doneCount', { done: count, total })}
      description={t('data.tourSpotlight.dockLabel', { done: count, total })}
      progress={total ? (count / total) * 100 : 0}
      returnHere
      onOpen={() => {
        if (ctl.active) ctl.end('pause');
      }}
      items={ctl.steps.flatMap((s, k) =>
        s.act
          ? [
              {
                key: s.key,
                label: s.short,
                secondLine: ctl.done.has(s.key) ? t('data.tourSpotlight.done') : s.time,
                done: ctl.done.has(s.key),
                icon: ICONS[k % ICONS.length]!.icon,
                tone: ICONS[k % ICONS.length]!.tone,
                onSelect: () => choose(k),
              },
            ]
          : [],
      )}
      replay={{
        icon: iconRefreshRounded,
        label: count ? t('data.tourSpotlight.replayFromStart') : t('data.tourSpotlight.startTour'),
        secondLine: t('data.tourSpotlight.tourMeta', { count: ctl.n }),
        onSelect: () => choose('replay'),
      }}
    />
  );
}
