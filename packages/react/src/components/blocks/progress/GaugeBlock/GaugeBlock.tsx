import { iconAdd01, iconMinusRounded } from '@orvain/icons';
import { useEffect, useState, type PointerEvent } from 'react';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { clsx } from 'clsx';
import {
  clamp,
  createGaugeMachine,
  gaugeDial,
  gaugeDialAngle,
  gaugeDialLit,
  gaugeScale,
  gaugeWords,
  sliderKeyValue,
} from '@orvain/utils';
import { IconButton } from '../../../IconButton';
import styles from '@orvain/styles/components/blocks/progress/ProgressRanges/ProgressRanges.module.css';
import { ProgressCar } from '../ProgressParts/ProgressCar';
import { ProgressGlyph } from '../ProgressParts/ProgressGlyph';
import { RollText } from '../../../RollText';
import { useProgressDrag } from '../ProgressParts/useDrag';
import { useProgressHold } from '../ProgressParts/useHold';
import { useProgressStore } from '../ProgressParts/useStore';
import { useProgressText } from '../ProgressParts/useProgressText';

const DIAL = gaugeDial();

export interface GaugeBlockProps {
  /** The reading's name. Default "Roll". */
  label?: string;
  /** The line under it. */
  detail?: string;
  /** The end of the scale in degrees either side. Default 35. */
  max?: number;
  /** From here the reading is a warning. Default 25. */
  warn?: number;
  /** Where the reading starts, in degrees (negative is left). Default -4. */
  defaultValue?: number;
  /** The reading changed (drag, keys, buttons or the live feed). */
  onValueChange?: (value: number) => void;
  className?: string;
}

/**
 * Gauge, refined: the same ink dial, honest and operable. A dark card with a 40-dash ring
 * whose highlighted arc follows the reading (warning past the warn angle), a vehicle at the
 * centre, the reading rolling with its side and a Near limit note. A slider: drag the dial, arrow
 * keys, Home, End; the minus and plus buttons repeat when held.
 */
export function GaugeBlock({ label, detail, max = 35, warn = 25, defaultValue = -4, onValueChange, className }: GaugeBlockProps) {
  const t = useProgressText();
  const scale = gaugeScale(max, warn);
  const floor = -max;
  const words = gaugeWords(t, scale);
  const [machine] = useState(() => createGaugeMachine({ max, value: defaultValue }));
  const { value: a } = useProgressStore(machine.store);
  useIsomorphicLayoutEffect(() => {
    machine.configure({ max });
    machine.listen({ onValueChange });
  });
  useEffect(() => () => machine.destroy(), [machine]);

  const near = Math.abs(a) > warn;
  const lit = gaugeDialLit(a, scale);
  const name = label ?? t('data.progress.gauge.roll');
  const set = (v: number) => machine.user(clamp(v, -max, max));
  const drag = useProgressDrag((e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    set(gaugeDialAngle(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2), scale));
  });
  const less = useProgressHold(() => set(machine.store.get().value - 1), a <= -max);
  const more = useProgressHold(() => set(machine.store.get().value + 1), a >= max);
  return (
    <div className={clsx(styles.root, className)}>
      <div className={clsx(styles.mock, styles.mockGauge)}>
        <div className={styles.g0}>
          <div className={styles.top}>
            <div className={styles.lbl}>
              <b>{name}</b>
              <span>{detail ?? t('data.progress.gauge.detail', { max })}</span>
            </div>
            <div className={styles.val}>
              <span className={styles.n}>
                <RollText look="digits" className={styles.roll} value={`${Math.abs(a)}°`} />
              </span>
              <span className={clsx(styles.dir, near && styles.warn)}>{near ? t('data.progress.gauge.nearLimit', { dir: words.dir(a) }) : words.dir(a)}</span>
            </div>
          </div>
          <div
            className={styles.dial}
            role="slider"
            tabIndex={0}
            aria-label={name}
            aria-valuemin={floor}
            aria-valuemax={max}
            aria-valuenow={a}
            aria-valuetext={words.text(a)}
            onKeyDown={(e) => {
              const next = sliderKeyValue(e.key, false, a, { min: -max, max, step: 1, page: 5 });
              if (next === null) return;
              e.preventDefault();
              set(next);
            }}
            {...drag}
          >
            <svg viewBox="0 0 240 240" aria-hidden="true">
              {DIAL.dashes.map((d, i) => (
                <line key={d.index} className={clsx(styles.d, d.ref && styles.ref, lit[i]?.on && styles.on, lit[i]?.warn && styles.w)} x1={d.x1} y1={d.y1} x2={d.x2} y2={d.y2} />
              ))}
              {DIAL.limits.map((l, i) => (
                <line key={i} className={styles.lim} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} />
              ))}
            </svg>
            <div className={styles.car}>
              <span className={styles.hub} />
              <ProgressCar width={64} height={44} strokeWidth={2} className={styles.carg} />
            </div>
          </div>
          <div className={styles.step}>
            <IconButton look="tertiary" intent="inverseOnDark" size="xsm" shape="round" disabled={a <= -max} aria-label={t('data.progress.gauge.further', { dir: words.dir(-1).toLowerCase() })} {...less}><ProgressGlyph glyph={iconMinusRounded} /></IconButton>
            <span className={styles.mx}>{t('data.progress.gauge.limit', { max })}</span>
            <IconButton look="tertiary" intent="inverseOnDark" size="xsm" shape="round" disabled={a >= max} aria-label={t('data.progress.gauge.further', { dir: words.dir(1).toLowerCase() })} {...more}><ProgressGlyph glyph={iconAdd01} /></IconButton>
          </div>
        </div>
      </div>
    </div>
  );
}
