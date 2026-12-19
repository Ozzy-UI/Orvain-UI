import { iconChartTradeDown, iconChartTradeUp, iconMinus, type IconDefinition } from '@orvain/icons';

/** Where a trend went. */
export type TrendIconDirection = 'up' | 'down' | 'flat';

/** Glyph for each direction: trade-up, trade-down, a minus for flat. */
export const TREND_DIRECTION_ICONS: Record<TrendIconDirection, IconDefinition> = {
  up: iconChartTradeUp,
  down: iconChartTradeDown,
  flat: iconMinus,
};

/** Figma "Type" of Chart Stat Progress Icon [1.0] (7432:62725): the trade-up or trade-down glyph. */
export type TrendIconType = 'trade-down' | 'trade-up';

/** Registry glyph for each Figma type. */
export const CHART_STAT_PROGRESS_ICONS: Record<TrendIconType, IconDefinition> = {
  'trade-down': iconChartTradeDown,
  'trade-up': iconChartTradeUp,
};
