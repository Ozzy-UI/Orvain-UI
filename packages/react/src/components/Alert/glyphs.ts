/* The icons of Alert's card, wash and insight looks by glyph name, drawn from the icon set (Alert draws them at a 1.6 stroke). */
import {
  iconArrowDownRounded,
  iconCancel01,
  iconCheckCircle01,
  iconInfoCircleRounded,
  iconRefreshRounded,
  iconSparkles,
  iconWarningOctagon,
  iconWarningRounded,
  type IconDefinition,
} from '@orvain/icons';

export const ALERT_CARD_GLYPHS = {
  'check-circle-01': iconCheckCircle01,
  'info-circle': iconInfoCircleRounded,
  warning: iconWarningRounded,
  'warning-octagon': iconWarningOctagon,
  'cancel-01': iconCancel01,
  'arrow-down': iconArrowDownRounded,
  refresh: iconRefreshRounded,
  sparkles: iconSparkles,
} satisfies Record<string, IconDefinition>;

export type AlertCardGlyphName = keyof typeof ALERT_CARD_GLYPHS;
