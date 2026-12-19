import { chartConstants, type ChartPaint, type ChartTone } from '@orvain/utils';

/** The paint of each chart tone, for the legend keys: the one table of the engine (the same colours as the `f*` fill classes of the chart sheet). */
export const TONE_PAINT: Record<Exclude<ChartTone, 'none'>, ChartPaint> = chartConstants.TONE_VAR;
