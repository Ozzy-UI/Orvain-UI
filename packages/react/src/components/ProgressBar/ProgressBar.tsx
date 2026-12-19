import { forwardRef, useEffect, useId, useMemo, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { chartColorVar, limitBarPercent, type ChartPaint, type ChartTexture } from '@orvain/utils';
import texture from '@orvain/styles/internal/ChartTexture.module.css';
import styles from '@orvain/styles/components/ProgressBar/ProgressBar.module.css';

/** Fill colour by meaning (default `brand`); `ink` paints the primary content colour. */
export type ProgressIntent = 'brand' | 'success' | 'warning' | 'error' | 'neutral' | 'ink';
/** How `segments` are drawn: short dashes (default) or narrow upright ticks (a tick meter). */
export type ProgressBarSegmentShape = 'dash' | 'tick';
/** Look of the unfilled part: the flat track (default, `solid`) or fine diagonal stripes (`striped`). */
export type ProgressBarRemainderStyle = 'solid' | 'striped';
/** Bar thickness: `xs` 4px, `sm` 6px, `md` 10px (ticks 12 / 20 / 28px tall), or `2` / `3` / `8` / `24` px. Unset keeps the defaults. */
export type ProgressBarSize = 'xs' | 'sm' | 'md' | '2' | '3' | '8' | '24';
/** Track tone: `light` (default, 6% ink) or `soft` (8% ink). */
export type ProgressBarTrack = 'light' | 'soft';

/** A colour step: from `value` up, the fill takes `color` (e.g. a low reading in red). */
export interface ProgressBarThreshold {
  value: number;
  color: ChartPaint;
}
/** Accessible role: `progressbar` (default, a task advancing) or `meter` (a reading in a known range). */
export type ProgressBarRole = 'progressbar' | 'meter';
/** Timer mode direction: `down` empties the full bar (default), `up` fills the empty one. */
export type ProgressBarTimerDirection = 'down' | 'up';
/** Where values sit along the track: `linear` (default) or `log` (keeps small values apart on a long scale). */
export type ProgressBarScale = 'linear' | 'log';

/** Look of the `ghost` preview: a pale fill (`soft`, default) or diagonal stripes (`striped`). */
export type ProgressBarGhostStyle = 'soft' | 'striped' | 'line';
/** Look of the `mark`: a small ringed `tick` (default), a `dotted` line across the bar or a hollow `ring` dot. */
export type ProgressBarMarkStyle = 'tick' | 'dotted' | 'ring';

/** One part of a stacked fill (`values`). */
export interface ProgressBarValue {
  /** The part's size along `[0, max]`. */
  value: number;
  /** The part's colour: a chart colour or a `var(--…)` paint. Wins over `intent`. */
  color?: ChartPaint | undefined;
  /** The part's colour by meaning. Unset (and no `color`) = the bar's fill colour. */
  intent?: ProgressIntent | undefined;
  /** Names the part in the bar's value text ("Photos 30%"). */
  label?: string | undefined;
  /** Class on the part (for a block's own look). */
  className?: string | undefined;
  /**
   * How far this part's own work has run, 0 to 1: the part keeps a pale track in its own colour
   * (`--progress-bar-part-track`) and fills from its start (a file being uploaded inside a quota).
   */
  fill?: number | undefined;
}

export interface ProgressBarProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'aria-valuenow' | 'role' | 'color'> {
  /** Current value along `[0, max]`. Clamped for display. With `values`, `range` or a timer it is still the value the bar reports. */
  value: number;
  /** Accessible role (default `progressbar`); `meter` for a reading in a known range (usage, a lab result). */
  role?: ProgressBarRole;
  /** Maximum value. Defaults to 100. */
  max?: number;
  /** Draws the bar as this many separate dashes, filled left to right
   *  (orvain.dev "Processing panel", design-approved). Unset = one solid bar. */
  segments?: number;
  /** With `segments`: short dashes (default `dash`) or narrow upright ticks (`tick`, a tick meter). */
  segmentShape?: ProgressBarSegmentShape;
  /** With `segments`: draws the last lit segment taller, as a "now" mark (default false). */
  highlightLast?: boolean;
  /** Fill colour by meaning (default `brand`). `color`, `thresholds` and `overColor` win over it. */
  intent?: ProgressIntent;
  /** Fill colour: a chart colour or a `var(--…)` paint. Wins over `intent`. */
  color?: ChartPaint;
  /** Colour steps: the highest step at or below `value` paints the fill. Wins over `color`. */
  thresholds?: ProgressBarThreshold[];
  /** Fill colour once `value` is above `max` (over the limit); the bar then shows full. */
  overColor?: ChartPaint;
  /** Texture of the unfilled part, or of the unlit dashes (`hatch`, `stripes`, `dots`, `gradient`). */
  remainderTexture?: ChartTexture;
  /**
   * Look of the whole track: `solid` (default) or `striped`, the same fine diagonal stripes as
   * `remainderStyle="striped"` across the full track, under the fill, the band and the marks.
   * Ignored with `segments`.
   */
  trackStyle?: ProgressBarRemainderStyle;
  /**
   * Look of the unfilled part of a solid bar: `solid` (default, the flat track) or `striped`
   * (thin diagonal stripes in the neutral overlay, from the end of the fill to the end of the
   * track; none at 100%). `remainderTexture` wins when both are set. Ignored with `segments`
   * and `indeterminate`.
   */
  remainderStyle?: ProgressBarRemainderStyle;
  /** Draws a target marker across the bar at this value. */
  target?: number;
  /** Text over the target marker (e.g. "Goal"); it also describes the bar. */
  targetLabel?: string;
  /** Look of `targetLabel`: `text` (default) or `tag`, a small ink tag over the marker. */
  targetLabelStyle?: 'text' | 'tag';
  /** Bar thickness (default: 6px bar, 4px dashes, 20px ticks). */
  size?: ProgressBarSize;
  /** Track tone: `light` (default, 6% ink) or `soft` (8% ink). */
  track?: ProgressBarTrack;
  /**
   * Text above the bar, on the start side. A string also names the bar; rich
   * content names it by reference.
   */
  label?: ReactNode;
  /** Shows the value text above the bar, on the end side (default false). */
  showValue?: boolean;
  /** Text under the start of the bar ("$4,120 spent"); the bar is described by it. */
  startLabel?: string;
  /** Text under the end of the bar ("$6,000 budget"); the bar is described by it. */
  endLabel?: string;
  /** Formats the value text (`showValue`, and `aria-valuetext`). Default: a rounded percentage. */
  formatValue?: (value: number, max: number) => string;
  /** Unknown progress: an animated sweep instead of the fill; `value` is ignored (default false). */
  indeterminate?: boolean;
  /**
   * A stacked fill: the parts are drawn one after another along the track, each `value / max`
   * wide, in its own colour. `--progress-bar-gap` sets a gap between parts (default none) and
   * `--progress-bar-part-radius` the radius where parts meet (default square); the outer ends take
   * the bar's radius. Replaces the single fill.
   */
  values?: ProgressBarValue[];
  /** A band from `range[0]` to `range[1]` (a normal range) instead of the fill. */
  range?: [number, number];
  /** A dot at this value, ringed in the surface (e.g. a reading on its `range`). */
  marker?: number;
  /**
   * Timer mode: the fill runs from full to empty (or empty to full with `timerDirection="up"`) in
   * this many milliseconds, then `onComplete` fires. A new `duration` restarts it. With reduced
   * motion the fill steps once a second instead of sliding.
   */
  duration?: number;
  /** Timer mode direction (default `down`). */
  timerDirection?: ProgressBarTimerDirection;
  /** Timer mode: holds the countdown where it is (the fill dims). */
  paused?: boolean;
  /** Timer mode: the time ran out. */
  onComplete?: () => void;
  /** What you have now, drawn over the start of the fill in a faint tone (`--progress-bar-from`); with `grow` the fill grows out of it. */
  from?: number;
  /**
   * A change not confirmed yet: above `value` a lighter part from `value` to `pending`; below it the
   * part that leaves, striped. The fill then ends at the lower of the two.
   */
  pending?: number;
  /** A small ringed tick at this value (where your team sits). `--progress-bar-mark` paints it, `--progress-bar-mark-ring` rings it. */
  mark?: number;
  /** Look of the `mark`: `tick` (default), `dotted` (a dotted line across the bar like the target's) or `ring` (a hollow dot). */
  markStyle?: ProgressBarMarkStyle;
  /** Text under the `mark` (e.g. "Today's pace $560"); near an end it lines up with that end. */
  markLabel?: string;
  /** The fill grows from `from` (or the start) when the bar first shows (default false; none with reduced motion). */
  grow?: boolean;
  /** Where values sit along the track (default `linear`); `log` keeps small values apart. */
  scale?: ProgressBarScale;
  /**
   * A preview of a change, drawn without moving the fill: a number is the value the bar would
   * reach (above the value a pale part after the fill, below it the end of the fill struck out);
   * a `[from, to]` pair is a preview anywhere on the track. Works on a plain bar and with `values`.
   * `--progress-bar-ghost` paints it, `--progress-bar-ghost-edge` draws a divider at its start.
   */
  ghost?: number | [number, number];
  /** Look of the `ghost` (default `soft`, a pale fill); `striped` draws diagonal stripes, `line` a 2px line on the centre line. */
  ghostStyle?: ProgressBarGhostStyle;
  /** With `values`: the index of a part to pick out; the others dim (`--progress-bar-dim`). */
  highlightPart?: number | null;
  /**
   * Drives the fill from a CSS custom property: the name of a property (`--p`) that holds the
   * fill's share, 0 to 1, set on the bar or any parent. The fill follows it at once, so a block can
   * move it every frame with `style.setProperty` and no re-render. `value` still gives the aria
   * values (and the fill until the property is set). Plain bars only.
   */
  valueVar?: string;
  /** Extra layers drawn inside the track, under the fill (a forecast ghost, a sweep). Decorative. */
  children?: ReactNode;
  /** The element the bar is built from (default `div`). `span` lets the bar sit inside a button or a line of text. */
  as?: 'div' | 'span';
}

const clamp = (n: number, min: number, max: number): number =>
  n < min ? min : n > max ? max : n;

/** Share of the track (0 to 100) at `v`, on the linear or the log scale. */
function progressBarPlace(v: number, max: number, scale: ProgressBarScale = 'linear'): number {
  if (scale === 'log') return limitBarPercent(v, max, 'log');
  if (Number.isNaN(v)) return 0;
  return (clamp(v, 0, max) * 100) / max;
}

/** Runs the timer: calls `done` after `duration` ms of unpaused time; a new `duration` starts over. */
function useTimer(duration: number | undefined, paused: boolean, done: (() => void) | undefined) {
  const left = useRef(duration ?? 0);
  const doneRef = useRef(done);
  doneRef.current = done;
  useEffect(() => {
    left.current = duration ?? 0;
  }, [duration]);
  useEffect(() => {
    if (duration == null || paused || left.current <= 0) return undefined;
    const start = Date.now();
    const id = setTimeout(() => {
      left.current = 0;
      doneRef.current?.();
    }, left.current);
    return () => {
      clearTimeout(id);
      left.current = Math.max(0, left.current - (Date.now() - start));
    };
  }, [duration, paused]);
}

const INTENT_CLASS: Record<ProgressIntent, string | undefined> = {
  brand: undefined,
  success: styles.intentSuccess,
  warning: styles.intentWarning,
  error: styles.intentError,
  neutral: styles.intentNeutral,
  ink: styles.intentInk,
};

const SIZE_CLASS: Record<ProgressBarSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  '2': styles.size2,
  '3': styles.size3,
  '8': styles.size8,
  '24': styles.size24,
};

