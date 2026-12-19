import { TICK_SIZE, renderedSize } from './constants';

/**
 * Approximate text width in px (no DOM, so charts lay out on the server too).
 * `size` is the size the builder asks for; it is snapped to the size the
 * stylesheet really draws (see `renderedSize`), so thinning, ellipsis and pill
 * widths match the rendered labels.
 */
export function measure(s: string, size: number = TICK_SIZE, weight = 400): number {
  let em = 0;
  for (const ch of s) {
    if (ch === ' ') em += 0.26;
    else if ('il.,:;|\'!'.includes(ch)) em += 0.27;
    else if ('mwMW%@'.includes(ch)) em += 0.86;
    else if (ch >= 'A' && ch <= 'Z') em += 0.64;
    else if (ch >= '0' && ch <= '9') em += 0.58;
    else em += 0.52;
  }
  return em * renderedSize(size) * (weight >= 600 ? 1.05 : 1);
}

export function ellipsize(s: string, max: number, size: number = TICK_SIZE): string {
  if (measure(s, size) <= max) return s;
  let t = s;
  while (t.length > 1 && measure(`${t}…`, size) > max) t = t.slice(0, -1);
  return `${t}…`;
}

/** How many labels to skip so none overlap in a slot of `slot` px. */
export function thin(labels: readonly string[], slot: number, size: number = TICK_SIZE): number {
  const m = Math.max(...labels.map((s) => measure(s, size)));
  return Math.max(1, Math.ceil((m + 10) / slot));
}
