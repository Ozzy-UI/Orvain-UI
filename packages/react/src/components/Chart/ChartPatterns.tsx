import { chartConstants, type ChartPattern } from '@orvain/utils';
import styles from '@orvain/styles/components/Chart/Chart.module.css';

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Pattern({ p }: { p: ChartPattern }) {
  const fill = (styles as Record<string, string>)[`f${cap(p.tone)}`];
  const stroke = (styles as Record<string, string>)[`s${cap(p.tone)}`];
  if (p.kind === 'tick') {
    return (
      <pattern id={p.id} patternUnits="userSpaceOnUse" width={p.w + p.gap} height={8}>
        {p.ground ? <rect className={fill} width={p.w + p.gap} height={8} fillOpacity={p.ground} /> : null}
        <rect className={fill} x={p.gap / 2} y={-1} width={p.w} height={10} fillOpacity={p.op} />
      </pattern>
    );
  }
  if (p.kind === 'fade') {
    const paint = p.tone === 'none' ? undefined : chartConstants.TONE_VAR[p.tone];
    return (
      <linearGradient id={p.id} gradientUnits="userSpaceOnUse" x1={p.x1} y1={p.y1} x2={p.x2} y2={p.y2}>
        <stop offset={0} style={{ stopColor: paint }} stopOpacity={p.from ?? 0} />
        <stop offset={1} style={{ stopColor: paint }} stopOpacity={p.op ?? 1} />
      </linearGradient>
    );
  }
  if (p.kind === 'dot') {
    return (
      <pattern id={p.id} patternUnits="userSpaceOnUse" width={p.gap} height={p.gap}>
        {p.ground ? <rect className={fill} width={p.gap} height={p.gap} fillOpacity={p.ground} /> : null}
        <circle className={fill} cx={p.gap / 2} cy={p.gap / 2} r={p.w} fillOpacity={p.op} />
      </pattern>
    );
  }
  return (
    <pattern id={p.id} patternUnits="userSpaceOnUse" width={p.gap} height={p.gap} patternTransform={`rotate(${p.angle ?? chartConstants.PATTERN.hatch.angle})`}>
      <rect className={fill} width={p.gap} height={p.gap} fillOpacity={p.ground ?? 0} />
      <line className={stroke} x1={p.gap / 2} y1={0} x2={p.gap / 2} y2={p.gap} strokeWidth={p.w} strokeOpacity={p.op} />
    </pattern>
  );
}

export interface ChartPatternsProps {
  patterns: readonly ChartPattern[];
}

/** The SVG patterns (tick, dot, hatch, and the fade ramp of a flow lane) a chart scene or legend swatch fills with. */
export function ChartPatterns({ patterns }: ChartPatternsProps) {
  return (
    <>
      {patterns.map((p) => (
        <Pattern key={p.id} p={p} />
      ))}
    </>
  );
}
