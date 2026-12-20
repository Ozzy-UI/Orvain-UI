## 0.3.0

- New name: the package is now `orvain_ui` (it was `orvain`). Import
  `package:orvain_ui/orvain_ui.dart`; every widget keeps its name.
- The other 30 free components: `OrvainLink`, `OrvainTag`,
  `OrvainAvatarGroup`, `OrvainAvatarButton`, `OrvainContentDivider`,
  `OrvainContentLabel`, `OrvainKbdKey`, `OrvainKbdShortcutGroup`,
  `OrvainRatingBar`, `OrvainTableSortHeader`, `OrvainTooltip`, `OrvainAlert`,
  `OrvainContextPopover`, `OrvainFieldLabel`, `OrvainFieldHintText`,
  `OrvainTextArea`, `OrvainOtpInput`, `OrvainRadio`, `OrvainRadioGroup`,
  `OrvainSelectOption`, `OrvainSlider` and `OrvainRangeSlider`,
  `OrvainDatePicker`, `OrvainRangePicker`, `OrvainFileTypeIcon`,
  `OrvainFileDropZone`, `OrvainBreadcrumbs`, `OrvainHorizontalTabMenu`,
  `OrvainVerticalTabMenu` and `OrvainStepIndicator`.
- 35 free blocks, ready-made pieces of a screen built from the components.
  Each shows a demo with no arguments, takes your own content, and fits a
  phone and a desktop:
  - AI: `OrvainAiThinking`, `OrvainAiFeedback`, `OrvainAiContext`,
    `OrvainAiToolCalls`, `OrvainAiRecommendation`, `OrvainAgentMonitorLite`,
    `OrvainAgentPlanLite`, `OrvainFlowConnectorLite`,
    `OrvainModelPickerBlock`.
  - Forms: `OrvainPhoneSignInBlock`, `OrvainContactFormBlock`,
    `OrvainDropdownFieldBlock`, `OrvainRadioCardChoiceBlock`,
    `OrvainDropzoneBlock`, `OrvainUploadFieldBlock`, `OrvainColorPickerBlock`,
    `OrvainButtonGroupBlock`.
  - Data: `OrvainKpiCardRowMetric`, `OrvainAreaTrendBlock`,
    `OrvainGaugeBlock`, `OrvainUsageTargetBlock`, `OrvainCompactRowsBlock`,
    `OrvainInteractiveMapLite`.
  - Lists: `OrvainAccordionItemsBlock`, `OrvainWorkspaceSettingsBlock`,
    `OrvainGettingStartedBlock`, `OrvainTabbedInboxBlock`,
    `OrvainEventRowsBlock`, `OrvainTaskBoardBlock`.
  - Navigation and overlays: `OrvainMarketingNavbarBlock`,
    `OrvainChevronEndsBlock`, `OrvainCommandMenusSuggestedBlock`,
    `OrvainStatusModalBlock`, `OrvainSimpleAlertBlock`,
    `OrvainTourSpotlightBlock`.
- The example gallery shows every component and block.
- Licence: the blocks are under the Orvain UI Free Components Licence, like
  the components.

## 0.2.0

- The first ten components, built from plain widgets: `OrvainButton`,
  `OrvainTextField`, `OrvainCheckbox`, `OrvainSwitch`,
  `OrvainSegmentedControl`, `OrvainBadge`, `OrvainCard`, `OrvainAvatar`,
  `OrvainDialog` (with `showOrvainDialog`) and `OrvainToast`.
- Shared pieces: `OrvainInteractive` (hover, press, focus and disabled
  states), `OrvainFocusRing`, `OrvainGlyphIcon` and `OrvainSpinner`.
- Colours: the interaction roles (`interactionHover…`, `interactionPressed…`).
- The example app is now a gallery of every component.
- Licence: the components are under the Orvain UI Free Components Licence; the
  foundations stay MIT.

## 0.1.0

- First release: Orvain colours (light and dark), spacing, corner radius,
  border widths, the soft shadow, the type scale (phone, tablet, desktop),
  motion and breakpoints, generated from `@orvain/tokens`.
- `OrvainTheme` and `context.orvain` for any Flutter app.
- `package:orvain/material.dart` (now `package:orvain_ui/material.dart`): `toMaterialTheme()` for Material apps.
