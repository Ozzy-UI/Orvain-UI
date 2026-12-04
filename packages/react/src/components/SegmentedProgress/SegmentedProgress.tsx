import { forwardRef, useEffect, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { allotTicks, enGeneralAgent, pagerKeyTarget } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { statusWordKey } from '../StatusIcon/statusWords';
import styles from '@orvain/styles/components/SegmentedProgress/SegmentedProgress.module.css';

/** A segment's state. */
export type SegmentedProgressStatus = 'pending' | 'running' | 'waiting' | 'done' | 'failed' | 'paused' | 'skipped';
/** `plain`: equal segments. `sized`: each segment as wide as its `weight` (with `groups`, each group as wide as its weights).
 *  `ticks`: a ruler of fine ticks, one per `max / ticks` of weight, filled in each group's tone, the rest as dots.
 *  `pills`: short pills as wide as they need, the `done` ones in ink, the `running` one longer and filling (the step pips of a tour).
 *  `dots`: round dots, the `running` one stretched into an ink pill, the rest in the track (the step dots of a carousel or a card).
 *  `pages`: one short bar per page of a pager, each a button in a taller hit area: the `running` one is the current page (taller, in ink,
 *  `aria-current="page"`), the `done` ones are the pages behind you. The bar is one Tab stop; the arrows, Home and End move between the bars.
 *  `labelled`: each segment as wide as its `weight`, with its `caption` under its bar (a board's columns: status icon, name,
 *  count / limit). With `onSegmentClick` each segment and its caption are one button, `aria-pressed` on `highlight`. */
export type SegmentedProgressAppearance = 'plain' | 'sized' | 'ticks' | 'pills' | 'dots' | 'labelled' | 'pages';
/** `ticks`: a group's tone. `muted` grey, `strong` ink, `sky` blue. */
export type SegmentedProgressGroupTone = 'muted' | 'strong' | 'sky';
/** `default` on a card, `ink` on the ink header. */
export type SegmentedProgressTone = 'default' | 'ink';
/** The colour of the lit segments by meaning: `ink` (default), `brand` blue, or a status colour. */
export type SegmentedProgressIntent = 'ink' | 'brand' | 'success' | 'warning' | 'error' | 'neutral';
/** Segment thickness: `xs` 4px (default), `sm` 6px, `md` 10px. */
export type SegmentedProgressSize = 'xs' | 'sm' | 'md';
/** A pin's colour: a finding's severity, or `fixed`. */
export type SegmentedProgressMarkTone = 'critical' | 'warning' | 'note' | 'fixed';

export interface SegmentedProgressMark {
  key: string;
  /** Where on its segment, 0 to 1. */
  at: number;
  tone?: SegmentedProgressMarkTone;
}

export interface SegmentedProgressSegment {
  key: string;
  status: SegmentedProgressStatus;
  /** `sized`: how wide, relative to the others (seconds taken, money spent). Default 1. */
  weight?: number;
  /** Names the segment for assistive tech and in its tooltip ("Compare commits"). */
  label?: string;
  /** Pins where something happened on this segment. */
  marks?: SegmentedProgressMark[];
  /** How far this segment's own work has run, 0 to 1: the segment keeps the track behind it and fills from its start (a file being imported). Not for `ticks`, `pills` or `dots`. */
  fill?: number;
  /** `labelled`: shown under the segment's bar (it also names the segment's button). */
  caption?: ReactNode;
  /** The segment's own colour, any CSS background (a token, or a stripe for a column over its limit). On the plain and sized bars it
   *  paints the segment once it is lit (any state but `pending`) and its `fill`; on `labelled` it always paints the bar. */
  color?: string;
  /** The segment's own colour by meaning (`color` wins). */
  intent?: SegmentedProgressIntent;
  /** Draws the segment as a tinted box with an outline in its colour, its `fill` paler (a part of an upload that was missed). Plain and sized bars. */
  outlined?: boolean;
  /** Drives this segment's fill from a CSS custom property: the name of a property (`--p`) holding its share, 0 to 1, set on the bar or
   *  any parent. The fill follows it at once, so a block can move it every frame with no re-render; `fill` is the share until it is set. */
  fillVar?: string;
  /** `labelled`: more about the segment for assistive tech (`aria-description`, "8 tasks, limit 6"). */
  description?: string;
  /** `labelled`: `data-*` attributes for the segment (keys without the `data-` prefix), so a block can find it. */
  dataset?: Record<string, string>;
}

/** A segment's paint for an intent (the same tokens as ProgressBar's intents). */
const INTENT_PAINT: Record<SegmentedProgressIntent, string> = {
  ink: 'var(--orvain-color-content-primary)',
  brand: 'var(--orvain-color-brand-surface-base)',
  success: 'var(--orvain-color-success-surface-meter)',
  warning: 'var(--orvain-color-warning-surface-meter)',
  error: 'var(--orvain-color-error-surface-meter)',
  neutral: 'var(--orvain-color-content-secondary)',
};
const INTENT_CLASS: Record<SegmentedProgressIntent, string | undefined> = {
  ink: undefined,
  brand: styles.intentBrand,
  success: styles.intentSuccess,
  warning: styles.intentWarning,
  error: styles.intentError,
  neutral: styles.intentNeutral,
};
const SIZE_CLASS: Record<SegmentedProgressSize, string | undefined> = { xs: undefined, sm: styles.sizeSm, md: styles.sizeMd };
const ownPaint = (s: SegmentedProgressSegment): string | undefined => s.color ?? (s.intent ? INTENT_PAINT[s.intent] : undefined);

const dataAttributes = (dataset: Record<string, string> | undefined): Record<string, string> | undefined =>
  dataset ? Object.fromEntries(Object.entries(dataset).map(([key, v]) => [`data-${key}`, v])) : undefined;

export interface SegmentedProgressGroup {
  key: string;
  /** Shown under the group (a lead agent's name). */
  label?: ReactNode;
  /** A figure after the label (its cost). */
  value?: ReactNode;
  segments: SegmentedProgressSegment[];
  /** `ticks`: the group's tone. Default `strong`. */
  tone?: SegmentedProgressGroupTone;
}

export interface SegmentedProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The segments, left to right. Or pass `groups`. */
  segments?: SegmentedProgressSegment[];
  /** Segments in labelled groups (one per lead agent). */
  groups?: SegmentedProgressGroup[];
  /** Default `plain`. */
  appearance?: SegmentedProgressAppearance;
  /** Default `default`. */
  tone?: SegmentedProgressTone;
  /** The colour of the lit segments by meaning (default `ink`). Not for `ticks`. */
  intent?: SegmentedProgressIntent;
  /** Segment thickness (default `xs`, 4px). For the plain, sized and labelled bars. */
  size?: SegmentedProgressSize;
  /** A segment to pick out; the others dim. */
  highlight?: string | null;
  /** The group whose label is lit. */
  activeGroup?: string | null;
  /** Makes the segments buttons (`pages` segments always are). */
  onSegmentClick?: (key: string, segment: SegmentedProgressSegment) => void;
  /** Pointer enters (key) or leaves (null) a segment, to light its row elsewhere. */
  onSegmentHover?: (key: string | null) => void;
  /** Makes the group labels buttons. */
  onGroupClick?: (key: string) => void;
  /** Accessible name of the whole bar. */
  label?: string;
  /** `ticks`: the whole ruler in weight units (a 200k window). Default: the weights' sum. */
  max?: number;
  /** `ticks`: how many ticks. Default 100. */
  ticks?: number;
  /** `ticks`: a mark at this share of the ruler, 0 to 1 (where it summarises on its own). */
  threshold?: number;
  /** `ticks`: the mark's tooltip. */
  thresholdLabel?: string;
  /** `ticks`: the mark turns warm (nearly there). */
  thresholdWarm?: boolean;
  /** `ticks`: under the free ticks, at the end ("57.6k free"). */
  freeLabel?: string;
  /** `labelled`: draws a segment's caption under its bar (overrides `segment.caption`; Vue: the `caption` slot). */
  renderCaption?: (segment: SegmentedProgressSegment) => ReactNode;
}

