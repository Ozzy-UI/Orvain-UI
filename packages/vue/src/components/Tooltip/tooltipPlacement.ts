/* ============================================================
   Tooltip placement names (mirrored in @orvain/vue).

   Placement names the TAIL (Figma parity): "top-left" = tail on top,
   at the left = bubble BELOW the trigger, start-aligned. This maps the
   names to the shared floating engine (@orvain/utils placeFloating):
   the tail centre lines up with the trigger centre, the tail tip sits
   `gap` (4px) from the trigger, and the bubble flips / shifts to stay
   `padding` (8px) inside the viewport. The resolved side and alignment
   map back to a name, so the tail follows a flip.
   ============================================================ */

import type { FloatingAlign, FloatingSide, PlaceFloatingOptions } from '@orvain/utils';

export type TooltipPlacementName =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'
  | 'left'
  | 'right';

/** Side of the trigger the BUBBLE sits on (developer-facing alias). */
export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';
/** Alignment of the bubble along the trigger (top / bottom sides only). */
export type TooltipAlign = 'start' | 'center' | 'end';

const PARTS: Record<TooltipPlacementName, [FloatingSide, FloatingAlign]> = {
  'top-left':      ['bottom', 'start'],
  'top-center':    ['bottom', 'center'],
  'top-right':     ['bottom', 'end'],
  'bottom-left':   ['top', 'start'],
  'bottom-center': ['top', 'center'],
  'bottom-right':  ['top', 'end'],
  'left':          ['right', 'center'],
  'right':         ['left', 'center'],
};

const ALIGN_NAME: Record<FloatingAlign, 'left' | 'center' | 'right'> = {
  start: 'left',
  center: 'center',
  end: 'right',
};

/** The placement name for a bubble on `side` of the trigger, aligned `align`. */
export function tooltipPlacementFor(side: FloatingSide, align: FloatingAlign): TooltipPlacementName {
  if (side === 'right') return 'left';
  if (side === 'left') return 'right';
  return `${side === 'bottom' ? 'top' : 'bottom'}-${ALIGN_NAME[align]}` as TooltipPlacementName;
}

/** Engine options for a tooltip root (bubble + tail) at `placement`. */
export function tooltipFloatingOptions(
  placement: TooltipPlacementName,
  { gap, padding }: { gap: number; padding: number },
): PlaceFloatingOptions {
  const [side, align] = PARTS[placement];
  return {
    side,
    align,
    offset: gap,
    flipAlign: true,
    shift: 'both',
    padding,
    // The names are physical (left / right), so they don't mirror in RTL.
    rtl: false,
  };
}

export interface TooltipTail {
  tail: boolean;
  tailWidth: number;
  tailHeight: number;
  /** Distance from the bubble edge to the tail's start (tail offset). */
  tailOffset: number;
  /** Tail tip → trigger distance. */
  gap: number;
}

/** The tail-dependent options, read from the rendered tooltip's sizes. */
export function tooltipTailOptions({ tail, tailWidth, tailHeight, tailOffset, gap }: TooltipTail): PlaceFloatingOptions {
  return {
    // Without a tail the bubble keeps the same distance from the trigger.
    offset: gap + (tail ? 0 : tailHeight),
    // Start / end: the tail centre, not the bubble edge, meets the trigger centre.
    anchorPoint: tailOffset + tailWidth / 2,
  };
}

/**
 * Resolves the `side` / `align` alias to a Figma placement (which names the TAIL):
 * `side="bottom" align="start"` → `"top-left"` (bubble below, tail at its top-left).
 * The alias wins over `placement` when `side` is set.
 */
export function resolveTooltipPlacement(
  placement: TooltipPlacementName,
  side?: TooltipSide,
  align: TooltipAlign = 'center',
): TooltipPlacementName {
  if (!side) return placement;
  return tooltipPlacementFor(side, align);
}
