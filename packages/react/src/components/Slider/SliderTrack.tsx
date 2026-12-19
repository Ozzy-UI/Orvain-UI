import { forwardRef, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { clsx } from 'clsx';
import {
  rangeDrag,
  rangeGrab,
  segmentAtFraction,
  sliderFraction,
  sliderStepKey,
  sliderValueAtFraction,
  trackFraction,
  SLIDER_INSET,
  type RangeKnob,
} from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import { useTrackDrag } from '../../internal/useTrackDrag';
import styles from '@orvain/styles/components/Slider/SliderTrack.module.css';
import railStyles from '@orvain/styles/components/Slider/Slider.module.css';
import type { SliderProps } from './Slider';
import type { SliderMarkLabel, SliderRange, SliderThumb, SliderValue } from './types';
import { SliderFields } from './SliderFields';

export type SliderTrackProps = SliderProps;

const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 20 });
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** Left edge of stop `k` of `n`, with the pointer mapping's inset. */
const stopAt = (k: number, n: number, inset: number) => `calc(${inset}px + (100% - ${inset * 2}px) * ${n > 1 ? k / (n - 1) : 0})`;
/** Left edge of a value `f` (0..1) along the track, with the pointer mapping's inset. */
const fracAt = (f: number, inset: number) => `calc(${inset}px + (100% - ${inset * 2}px) * ${f})`;

/**
 * The track looks (track / slim / thin / segments / fader) on the WAI-ARIA slider engine: `role="slider"` knobs with
 * arrows, Page Up/Down, Home/End and aria-valuetext; a press on the track jumps the nearest knob there and focuses
 * it, a drag follows the pointer (captured); a range knob stops at its partner and `band` drags the fill.
 */
