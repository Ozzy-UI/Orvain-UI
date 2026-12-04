import { useRef } from 'react';
import { iconGrid, iconSparkle, iconCommand, iconRefreshRounded } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { IconSquare } from '../../checkboxes/CheckboxParts';
import { TourChecklist } from '../TourParts';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

const ICONS = [
  { icon: iconSparkle, tone: 'blue' },
  { icon: iconGrid, tone: 'violet' },
  { icon: iconCommand, tone: 'green' },
] as const;

/**
 * The hands-on tour's checklist: a pill with a progress ring and, when pressed, a menu of the steps that ask
 * you to do something (ticked as you do them) and a way to replay. Opening it pauses the tour; Escape closes
 * it and returns to the pill; arrows, Home and End move through the items.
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
      className={styles.dock}
      menuClassName={styles.clist}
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
                onSelect: () => choose(k),
              },
            ]
          : [],
      )}
      leading={(row) => {
        const at = ICONS[ctl.steps.findIndex((x) => x.key === row.key) % ICONS.length]!;
        return <IconSquare icon={at.icon} tone={at.tone} size="sm" />;
      }}
      replayLeading={<span className={styles.miSq}><IconBase icon={iconRefreshRounded} size={15} /></span>}
      replay={{
        label: count ? t('data.tourSpotlight.replayFromStart') : t('data.tourSpotlight.startTour'),
        secondLine: t('data.tourSpotlight.tourMeta', { count: ctl.n }),
        onSelect: () => choose('replay'),
      }}
    />
  );
}
