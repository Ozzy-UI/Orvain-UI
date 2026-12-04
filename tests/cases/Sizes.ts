/** Shared test-case titles: packages/{react,vue}/src/__tests__/Sizes.test.* use these, so both read alike. */
export const sizes = {
  name: 'Size vocabulary',
  tooltipTriggerDefault: 'TooltipTrigger: the bubble defaults to size 2xs',
  badgeSize: 'Badge: each size name sets its class and data-size',
  contentLabelSize: 'ContentLabel: size lg sets the large class, md (default) does not',
  modalHeaderSize: 'Modal: headerSize md / sm set the medium / small header classes',
  drawerHeaderSize: 'Drawer: headerSize lg sets the large header class, sm does not',
  switchCheckIndicatorSize: 'SwitchCheckIndicator: size sm / xs set their classes and data-size',
  tableCellSize: 'TableCell: size defaults to xl and lg sets data-size lg',
  attachmentChipFileSize: 'AttachmentChip: fileSize renders the file size text',
  buttonSize2xs: 'FlatButton / SkeuomorphicButton: size 2xs sets data-size or the 2X-Small class',
  segmentedControlSize: 'SegmentedControl: size defaults to 2xs and lg sets the Lg class',
  switchWithLabelSize: 'SwitchWithLabel: size reaches the inner Switch',
  trendIconIconSize: 'TrendIcon: iconSize reaches the inner IconTile',
  simpleFieldVerifySize: 'CurrencyFieldSimple / PhoneNumberFieldSimple: verifySize sm reaches the Verify button',
  wrapperHeaderSize: 'AddCardDialog: headerSize reaches the inner Modal',
} as const;
