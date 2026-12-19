import { chartColorVar, isChartVarPaint, type ChartPaint } from '@orvain/utils';
import type { BadgeIntent } from '../Badge/Badge.vue';

/** The tone of the soft badge for a line colour (the series hues map to the DS intents). */
const TAG_INTENT: Record<string, BadgeIntent> = {
  grey: 'neutral',
  neutral: 'neutral',
  brand: 'brand',
  blue: 'brand',
  'blue-light': 'brand',
  'blue-lighter': 'brand',
  'blue-dark': 'brand',
  purple: 'purple',
  green: 'success',
  'green-dark': 'success',
  'green-darker': 'success',
  red: 'error',
  orange: 'warning',
  'orange-light': 'warning',
  yellow: 'warning',
  'yellow-light': 'warning',
};

/** The soft badge tone of a line colour or band paint. */
export const tagIntent = (color: string): BadgeIntent => TAG_INTENT[color] ?? 'neutral';

/** A `var(--…)` paint has no DS intent: a neutral badge washed with the paint (`brand` and `grey` are intents). */
export const tagVars = (color: ChartPaint | 'grey' | 'brand'): Record<string, string> | undefined =>
  color !== 'grey' && color !== 'brand' && isChartVarPaint(color) ? { '--bdg-c-soft': chartColorVar(color, 'soft') } : undefined;
