/* The icons of Alert's card, wash and insight looks by glyph name, drawn from the icon set (Alert draws them at a 1.6 stroke). */
import {
  iconArrowDownRounded,
  iconCancel01,
  iconCheckCircle01,
  iconInfoCircleRounded,
  iconRefreshRounded,
  iconChartIncrease,
  iconWarningOctagon,
  iconWarningRounded,
  type IconDefinition,
} from '@orvain/icons';
import { STATUS_GLYPH as STATUS_GLYPH_NAMES } from '@orvain/utils';

export const ALERT_CARD_GLYPHS = {
  'check-circle-01': iconCheckCircle01,
  'info-circle': iconInfoCircleRounded,
  warning: iconWarningRounded,
  'warning-octagon': iconWarningOctagon,
  'cancel-01': iconCancel01,
  'arrow-down': iconArrowDownRounded,
  refresh: iconRefreshRounded,
  'chart-increase': iconChartIncrease,
} satisfies Record<string, IconDefinition>;

export type AlertCardGlyphName = keyof typeof ALERT_CARD_GLYPHS;

/** The glyph each status draws on its square (the alert cards, the insight card and the toasts): one map, named in utils so the toast machines share it. */
export const STATUS_GLYPH = STATUS_GLYPH_NAMES satisfies Record<string, AlertCardGlyphName>;
