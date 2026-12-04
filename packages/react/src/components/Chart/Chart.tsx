import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ForwardedRef,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactElement,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import {
  buildChart,
  chartSpecs,
  brushDrag,
  brushGrab,
  brushKey,
  brushPress,
  describeMark,
  markBounds,
  nextChartIndex,
  nextGridCell,
  placeChartTip,
  type ChartAccent,
  type ChartBrushDrag,
  type ChartData,
  type ChartFilters,
  type ChartKind,
} from '@orvain/utils';
import { useIsomorphicLayoutEffect as useIsoLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { ChartDataTable } from '../../internal/ChartDataTable';
import { FlatButton } from '../FlatButton';
import { ChartLegend } from './ChartLegend';
import { ChartSceneView } from './ChartSceneView';
import { ChartValueCard } from './ChartValueCard';
import { VisuallyHidden } from '../VisuallyHidden';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

export type { ChartKind, ChartAccent } from '@orvain/utils';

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
  /** Fixed height in px (default: from the width, at least 220px). */
  height?: number | undefined;
  /** Called when the focused mark changes (pointer or keyboard): its index and tooltip title, or `null` when none is focused. */
  onActiveChange?: ((index: number | null, title: string | null) => void) | undefined;
}

const DEFAULT_WIDTH = 560;
const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const ACCENT_CLASS: Record<ChartAccent, string | undefined> = {
  blue: styles.accentBlue,
  purple: styles.accentPurple,
  orange: styles.accentOrange,
  green: styles.accentGreen,
  red: styles.accentRed,
};

