/**
 * Crop maths for the avatar blocks: a photo sits in a square view, scaled to
 * cover it, panned and zoomed; the circle is the frame. Pure functions.
 */

export interface CropView {
  /** Side of the square view, px. */
  size: number;
  /** Natural size of the photo. */
  width: number;
  height: number;
  /** 1 (cover) to 3. */
  zoom: number;
  /** Pan from the centre, px. */
  x: number;
  y: number;
  /** Share of the view left around the circle (0 when the circle is the view). */
  inset: number;
}

const CROP_MIN_ZOOM = 1;
const CROP_MAX_ZOOM = 3;

const cropScale = (v: CropView): number => Math.max(v.size / v.width, v.size / v.height) * v.zoom;

export function cropClampZoom(zoom: number): number {
  return Math.max(CROP_MIN_ZOOM, Math.min(CROP_MAX_ZOOM, zoom));
}

/** Keeps the photo covering the view. */
export function cropClamp(v: CropView): CropView {
  const s = cropScale(v);
  const mx = Math.max(0, (v.width * s - v.size) / 2);
  const my = Math.max(0, (v.height * s - v.size) / 2);
  return { ...v, x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)) };
}

/** CSS transform for the <img> (positioned at the view's centre, origin top-left). */
export function cropTransform(v: CropView): string {
  const s = cropScale(v);
  return `translate(${v.x - (v.width * s) / 2}px, ${v.y - (v.height * s) / 2}px) scale(${s})`;
}

/** The square of the photo that shows inside the circle, in photo pixels. */
export function cropSource(v: CropView): { sx: number; sy: number; side: number } {
  const s = cropScale(v);
  const d = v.size * (1 - v.inset * 2);
  return { sx: (v.width * s / 2 - d / 2 - v.x) / s, sy: (v.height * s / 2 - d / 2 - v.y) / s, side: d / s };
}

/** Keyboard pan/zoom of the crop area: returns the next view, or null for an unhandled key. */
export function cropKey(v: CropView, key: string, shift: boolean): CropView | null {
  const st = shift ? 24 : 6;
  switch (key) {
    case 'ArrowLeft': return cropClamp({ ...v, x: v.x + st });
    case 'ArrowRight': return cropClamp({ ...v, x: v.x - st });
    case 'ArrowUp': return cropClamp({ ...v, y: v.y + st });
    case 'ArrowDown': return cropClamp({ ...v, y: v.y - st });
    case '+': case '=': return cropClamp({ ...v, zoom: cropClampZoom(v.zoom + 0.1) });
    case '-': case '_': return cropClamp({ ...v, zoom: cropClampZoom(v.zoom - 0.1) });
    case '0': return { ...v, zoom: 1, x: 0, y: 0 };
    default: return null;
  }
}
