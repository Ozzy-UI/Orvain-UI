/* ── swatches ─────────────────────────────────────────────────────────── */

export interface SwatchData {
  hex: string;
  /** Opacity below 1. */
  a?: number | undefined;
  name?: string | undefined;
}

/** A swatch fill for a paint that may be see-through: the paint (a CSS image) over the kit's checkerboard. */
export const checkerUnder = (image: string) =>
  `${image}, repeating-conic-gradient(var(--ck-chka) 0 25%, var(--ck-chkb) 0 50%) 0 0 / 8px 8px`;

/** The same for one colour. */
export const checkerFill = (css: string) => checkerUnder(`linear-gradient(${css}, ${css})`);

/** The fill of an empty swatch ("None"): the card colour struck through with a red line. */
export const NONE_FILL =
  'linear-gradient(135deg, transparent calc(50% - 1px), var(--ck-errline) calc(50% - 1px), var(--ck-errline) calc(50% + 1px), transparent calc(50% + 1px)), var(--ck-card)';
