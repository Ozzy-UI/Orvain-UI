import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { chartConstants, enCommon, enDataMetricParts, type ChartKind } from '@orvain/utils';
import type { IllustrationName } from '@orvain/assets';
import { cssLength } from '../../internal/cssLength';
import { useMessages } from '../../internal/useMessages';
import { EmptyState } from '../blocks/state/EmptyState';
import { STATE_PRESETS } from '../blocks/state/EmptyState/statePresets';
import { Illustration } from '../Illustration';
import { ErrorState } from '../blocks/state/ErrorState';
import { RetryPill } from '../blocks/state/RetryPill';
import { Skeleton } from '../Skeleton';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/Chart/ChartState.module.css';

export type ChartStateName = 'ready' | 'loading' | 'empty' | 'error';
/** The skeleton families: every chart, metric and frame shows one of these before it has data (the chart's own kind: columns, rows, line, ring, table; `block` is one soft block, `thin` one thin line, `ticks` one row of tick bars). Block families: `rows` (a feed, list, timeline or inbox), `lines` (code), `media` (a photo, map or player: one soft block), `panel` (a billing or card body). */
export type ChartStateFamily = 'bars' | 'hbars' | 'line' | 'brush' | 'block' | 'thin' | 'ticks' | 'radial' | 'table' | 'tiles' | 'rows' | 'lines' | 'media' | 'panel';
type Family = ChartStateFamily;

const RADIAL = new Set<string>(['pie', 'gauge', 'radial-bar', 'activity-rings', 'sunburst', 'polar-area', 'radar', 'tick-ring']);
const LINE = new Set<string>(['line', 'area', 'stream', 'forecast', 'combo', 'scatter', 'bubble', 'slope', 'bump', 'candle', 'parallel']);
const HBARS = new Set<string>(['horizontal-bar', 'lollipop', 'range-bar', 'ranked-bars', 'diverging-bar', 'dumbbell', 'dot-plot', 'bullet', 'timeline', 'net-bars', 'uptime']);
const BLOCK = new Set<string>(['network', 'tree', 'sankey', 'treemap', 'choropleth', 'bubble-map', 'flow-map', 'chord']);
const TABLE = new Set<string>(['heatmap', 'correlation']);
const TICKS = new Set<string>(['slot-meter', 'slot-ticks']);

/** The skeleton's shape: what the chart's family looks like before it has data. */
export const chartStateFamily = (kind: ChartKind): Family =>
  RADIAL.has(kind) ? 'radial' : kind === 'brush' ? 'brush' : LINE.has(kind) ? 'line' : HBARS.has(kind) ? 'hbars' : BLOCK.has(kind) ? 'block' : TABLE.has(kind) ? 'table' : kind === 'tile-grid' ? 'tiles' : TICKS.has(kind) ? 'ticks' : kind === 'slot-line' ? 'thin' : 'bars';

