import { useLayoutEffect, useRef, useState } from 'react';
import {
  channels,
  dateOf,
  fmt,
  heat,
  heatLevel,
  niceMax,
  outcomes,
  pct,
  series,
  slotLabel,
  slots,
  smoothPath,
  sum,
  TOTAL,
  weekdays,
  xLabelIndexes,
  type RangeKey,
} from './data';
import { reducedMotion, useInView } from './ui';

const GRID = 4; // horizontal gridlines: 0, 1/3, 2/3, max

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

/* ── Conversations: total (line + soft area) and resolved by Copilot ───────── */

export function TrendChart({ range }: { range: RangeKey }) {
  const { total, resolved } = series[range];
  const n = total.length;
  const max = niceMax(Math.max(...total));
  const [plotRef, { w, h }] = useSize<HTMLDivElement>();
  const [viewRef, seen] = useInView<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  const x = (i: number) => (i / (n - 1)) * w;
  const y = (v: number) => h - (v / max) * h;
  const totalLine = smoothPath(total.map((v, i) => [x(i), y(v)]));
  const resolvedLine = smoothPath(resolved.map((v, i) => [x(i), y(v)]));
  const area = `${totalLine} L${w} ${h} L0 ${h} Z`;
  const motion = seen ? (reducedMotion() ? 'still' : 'draw') : 'pending';

  const onMove = (e: React.PointerEvent) => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box) return;
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setHover(Math.round(ratio * (n - 1)));
  };

  return (
    <div className="trend" ref={viewRef}>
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
          role="img"
          aria-label={`Conversations per day over the last ${n} days: ${fmt(sum(total))} in total, ${fmt(sum(resolved))} resolved by Copilot`}
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {w > 0 && (
            <svg width={w} height={h} aria-hidden="true">
              <defs>
                <linearGradient id="trend-fade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--brand)" stopOpacity="0.16" />
                  <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {Array.from({ length: GRID }, (_, i) => {
                const gy = Math.round((i / (GRID - 1)) * h) + 0.5;
                return <line key={i} className="gridline" x1="0" x2={w} y1={gy} y2={gy} />;
              })}
              <g key={range} className={motion}>
                <path className="area" d={area} />
                <path className="line line-total" d={totalLine} pathLength={1} />
                <path className="line line-resolved" d={resolvedLine} pathLength={1} />
              </g>
            </svg>
          )}
          {hover !== null && w > 0 && (
            <>
              <div className="rule" style={{ left: x(hover) }} />
              <span className="pt pt-total" style={{ left: x(hover), top: y(total[hover]) }} />
              <span className="pt pt-resolved" style={{ left: x(hover), top: y(resolved[hover]) }} />
              <div className={hover > (n - 1) / 2 ? 'tip tip-left' : 'tip'} style={{ left: x(hover) }}>
                <span className="tip-date">{dateOf(n, hover, true)}</span>
                <span className="tip-row">
                  <i className="key key-total" />
                  Total <b>{fmt(total[hover])}</b>
                </span>
                <span className="tip-row">
                  <i className="key key-resolved" />
                  Resolved <b>{fmt(resolved[hover])}</b>
                </span>
                <span className="tip-foot">{pct(resolved[hover], total[hover])} resolved by Copilot</span>
              </div>
            </>
          )}
        </div>
        <div className="xlabels" aria-hidden="true">
          {xLabelIndexes(n, w).map((i) => (
            <span key={i} style={{ left: `${(i / (n - 1)) * 100}%` }}>
              {dateOf(n, i)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Outcome split: one bar, three segments ─────────────────────────────── */

export function OutcomeBar() {
  const [ref, seen] = useInView<HTMLDivElement>();
  return (
    <div className="outcomes" ref={ref}>
      <div className="stack" role="img" aria-label={outcomes.map((o) => `${o.label} ${pct(o.value, TOTAL)}`).join(', ')}>
        {outcomes.map((o) => (
          <span key={o.key} className={`seg seg-${o.key}`} style={{ flexGrow: seen || reducedMotion() ? o.value : 0.0001 }} />
        ))}
      </div>
      <ul className="legend">
        {outcomes.map((o) => (
          <li key={o.key}>
            <i className={`swatch seg-${o.key}`} />
            <span className="legend-label">{o.label}</span>
            <span className="legend-value">{pct(o.value, TOTAL)}</span>
            <span className="legend-count">{fmt(o.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── KPI visuals ────────────────────────────────────────────────────────── */

export function MiniBars({ values, label }: { values: number[]; label: string }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const max = Math.max(...values);
  return (
    <div className="minibars" ref={ref} role="img" aria-label={label}>
      {values.map((v, i) => (
        <span
          key={i}
          className={i === values.length - 1 ? 'bar now' : 'bar'}
          style={{ height: seen || reducedMotion() ? `${(v / max) * 100}%` : '0%', ['--d' as string]: `${i * 24}ms` }}
          title={`${dateOf(values.length, i)}: ${fmt(v)} conversations`}
        />
      ))}
    </div>
  );
}

export function Sparkline({ values, label }: { values: number[]; label: string }) {
  const [ref, { w, h }] = useSize<HTMLDivElement>();
  const [viewRef, seen] = useInView<HTMLDivElement>();
  const min = Math.min(...values) - 0.05;
  const max = Math.max(...values) + 0.05;
  const pad = 4;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * (w - pad * 2) + pad, pad + (1 - (v - min) / (max - min)) * (h - pad * 2)] as [number, number]);
  const line = smoothPath(pts);
  const last = pts[pts.length - 1];
  return (
    <div className="spark" ref={viewRef} role="img" aria-label={label}>
      <div className="spark-plot" ref={ref}>
        {w > 0 && (
          <svg width={w} height={h} aria-hidden="true">
            <defs>
              <linearGradient id="spark-fade" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--brand)" stopOpacity="0.14" />
                <stop offset="1" stopColor="var(--brand)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g className={seen ? (reducedMotion() ? 'still' : 'draw') : 'pending'}>
              <path className="area area-spark" d={`${line} L${last[0]} ${h} L${pts[0][0]} ${h} Z`} />
              <path className="line line-resolved" d={line} pathLength={1} />
            </g>
            {seen && <circle className="spark-end" cx={last[0]} cy={last[1]} r="3.5" />}
          </svg>
        )}
      </div>
    </div>
  );
}

/* ── Channels donut ─────────────────────────────────────────────────────── */

const R = 52;
const C = 2 * Math.PI * R;
const GAP = 4; // arc length left empty between segments

export function ChannelsDonut() {
  const [ref, seen] = useInView<HTMLDivElement>();
  const [active, setActive] = useState<string | null>(null);
  const shown = seen || reducedMotion();
  let start = 0;
  const arcs = channels.map((c) => {
    const len = (c.value / TOTAL) * C;
    const arc = { ...c, len: Math.max(0, len - GAP), offset: -start };
    start += len;
    return arc;
  });
  const current = channels.find((c) => c.key === active);

  return (
    <div className="donut-wrap" ref={ref}>
      <div className="donut">
        <svg viewBox="0 0 128 128" role="img" aria-label={channels.map((c) => `${c.label} ${pct(c.value, TOTAL)}`).join(', ')}>
          <circle className="donut-track" cx="64" cy="64" r={R} />
          {arcs.map((a) => (
            <circle
              key={a.key}
              className={`arc ch-${a.key}${active && active !== a.key ? ' dim' : ''}`}
              cx="64"
              cy="64"
              r={R}
              strokeDasharray={`${shown ? a.len : 0} ${C}`}
              strokeDashoffset={a.offset}
              onPointerEnter={() => setActive(a.key)}
              onPointerLeave={() => setActive(null)}
            />
          ))}
        </svg>
        <div className="donut-center" aria-hidden="true">
          <span className="donut-num">{fmt(current ? current.value : TOTAL)}</span>
          <span className="donut-label">{current ? current.label : 'Conversations'}</span>
        </div>
      </div>
      <ul className="channel-list">
        {channels.map((c) => (
          <li
            key={c.key}
            className={active === c.key ? 'on' : active ? 'dim' : ''}
            onPointerEnter={() => setActive(c.key)}
            onPointerLeave={() => setActive(null)}
          >
            <i className={`swatch ch-${c.key}`} />
            <span className="legend-label">{c.label}</span>
            <span className="legend-count">{fmt(c.value)}</span>
            <span className="legend-value">{pct(c.value, TOTAL)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Busy hours heatmap ─────────────────────────────────────────────────── */

export function Heatmap() {
  const boxRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ d: number; s: number; x: number; y: number } | null>(null);
  const show = (d: number, s: number, el: HTMLElement) => {
    const box = boxRef.current?.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!box) return;
    setTip({ d, s, x: r.left - box.left + r.width / 2, y: r.top - box.top });
  };
  return (
    <div className="heat" ref={boxRef} onPointerLeave={() => setTip(null)}>
      <div
        className="heat-grid"
        role="img"
        aria-label="Conversations by weekday and time of day. Busiest: weekdays from 10:00 to 12:00."
      >
        <span />
        {slots.map((h) => (
          <span key={h} className="heat-hour" aria-hidden="true">
            {h % 6 === 0 ? slotLabel(h).slice(0, 2) : ''}
          </span>
        ))}
        {weekdays.map((day, d) => (
          <div className="heat-row" key={day}>
            <span className="heat-day" aria-hidden="true">
              {day}
            </span>
            {heat[d].map((v, s) => (
              <span
                key={s}
                className={`cell l${heatLevel(v)}${tip && tip.d === d && tip.s === s ? ' on' : ''}`}
                onPointerEnter={(e) => show(d, s, e.currentTarget)}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heat-foot">
        <span>Times in UTC</span>
        <span className="heat-scale" aria-hidden="true">
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <i key={l} className={`cell l${l}`} />
          ))}
          More
        </span>
      </div>
      {tip && (
        <div className="tip heat-tip" style={{ left: tip.x, top: tip.y }} role="status">
          <span className="tip-date">
            {weekdays[tip.d]} · {slotLabel(slots[tip.s])}–{slotLabel((slots[tip.s] + 2) % 24)}
          </span>
          <b>{fmt(heat[tip.d][tip.s])} conversations</b>
        </div>
      )}
    </div>
  );
}