/**
 * SegmentedProgress — a bar with one segment per step, task or agent, each in
 * its state. `sized` makes every segment as wide as its weight; `marks` pin
 * where something happened; `groups` label sets of segments. Used in the ink
 * header of the agent blocks.
 */
export const SegmentedProgress = forwardRef<HTMLDivElement, SegmentedProgressProps>(
  (
    {
      segments,
      groups,
      appearance = 'plain',
      tone = 'default',
      intent = 'ink',
      size = 'xs',
      highlight,
      activeGroup,
      onSegmentClick,
      onSegmentHover,
      onGroupClick,
      label,
      max,
      ticks = 100,
      threshold,
      thresholdLabel,
      thresholdWarm,
      freeLabel,
      renderCaption,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAgent);
    const sets: SegmentedProgressGroup[] = groups ?? [{ key: '_', segments: segments ?? [] }];
    const all = sets.flatMap((g) => g.segments);
    const done = all.filter((s) => s.status === 'done' || s.status === 'skipped').length;
    const summary = t('general.agent.progress', { done, total: all.length });
    const interactive = onSegmentClick != null;
    /* pages: one Tab stop that roves; it rests on the current page until the arrows move it */
    const pages = appearance === 'pages';
    const runningKey = all.find((s) => s.status === 'running')?.key;
    const [rove, setRove] = useState<string | null>(null);
    useEffect(() => setRove(null), [runningKey]);
    const roveKey = rove !== null && all.some((s) => s.key === rove) ? rove : (runningKey ?? all[0]?.key);
    const onPagesKey = (e: KeyboardEvent<HTMLDivElement>) => {
      rest.onKeyDown?.(e);
      if (e.defaultPrevented) return;
      const at = all.findIndex((s) => s.key === roveKey);
      const to = pagerKeyTarget(e.key, at + 1, all.length);
      const next = to === undefined ? undefined : all[to - 1];
      if (!next) return;
      e.preventDefault();
      setRove(next.key);
      Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button[data-key]'))
        .find((b) => b.dataset.key === next.key)
        ?.focus();
    };

    if (appearance === 'labelled') {
      return (
        <div
          ref={ref}
          className={clsx(styles.root, styles.labelled, tone === 'ink' && styles.ink, INTENT_CLASS[intent], SIZE_CLASS[size], className)}
          data-appearance="labelled"
          data-tone={tone}
          role="group"
          aria-label={label ?? summary}
          {...rest}
        >
          {all.map((s) => {
            const on = highlight === s.key;
            const caption = renderCaption ? renderCaption(s) : s.caption;
            const common = {
              className: styles.col,
              'data-status': s.status,
              'data-on': on ? '' : undefined,
              style: { flexGrow: Math.max(0, s.weight ?? 1), '--sp-color': ownPaint(s) } as CSSProperties,
              onPointerEnter: onSegmentHover ? () => onSegmentHover(s.key) : undefined,
              onPointerLeave: onSegmentHover ? () => onSegmentHover(null) : undefined,
              ...dataAttributes(s.dataset),
            };
            const inner = (
              <>
                <span className={styles.colBar} aria-hidden="true" />
                {caption != null && <span className={styles.colCap}>{caption}</span>}
              </>
            );
            return interactive ? (
              // eslint-disable-next-line jsx-a11y/role-supports-aria-props -- aria-description is global in ARIA 1.3; the plugin's role data predates it
              <button
                key={s.key}
                type="button"
                {...common}
                aria-label={caption == null ? (s.label ?? t(statusWordKey(s.status))) : undefined}
                aria-description={s.description}
                aria-pressed={on}
                onClick={() => onSegmentClick(s.key, s)}
              >
                {inner}
              </button>
            ) : (
              <span key={s.key} {...common} title={s.label}>
                {inner}
              </span>
            );
          })}
        </div>
      );
    }

    if (appearance === 'ticks') {
      const flat = sets.flatMap((g) => g.segments.map((s) => ({ s, g })));
      const weights = flat.map((x) => x.s.weight ?? 1);
      const counts = allotTicks(weights, max ?? weights.reduce((a, w) => a + w, 0), ticks);
      const cells = flat.flatMap((x, i) => Array.from({ length: counts[i] ?? 0 }, () => x));
      const starts = new Map<string, number>();
      cells.forEach((c, i) => {
        if (!starts.has(c.g.key)) starts.set(c.g.key, i);
      });
      /* each caption's room: from its group's start to the next caption's (the
         last runs to the end), so on a narrow ruler it can stop short of the next */
      const capKeys = sets.filter((g) => g.label != null && starts.has(g.key)).map((g) => g.key);
      const room = (key: string) => {
        const i = capKeys.indexOf(key);
        const next = i >= 0 && i < capKeys.length - 1 ? (starts.get(capKeys[i + 1]!) ?? ticks) : ticks;
        return ((next - (starts.get(key) ?? 0)) / Math.max(1, ticks)) * 100;
      };
      const focus = highlight != null || activeGroup != null;
      const pct = Math.round((cells.length / Math.max(1, ticks)) * 100);
      return (
        <div
          ref={ref}
          className={clsx(styles.root, styles.ticks, className)}
          data-appearance="ticks"
          data-tone={tone}
          role="img"
          aria-label={label ?? `${pct}%`}
          {...rest}
        >
          <div className={styles.ruler} data-focus={focus || undefined}>
            {Array.from({ length: ticks }, (_, i) => {
              const c = cells[i];
              const prev = cells[i - 1];
              return (
                <i
                  key={i}
                  className={styles.tick}
                  data-filled={c ? '' : undefined}
                  data-status={c?.s.status}
                  data-group-tone={c ? (c.g.tone ?? 'strong') : undefined}
                  data-gs={(i > 0 && (c ? prev && prev.g !== c.g : i === cells.length)) || undefined}
                  data-cs={(c && prev && prev.g === c.g && prev.s !== c.s) || undefined}
                  data-on={(c && (c.s.key === highlight || c.g.key === activeGroup)) || undefined}
                  title={c?.s.label}
                  onPointerEnter={c && onSegmentHover ? () => onSegmentHover(c.s.key) : undefined}
                  onPointerLeave={c && onSegmentHover ? () => onSegmentHover(null) : undefined}
                />
              );
            })}
            {threshold != null && (
              <span className={styles.threshold} data-warm={thresholdWarm || undefined} style={{ insetInlineStart: `${Math.max(0, Math.min(1, threshold)) * 100}%` }} title={thresholdLabel} />
            )}
          </div>
          {(sets.some((g) => g.label != null) || freeLabel != null) && (
            <div className={styles.caps} aria-hidden="true">
              {sets.map(
                (g) =>
                  g.label != null &&
                  starts.has(g.key) && (
                    <span
                      key={g.key}
                      className={styles.cap}
                      data-on={activeGroup === g.key || (highlight != null && g.segments.some((s) => s.key === highlight)) || undefined}
                      data-tight={room(g.key) < 14 || undefined}
                      style={{ insetInlineStart: `${((starts.get(g.key) ?? 0) / ticks) * 100}%`, '--sp-cap-room': `${room(g.key)}%` } as CSSProperties}
                    >
                      {g.label}
                      {g.value != null && <span className={styles.labelValue}>{g.value}</span>}
                    </span>
                  ),
              )}
              {freeLabel != null && <span className={clsx(styles.cap, styles.capFree)}>{freeLabel}</span>}
            </div>
          )}
        </div>
      );
    }

    const renderSeg = (s: SegmentedProgressSegment, index: number) => {
      const word = t(statusWordKey(s.status));
      const name = s.label ? `${s.label}: ${word}` : word;
      const own = ownPaint(s);
      const filling = s.fill != null || !!s.fillVar;
      const share = Math.max(0, Math.min(1, s.fill ?? 0));
      const style =
        appearance === 'sized' || own
          ? ({ ...(appearance === 'sized' ? { flexGrow: Math.max(0, s.weight ?? 1) } : null), ...(own ? { '--sp-color': own } : null) } as CSSProperties)
          : undefined;
      const common = {
        className: styles.seg,
        'data-status': s.status,
        'data-fill': filling ? '' : undefined,
        'data-own': own ? '' : undefined,
        'data-outlined': s.outlined ? '' : undefined,
        'data-on': highlight === s.key ? '' : undefined,
        style,
        title: s.label,
        onPointerEnter: onSegmentHover ? () => onSegmentHover(s.key) : undefined,
        onPointerLeave: onSegmentHover ? () => onSegmentHover(null) : undefined,
      };
      const fill = filling ? (
        <i
          className={styles.fill}
          data-driven={s.fillVar ? '' : undefined}
          style={{ transform: s.fillVar ? `scaleX(var(${s.fillVar}, ${share}))` : `scaleX(${share})`, '--sp-i': index } as CSSProperties}
        />
      ) : null;
      const marks = s.marks?.map((m) => (
        <i key={m.key} className={styles.mark} data-tone={m.tone ?? 'note'} style={{ insetInlineStart: `${Math.max(0, Math.min(1, m.at)) * 100}%` }} />
      ));
      if (pages) {
        return (
          <button
            key={s.key}
            type="button"
            className={styles.seg}
            data-status={s.status}
            data-key={s.key}
            aria-label={s.label ?? word}
            aria-current={s.status === 'running' ? 'page' : undefined}
            tabIndex={s.key === roveKey ? 0 : -1}
            onFocus={() => setRove(s.key)}
            onPointerEnter={common.onPointerEnter}
            onPointerLeave={common.onPointerLeave}
            onClick={() => onSegmentClick?.(s.key, s)}
          />
        );
      }
      return interactive ? (
        <button key={s.key} type="button" {...common} aria-label={name} aria-pressed={highlight === s.key} onClick={() => onSegmentClick(s.key, s)}>
          {fill}
          {marks}
        </button>
      ) : (
        <span key={s.key} {...common}>
          {fill}
          {marks}
        </span>
      );
    };

    return (
      <div
        ref={ref}
        className={clsx(styles.root, appearance === 'sized' && styles.sized, appearance === 'pills' && styles.pills, appearance === 'dots' && styles.dots, pages && styles.pages, tone === 'ink' && styles.ink, INTENT_CLASS[intent], SIZE_CLASS[size], className)}
        data-appearance={appearance}
        data-tone={tone}
        {...(interactive || pages ? { role: 'group', 'aria-label': label ?? summary } : onGroupClick ? { role: 'group', 'aria-label': label ? `${label}, ${summary}` : summary } : { role: 'img', 'aria-label': label ? `${label}, ${summary}` : summary })}
        {...rest}
        {...(pages && { onKeyDown: onPagesKey })}
      >
        {sets.map((g) => (
          <div
            key={g.key}
            className={styles.group}
            data-active={activeGroup === g.key ? '' : undefined}
            style={appearance === 'sized' && groups ? { flexGrow: g.segments.reduce((n, s) => n + Math.max(0, s.weight ?? 1), 0) } : undefined}
          >
            <div className={styles.row} data-highlight={highlight != null && g.segments.some((s) => s.key === highlight) ? '' : undefined}>
              {g.segments.map(renderSeg)}
            </div>
            {g.label != null &&
              (onGroupClick ? (
                <button type="button" className={styles.label} aria-pressed={activeGroup === g.key} onClick={() => onGroupClick(g.key)}>
                  {g.label}
                  {g.value != null && <span className={styles.labelValue}>{g.value}</span>}
                </button>
              ) : (
                <span className={styles.label}>
                  {g.label}
                  {g.value != null && <span className={styles.labelValue}>{g.value}</span>}
                </span>
              ))}
          </div>
        ))}
      </div>
    );
  },
);
SegmentedProgress.displayName = 'SegmentedProgress';