/** A part's paint for an intent (the same tokens as the intent classes). */
const INTENT_PAINT: Record<ProgressIntent, string> = {
  brand: 'var(--orvain-color-brand-surface-base)',
  success: 'var(--orvain-color-success-surface-meter)',
  warning: 'var(--orvain-color-warning-surface-meter)',
  error: 'var(--orvain-color-error-surface-meter)',
  neutral: 'var(--orvain-color-content-secondary)',
  ink: 'var(--orvain-color-content-primary)',
};

const TEXTURE_CLASS: Record<ChartTexture, string | undefined> = {
  solid: undefined,
  hatch: texture.hatch,
  stripes: texture.stripes,
  dots: texture.dots,
  gradient: texture.gradient,
};

/** A label near an end of the bar lines up with that end instead of centring past it. */
function edgeOf(pct: number): 'start' | 'end' | undefined {
  return pct >= 95 ? 'end' : pct <= 5 ? 'start' : undefined;
}

/** Paint of the fill: over the limit, then the thresholds, then `color` (none = the intent). */
function fillPaint(
  value: number,
  max: number,
  color: ChartPaint | undefined,
  thresholds: ProgressBarThreshold[] | undefined,
  overColor: ChartPaint | undefined,
): ChartPaint | undefined {
  if (overColor && value > max) return overColor;
  let hit: ProgressBarThreshold | undefined;
  for (const t of thresholds ?? []) if (value >= t.value && (!hit || t.value >= hit.value)) hit = t;
  return hit ? hit.color : color;
}

