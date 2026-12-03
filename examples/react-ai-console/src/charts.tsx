import { useLayoutEffect, useRef, useState } from 'react';
import { dateOf, fmt, series, smoothPath, sum, TARGET_PER_DAY, xLabelIndexes, type RangeKey } from './data';
import { reducedMotion, useInView } from './ui';

function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/* ── Barcode: thin vertical ticks, one per day ─────────────────────────── */

export function Barcode({ values, label }: { values: readonly number[]; label: string }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const min = Math.min(...values);
  const max = Math.max(...values);
  const shown = seen || reducedMotion();
  return (
    <div className="barcode" ref={ref} role="img" aria-label={label}>
      {values.map((v, i) => (
        <span
          key={i}
          style={{ height: shown ? `${55 + ((v - min) / (max - min || 1)) * 45}%` : '0%', ['--d' as string]: `${i * 18}ms` }}
        />
      ))}
    </div>
  );
}

/* ── Tick meter: a long row of ticks, the first n% filled ──────────────── */

export function TickMeter({ value, label, count = 56 }: { value: number; label: string; count?: number }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const on = seen || reducedMotion() ? Math.round((value / 100) * count) : 0;
  return (
    <div className="tickmeter" ref={ref} role="img" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={i < on ? 'on' : ''} style={{ ['--d' as string]: `${i * 10}ms` }} />
      ))}
    </div>
  );
}

/* ── Ring gauge made of radial ticks ───────────────────────────────────── */

const TICKS = 64;
const SWEEP = 270; // degrees, open at the bottom

export function TickGauge({ value, label, children }: { value: number; label: string; children?: React.ReactNode }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const on = seen || reducedMotion() ? Math.round((value / 100) * TICKS) : 0;
  return (
    <div className="gauge" ref={ref}>
      <svg viewBox="0 0 200 200" role="img" aria-label={label}>
        {Array.from({ length: TICKS }, (_, i) => {
          const a = ((135 + (i / (TICKS - 1)) * SWEEP) * Math.PI) / 180;
          const r1 = 78;
          const r2 = 94;
          return (
            <line
              key={i}
              className={i < on ? 'tick on' : 'tick'}
              style={{ ['--d' as string]: `${i * 10}ms` }}
              x1={100 + r1 * Math.cos(a)}
              y1={100 + r1 * Math.sin(a)}
              x2={100 + r2 * Math.cos(a)}
              y2={100 + r2 * Math.sin(a)}
            />
          );
        })}
      </svg>
      <div className="gauge-center">{children}</div>
    </div>
  );
}

/* ── Conversations resolved: one line, a target, a hover band ──────────── */

export function ResolvedChart({ range }: { range: RangeKey }) {
  const { total, resolved } = series[range];
  const n = resolved.length;
  // Round steps from zero: 0, 100, 200… so the target sits on a readable scale.
  const peak = Math.max(...resolved);
  const step = peak > 300 ? 100 : 50;
  const lo = 0;
  const hi = Math.ceil((peak * 1.05) / step) * step;
  const Y_TICKS = hi / step + 1;
  const [plotRef, { w, h }] = useSize<HTMLDivElement>();
  const [viewRef, seen] = useInView<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const x = (i: number) => (i / (n - 1)) * w;
  const y = (v: number) => h - ((v - lo) / (hi - lo)) * h;
  const line = smoothPath(resolved.map((v, i) => [x(i), y(v)]));
  const area = `${line} L${w} ${h} L0 ${h} Z`;
  const motion = seen ? (reducedMotion() ? 'still' : 'draw') : 'pending';
  const bandW = Math.max(4, Math.min(24, (w / (n - 1)) * 0.8));
  const target = y(TARGET_PER_DAY);

  const onMove = (e: React.PointerEvent) => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setHover(Math.round(ratio * (n - 1)));
  };

  return (
    <div className="resolved" ref={viewRef}>
      <div
        className="plot"
        ref={plotRef}
        role="img"
        aria-label={`Conversations resolved per day over the last ${n} days, ${fmt(sum(resolved))} in total. Target ${TARGET_PER_DAY} a day.`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {w > 0 && (
          <svg width={w} height={h} aria-hidden="true">
            <defs>
              <linearGradient id="resolved-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--fg)" stopOpacity="0.08" />
                <stop offset="1" stopColor="var(--fg)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {Array.from({ length: Y_TICKS }, (_, i) => {
              const gy = Math.round((i / (Y_TICKS - 1)) * h) + 0.5;
              return <line key={i} className="gridline" x1="0" x2={w} y1={gy} y2={gy} />;
            })}
            {hover !== null && <rect className="band" x={x(hover) - bandW / 2} y="0" width={bandW} height={h} rx="2" />}
            <line className="target" x1="0" x2={w} y1={target} y2={target} />
            <g key={range} className={motion}>
              <path className="area" d={area} />
              <path className="line" d={line} pathLength={1} />
            </g>
            <circle className="end" cx={x(n - 1)} cy={y(resolved[n - 1])} r="4" />
            {hover !== null && <circle className="hover-dot" cx={x(hover)} cy={y(resolved[hover])} r="4" />}
          </svg>
        )}
        <span className="target-label" style={{ top: target }}>
          Target {TARGET_PER_DAY}
        </span>
        {hover !== null && w > 0 && (
          <div className={hover > (n - 1) * 0.6 ? 'tip tip-left' : 'tip'} style={{ left: x(hover), top: Math.max(0, y(resolved[hover]) - 24) }}>
            <span className="tip-date">{dateOf(n, hover, true)}</span>
            <span className="tip-row">
              <i className="dot dot-strong" />
              <b>{fmt(resolved[hover])}</b> Resolved
            </span>
            <span className="tip-row">
              <i className="dot" />
              <b>{fmt(total[hover])}</b> Opened
            </span>
          </div>
        )}
      </div>
      <div className="ylabels" aria-hidden="true">
        {Array.from({ length: Y_TICKS }, (_, i) => (
          <span key={i} style={{ top: `${(i / (Y_TICKS - 1)) * 100}%` }}>
            {fmt(Math.round(hi - ((hi - lo) / (Y_TICKS - 1)) * i))}
          </span>
        ))}
      </div>
      <div className="xlabels" aria-hidden="true">
        {xLabelIndexes(n, w).map((i) => (
          <span key={i} style={{ left: `${(i / (n - 1)) * 100}%` }}>
            {dateOf(n, i)}
          </span>
        ))}
      </div>
    </div>
  );
}
