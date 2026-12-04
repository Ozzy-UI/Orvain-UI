import { inject, type ComputedRef, type InjectionKey } from 'vue';
import type { ChartScale } from '@orvain/utils';

/** The scale of the nearest ChartFrame, provided to the marks drawn in its plot. */
export const CHART_SCALE: InjectionKey<ComputedRef<ChartScale>> = Symbol('ChartScale');

/**
 * The scale of the enclosing `ChartFrame` (`toRatio`, `categoryRatio`,
 * `categorySpan`, `min`, `max`, `count`) as a computed ref, or `null`
 * outside a frame. Custom marks place themselves with it in plot percentages.
 */
export function useChartScale(): ComputedRef<ChartScale> | null {
  return inject(CHART_SCALE, null);
}
