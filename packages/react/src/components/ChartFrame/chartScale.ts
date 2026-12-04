import { createContext, useContext } from 'react';
import type { ChartScale } from '@orvain/utils';

/** The scale of the nearest ChartFrame, read by the marks drawn in its plot. */
export const ChartScaleContext = createContext<ChartScale | null>(null);

/**
 * The scale of the enclosing `ChartFrame` (`toRatio`, `categoryRatio`,
 * `categorySpan`, `min`, `max`, `count`), or `null` outside a frame. Custom
 * marks place themselves with it in plot percentages.
 */
export function useChartScale(): ChartScale | null {
  return useContext(ChartScaleContext);
}
