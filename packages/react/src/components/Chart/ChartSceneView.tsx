import { useRef, type PointerEvent } from 'react';
import { clsx } from 'clsx';
import { chartConstants, type ChartScene } from '@orvain/utils';
import { ChartNodeView } from './ChartNodeView';
import { ChartPatterns } from './ChartPatterns';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const { DOT, HIT } = chartConstants;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export interface ChartSceneViewProps {
  scene: ChartScene;
  active: number | null;
  hidden: ReadonlySet<string>;
  onMarkEnter: (index: number, e: PointerEvent) => void;
  onMarkMove: (e: PointerEvent) => void;
  /** Drag on a brushable axis: `y` is the pointer's height in the chart. */
  onBrush?: ((axis: string, y: number, phase: 'start' | 'move' | 'end') => void) | undefined;
  onMarkClick?: (index: number) => void;
}

/** Draws a chart scene as SVG. */
export function ChartSceneView({ scene, active, hidden, onMarkEnter, onMarkMove, onBrush, onMarkClick }: ChartSceneViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const activeMark = active != null ? scene.marks[active] : undefined;
  const lit = new Set<number>(activeMark?.with ?? []);
  const brushY = (e: PointerEvent) => e.clientY - (svgRef.current?.getBoundingClientRect().top ?? 0);
  const dimmed = scene.dim && activeMark ? activeMark.series : null;
  return (
    <svg
      ref={svgRef}
      className={clsx(styles.svg, active != null && styles.hov)}
      width={scene.w}
      height={scene.h}
      viewBox={`0 0 ${scene.w} ${scene.h}`}
      aria-hidden="true"
      focusable="false"
      onPointerMove={onMarkMove}
    >
      <defs>
        <ChartPatterns patterns={scene.patterns} />
        {scene.clips.map((c) => (
          <clipPath key={c.id} id={c.id}>
            <rect x={c.x} y={c.y} width={c.w} height={c.h} />
          </clipPath>
        ))}
      </defs>
      <g>{scene.bg.map((n, i) => <ChartNodeView key={i} node={n} hidden={hidden} dimmed={dimmed} />)}</g>
      <g>
        {scene.marks.map((m, i) => (
          <g
            key={i}
            className={clsx(styles.mk, (active === i || lit.has(i)) && styles.on, hidden.has(m.series) && styles.off, activeMark?.hg != null && m.hg !== activeMark.hg && styles.hold, m.toggle != null && styles.fold)}
            data-series={m.series}
            onPointerEnter={(e) => onMarkEnter(i, e)}
            onClick={m.toggle != null ? () => onMarkClick?.(i) : undefined}
          >
            {m.hit ? <rect className={clsx(styles.hit, m.wash && styles.hitWash)} x={m.hit[0]} y={m.hit[1]} width={m.hit[2]} height={m.hit[3]} /> : null}
            {m.nodes.map((n, j) => <ChartNodeView key={j} node={n} hidden={hidden} dimmed={dimmed} />)}
          </g>
        ))}
      </g>
      <g>{scene.fg.map((n, i) => <ChartNodeView key={i} node={n} hidden={hidden} dimmed={dimmed} />)}</g>
      {activeMark?.guide ? <path className={styles.guide} d={activeMark.guide} aria-hidden="true" /> : null}
      {activeMark?.pins ? <g aria-hidden="true">{activeMark.pins.map((n, i) => <ChartNodeView key={i} node={n} hidden={hidden} dimmed={null} />)}</g> : null}
      {scene.filter && onBrush
        ? scene.filter.axes.map((a) => (
            <rect
              key={a.id}
              className={styles.axHit}
              x={a.x - HIT.axisHalf}
              y={a.top - HIT.axisPad}
              width={HIT.axisHalf * 2}
              height={a.bottom - a.top + HIT.axisPad * 2}
              onPointerDown={(e) => {
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                onBrush(a.id, brushY(e), 'start');
              }}
              onPointerMove={(e) => onBrush(a.id, brushY(e), 'move')}
              onPointerUp={(e) => onBrush(a.id, brushY(e), 'end')}
            />
          ))
        : null}
      {activeMark && (scene.crosshair || activeMark.dots) && activeMark.x != null ? (
        <g aria-hidden="true">
          {scene.crosshair ? <line className={styles.cross} x1={activeMark.x} x2={activeMark.x} y1={scene.crosshair.top} y2={scene.crosshair.bottom} /> : null}
          {(activeMark.dots ?? []).map((d, i) => (
            <circle
              key={i}
              className={clsx(styles.crossDot, d.hollow ? styles.fCard : (styles as Record<string, string>)[`f${cap(d.tone)}`], d.hollow && (styles as Record<string, string>)[`s${cap(d.tone)}`])}
              cx={d.x}
              cy={d.y}
              r={DOT.hover}
            />
          ))}
        </g>
      ) : null}
    </svg>
  );
}