export const SliderTrack = forwardRef<HTMLDivElement, SliderTrackProps>(function SliderTrack(
  {
    look = 'track',
    value,
    defaultValue,
    min: minProp,
    max: maxProp,
    step = 1,
    largeStep,
    minDistance = 0,
    steps,
    marks,
    markLabels,
    markStyle = 'dots',
    snap = false,
    band = false,
    draw = false,
    stepBy,
    empty = false,
    emptyValueText,
    trackSize,
    inset: insetProp,
    orientation = 'horizontal',
    thumbSize,
    thumbWidth,
    thumbContent,
    backdrop,
    segmentHeights,
    offAtMin = false,
    endLabels,
    editable = false,
    label,
    optional = false,
    showValue = true,
    formatValue,
    formatThumbValue,
    disabled = false,
    readOnly = false,
    lowerAriaLabel,
    upperAriaLabel,
    name,
    id,
    extraKey,
    onValueChange,
    onValueCommit,
    onActiveThumbChange,
    onDraggingChange,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledby,
    className,
    style,
    // Rail-only options.
    stepStyle: _stepStyle,
    tooltip: _tooltip,
    iconProps: _iconProps,
    ...rest
  },
  ref,
) {
  const reactId = useId();
  // Read-only: focusable and announced, but the value never changes (disabled wins).
  const locked = readOnly && !disabled;
  const baseId = id ?? `slider-${reactId}`;
  const labelId = `${baseId}-label`;
  const min = minProp ?? 0;
  // `steps` (or the segments look) makes discrete stops min, min + step, … (0..steps-1 by default).
  const max = maxProp ?? (steps != null ? min + (Math.max(2, Math.floor(steps)) - 1) * step : 100);
  const count = Math.round((max - min) / step) + 1;
  const inset = insetProp ?? (look === 'fader' ? 10 : look === 'segments' ? 4 : look === 'thin' || look === 'meter' || look === 'brush' ? 0 : look === 'track' && trackSize != null ? trackSize / 2 : SLIDER_INSET);
  // Segments: one per value, or (offAtMin) one fewer, the first value lighting none.
  const segCount = offAtMin ? count - 1 : count;
  const isRange = Array.isArray(value ?? defaultValue);

  const [stored, store] = useControllableState<SliderValue>({
    value,
    defaultValue: defaultValue ?? min,
    name: 'Slider value',
  });
  const [lo, hi]: SliderRange = Array.isArray(stored) ? [clamp(stored[0], min, max), clamp(stored[1], min, max)] : [min, clamp(stored, min, max)];
  const single = hi;
  const latest = useRef<SliderValue>(stored);
  latest.current = isRange ? [lo, hi] : single;

  const emit = (next: SliderValue, thumb: SliderThumb, dir: 1 | -1) => {
    latest.current = next;
    store(next);
    onValueChange?.(next, { thumb, dir });
  };
  /** One thumb: reports only a real change (while `empty`, the first pick always counts). */
  const setSingle = (v: number) => {
    if (v !== single || empty) emit(v, 'single', v > single ? 1 : -1);
  };
  /** A range: every move is reported (with the thumb that moved), as the knobs track the pointer. */
  const setRange = (a: number, b: number, which: RangeKnob) => {
    const d = Math.max(0, minDistance);
    const na = which === 'lo' ? Math.min(a, b - d) : a;
    const nb = which === 'hi' ? Math.max(b, na + d) : b;
    const moved = which === 'hi' ? nb - hi : na - lo;
    emit([clamp(na, min, max), clamp(nb, min, max)], which, moved >= 0 ? 1 : -1);
  };
  const commit = () => onValueCommit?.(latest.current);

  const trk = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const kLo = useRef<HTMLSpanElement>(null);
  const kHi = useRef<HTMLSpanElement>(null);
  const hold = useRef<{ which: RangeKnob; grab: number; anchor?: number } | null>(null);
  const [bandHeld, setBandHeld] = useState(false);

  const vertical = look === 'fader';
  // A thin range stood up: the same engine, measured along y (the lower value at the bottom).
  const upright = look === 'thin' && orientation === 'vertical';
  const valueAt = (f: number) => min + f * (max - min);
  const singleAt = (f: number) =>
    look === 'segments' && !offAtMin
      ? min + segmentAtFraction(f, count) * step
      : look === 'meter'
        ? clamp(sliderValueAtFraction(f, 0, max, step), min, max)
        : sliderValueAtFraction(f, min, max, step);
  /** Where a value sits along the track, 0..1: the meter look measures from 0, the meter's own start. */
  const fractionOf = (v: number) => sliderFraction(v, look === 'meter' ? 0 : min, max);
  // Brush: every value is a cell of the track; the lower handle sits before its cell and the upper one after it.
  const brush = look === 'brush' && isRange;
  const cellAt = (f: number) => min + segmentAtFraction(f, count) * step;
  const loF = brush ? (lo - min) / step / count : look === 'meter' ? 0 : sliderFraction(isRange ? lo : min, min, max);
  const hiF = brush ? ((hi - min) / step + 1) / count : fractionOf(hi);
  const { dragging, handlers } = useTrackDrag({
    fraction: (e: PointerEvent<HTMLElement>) => {
      const r = trk.current?.getBoundingClientRect();
      if (!r) return 0;
      return vertical || upright ? trackFraction(e.clientY, r.top, r.height, inset, true) : trackFraction(e.clientX, r.left, r.width, inset);
    },
    ignore: () => disabled || locked,
    onDown: (e, f) => {
      if (!isRange) {
        onDraggingChange?.(true);
        setSingle(singleAt(f));
        (look === 'segments' ? trk : knob).current?.focus({ preventScroll: true });
        return;
      }
      const t = e.target as HTMLElement;
      const onKnob = kLo.current?.contains(t) ? 'lo' : kHi.current?.contains(t) ? 'hi' : null;
      if (brush) {
        // A press on a handle moves it; with `draw` a press anywhere else starts a new range there.
        const v = cellAt(f);
        hold.current = onKnob || !draw ? { which: onKnob ?? rangeGrab(v, lo, hi, null, false).which, grab: 0 } : { which: 'hi', grab: 0, anchor: v };
      } else {
        hold.current = rangeGrab(valueAt(f), lo, hi, onKnob, band && !!t.closest(`.${styles.fil}`));
      }
      setBandHeld(hold.current.which === 'band');
      onDraggingChange?.(true);
      onActiveThumbChange?.(hold.current.which);
      // Brush: a press on a handle only takes it (its line sits on a cell edge, so moving now would grow the band a day).
      if (!(brush && onKnob)) move(f);
      (hold.current.which === 'hi' ? kHi : kLo).current?.focus({ preventScroll: true });
    },
    onMove: (_, f) => {
      if (!isRange) setSingle(singleAt(f));
      else move(f);
    },
    onUp: () => {
      if (isRange) {
        hold.current = null;
        setBandHeld(false);
      }
      onDraggingChange?.(false);
      commit();
    },
  });
  function move(f: number) {
    const h = hold.current;
    if (!h) return;
    if (brush) {
      const v = cellAt(f);
      if (h.anchor == null) return h.which === 'lo' ? setRange(Math.min(v, hi), hi, 'lo') : setRange(lo, Math.max(v, lo), 'hi');
      return emit([Math.min(h.anchor, v), Math.max(h.anchor, v)], v < h.anchor ? 'lo' : 'hi', v < h.anchor ? -1 : 1);
    }
    const [a, b] = rangeDrag(h.which, valueAt(f), h.grab, lo, hi, min, max, step);
    setRange(a, b, h.which);
  }

  /** `stepBy` decides where the arrows and Page keys go; Home, End and every other key keep the engine's rules. */
  const stepKey = (e: KeyboardEvent<HTMLElement>, v: number, r: Parameters<typeof sliderStepKey>[3]) => {
    const dir = /^(Arrow(Right|Up)|PageUp)$/.test(e.key) ? 1 : /^(Arrow(Left|Down)|PageDown)$/.test(e.key) ? -1 : 0;
    if (!stepBy || !dir) return sliderStepKey(e.key, e.shiftKey, v, r);
    return clamp(stepBy(v, dir, e.key.startsWith('Page') ? 'page' : e.shiftKey ? 'shift' : 'step'), r.lo ?? r.min, r.hi ?? r.max);
  };
  const onSingleKey = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled || locked) return;
    const stepped = stepKey(e, single, { min, max, step, page: largeStep });
    // Empty: the first step key picks an end (End the last stop, any other the first) instead of stepping from a value nobody chose.
    const v = (empty && stepped != null ? (e.key === 'End' ? max : min) : stepped) ?? extraKey?.(e.key, single) ?? null;
    if (v == null) return;
    e.preventDefault();
    setSingle(clamp(v, min, max));
    commit();
  };
  const onRangeKey = (which: 'lo' | 'hi') => (e: KeyboardEvent<HTMLElement>) => {
    if (disabled || locked) return;
    const d = Math.max(0, minDistance);
    const v = which === 'lo' ? lo : hi;
    const n =
      stepKey(e, v, { min, max, step, page: largeStep, lo: which === 'lo' ? min : lo + d, hi: which === 'lo' ? hi - d : max }) ??
      extraKey?.(e.key, v) ??
      null;
    if (n == null) return;
    e.preventDefault();
    onActiveThumbChange?.(which);
    if (which === 'lo') setRange(n, hi, 'lo');
    else setRange(lo, n, 'hi');
    commit();
  };

  // Names: a range's knobs are "<label> minimum" / "<label> maximum", as on the rail.
  const accessible = typeof label === 'string' ? label : ariaLabel;
  const lowerLabel = lowerAriaLabel ?? (accessible ? `${accessible} minimum` : 'Minimum value');
  const upperLabel = upperAriaLabel ?? (accessible ? `${accessible} maximum` : 'Maximum value');
  const thumbName = label != null ? { 'aria-labelledby': labelId } : { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledby };
  // Empty: never a number. Without `emptyValueText` the thumb's name stands in (a dash when it has no text name).
  const emptyText = emptyValueText ?? accessible ?? '–';
  const text = (n: number) => (empty && !isRange ? emptyText : formatThumbValue ? formatThumbValue(n) : !isRange && formatValue ? formatValue(n) : undefined);

  const markCount = marks === true ? count : typeof marks === 'number' ? marks : 0;
  const idx = Math.round((single - min) / step);
  const slim = look === 'slim';
  // Meter: a target handle over a meter (the backdrop). It runs on the thin look's engine, on the meter's own scale (0 to max).
  const meter = look === 'meter';
  const thin = look === 'thin' || meter;

  const knobProps = (which: 'lo' | 'hi') => {
    const v = which === 'lo' ? lo : hi;
    return {
      ref: which === 'lo' ? kLo : kHi,
      className: clsx(styles.knob, which === 'lo' ? styles.kLo : styles.kHi),
      role: 'slider',
      tabIndex: disabled ? -1 : 0,
      'aria-label': which === 'lo' ? lowerLabel : upperLabel,
      'aria-valuemin': which === 'lo' ? min : lo,
      'aria-valuemax': which === 'lo' ? hi : max,
      'aria-valuenow': v,
      'aria-valuetext': text(v),
      'aria-disabled': disabled || undefined,
      'aria-readonly': locked || undefined,
      ...(upright ? { 'aria-orientation': 'vertical' as const } : {}),
      onKeyDown: onRangeKey(which),
      onFocus: () => onActiveThumbChange?.(which),
      onBlur: () => onActiveThumbChange?.(null),
    } as const;
  };

  // Thin: ticks only between the rail's ends (its ends are the first and last stop).
  // markLabels as { value, label } entries: ticks and labels at their own values (not evenly spaced stops).
  const valued = markLabels && (look === 'track' || look === 'thin' || look === 'segments') && !isRange && markLabels.length > 0 && typeof markLabels[0] !== 'string' ? (markLabels as readonly SliderMarkLabel[]) : null;
  // Ruler (track look): the marks draw as ticks under the track, not dots in it.
  const ruler = markStyle === 'ruler' && look === 'track' && !isRange;
  const valuedFrac = (v: number) => (max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0);
  const valuedTicks =
    valued && !markCount && !ruler ? (
      <span className={styles.dots} aria-hidden="true">
        {valued.map((m, k) => (
          <i key={k} className={m.value <= single ? styles.on : undefined} style={{ left: fracAt(valuedFrac(m.value), inset) }} />
        ))}
      </span>
    ) : null;
  // Bands (segments look, ruler): each labelled band of values under a bracket across its segments.
  const bands = markStyle === 'ruler' && look === 'segments' && valued && valued.every((m) => m.band) ? valued : null;
  const segAt = (v: number) => Math.round((v - min) / step) - (offAtMin ? 1 : 0);
  const nearest = valued ? valued.reduce((b, m) => (Math.abs(m.value - single) < Math.abs(b.value - single) ? m : b), valued[0]!) : null;
  const rulerTicks = ruler ? (
    <span className={styles.ruler} aria-hidden="true">
      {Array.from({ length: markCount }, (_, k) => {
        const v = markCount > 1 ? min + ((max - min) * k) / (markCount - 1) : min;
        return <i key={k} className={valued?.some((m) => Math.abs(m.value - v) < step / 2) ? styles.mj : undefined} style={{ left: stopAt(k, markCount, inset) }} />;
      })}
    </span>
  ) : null;
  const dots = markCount && !ruler ? (
    <span className={styles.dots} aria-hidden="true">
      {Array.from({ length: markCount }, (_, k) =>
        thin && (k === 0 || k === markCount - 1) ? null : <i key={k} className={k < idx ? styles.on : undefined} style={{ left: stopAt(k, markCount, inset) }} />,
      )}
    </span>
  ) : null;

  const sized = thumbSize != null ? ({ '--_ks': `${thumbSize}px` } as CSSProperties) : undefined;
  let control;
  if (look === 'segments') {
    control = (
      <div
        ref={trk}
        className={segmentHeights ? styles.stair : styles.segs}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        {...thumbName}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={single}
        aria-valuetext={text(single)}
        aria-disabled={disabled || undefined}
        aria-readonly={locked || undefined}
        onKeyDown={onSingleKey}
        {...handlers}
      >
        {Array.from({ length: segCount }, (_, k) => {
          // The last lit segment is the edge ([data-edge]); offAtMin: value `min + k * step` lights segments 0..k-1.
          const lit = offAtMin ? idx - 1 : idx;
          return (
            <i
              key={k}
              className={clsx(k <= lit && styles.on, k === Math.max(lit, 0) && styles.fo)}
              data-edge={k === lit ? '' : undefined}
              style={{ '--n': k, ...(segmentHeights ? { '--h': `${segmentHeights[k]}px` } : {}) } as CSSProperties}
            />
          );
        })}
      </div>
    );
  } else if (vertical) {
    control = (
      <div ref={trk} className={clsx(styles.ftrk, dragging && styles.drag)} style={{ '--v': sliderFraction(single, min, max) } as CSSProperties} {...handlers}>
        <span className={styles.fil} />
        <span className={styles.ticks} aria-hidden="true">
          {[0, 1, 2, 3, 4].map((k) => (
            <i key={k} />
          ))}
        </span>
        <span
          ref={knob}
          className={styles.hnd}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          aria-orientation="vertical"
          {...thumbName}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={single}
          aria-valuetext={text(single)}
          aria-disabled={disabled || undefined}
          aria-readonly={locked || undefined}
          onKeyDown={onSingleKey}
        />
      </div>
    );
  } else if (isRange || slim || thin) {
    // Two knobs (or the slim / thin look's one knob, drawn as the range [min, value]).
    control = (
      <div
        ref={trk}
        className={clsx(styles.trk, styles.rng, slim && styles.slim, thin && styles.thin, meter && styles.meter, brush && styles.brush, upright && styles.vert, band && isRange && styles.band, thumbSize != null && styles.sized, dragging && styles.drag, dragging && bandHeld && styles.dragBand)}
        style={{ '--lo': loF, '--hi': hiF, ...(thin ? { '--_in': `${inset}px` } : {}), ...sized } as CSSProperties}
        {...(isRange ? { role: 'group', 'aria-label': accessible } : {})}
        {...handlers}
      >
        <span className={styles.fil} />
        {dots}
        {thin ? valuedTicks : null}
        {isRange ? (
          <span {...knobProps('lo')} />
        ) : null}
        {isRange ? (
          <span {...knobProps('hi')} />
        ) : (
          <span
            ref={knob}
            className={clsx(styles.knob, styles.kHi)}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            {...thumbName}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={single}
            aria-valuetext={text(single)}
            aria-disabled={disabled || undefined}
            aria-readonly={locked || undefined}
            onKeyDown={onSingleKey}
          >
            {thumbContent}
          </span>
        )}
        {thin && endLabels != null ? (
          <span className={styles.ends} aria-hidden="true">
            {endLabels}
          </span>
        ) : null}
      </div>
    );
  } else {
    const wide = thumbWidth != null;
    control = (
      <div
        ref={trk}
        className={clsx(styles.trk, wide && styles.wide, thumbSize != null && styles.sized, trackSize != null && styles.tsz, empty && styles.empty, dragging && !snap && styles.drag)}
        style={{ '--v': sliderFraction(single, min, max), ...(wide ? { '--_kw': `${thumbWidth}px` } : {}), ...(trackSize != null ? { '--_ts': `${trackSize}px` } : {}), ...sized } as CSSProperties}
        {...handlers}
      >
        <span className={styles.fil} />
        {dots}
        {valuedTicks}
        <span
          ref={knob}
          className={styles.knob}
          role="slider"
          tabIndex={disabled ? -1 : 0}
          {...thumbName}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={single}
          aria-valuetext={text(single)}
          aria-disabled={disabled || undefined}
          aria-readonly={locked || undefined}
          onKeyDown={onSingleKey}
        >
          {empty ? null : thumbContent}
        </span>
      </div>
    );
  }

  const shown = isRange
    ? formatValue
      ? formatValue([lo, hi])
      : `${numberFormat.format(lo)} – ${numberFormat.format(hi)}`
    : empty
      ? (emptyValueText ?? '–')
      : formatValue
        ? formatValue(single)
        : numberFormat.format(single);

  return (
    <div
      ref={ref}
      className={clsx(styles.slw, backdrop != null && styles.inst, disabled && styles.disabled, locked && styles.readOnly, className)}
      aria-disabled={disabled || undefined}
      data-readonly={locked || undefined}
      style={
        backdrop != null
          ? ({ ...(isRange || slim || thin ? { '--lo': loF, '--hi': hiF } : { '--v': sliderFraction(single, min, max) }), ...style } as CSSProperties)
          : style
      }
      {...rest}
    >
      {label != null ? (
        <div className={clsx(railStyles.header, styles.head)}>
          <span className={railStyles.label} id={labelId}>
            {label}
            {optional && (
              <>
                <span className={railStyles.srOnly}> </span>
                <span className={railStyles.optional}>(Optional)</span>
              </>
            )}
          </span>
          {showValue && (
            <span className={railStyles.value} aria-hidden="true">
              {shown}
            </span>
          )}
        </div>
      ) : null}
      {backdrop}
      {control}
      {rulerTicks}
      {bands ? (
        <div className={styles.bands} aria-hidden="true">
          {bands.map((m, k) => {
            const a = Math.max(0, segAt(m.band![0]));
            const b = Math.min(segCount - 1, segAt(m.band![1]));
            const on = single > min && single >= m.band![0] && single <= m.band![1];
            return (
              <span
                key={k}
                className={on ? styles.on : undefined}
                style={{ left: `calc(var(--_sg) + (100% - var(--_sg)) * ${a / segCount})`, width: `calc((100% - var(--_sg)) * ${(b - a + 1) / segCount} - var(--_sg))` }}
              >
                {m.label}
              </span>
            );
          })}
        </div>
      ) : valued ? (
        <div className={clsx(styles.names, styles.valued, thin && styles.edge, ruler && styles.ruled)} aria-hidden="true">
          {valued.map((m, k) => (
            <button
              key={k}
              type="button"
              tabIndex={-1}
              dir="auto"
              disabled={disabled || undefined}
              className={clsx((ruler ? m === nearest : Math.abs(m.value - single) < step / 2) && styles.on, m.value <= min && styles.lo, m.value >= max && styles.hi)}
              style={{ left: fracAt(valuedFrac(m.value), inset) }}
              onClick={() => {
                if (locked) return;
                setSingle(clamp(m.value, min, max));
                knob.current?.focus();
                commit();
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
      ) : markLabels && look === 'track' && !isRange ? (
        <div className={clsx(styles.names, styles.fit)} aria-hidden="true">
          {(markLabels as readonly string[]).map((n, k) => (
            <button
              key={k}
              type="button"
              tabIndex={-1}
              disabled={disabled || undefined}
              className={k === idx ? styles.on : undefined}
              style={{ left: stopAt(k, markLabels.length, inset) }}
              onClick={() => {
                if (locked) return;
                setSingle(min + k * step);
                knob.current?.focus();
                commit();
              }}
            >
              {n}
            </button>
          ))}
        </div>
      ) : null}
      {name != null && !(empty && !isRange) ? (isRange ? [lo, hi] : [single]).map((v, i) => <input key={i} type="hidden" name={name} value={v} />) : null}
      {editable ? (
        <SliderFields
          values={isRange ? [lo, hi] : [single]}
          labels={isRange ? [lowerLabel, upperLabel] : [accessible ?? '']}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={locked}
          onCommit={(i, n) => {
            if (!isRange) setSingle(n);
            else if (i === 0) setRange(Math.min(n, hi), hi, 'lo');
            else setRange(lo, Math.max(n, lo), 'hi');
            commit();
          }}
        />
      ) : null}
    </div>
  );
});
