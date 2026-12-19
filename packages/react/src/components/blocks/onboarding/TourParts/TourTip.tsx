import { useRef } from 'react';
import { clsx } from 'clsx';
import { KbdKey } from '../../../KbdKey';
import { Tooltip } from '../../../Tooltip';
import { tooltipFloatingOptions, tooltipPlacementFor, tooltipTailOptions } from '../../../Tooltip/tooltipPlacement';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { tourParts } from './styles';
import type { TourTipState } from './useTourTip';

export type { TourTipState } from './useTourTip';

export interface TourTipProps {
  tip: TourTipState | null;
}

const GAP = 4;
const PAD = 8;
const px = (cs: CSSStyleDeclaration, n: string) => parseFloat(cs.getPropertyValue(n)) || 0;

/**
 * The hover tip of the tour blocks: the library Tooltip (with the shortcut as a KbdKey) hung from the control
 * by useFloating, which flips and shifts it inside the viewport. Hidden from assistive tech (the control has its
 * own name).
 */
export function TourTip({ tip }: TourTipProps) {
  const ref = useRef<HTMLDivElement>(null);
  const base = tip?.side === 'right' ? 'left' : 'bottom-center';
  const layout = useFloating({
    open: !!tip,
    anchor: () => tip?.target ?? null,
    floating: ref,
    ...tooltipFloatingOptions(base, { gap: GAP, padding: PAD }),
    measure: (el) => {
      const cs = getComputedStyle(el);
      return tooltipTailOptions({ tail: true, tailWidth: px(cs, '--tt-tail-w'), tailHeight: px(cs, '--tt-tail-h'), tailOffset: px(cs, '--tt-tail-offset'), gap: GAP });
    },
  });
  if (!tip) return null;
  return (
    <Tooltip
      ref={ref}
      data-tourtip=""
      placement={layout ? tooltipPlacementFor(layout.side, layout.align) : base}
      className={clsx(floatingClass, tourParts.tip)}
      aria-hidden="true"
      shortcut={tip.kc ? <KbdKey size="xs" label={tip.kc} /> : undefined}
    >
      {tip.text}
    </Tooltip>
  );
}
