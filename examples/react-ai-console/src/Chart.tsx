import { useLayoutEffect, useRef, useState } from 'react';
import { chartPaths, dateOf, fmt, niceMax, series, xLabelIndexes, type RangeKey } from './data';

const GRID = 4; // horizontal gridlines: 0, 1/3, 2/3, max

export function AreaChart({ range }: { range: RangeKey }) {
  const values = series[range];
  const n = values.length;
  const max = niceMax(Math.max(...values));
  const { line, area } = chartPaths(values, max);
  const plotRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [drawing, setDrawing] = useState(true); // the line draws in once, on first paint

  // The line uses a non-scaling stroke, so its dash length is in screen pixels.
  useLayoutEffect(() => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box || !lineRef.current) return;
    let len = 0;
    for (let i = 1; i < n; i++) {
      const dx = ((1 / (n - 1)) * box.width);
      const dy = ((values[i] - values[i - 1]) / max) * box.height;
      len += Math.hypot(dx, dy);
    }
    lineRef.current.style.setProperty('--len', String(Math.ceil(len) + 2));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setHover(Math.round(ratio * (n - 1)));
  };

  const left = hover === null ? 0 : (hover / (n - 1)) * 100;

  return (
    <div className="chart" role="img" aria-label={`Conversations per day, last ${range}`}>
      <div className="ylabels" aria-hidden="true">
        {Array.from({ length: GRID }, (_, i) => (
          <span key={i} style={{ top: `${100 - (i / (GRID - 1)) * 100}%` }}>
            {fmt(Math.round((max / (GRID - 1)) * i))}
          </span>
        ))}
      </div>
      <div className="plot-col">
        <div
          className="plot"
          ref={plotRef}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="area-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--orvain-color-brand-content-default)" stopOpacity="0.22" />
                <stop offset="1" stopColor="var(--orvain-color-brand-content-default)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {Array.from({ length: GRID }, (_, i) => (
              <line key={i} className="grid-line" x1="0" x2="100" y1={(i / (GRID - 1)) * 100} y2={(i / (GRID - 1)) * 100} />
            ))}
            <path className={drawing ? 'area draw' : 'area'} d={area} />
            <path ref={lineRef} className={drawing ? 'line draw' : 'line'} d={line} onAnimationEnd={() => setDrawing(false)} />
          </svg>
          {hover !== null && (
            <>
              <div className="rule" style={{ left: `${left}%` }} />
              <div
                className="tip"
                style={{ left: `${left}%`, transform: hover > (n - 1) / 2 ? 'translateX(calc(-100% - 12px))' : 'translateX(12px)' }}
              >
                <span>{dateOf(range, hover, true)}</span>
                <b>{fmt(values[hover])}</b>
              </div>
            </>
          )}
        </div>
        <div className="xlabels" aria-hidden="true">
          {xLabelIndexes(n).map((i) => (
            <span key={i} style={{ left: `${(i / (n - 1)) * 100}%` }}>
              {dateOf(range, i)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
