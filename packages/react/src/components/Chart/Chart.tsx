import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
  type PointerEvent,
  type ReactElement,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import {
  buildChart,
  chartConstants,
  chartSpecs,
  describeMark,
  markBounds,
  type ChartAccent,
  type ChartData,
  type ChartFilters,
  type ChartKind,
  enDataDateRangeFilter,
  prefersReducedMotion,
} from '@orvain/utils';
import { useIsomorphicLayoutEffect as useIsoLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { ChartDataTable } from '../../internal/ChartDataTable';
import { useChartInteraction } from '../../internal/useChartInteraction';
import { useMessages } from '../../internal/useMessages';
import { cssLengthPx } from '../../internal/cssLength';
import { FlatButton } from '../FlatButton';
import { Slider } from '../Slider';
import { ChartLegend } from './ChartLegend';
import { ChartSceneView } from './ChartSceneView';
import { ChartState, type ChartStateName } from './ChartState';
import { ChartValueCard, type ChartTipAnchor } from './ChartValueCard';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

export type { ChartKind, ChartAccent } from '@orvain/utils';
export type { ChartStateName } from './ChartState';

export interface ChartProps<K extends ChartKind = ChartKind>
  extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'onChange' | 'color'> {
  /** Which chart to draw (`vertical-bar`, `lollipop`, `waterfall`, …). */
  kind: K;
  /** The values to draw. Omit to draw the chart's sample data. */
  data?: ChartData<K> | undefined;
  /** A variant of the chart, e.g. `stacked` for the grouped bar (default: the first). */
  variant?: string | undefined;
  /** The chart's one accent colour (default: the chart's own). */
  accent?: ChartAccent | undefined;
  /** Plain-language summary: the chart's accessible name. Sample data has its own. */
  summary?: string | undefined;
  /** Show the legend under the plot; entries with a series also hide and show it (default true). */
  legend?: boolean;
  /** Fixed width in px (default: the container's width). */
  width?: number | undefined;
  /** Fixed height: px as a number, or a CSS length such as a layout token (`var(--orvain-metrics-layout-area-trend-chart-height)`), read in px where the chart sits (default: from the width, at least 220px). */
  height?: number | string | undefined;
  /** Called when the focused mark changes (pointer or keyboard): its index and tooltip title, or `null` when none is focused. */
  onActiveChange?: ((index: number | null, title: string | null) => void) | undefined;
  /** `loading` draws a skeleton shaped like the chart, `empty` and `error` replace it with a message, all at the chart's own size (default `ready`). */
  state?: ChartStateName | undefined;
  /** Title of the `empty` state (default: no data). */
  emptyTitle?: string | undefined;
  /** Second line of the `empty` state. */
  emptyText?: string | undefined;
  /** Title of the `error` state (default: something went wrong). */
  errorTitle?: string | undefined;
  /** Second line of the `error` state. */
  errorText?: string | undefined;
  /** Called when the retry button of the `error` state is pressed; without it the button is not shown. */
  onRetry?: (() => void) | undefined;
}

const DEFAULT_WIDTH = chartConstants.CHART_SIZE.defaultWidth;
/** An axis's kept range as 0-100 slider values (the whole axis when none). */
const axisPercent = (r: readonly [number, number] | undefined): [number, number] => {
  const pct = (v: number | undefined, whole: number) => (v != null && Number.isFinite(v) ? Math.round(Math.max(0, Math.min(1, v)) * 100) : whole);
  return [pct(r?.[0], 0), pct(r?.[1], 100)];
};

const ACCENT_CLASS: Record<ChartAccent, string | undefined> = {
  blue: styles.accentBlue,
  purple: styles.accentPurple,
  orange: styles.accentOrange,
  green: styles.accentGreen,
  red: styles.accentRed,
};

function ChartImpl<K extends ChartKind>(
  { kind, data, variant, accent, summary, legend = true, width, height, onActiveChange, state = 'ready', emptyTitle, emptyText, errorTitle, errorText, onRetry, className, 'aria-label': ariaLabel, ...rest }: ChartProps<K>,
  ref: ForwardedRef<HTMLElement>,
) {
  const uid = `chart-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const t = useMessages(enDataDateRangeFilter);
  const plotRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<number | null>(null);
  const w = width ?? measured ?? DEFAULT_WIDTH;
  // a CSS length (a layout token) is read in px where the chart sits, before the first paint
  const [heightPx, setHeightPx] = useState<number | undefined>(undefined);
  useIsoLayoutEffect(() => {
    if (typeof height === 'string') setHeightPx(cssLengthPx(plotRef.current, height));
  }, [height]);
  const h = typeof height === 'string' ? heightPx : height;

  // the container's width, kept up to date
  useIsoLayoutEffect(() => {
    if (width != null) return undefined;
    const el = plotRef.current;
    if (!el) return undefined;
    const read = () => setMeasured((prev) => (Math.abs((prev ?? 0) - el.clientWidth) >= 1 ? Math.floor(el.clientWidth) : prev));
    read();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  // brush charts: the window the reader chose (null: the chart's own)
  const [win, setWin] = useState<readonly [number, number] | null>(null);

  // ranges kept on brushable axes
  const [filters, setFilters] = useState<ChartFilters>({});
  // folded marks (tree nodes)
  const [folded, setFolded] = useState<ReadonlySet<string>>(() => new Set());
  const refocus = useRef<string | null>(null);

  const model = useMemo(
    () => buildChart(kind, { uid, width: w, height: h, variant, data, summary, window: win ?? undefined, filters, folded }),
    [kind, uid, w, h, variant, data, summary, win, filters, folded],
  );
  const { scene } = model;
  const spec = chartSpecs[kind];

  // one controller for hover, keyboard and the legend's hidden series
  const markCount = scene.marks.length;
  const [announce, setAnnounce] = useState('');
  const [tipAt, setTipAt] = useState<ChartTipAnchor | null>(null);
  const activateRef = useRef<(index: number) => boolean>(() => false);
  const navigateRef = useRef<(index: number) => void>(() => undefined);
  const ctl = useChartInteraction({
    count: markCount,
    columns: scene.columns,
    virtual: true,
    nav: scene.nav,
    start: scene.start,
    onActivate: (index) => activateRef.current(index),
    onNavigate: (index) => navigateRef.current(index),
  });
  const { active, via, hidden, toggleSeries: toggle, clear: clearMark } = ctl;
  const activeCb = useRef(onActiveChange);
  useEffect(() => {
    activeCb.current = onActiveChange;
  });
  const activeTitle = active != null ? (scene.marks[active]?.tip.title ?? null) : null;
  // Reports changes only, as the Vue build does: nothing is announced on mount.
  const reported = useRef<{ active: number | null; title: string | null }>({ active: null, title: null });
  useEffect(() => {
    if (reported.current.active === active && reported.current.title === activeTitle) return;
    reported.current = { active, title: activeTitle };
    activeCb.current?.(active, activeTitle);
  }, [active, activeTitle]);

  // another chart or variant: nothing is focused any more
  useEffect(() => {
    clearMark();
    setTipAt(null);
  }, [kind, variant, clearMark]);

  // the plot changed width under a card: its spot is stale, so it hides until the next pointer move or key
  useEffect(() => {
    setTipAt(null);
  }, [measured]);

  const showMark = (index: number, how: 'pointer' | 'keyboard', e?: PointerEvent) => {
    ctl.show(index, how);
    const plot = plotRef.current;
    if (how === 'pointer' && e && plot) {
      const r = plot.getBoundingClientRect();
      setTipAt({ x: e.clientX - r.left + plot.scrollLeft, y: e.clientY - r.top, w: 0, h: 0, mark: false });
    } else {
      const b = markBounds(scene.marks[index]!);
      if (plot && scene.w > plot.clientWidth) {
        // keep the focused mark in view in a chart that scrolls
        if (b.x < plot.scrollLeft + 8) plot.scrollLeft = Math.max(0, b.x - 16);
        else if (b.x + b.w > plot.scrollLeft + plot.clientWidth - 8) plot.scrollLeft = b.x + b.w - plot.clientWidth + 16;
      }
      setTipAt({ x: b.x, y: b.y, w: b.w, h: b.h, mark: true });
      setAnnounce(describeMark(scene.marks[index]!));
    }
  };
  const foldMark = (index: number) => {
    const key = scene.marks[index]?.toggle;
    if (key == null) return false;
    refocus.current = key;
    setFolded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    return true;
  };
  activateRef.current = foldMark;
  navigateRef.current = (index) => showMark(index, 'keyboard');
  // after a fold the chart is redrawn: keep the folded mark active and say what happened
  useEffect(() => {
    const key = refocus.current;
    if (key == null) return;
    refocus.current = null;
    const i = scene.marks.findIndex((m) => m.toggle === key);
    if (i < 0) return;
    showMark(i, 'keyboard');
    setAnnounce(`${scene.marks[i]!.tip.title} ${folded.has(key) ? 'folded' : 'unfolded'}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per redraw
  }, [scene]);

  // the pointer moved over the plot
  const pointAt = (e: PointerEvent) => {
    const plot = plotRef.current;
    const r = plot?.getBoundingClientRect();
    return plot && r ? { x: e.clientX - r.left + plot.scrollLeft, y: e.clientY - r.top } : null;
  };
  const trackPointer = (e: PointerEvent) => {
    const at = pointAt(e);
    if (at && via === 'pointer') setTipAt({ ...at, w: 0, h: 0, mark: false });
  };

  // brushing: drag on an axis to keep a range
  const brushFrom = useRef<number | null>(null);
  const onBrush = (axis: string, y: number, phase: 'start' | 'move' | 'end') => {
    const a = scene.filter?.axes.find((o) => o.id === axis);
    if (!a) return;
    const f = Math.max(0, Math.min(1, (a.bottom - y) / (a.bottom - a.top)));
    if (phase === 'start') {
      brushFrom.current = f;
      clearMark();
    } else if (brushFrom.current != null) {
      const from = brushFrom.current;
      if (phase === 'end') {
        brushFrom.current = null;
        if (Math.abs(f - from) * (a.bottom - a.top) < 4) setFilters((prev) => {
          const { [axis]: _gone, ...rest } = prev;
          return rest;
        });
      } else setFilters((prev) => ({ ...prev, [axis]: [Math.min(from, f), Math.max(from, f)] }));
    }
  };
  // the same ranges from the keyboard: a range slider under each axis
  const setAxisRange = (axis: string, lo: number, hi: number) =>
    setFilters((prev) => {
      if (lo <= 0 && hi >= 100) {
        const { [axis]: _gone, ...rest } = prev;
        return rest;
      }
      return { ...prev, [axis]: [lo / 100, hi / 100] };
    });

  // charts wider than their container start where the first mark is
  const wide = scene.w > (measured ?? w) + 1;
  const scrolled = useRef(false);
  useIsoLayoutEffect(() => {
    const el = plotRef.current;
    if (!wide || !el || scrolled.current || scene.start == null) return;
    scrolled.current = true;
    const b = markBounds(scene.marks[scene.start]!);
    el.scrollLeft = Math.max(0, b.x + b.w - el.clientWidth + 16);
  }, [wide, scene]);

  // draw-in: only when the chart is on screen at mount; otherwise it is drawn at rest (never hidden waiting for a scroll)
  const [motion, setMotion] = useState<'' | 'pre' | 'anim'>('');
  useEffect(() => {
    const el = plotRef.current;
    if (!el || prefersReducedMotion()) return undefined;
    const r = el.getBoundingClientRect();
    if (r.height <= 0 || r.bottom <= 0 || r.top >= window.innerHeight) return undefined;
    setMotion('pre');
    const raf = requestAnimationFrame(() => setMotion('anim'));
    return () => cancelAnimationFrame(raf);
  }, []);

  // the overview strip: a DS Slider (brush look); its cells are `step` items wide, the window is [a, b) items
  const brush = scene.brush;
  const cell = brush ? Math.max(1, brush.step) : 1;
  const brushCells = brush ? Math.max(1, Math.round(brush.n / cell)) : 1;
  const setBrushCells = ([lo, hi]: readonly [number, number]) => {
    if (brush) setWin([Math.min(brush.n, lo * cell), Math.min(brush.n, (hi + 1) * cell)]);
  };

  const name = ariaLabel ?? `${spec.name}. ${model.summary}`;
  const tableId = `${uid}-table`;
  const activeMark = active != null ? scene.marks[active] : undefined;

  if (state !== 'ready')
    return (
      <figure ref={ref as Ref<HTMLElement>} className={clsx(styles.root, ACCENT_CLASS[accent ?? model.accent], className)} aria-label={name} {...rest}>
        {/* the plot box stays: the container's width is still measured, so the state keeps the chart's size */}
        <div ref={plotRef} className={styles.plot}>
          <ChartState state={state} kind={kind} name={spec.name} height={scene.h} style={width != null ? { inlineSize: width, maxInlineSize: '100%' } : undefined} retry={!!onRetry} emptyTitle={emptyTitle} emptyText={emptyText} errorTitle={errorTitle} errorText={errorText} onRetry={onRetry} />
        </div>
      </figure>
    );

  return (
    <figure
      ref={ref as Ref<HTMLElement>}
      className={clsx(styles.root, ACCENT_CLASS[accent ?? model.accent], className)}
      {...rest}
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the data layer is one tab stop that the arrow keys walk (APG) */}
      <div
        ref={plotRef}
        className={clsx(styles.plot, wide && styles.plotWide, motion === 'pre' && styles.pre, motion === 'anim' && styles.anim)}
        data-via={via ?? undefined}
        role="application"
        aria-roledescription="chart"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- role="application": the chart is keyboard-operable
        tabIndex={0}
        aria-label={`${name} Use the arrow keys to move between values.`}
        aria-describedby={tableId}
        onKeyDown={ctl.onKeyDown}
        onBlur={clearMark}
        onPointerLeave={clearMark}
        onPointerMove={(e) => {
          if (!scene.pick) return;
          const at = pointAt(e);
          if (!at) return;
          const i = scene.pick(at.x, at.y, hidden);
          if (i < 0) clearMark();
          else if (i !== active || via !== 'pointer') showMark(i, 'pointer', e);
          else setTipAt({ ...at, w: 0, h: 0, mark: false });
        }}
      >
        <ChartSceneView
          scene={scene}
          active={active}
          hidden={hidden}
          onMarkEnter={(i, e) => showMark(i, 'pointer', e)}
          onMarkClick={foldMark}
          onMarkMove={(e) => {
            if (!scene.pick) trackPointer(e);
          }}
          onBrush={scene.filter ? onBrush : undefined}
        />
        {brush ? (
          // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- a double press resets the window; the slider inside is the keyboard control
          <div
            className={styles.brushBar}
            style={{ '--chart-brush-x': `${brush.x0}px`, '--chart-brush-y': `${brush.y0 - chartConstants.CHART_SIZE.brushNudge}px`, '--chart-brush-w': `${brush.x1 - brush.x0}px`, '--chart-brush-h': `${brush.y1 - brush.y0 + chartConstants.CHART_SIZE.brushNudge * 2}px` } as CSSProperties}
            onDoubleClick={() => setWin(null)}
            onPointerMove={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key !== 'Escape') e.stopPropagation();
            }}
          >
            <Slider
              look="brush"
              draw
              band
              min={0}
              max={brushCells - 1}
              step={1}
              minDistance={Math.max(0, Math.round(brush.min / cell) - 1)}
              value={[Math.round(brush.a / cell), Math.max(Math.round(brush.a / cell), Math.round(brush.b / cell) - 1)]}
              onValueChange={setBrushCells}
              aria-label={brush.text}
              lowerAriaLabel={t('data.dateRangeFilter.start')}
              upperAriaLabel={t('data.dateRangeFilter.end')}
              formatThumbValue={() => brush.text}
            />
          </div>
        ) : null}
        {scene.filter
          ? scene.filter.axes.map((a, i) => {
              const range = axisPercent(filters[a.id]);
              return (
                // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keeps the slider's pointer and keys off the plot; the slider inside is the control
                <div
                  key={a.id}
                  className={clsx(styles.axisRange, range[0] <= 0 && range[1] >= 100 && styles.axisRangeFull)}
                  style={{ '--chart-range-x': `${a.x}px`, '--chart-range-y': `${a.top}px`, '--chart-range-h': `${a.bottom - a.top}px` } as CSSProperties}
                  onPointerMove={(e) => e.stopPropagation()}
                  onKeyDown={(e) => {
                    if (e.key !== 'Escape') e.stopPropagation();
                  }}
                >
                  <Slider
                    look="thin"
                    orientation="vertical"
                    min={0}
                    max={100}
                    step={5}
                    showValue={false}
                    value={range}
                    onValueChange={([lo, hi]) => setAxisRange(a.id, lo, hi)}
                    lowerAriaLabel={`${i + 1} ${t('data.dateRangeFilter.start')}`}
                    upperAriaLabel={`${i + 1} ${t('data.dateRangeFilter.end')}`}
                  />
                </div>
              );
            })
          : null}
        <ChartValueCard tip={activeMark?.tip} at={tipAt} plot={plotRef.current} />
        <VisuallyHidden as="p" live>
          {announce}
        </VisuallyHidden>
      </div>
      {scene.caption ? <p className={styles.caption}>{scene.caption}</p> : null}
      {legend && model.legend.length > 0 ? <ChartLegend entries={model.legend} hidden={hidden} onToggle={toggle} /> : null}
      {scene.filter ? (
        <div className={styles.filterBar}>
          <span role="status" aria-live="polite">
            {scene.filter.status}
          </span>
          {scene.filter.active ? (
            <FlatButton variant="secondary" intent="neutral" size="3xs" pill leftIcon={false} rightIcon={false} label={scene.filter.clear} onClick={() => setFilters({})} />
          ) : null}
        </div>
      ) : null}
      <ChartDataTable id={tableId} caption={model.table.caption} headers={model.table.columns} rows={model.table.rows} />
    </figure>
  );
}

/**
 * A graph primitive from the chart library: it only draws data (marks, its own
 * axes, a legend and a value card) in the chart language: tick, dot, hatch and
 * solid textures on neutrals with one accent.
 *
 * Name it with `summary`; the data is also available as a hidden table, and
 * the arrow keys move between values.
 */
export const Chart = forwardRef(ChartImpl) as <K extends ChartKind>(
  props: ChartProps<K> & { ref?: Ref<HTMLElement> },
) => ReactElement;
