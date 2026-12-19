import { chartConstants, type ChartTexture } from '@orvain/utils';
import texture from '@orvain/styles/internal/ChartTexture.module.css';

export interface ChartTextureDefsProps {
  /** Id the mark references with `fill="url(#id)"`. */
  id: string;
  /** `hatch` or `gradient`; the other textures are CSS-only (`ChartTexture.module.css`) and draw nothing here. */
  texture: ChartTexture;
  /**
   * Hatch line angle in degrees, read like a CSS gradient angle (45 draws \
   * lines, 135 draws / lines), so one value means the same on CSS and SVG
   * marks. Default: the `--orvain-chart-hatch-angle` token value.
   */
  angle?: number;
  /** Hatch line thickness in user units (default: the token value). */
  line?: number;
  /** Hatch line spacing in user units (default: the token value). */
  pitch?: number;
  /** Gradient stop colours (CSS colours, may be `var(...)`); default the series colour at the token opacities. */
  from?: string;
  to?: string;
}

/* Geometry: the one texture registry of the chart engine (utils charts/constants), mirrored from chart.json. */
const HATCH = chartConstants.TEXTURES.hatch;

/**
 * The SVG twin of `ChartTexture.module.css`: one `<pattern>` (hatch) or
 * `<linearGradient>` for a `texture`, painted from the same tokens and
 * `--chart-*` custom properties. Render it inside the mark's `<defs>`.
 */
export function ChartTextureDefs({ id, texture: kind, angle, line, pitch, from, to }: ChartTextureDefsProps) {
  if (kind === 'hatch') {
    const p = pitch ?? HATCH.pitch;
    return (
      <pattern id={id} width={p} height={p} patternUnits="userSpaceOnUse" patternTransform={`rotate(${(angle ?? HATCH.angle) - 90})`}>
        <rect className={texture.svgHatch} width={line ?? HATCH.line} height={p} />
      </pattern>
    );
  }
  if (kind === 'gradient') {
    return (
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" className={texture.svgFrom} style={from ? { stopColor: from, stopOpacity: 1 } : undefined} />
        <stop offset="1" className={texture.svgTo} style={to ? { stopColor: to, stopOpacity: 1 } : undefined} />
      </linearGradient>
    );
  }
  return null;
}
