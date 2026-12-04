/* The icons of the alert, toast and insight blocks by glyph name, drawn from the icon set (the blocks draw them at a 1.6 stroke).
   Alert's own card glyphs come first. */
import {
  iconArrowLeftRounded,
  iconArrowRight02,
  iconArrowUpRounded,
  iconChartIncrease,
  iconCheck01,
  iconClockCircle01,
  iconComponent,
  iconDownload04,
  iconLink,
  iconMegaChevronRight,
  iconPin,
  iconPlayRounded,
  iconTable01,
  iconThumbsDownRounded,
  iconUndo02,
  iconUpload04,
  type IconDefinition,
} from '@orvain/icons';
import { ALERT_CARD_GLYPHS } from '../../../Alert/glyphs';

export const ALERT_GLYPHS = {
  ...ALERT_CARD_GLYPHS,
  pin: iconPin,
  component: iconComponent,
  'check-01': iconCheck01,
  'arrow-right': iconMegaChevronRight,
  'undo-02': iconUndo02,
  'link-01': iconLink,
  'arrow-left': iconArrowLeftRounded,
  'arrow-up': iconArrowUpRounded,
  'arrow-right-02': iconArrowRight02,
  'upload-04': iconUpload04,
  'download-04': iconDownload04,
  play: iconPlayRounded,
  'chart-increase': iconChartIncrease,
  'thumbs-down': iconThumbsDownRounded,
  'table-01': iconTable01,
  'clock-circle-01': iconClockCircle01,
} satisfies Record<string, IconDefinition>;

export type AlertGlyphName = keyof typeof ALERT_GLYPHS;
