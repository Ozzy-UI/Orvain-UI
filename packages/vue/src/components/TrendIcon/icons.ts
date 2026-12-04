import { iconChartAutoConversations, iconChartTradeDown, iconChartTradeUp, iconChartTrendingUpDown, type IconDefinition } from '@orvain/icons';

/** Figma "Type" of Chart Stat Progress Icon [1.0] (7432:62725). */
export type TrendIconType =
  | 'auto-conversations'
  | 'trending-up-down'
  | 'trade-down'
  | 'trade-up';

/** Registry glyph for each Figma type. */
export const CHART_STAT_PROGRESS_ICONS: Record<TrendIconType, IconDefinition> = {
  'auto-conversations': iconChartAutoConversations,
  'trending-up-down': iconChartTrendingUpDown,
  'trade-down': iconChartTradeDown,
  'trade-up': iconChartTradeUp,
};