function ChartImpl<K extends ChartKind>(
  { kind, data, variant, accent, summary, legend = true, width, height, onActiveChange, className, 'aria-label': ariaLabel, ...rest }: ChartProps<K>,
  ref: ForwardedRef<HTMLElement>,
) {
  const uid = `chart-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const plotRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState<number | null>(null);
  const w = width ?? measured ?? DEFAULT_WIDTH;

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
  const dragRef = useRef<ChartBrushDrag | null>(null);

  // ranges kept on brushable axes
  const [filters, setFilters] = useState<ChartFilters>({});
  // folded marks (tree nodes)
  const [folded, setFolded] = useState<ReadonlySet<string>>(() => new Set());
  const refocus = useRef<string | null>(null);

  const model = useMemo(
    () => buildChart(kind, { uid, width: w, height, variant, data, summary, window: win ?? undefined, filters, folded }),
    [kind, uid, w, height, variant, data, summary, win, filters, folded],
  );
  const { scene } = model;
  const spec = chartSpecs[kind];

  // legend: hidden series
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = useCallback((key: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  // hover and keyboard
  const [active, setActive] = useState<number | null>(null);
  const [via, setVia] = useState<'pointer' | 'keyboard' | null>(null);
  const [tipPos, setTipPos] = useState<{ left: number; top: number } | null>(null);
  const [announce, setAnnounce] = useState('');
  const markCount = scene.marks.length;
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

  // the plot changed width under a card: its spot is stale, so it hides until the next pointer move or key
  useEffect(() => {
    setTipPos(null);
  }, [measured]);

  const place = useCallback(
    (x: number, y: number, anchored: boolean, below?: number) => {
      const plot = plotRef.current;
      const tip = tipRef.current;
      if (!plot || !tip) return;
      setTipPos(placeChartTip({ x, y, tipW: tip.offsetWidth, tipH: tip.offsetHeight, plotW: Math.max(plot.clientWidth, scene.w), plotH: plot.clientHeight, anchored, below }));
    },
    [scene.w],
  );

  const showMark = (index: number, how: 'pointer' | 'keyboard', e?: PointerEvent) => {
    setActive(index);
    setVia(how);
    const plot = plotRef.current;
    if (how === 'pointer' && e && plot) {
      const r = plot.getBoundingClientRect();
      requestAnimationFrame(() => place(e.clientX - r.left + plot.scrollLeft, e.clientY - r.top, false));
    } else {
      const b = markBounds(scene.marks[index]!);
      if (plot && scene.w > plot.clientWidth) {
        // keep the focused mark in view in a chart that scrolls
        if (b.x < plot.scrollLeft + 8) plot.scrollLeft = Math.max(0, b.x - 16);
        else if (b.x + b.w > plot.scrollLeft + plot.clientWidth - 8) plot.scrollLeft = b.x + b.w - plot.clientWidth + 16;
      }
      requestAnimationFrame(() => place(b.x + b.w / 2, b.y, true, b.y + b.h));
      setAnnounce(describeMark(scene.marks[index]!));
    }
  };
  const clearMark = () => {
    setActive(null);
    setVia(null);
  };
  const foldMark = (index: number) => {
    const key = scene.marks[index]?.toggle;
    if (key == null) return;
    refocus.current = key;
    setFolded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };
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

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      clearMark();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && active != null && scene.marks[active]?.toggle != null) {
      e.preventDefault();
      foldMark(active);
      return;
    }
    if (active == null && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key) && scene.start != null) {
      e.preventDefault();
      showMark(scene.start, 'keyboard');
      return;
    }
    const own = scene.nav && active != null ? scene.nav(e.key, active) : null;
    const next = own != null
      ? own
      : scene.columns
        ? nextGridCell(e.key, active ?? 0, scene.columns, markCount, e.ctrlKey)
        : nextChartIndex(e.key, active ?? -1, markCount);
    if (next == null) return;
    e.preventDefault();
    showMark(active == null && (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 0 : next, 'keyboard');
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

  // draw-in on first reveal
  const [motion, setMotion] = useState<'' | 'pre' | 'anim'>('');
  useEffect(() => {
    const el = plotRef.current;
    if (!el || reducedMotion() || typeof IntersectionObserver === 'undefined') return undefined;
    setMotion('pre');
    const io = new IntersectionObserver((entries) => {
      if (entries.some((en) => en.isIntersecting)) {
        io.disconnect();
        requestAnimationFrame(() => setMotion('anim'));
      }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const brush = scene.brush;
  const brushPoint = (e: PointerEvent) => {
    const r = plotRef.current?.getBoundingClientRect();
    return r ? { px: e.clientX - r.left, py: e.clientY - r.top } : null;
  };

  const name = ariaLabel ?? `${spec.name}. ${model.summary}`;
  const tableId = `${uid}-table`;
  const activeMark = active != null ? scene.marks[active] : undefined;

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
        role="application"
        aria-roledescription="chart"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- role="application": the chart is keyboard-operable
        tabIndex={0}
        aria-label={`${name} Use the arrow keys to move between values.`}
        aria-describedby={tableId}
        onKeyDown={onKeyDown}
        onBlur={clearMark}
        onPointerLeave={clearMark}
        onPointerMove={(e) => {
          if (!scene.pick) return;
          const r = plotRef.current?.getBoundingClientRect();
          if (!r) return;
          const sx = plotRef.current?.scrollLeft ?? 0;
          const i = scene.pick(e.clientX - r.left + sx, e.clientY - r.top, hidden);
          if (i < 0) clearMark();
          else if (i !== active || via !== 'pointer') showMark(i, 'pointer', e);
          else place(e.clientX - r.left + sx, e.clientY - r.top, false);
        }}
      >
        <ChartSceneView
          scene={scene}
          active={active}
          hidden={hidden}
          onMarkEnter={(i, e) => showMark(i, 'pointer', e)}
          onMarkClick={foldMark}
          onMarkMove={(e) => {
            if (scene.pick) return;
            const r = plotRef.current?.getBoundingClientRect();
            if (r && via === 'pointer') place(e.clientX - r.left + (plotRef.current?.scrollLeft ?? 0), e.clientY - r.top, false);
          }}
          onBrush={scene.filter ? onBrush : undefined}
        />
        {brush ? (
          <div
            role="slider"
            tabIndex={0}
            className={styles.brushBar}
            style={{ left: brush.x0, top: brush.y0 - 6, width: brush.x1 - brush.x0, height: brush.y1 - brush.y0 + 12 }}
            aria-label="Visible window on the overview. Left and right arrows move it, up and down arrows zoom."
            aria-orientation="horizontal"
            aria-valuemin={0}
            aria-valuemax={brush.n}
            aria-valuenow={Math.round(brush.a)}
            aria-valuetext={brush.text}
            onPointerDown={(e) => {
              const pt = brushPoint(e);
              const grab = pt && brushGrab(brush, pt.px, pt.py);
              if (!grab) return;
              e.preventDefault();
              e.currentTarget.setPointerCapture?.(e.pointerId);
              dragRef.current = grab;
              setWin(brushPress(brush, grab));
            }}
            onPointerMove={(e) => {
              e.stopPropagation();
              const pt = brushPoint(e);
              if (!pt) return;
              if (dragRef.current) setWin(brushDrag(brush, dragRef.current, pt.px));
            }}
            onPointerUp={() => {
              dragRef.current = null;
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
            onDoubleClick={() => setWin(null)}
            onKeyDown={(e) => {
              const next = brushKey(brush, e.key, e.shiftKey);
              if (e.key === 'Escape') return;
              e.stopPropagation();
              if (next) {
                e.preventDefault();
                setWin(next);
              }
            }}
          />
        ) : null}
        <ChartValueCard ref={tipRef} tip={activeMark?.tip} pos={tipPos} />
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