const BARS = [46, 72, 58, 88, 64, 40, 78, 52];
const HBAR_ROWS = [78, 56, 92, 44, 68, 36];
const TICK_BARS = Array.from({ length: 48 }, (_, i) => (i % 6 === 0 ? 100 : 62));
/** The tile grid map's tiles (column, row): the skeleton keeps the map's own shape. */
const TILE_CELLS: ReadonlyArray<readonly [number, number]> = [[0,0],[10,0],[5,1],[9,1],[10,1],[0,2],[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[8,2],[9,2],[0,3],[1,3],[2,3],[3,3],[4,3],[5,3],[6,3],[7,3],[8,3],[9,3],[10,3],[0,4],[1,4],[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[8,4],[9,4],[1,5],[2,5],[3,5],[4,5],[5,5],[6,5],[7,5],[8,5],[3,6],[4,6],[5,6],[6,6],[7,6],[0,7],[3,7],[8,7]];
const TILE_RADIUS = 'calc(var(--orvain-border-radius-md) * 1px)';
const TABLE_ROWS = [0, 1, 2, 3, 4];
const TABLE_COLS = [0, 1, 2, 3];
const ROWS: ReadonlyArray<readonly [number, number]> = [[62, 38], [54, 30], [70, 44], [48, 26], [66, 40], [58, 34]];
const LINES = [72, 48, 86, 60, 38, 74, 54, 66, 72, 48, 86, 60];
const SP5 = 'calc(var(--orvain-global-spacing-5) * 1px)';
const SP8 = 'calc(var(--orvain-global-spacing-8) * 1px)';
const PILL = 'calc(var(--orvain-border-radius-full) * 1px)';
const TRAY = 'calc(var(--orvain-border-radius-lg) * 1px)';

function Shape({ family, line }: { family: Family; line: boolean }) {
  if (line || family === 'thin')
    return (
      <div className={clsx(styles.skelStripe, family === 'thin' && styles.skelThin)} aria-hidden="true">
        <Skeleton shape="rect" height="100%" />
      </div>
    );
  if (family === 'rows')
    return (
      <div className={styles.skelList} aria-hidden="true">
        {ROWS.map(([a, b], i) => (
          <div key={i} className={styles.skelListRow}>
            <Skeleton shape="circle" className={styles.skelAvatar} />
            <div className={styles.skelListText}>
              <Skeleton shape="text" width={`${a}%`} height={12} />
              <Skeleton shape="text" width={`${b}%`} height={12} />
            </div>
          </div>
        ))}
      </div>
    );
  if (family === 'lines')
    return (
      <div className={styles.skelLines} aria-hidden="true">
        {LINES.map((w, i) => (
          <div key={i} className={styles.skelLine}>
            <Skeleton shape="text" width={SP5} height={12} />
            <Skeleton shape="text" width={`${w}%`} height={12} />
          </div>
        ))}
      </div>
    );
  if (family === 'media')
    return (
      <div className={styles.skelMedia} aria-hidden="true">
        <Skeleton shape="rect" height="100%" className={styles.skelMediaRect} />
      </div>
    );
  if (family === 'panel')
    return (
      <div className={styles.skelPanel} aria-hidden="true">
        <div className={styles.skelPanelHead}>
          <Skeleton shape="text" width="40%" height={16} />
          <Skeleton shape="text" width="60%" height={12} />
        </div>
        <Skeleton shape="text" width="100%" height={12} />
        <Skeleton shape="text" width="92%" height={12} />
        <Skeleton shape="text" width="70%" height={12} />
        <Skeleton shape="rect" width="30%" height={SP8} radius={PILL} />
      </div>
    );
  if (family === 'block')
    return (
      <div className={styles.skelBlock} aria-hidden="true">
        <Skeleton shape="rect" height="100%" />
      </div>
    );
  if (family === 'ticks')
    return (
      <div className={styles.skelTicks} aria-hidden="true">
        {TICK_BARS.map((h, i) => (
          <Skeleton key={i} shape="rect" height={`${h}%`} />
        ))}
      </div>
    );
  if (family === 'hbars')
    return (
      <div className={styles.skelRows} aria-hidden="true">
        {HBAR_ROWS.map((w, i) => (
          <div key={i} className={styles.skelRow}>
            <Skeleton shape="text" width="100%" height={12} />
            <Skeleton shape="rect" width={`${w}%`} height="100%" />
          </div>
        ))}
      </div>
    );
  if (family === 'radial')
    return (
      <div className={styles.skelRadial} aria-hidden="true">
        <Skeleton shape="circle" width="var(--skel-disc)" height="var(--skel-disc)" className={styles.skelDisc} />
        <div className={styles.skelKey}>
          <Skeleton shape="text" width="60%" height={12} />
          <Skeleton shape="text" width="45%" height={12} />
          <Skeleton shape="text" width="52%" height={12} />
        </div>
      </div>
    );
  if (family === 'tiles')
    return (
      <div className={styles.skelTiles} aria-hidden="true">
        {TILE_CELLS.map(([c, r]) => (
          <Skeleton key={`${c}-${r}`} shape="rect" height="100%" radius={TILE_RADIUS} style={{ gridColumn: c + 1, gridRow: r + 1 }} />
        ))}
      </div>
    );
  if (family === 'table')
    return (
      <div className={styles.skelTable} aria-hidden="true">
        {TABLE_ROWS.map((r) => (
          <div key={r} className={styles.skelTableRow}>
            {TABLE_COLS.map((c) => (
              <Skeleton key={c} shape="text" width="100%" height={12} />
            ))}
          </div>
        ))}
      </div>
    );
  const plot = (
    <div className={styles.skelPlot} aria-hidden="true">
      <div className={styles.skelAxis}>
        <Skeleton shape="text" width="100%" height={12} />
        <Skeleton shape="text" width="100%" height={12} />
        <Skeleton shape="text" width="100%" height={12} />
      </div>
      {family === 'line' || family === 'brush' ? (
        <div className={styles.skelArea}>
          <Skeleton shape="rect" height="62%" />
        </div>
      ) : (
        <div className={styles.skelCols}>
          {BARS.map((h, i) => (
            <Skeleton key={i} shape="rect" height={`${h}%`} />
          ))}
        </div>
      )}
    </div>
  );
  // a brush chart: the plot, then its overview strip (the lightest tray, radius lg)
  if (family === 'brush')
    return (
      <div className={styles.skelBrush} aria-hidden="true">
        {plot}
        <Skeleton shape="rect" height="calc(var(--orvain-global-spacing-10) * 1px)" radius={TRAY} />
      </div>
    );
  return plot;
}

export interface ChartStateProps {
  state: 'loading' | 'empty' | 'error';
  /** The chart's kind: picks the skeleton's family. Omit it and pass `family`. */
  kind?: ChartKind | undefined;
  /** The skeleton's family (default: from `kind`, else `bars`). */
  family?: ChartStateFamily | undefined;
  /** The chart's name, read while loading ("Loading Vertical bar"); plain "Loading" without it. */
  name?: string | undefined;
  /** The plot's height: px as a number, or a CSS length (a layout token such as `var(--orvain-chart-layout-state-height-md)`). The state keeps it, so nothing jumps. Omit it when the parent sizes the state. */
  height?: number | string | undefined;
  /** Keeps the compact picture + title + pill layout even in a box narrower than 200px (a small tile). Default false. */
  tile?: boolean | undefined;
  /** One line high: no icon tile, no second line; the skeleton is one stripe (a Sparkline). It also switches on by itself when the box is too narrow for the tile. */
  dense?: boolean | undefined;
  /** The isometric picture of the empty state (default `analytics-filled-floor`); pick the block's topic (photos, location, files...). The error state always shows `something-went-wrong`. */
  illustration?: IllustrationName | undefined;
  emptyTitle?: string | undefined;
  emptyText?: string | undefined;
  errorTitle?: string | undefined;
  errorText?: string | undefined;
  /** The retry button shows when set; `onRetry` runs on its press. */
  retry?: boolean | undefined;
  onRetry?: (() => void) | undefined;
  /** Replaces the retry pill: the one action that fixes an empty or failed state. */
  actions?: ReactNode;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** A box narrower than this (px) has no room for the icon tile and two lines: the state turns into one line. */
const NARROW = chartConstants.CHART_SIZE.stateNarrow;

/**
 * Loading, empty and error at the chart's own size: the one state every chart,
 * frame and metric card shows. A DS Skeleton shaped like the chart's family, or
 * EmptyState / ErrorState (compact, full width, with the isometric picture sized to the
 * plot) with "No data" / "Couldn't load" and a neutral pill to retry.
 */
export function ChartState({ state, kind, family, name, height, dense = false, tile = false, illustration = 'analytics-filled-floor', emptyTitle, emptyText, errorTitle, errorText, retry, onRetry, actions, className, style }: ChartStateProps) {
  const t = useMessages(enDataMetricParts, enCommon);
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const read = () => setNarrow(el.clientWidth > 0 && el.clientWidth < NARROW);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const line = dense || (narrow && !tile);
  const box = { ...(height != null ? { ['--chart-state-h' as string]: cssLength(height) } : null), ...style } as CSSProperties;
  const cls = clsx(styles.state, line && styles.stateLine, className);
  const fam = family ?? (kind ? chartStateFamily(kind) : 'bars');
  if (state === 'loading')
    return (
      <div ref={ref} className={clsx(cls, styles.stateLoading)} style={box} role="status" aria-busy="true">
        <VisuallyHidden>{name ? t('data.metricParts.loading', { title: name }) : t('common.loading')}</VisuallyHidden>
        <Shape family={fam} line={dense && (fam === 'line' || fam === 'brush')} />
      </div>
    );
  const pill = actions ?? (retry ? <RetryPill onRetry={onRetry} /> : undefined);
  const isError = state === 'error';
  const title = isError ? (errorTitle ?? t('data.metricParts.loadFailed')) : (emptyTitle ?? t('data.metricParts.noData'));
  const text = isError ? errorText : emptyText;
  if (line)
    return (
      <div ref={ref} className={cls} style={box} role={isError ? 'alert' : undefined}>
        {/* one line high still carries the isometric picture, sized to the line */}
        <Illustration name={isError ? STATE_PRESETS.error.illustration : illustration} className={styles.stateLinePic} />
        <span className={styles.stateLineBody}>
          <span className={styles.stateLineText}>{title}</span>
          {pill}
        </span>
      </div>
    );
  return (
    <div ref={ref} className={cls} style={box} role={isError ? 'alert' : undefined}>
      {isError ? (
        <ErrorState compact className={styles.stateMsg} title={title} description={text} actions={pill} />
      ) : (
        <EmptyState compact illustration={illustration} className={styles.stateMsg} title={title} description={text} actions={pill} />
      )}
    </div>
  );
}
