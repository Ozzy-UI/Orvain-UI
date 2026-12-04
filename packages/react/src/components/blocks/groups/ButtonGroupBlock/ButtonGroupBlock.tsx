import { useId, useMemo, useState } from 'react';
import { bgCapital, bgRanges, bgShowOptions, type BgRangeInfo } from '@orvain/utils';
import { enButtonGroups } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { NarrowDash } from '../../../NarrowDash';
import {
  ConnectedGroup,
  GroupCard,
  GroupRoot,
  SeparatedGroup,
  groupDd,
  groupStyles as styles,
  useAnnounce,
} from '../GroupParts';

export interface ButtonGroupBlockProps {
  /** Longer copy in every slot. */
  long?: boolean;
  /** Controlled range: `day`, `week`, `month` or `year`. */
  range?: 'day' | 'week' | 'month' | 'year';
  defaultRange?: 'day' | 'week' | 'month' | 'year';
  onRangeChange?: (range: BgRangeInfo['key']) => void;
  className?: string | undefined;
}

/**
 * Button group (refined): a connected Day / Week / Month / Year group (one container, one
 * border, round outer corners) that drives a real caption, and under it the separated
 * join, three pills that toggle on their own with a check that grows in. Every cell is a
 * button with `aria-pressed` and the neutral ring.
 */
export function ButtonGroupBlock({
  long = false,
  range,
  defaultRange = 'week',
  onRangeChange,
  className,
}: ButtonGroupBlockProps) {
  const t = useMessages(enButtonGroups);
  const id = useId();
  const [say, live] = useAnnounce();
  const ranges = useMemo(() => bgRanges(long), [long]);
  const shows = useMemo(() => bgShowOptions(long), [long]);
  const [current, setCurrent] = useControllableState<BgRangeInfo['key']>({
    value: range,
    defaultValue: defaultRange,
    onChange: onRangeChange,
  });
  const [on, setOn] = useState<string[]>(() => shows.filter((s) => s.on).map((s) => s.key));
  const info = ranges.find((r) => r.key === current) ?? ranges[1]!;
  const shown = shows.filter((s) => on.includes(s.key));
  return (
    <GroupRoot className={className}>
      <div className={styles.stack}>
        <GroupCard width={520} label={t('groups.calendarRange')}>
          <div className={`${styles.bd} ${styles.bdTop}`}>
            <div className={styles.cap}>
              <span key={info.key} className={`${styles.capBig} ${styles.swap}`} aria-live="polite">
                {info.dash ? <NarrowDash text={info.big} decorative /> : info.big}
              </span>
              <span key={`${info.key}-s`} className={`${styles.capSub} ${styles.swap}`}>
                {info.sub}
              </span>
            </div>
            <ConnectedGroup
              label={t('groups.calendarRange')}
              full
              items={ranges.map((r) => ({ key: r.key, label: r.label }))}
              pressed={[current]}
              onToggle={(k) => setCurrent(k as BgRangeInfo['key'])}
            />
            <div className={styles.showRow}>
              <span className={groupDd.ovl} id={`${id}-show`}>
                {t('groups.show')}
              </span>
              <SeparatedGroup
                labelledBy={`${id}-show`}
                items={shows.map((s) => ({ key: s.key, label: s.label }))}
                pressed={on}
                onToggle={(k) => {
                  const next = on.includes(k) ? on.filter((x) => x !== k) : [...on, k];
                  setOn(next);
                  const label = shows.find((s) => s.key === k)!.label;
                  say(t(next.includes(k) ? 'groups.shown' : 'groups.hidden', { label }));
                }}
              />
            </div>
            <p className={styles.state}>
              {shown.length ? (
                <>
                  {t('groups.showing')}{' '}
                  <b>
                    {bgCapital(
                      shown
                        .map((s) => s.label)
                        .join(', ')
                        .toLowerCase(),
                    )}
                  </b>
                </>
              ) : (
                t('groups.showingNone')
              )}
            </p>
          </div>
        </GroupCard>
      </div>
      {live}
    </GroupRoot>
  );
}
ButtonGroupBlock.displayName = 'ButtonGroupBlock';