// One fill, or `segments` dashes or ticks lit left to right, or stacked `values`, or a `range`
// band. Options add a target marker, a marker dot, a textured remainder, colour steps, an
// over-limit colour, `from` / `pending` / `mark` parts and a timer; `label` and `showValue` put a
// text row above it, `startLabel` and `endLabel` one under it.
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value,
      max = 100,
      role = 'progressbar',
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      'aria-describedby': ariaDescribedby,
      segments,
      segmentShape = 'dash',
      highlightLast = false,
      intent = 'brand',
      color,
      thresholds,
      overColor,
      remainderTexture,
      trackStyle = 'solid',
      remainderStyle = 'solid',
      target,
      targetLabel,
      targetLabelStyle = 'text',
      size,
      track = 'light',
      label,
      showValue = false,
      startLabel,
      endLabel,
      formatValue,
      indeterminate = false,
      values,
      range,
      marker,
      duration,
      timerDirection = 'down',
      paused = false,
      onComplete,
      from,
      pending,
      mark,
      markStyle = 'tick',
      markLabel,
      grow = false,
      scale = 'linear',
      ghost,
      ghostStyle = 'soft',
      highlightPart,
      valueVar,
      children,
      as = 'div',
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const uid = useId();
    const safeMax = max > 0 ? max : 100;
    const clamped = clamp(value, 0, safeMax);
    const at = (v: number) => progressBarPlace(v, safeMax, scale);
    const timer = duration != null && duration >= 0 && !indeterminate;
    useTimer(timer ? duration : undefined, paused, onComplete);

    const parts = values && values.length > 0 && segments == null ? values : undefined;
    const banded = range != null && !parts && segments == null;
    const plain = !parts && !banded && segments == null;
    const total = parts ? parts.reduce((sum, p) => sum + Math.max(0, p.value), 0) : value;
    const pct = parts ? progressBarPlace(total, safeMax) : at(value);
    const hasPending = plain && !timer && pending != null && Number.isFinite(pending);
    const pendingPct = hasPending ? at(pending!) : 0;
    const fillPct = hasPending ? Math.min(pct, pendingPct) : pct;
    const fromPct = plain && from != null ? Math.min(at(from), pct) : undefined;
    const growing = plain && grow && !timer && !indeterminate;
    const driven = plain && !!valueVar && !timer && !indeterminate;
    // ghost: a preview from the end of the fill to a value, or between two values.
    const hasGhost = ghost != null && (plain || banded || !!parts) && !timer && !indeterminate;
    const ghostEnds = !hasGhost
      ? undefined
      : Array.isArray(ghost)
        ? ([at(Math.min(ghost[0], ghost[1])), at(Math.max(ghost[0], ghost[1]))] as const)
        : ([Math.min(pct, at(ghost)), Math.max(pct, at(ghost))] as const);
    const ghostCut = hasGhost && !Array.isArray(ghost) && at(ghost) < pct;
    const picked = parts && highlightPart != null && highlightPart >= 0 && highlightPart < parts.length ? highlightPart : undefined;

    const fillStyle = useMemo(() => ({ width: `${fillPct}%` }), [fillPct]);

    const paint = fillPaint(value, safeMax, color, thresholds, overColor);
    const over = overColor !== undefined && value > safeMax;
    const partsText = parts?.some((p) => p.label)
      ? parts.map((p) => `${p.label ?? ''} ${Math.round(progressBarPlace(p.value, safeMax))}%`.trim()).join(', ')
      : undefined;
    const valueText = formatValue ? formatValue(value, safeMax) : (partsText ?? `${Math.round(pct)}%`);
    const silent = indeterminate || timer;
    // With a text row the bar sits in a wrapper that takes the native attributes.
    const head = label != null || showValue || startLabel != null || endLabel != null;
    const textRow = label != null || showValue;
    const ends = startLabel != null || endLabel != null;
    const startId = `${uid}-start`;
    const endId = `${uid}-end`;
    const endsDescription = clsx(startLabel != null && startId, endLabel != null && endId);
    // Rich label content can't go in aria-label, so the bar points at the visible label instead.
    const labelId = `${uid}-label`;
    const namedByLabel = head && label != null && typeof label !== 'string' && !ariaLabel && !ariaLabelledby;
    const hasTarget = target !== undefined && Number.isFinite(target);
    const hasMarker = marker !== undefined && Number.isFinite(marker);
    const hasMark = (plain || banded) && mark !== undefined && Number.isFinite(mark);
    const targetId = `${uid}-target`;
    const remainderClass = remainderTexture ? TEXTURE_CLASS[remainderTexture] : undefined;
    const striped = remainderStyle === 'striped' && !remainderClass && !indeterminate && segments == null && !banded && !timer;
    const count = segments != null && segments > 0 ? Math.round(segments) : 0;
    const lit = Math.round((pct / 100) * (segments ?? 0));
    const ticks = count > 0 && segmentShape === 'tick';
    // The first and last parts that show take the bar's rounded ends.
    const shown = parts ? parts.map((p) => p.value > 0) : [];
    const firstShown = shown.indexOf(true);
    const lastShown = shown.lastIndexOf(true);

    const vars: Record<string, string> = {};
    if (paint) vars['--pb-fill'] = chartColorVar(paint);
    if (hasTarget) vars['--pb-target'] = `${at(target!)}%`;
    if (timer) {
      vars['--pb-duration'] = `${duration}ms`;
      vars['--pb-steps'] = `${Math.max(1, Math.ceil(duration! / 1000))}`;
    }
    if (growing) vars['--pb-grow-from'] = `${fromPct ?? 0}%`;
    if (driven) vars['--pb-driven'] = `var(${valueVar}, ${pct / 100})`;
    const own = head ? undefined : style;
    const barStyle = Object.keys(vars).length > 0 ? ({ ...vars, ...own } as CSSProperties) : own;

    const trackStriped = trackStyle === 'striped' && segments == null;
    const remainderLayers = (
      <>
        {trackStriped ? <span className={clsx(styles.stripes, styles.trackStripes)} aria-hidden="true" /> : null}
        {striped && pct < 100 ? (
          <span
            className={styles.stripes}
            aria-hidden="true"
            style={{ insetInlineStart: `max(0px, calc(${pct}% - var(--pb-size, var(--pb-height))))` }}
          />
        ) : null}
        {remainderClass && !indeterminate && pct < 100 ? (
          <span className={clsx(styles.remainder, remainderClass)} style={{ insetInlineStart: `${pct}%` }} />
        ) : null}
      </>
    );

    // A span bar is the same bar from phrasing elements; the cast keeps the div typings of the ref and the attributes.
    const Tag = as as 'div';
    const bar = (
      <Tag
        ref={head ? undefined : ref}
        role={role}
        aria-valuenow={silent ? undefined : clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuetext={!silent && (formatValue || showValue || partsText) ? valueText : undefined}
        aria-busy={indeterminate || undefined}
        aria-label={ariaLabel ?? (head && !ariaLabelledby && typeof label === 'string' ? label : undefined)}
        aria-labelledby={ariaLabelledby ?? (namedByLabel ? labelId : undefined)}
        aria-describedby={clsx(ariaDescribedby, hasTarget && targetLabel && targetId, endsDescription) || undefined}
        data-intent={intent === 'brand' ? undefined : intent}
        data-size={size}
        data-track={track === 'light' ? undefined : track}
        data-remainder={striped ? 'striped' : undefined}
        data-over={over || undefined}
        data-timer={timer ? timerDirection : undefined}
        data-paused={timer && paused ? true : undefined}
        data-highlight={picked != null ? '' : undefined}
        className={clsx(
          styles.root,
          segments != null && styles.segmented,
          ticks && styles.ticks,
          parts && styles.stacked,
          timer && styles.timer,
          growing && styles.grow,
          driven && styles.driven,
          INTENT_CLASS[intent],
          size && SIZE_CLASS[size],
          track === 'soft' && styles.trackSoft,
          hasTarget && styles.hasTarget,
          (hasMarker || hasMark) && styles.hasMarker,
          striped && styles.striped,
          as === 'span' && styles.asSpan,
          head ? undefined : className,
        )}
        style={barStyle}
        {...(head ? undefined : rest)}
      >
        {count > 0 ? (
          Array.from({ length: count }, (_, i) => {
            const on = i < lit;
            const now = highlightLast && on && i === lit - 1;
            return ticks ? (
              <span key={i} className={clsx(styles.tick, on && styles.segmentOn, now && styles.segmentLast)} />
            ) : (
              <span
                key={i}
                className={clsx(styles.segment, on && styles.segmentOn, now && styles.segmentLast, !on && remainderClass)}
              />
            );
          })
        ) : parts ? (
          <>
            {remainderLayers}
            {children}
            {parts.map((p, i) => {
              const partPaint = p.color ? chartColorVar(p.color) : p.intent ? INTENT_PAINT[p.intent] : undefined;
              return (
                <span
                  key={i}
                  className={clsx(styles.part, p.className)}
                  data-first={i === firstShown || undefined}
                  data-last={i === lastShown || undefined}
                  data-fill={p.fill != null ? '' : undefined}
                  data-on={i === picked ? '' : undefined}
                  style={
                    {
                      width: `${progressBarPlace(p.value, safeMax)}%`,
                      ...(partPaint ? { '--pb-part': partPaint } : null),
                    } as CSSProperties
                  }
                >
                  {p.fill != null ? <span className={styles.partFill} style={{ width: `${clamp(p.fill, 0, 1) * 100}%` }} /> : null}
                </span>
              );
            })}
          </>
        ) : banded ? (
          <>
            {remainderLayers}
            <span
              className={styles.band}
              style={{ insetInlineStart: `${at(Math.min(range[0], range[1]))}%`, width: `${at(Math.max(range[0], range[1])) - at(Math.min(range[0], range[1]))}%` }}
            />
            {children}
          </>
        ) : (
          <>
            {remainderLayers}
            {children}
            <Tag
              key={timer ? `${duration}-${timerDirection}` : undefined}
              className={clsx(styles.fill, indeterminate && styles.indeterminate)}
              style={indeterminate || timer || driven ? undefined : fillStyle}
            />
            {fromPct != null ? <span className={styles.from} style={{ width: `${fromPct}%` }} /> : null}
            {hasPending && pendingPct !== pct ? (
              <span
                className={styles.pending}
                data-leaving={pendingPct < pct || undefined}
                style={{ insetInlineStart: `${fillPct}%`, width: `${Math.abs(pct - pendingPct)}%` }}
              />
            ) : null}
          </>
        )}
        {ghostEnds ? (
          <span
            className={styles.ghost}
            data-look={ghostStyle}
            data-cut={ghostCut || undefined}
            data-empty={ghostEnds[1] - ghostEnds[0] <= 0 || undefined}
            style={{ insetInlineStart: `${ghostEnds[0]}%`, width: `${ghostEnds[1] - ghostEnds[0]}%` }}
          />
        ) : null}
        {hasTarget ? (
          <span className={styles.target} aria-hidden="true" data-edge={edgeOf(at(target!))} data-label={targetLabelStyle === 'tag' ? 'tag' : undefined}>
            {targetLabel ? (
              <span id={targetId} className={styles.targetLabel}>
                {targetLabel}
              </span>
            ) : null}
          </span>
        ) : null}
        {hasMark ? (
          <span className={styles.mark} data-look={markStyle === 'tick' ? undefined : markStyle} data-edge={edgeOf(at(mark!))} style={{ insetInlineStart: `${at(mark!)}%` }}>
            {markLabel ? (
              <span className={styles.markLabel} aria-hidden="true">
                {markLabel}
              </span>
            ) : null}
          </span>
        ) : null}
        {hasMarker ? <span className={styles.marker} style={{ insetInlineStart: `${at(marker!)}%` }} /> : null}
      </Tag>
    );

    if (!head) return bar;
    return (
      <Tag ref={ref} className={clsx(styles.field, className)} style={style} {...rest}>
        {textRow ? (
          <Tag className={styles.header}>
            {label != null ? (
              <span id={namedByLabel ? labelId : undefined} className={styles.label}>
                {label}
              </span>
            ) : (
              <span />
            )}
            {showValue && !silent ? <span className={styles.value}>{valueText}</span> : null}
          </Tag>
        ) : null}
        {bar}
        {ends ? (
          <Tag className={styles.ends}>
            <span id={startId}>{startLabel}</span>
            <span id={endId}>{endLabel}</span>
          </Tag>
        ) : null}
      </Tag>
    );
  },
);

ProgressBar.displayName = 'ProgressBar';
