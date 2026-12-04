import type { ChartTexture } from '@orvain/utils';
import texture from '@orvain/styles/internal/ChartTexture.module.css';

export interface ChartTextureDefsProps {
  /** Id the mark references with `fill="url(#id)"`. */
  id: string;
  /** `hatch`, `stripes`, `dots` or `gradient`; `solid` draws nothing. */
  texture: ChartTexture;
  /**
   * Line angle in degrees, read like a CSS gradient angle (45 draws \ lines,
   * 135 draws / lines), so one value means the same on CSS and SVG marks.
   * Default: the `--orvain-chart-{hatch,stripes}-angle` token value.
   */
  angle?: number;
  /** Line thickness in user units (default: the token value). */
  line?: number;
  /** Line spacing in user units (default: the token value). */
  pitch?: number;
  /** Gradient stop colours (CSS colours, may be `var(...)`); default the series colour at the token opacities. */
  from?: string;
  to?: string;
}

/* Token defaults (packages/tokens/src/chart.json): attributes can't read CSS. */
const HATCH = { angle: 45, line: 7.4, pitch: 12.5 };
const STRIPES = { angle: 135, line: 2, pitch: 6 };
const DOTS = { size: 3, gap: 3 };

/**
 * The SVG twin of `ChartTexture.module.css`: one `<pattern>` or
 * `<linearGradient>` for a `texture`, painted from the same tokens and
 * `--chart-*` custom properties. Render it inside the mark's `<defs>`.
 */
export function ChartTextureDefs({ id, texture: kind, angle, line, pitch, from, to }: ChartTextureDefsProps) {
  if (kind === 'hatch' || kind === 'stripes') {
    const g = kind === 'hatch' ? HATCH : STRIPES;
    const p = pitch ?? g.pitch;
    return (
      <pattern
        id={id}
        width={p}
        height={p}
        patternUnits="userSpaceOnUse"
        patternTransform={`rotate(${(angle ?? g.angle) - 90})`}
      >
        {kind === 'hatch' ? (
          <rect className={texture.svgHatch} width={line ?? g.line} height={p} />
        ) : (
          <>
            <rect className={texture.svgBase} width={p} height={p} />
            <rect className={texture.svgInk} width={line ?? g.line} height={p} />
          </>
        )}
      </pattern>
    );
  }
  if (kind === 'dots') {
    const p = (pitch ?? DOTS.size + DOTS.gap);
    const r = (line ?? DOTS.size) / 2;
    return (
      <pattern id={id} width={p} height={p} patternUnits="userSpaceOnUse">
        <rect className={texture.svgBase} width={p} height={p} />
        <circle className={texture.svgInk} cx={p / 2} cy={p / 2} r={r} />
      </pattern>
    );
  }
  if (kind === 'gradient') {
    return (
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop
          offset="0"
          className={texture.svgFrom}
          style={from ? { stopColor: from, stopOpacity: 1 } : undefined}
        />
        <stop
          offset="1"
          className={texture.svgTo}
          style={to ? { stopColor: to, stopOpacity: 1 } : undefined}
        />
      </linearGradient>
    );
  }
  return null;
}
