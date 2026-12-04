import {
  iconArrowDownRounded,
  iconArrowLeftRounded,
  iconCalendar03,
  iconCheck01,
  iconClockCircle01,
  iconCopy01,
  iconCreditCardRounded,
  iconDelete,
  iconDownload01,
  iconEdit02,
  iconInfoCircleRounded,
  iconMailRounded,
  iconMegaChevronRight,
  iconMinusRounded,
  iconMoreHorizontalRounded,
  iconPlusSign,
  iconReceipt,
  iconSparkles,
  iconTextAlignCenterRounded,
  iconTextAlignLeftRounded,
  iconTextAlignRightRounded,
  iconTextBoldRounded,
  iconTextItalicRounded,
  iconTextStrikethroughRounded,
  iconTextUnderlineRounded,
  iconUserMultiple,
  iconView,
  iconWarningCircleRounded,
  type IconDefinition,
} from '@orvain/icons';

export type GroupGlyph =
  | 'chev'
  | 'left'
  | 'right'
  | 'check'
  | 'copy'
  | 'info'
  | 'warn'
  | 'more'
  | 'calendar'
  | 'eye'
  | 'download'
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strike'
  | 'alignL'
  | 'alignC'
  | 'alignR'
  | 'clock'
  | 'plus'
  | 'minus'
  | 'card'
  | 'receipt'
  | 'sparkles'
  | 'members'
  | 'trash'
  | 'edit'
  | 'mail';

/** The button-group blocks' icons by glyph key, drawn from the icon set. */
export const GROUP_GLYPHS: Record<GroupGlyph, IconDefinition> = {
  chev: iconArrowDownRounded,
  left: iconArrowLeftRounded,
  right: iconMegaChevronRight,
  check: iconCheck01,
  copy: iconCopy01,
  info: iconInfoCircleRounded,
  warn: iconWarningCircleRounded,
  more: iconMoreHorizontalRounded,
  calendar: iconCalendar03,
  eye: iconView,
  download: iconDownload01,
  bold: iconTextBoldRounded,
  italic: iconTextItalicRounded,
  underline: iconTextUnderlineRounded,
  strike: iconTextStrikethroughRounded,
  alignL: iconTextAlignLeftRounded,
  alignC: iconTextAlignCenterRounded,
  alignR: iconTextAlignRightRounded,
  clock: iconClockCircle01,
  plus: iconPlusSign,
  minus: iconMinusRounded,
  card: iconCreditCardRounded,
  receipt: iconReceipt,
  sparkles: iconSparkles,
  members: iconUserMultiple,
  trash: iconDelete,
  edit: iconEdit02,
  mail: iconMailRounded,
};
