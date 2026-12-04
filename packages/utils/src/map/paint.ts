/**
 * GeoMap `appearance="dots"`: land sampled into an even grid of dots, the dots
 * near busy places tinted in the five HeatmapTable steps of one colour.
 * Painted on a canvas (thousands of dots), in the browser only.
 */
import { geoDistance, polygonsPath, flatOutlinePath, type FlatProjection, type GeoCoordinates, type GeoPolygon } from './geo';

export interface MapHeatPoint {
  at: GeoCoordinates;
  /** Any scale: each point counts as `value / max of all values`. */
  value: number;
}

export interface MapDotsPaint {
  land: GeoPolygon[];
  heat: MapHeatPoint[];
  /** A plain dot's colour. */
  dot: string;
  /** The heat colour, drawn at five strengths. */
  accent: string;
  /** Px between dots. Default 6. */
  step?: number;
}

const STEPS = [0.06, 0.16, 0.32, 0.55, 0.8];
const SHADES = [0, 0.3, 0.48, 0.66, 0.84, 1];
/** How far a place's glow reaches, in radians of arc. */
const SIGMA = 0.15;

/** Paints the dot field for a projection onto a canvas the size of the map. */
export function paintMapDots(canvas: HTMLCanvasElement, proj: FlatProjection, width: number, height: number, o: MapDotsPaint): void {
  const W = Math.max(1, Math.round(width));
  const H = Math.max(1, Math.round(height));
  const dpr = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  // the land as a mask
  const off = document.createElement('canvas');
  off.width = W;
  off.height = H;
  const m = off.getContext('2d');
  if (!m || typeof Path2D !== 'function') return;
  m.fillStyle = '#000';
  m.fill(new Path2D(polygonsPath(o.land, proj.project)));
  // nothing past the antimeridian
  m.globalCompositeOperation = 'destination-in';
  m.fill(new Path2D(flatOutlinePath(proj.project)));
  const px = m.getImageData(0, 0, W, H).data;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const step = o.step ?? 6;
  const max = Math.max(1e-9, ...o.heat.map((h) => h.value));
  for (let y = step / 2; y < H; y += step)
    for (let x = step / 2; x < W; x += step) {
      if (px[(Math.round(y) * W + Math.round(x)) * 4 + 3]! < 128) continue;
      const ll = proj.invert([x, y]);
      let h = 0;
      for (const p of o.heat) {
        const dd = geoDistance(ll, p.at) / SIGMA;
        if (dd < 4) h += (p.value / max) * Math.exp(-dd * dd);
      }
      let s = 0;
      while (s < 5 && h >= STEPS[s]!) s++;
      ctx.beginPath();
      ctx.arc(x, y, s >= 4 ? 1.9 : 1.6, 0, Math.PI * 2);
      if (s === 0) ctx.fillStyle = o.dot;
      else {
        ctx.fillStyle = o.accent;
        ctx.globalAlpha = SHADES[s]!;
      }
      ctx.fill();
      ctx.globalAlpha = 1;
    }
}
