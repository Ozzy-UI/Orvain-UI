/**
 * @orvain/tokens — TypeScript token constants
 *
 * Sourced from Figma variables (file: eDQAQJ2Zj9MrQT6LDDlsP9).
 * Run `pnpm --filter @orvain/tokens build` to regenerate dist artifacts.
 */

// ─── Colors ─────────────────────────────────────────────────────────────────

export const colorBrandPrimary = {
  50:   '#f0f6ff',
  100:  '#dae8ff', // Figma brand/surface/subtle
  200:  '#b3d0ff',
  300:  '#87b3ff', // Figma brand/secondary/focused (focus ring)
  400:  '#4d91ff',
  500:  '#1a6ef8',
  600:  '#005cf8', // Figma brand/primary/default
  700:  '#0042b7', // Figma brand/primary/hover
  800:  '#003395',
  900:  '#002873', // Figma brand/primary/pressed
} as const;

export const colorBrandSurface = {
  clear:  '#ebf2ff', // Figma Brand/Surface/Clear (= Primitives/Blue/50)
  subtle: '#a6c5ff', // Figma Brand/Surface/Subtle — brand hover tint
} as const;

export const colorNeutral = {
  0:    '#ffffff',
  50:   '#f8f9fa',
  100:  '#f1f3f5',
  200:  '#e9ecef',
  300:  '#dee2e6',
  400:  '#ced4da',
  500:  '#adb5bd',
  600:  '#868e96',
  700:  '#495057',
  800:  '#343a40',
  900:  '#212529',
  1000: '#000000',
} as const;

export const colorSurface = {
  dark:     '#2a2a2a', // Figma Neutrals/Surface/Dark
  light:    '#ffffff',
  muted:    '#f1f3f5',
  default:  '#fcfcfc', // Figma Neutrals/Surface/Default — read-only fields
  disabled: '#f2f2f2', // Figma Neutrals/Surface/Disabled
  subtle:   '#f2f2f2', // Figma Neutrals/Surface/Subtle
  inverse:  '#070707', // Figma Neutrals/Surface/Inverse
} as const;

export const colorBorder = {
  default:  '#e1e1e1', // Figma Neutrals/Border/Default
  soft:     '#cbcbcb', // Figma Neutrals/Border/Soft
  subtle:   '#f2f2f2', // Figma Neutrals/Border/Subtle
  strong:   '#070707', // Figma Neutrals/Border/Strong
  disabled: '#f2f2f2', // Figma Neutrals/Border/Disabled
  focused:  'rgba(7, 7, 7, 0.2)', // Figma Neutrals/Border/Focused
} as const;

export const colorOverlay = {
  light:   'rgba(7, 7, 7, 0.06)', // Figma Neutrals/Overlays/Light
  lightX2: 'rgba(7, 7, 7, 0.04)', // Figma Neutrals/Overlays/Light x2 — hover wash
  lightX3: 'rgba(7, 7, 7, 0.02)', // Figma Neutrals/Overlays/Light x3 — focus wash
  soft:    'rgba(7, 7, 7, 0.08)', // Figma Neutrals/Overlays/Soft
} as const;

export const colorContent = {
  onSolid:          '#ffffff', // Figma Neutrals/Content/On-solid
  primary:          '#2a2a2a', // Figma Neutrals/Content/Primary
  secondary:        '#495057',
  secondarySubtle:  '#6d6d6d', // Figma Neutrals/Content/Secondary — Tag label
  muted:            '#8f8f8f', // Figma Neutrals/Content/Muted — Tag sub-label
  disabled:         '#cbcbcb', // Figma Neutrals/Content/Disabled
  inverted:         '#ffffff',
  inverse:          '#070707', // Figma Neutrals/Content/Inverse
} as const;

export const colorBrandBorder = {
  subtle:  '#3582ff', // Figma Brand/Border/Subtle
  focused: '#87b3ff', // Figma Brand/Border/Focused — focus rings
} as const;

export const colorBrandContent = {
  default: '#005cf8', // Figma Brand/Content/Default
  onSolid: '#ffffff', // Figma Brand/Content/On-solid
} as const;

export const colorSuccess = {
  100: '#d3f9d8',
  500: '#2ed714', // Figma Success/Surface/Base
  700: '#229a14', // Figma Success/Content/Default — hover/pressed text
  surface: {
    base:   '#2ed714',
    subtle: '#cbfac2',
    clear:  '#f4fef2',
  },
  border: {
    subtle:  '#56ee3d',
    focused: '#acf79e',
  },
  content: {
    default: '#229a14',
  },
} as const;

export const colorWarning = {
  100: '#fff3bf',
  500: '#ff9000', // Figma Warning/Surface/Base
  700: '#be6a00', // Figma Warning/Content/Default
  surface: {
    base:   '#ff9000',
    subtle: '#ffe2c4',
    clear:  '#fffaf5',
  },
  border: {
    subtle:  '#ffa83c',
    focused: '#ffd19f',
  },
  content: {
    default: '#be6a00',
  },
} as const;

export const colorError = {
  100: '#ffe3e3',
  500: '#ec0d33', // Figma Error/Surface/Base & Content/Default
  700: '#b30a26', // Figma Error/Primary/Hover
  surface: {
    base:   '#ec0d33',
    subtle: '#fac6d0',
    clear:  '#fef4f6',
  },
  border: {
    subtle:  '#f34261',
    focused: '#f8a3b3',
  },
  content: {
    default: '#ec0d33',
  },
} as const;

// ─── Badge semantic tokens ────────────────────────────────────────────────────
// Sourced from Figma "Badges [1.0]" (node 4885:45176).
// Variant axes: 7 intents × 7 appearances × 8 types × 2 pill values.

export const badgeTokens = {
  geometry: {
    /** Figma 01/Height — fixed outer height. */
    height:                26,
    /** Figma --xs (4) — Pill=No. */
    radius:                4,
    /** Figma --pill (256) — Pill=Yes. */
    radiusPill:            256,
    /** Figma 01/Equal Padding — px when no leading/trailing icon (rect). */
    paddingInlineEqual:    8,
    /** Figma 01/Equal Padding Pill — px when no leading/trailing icon (pill). */
    paddingInlinePill:     12,
    /** Figma 01/Padding With Icon — icon-side padding (rect). */
    paddingInlineIcon:     4,
    /** Figma 01/Padding With Icon Pill — icon-side padding (pill). */
    paddingInlineIconPill: 5,
    /** py compensation when an Outline appearance adds a 1px border. */
    paddingBlockBordered:  1,
    /** px compensation when an Outline appearance adds a 1px border. */
    paddingInlineBordered: 9,
    /** Figma 01/Space Between Elements — gap between leading/trailing slot and label. */
    gap:                   4,
    /** Figma 01/Icon Size — leading/trailing glyph slot. */
    iconSize:              14,
    /** Figma --sm (1) — Outline appearances. */
    borderWidth:           1,
    /** Figma "With Dot" — inner ellipse rendered at ~25% of the 14px slot. */
    dotSize:               4,
    /** Figma "With Dot v2" — inner ellipse expanded by ~28% over v1. */
    dotSizeV2:             6,
  },
  typography: {
    fontFamily:    "'Satoshi', system-ui, sans-serif", // Figma Font Family/Primary
    fontSize:      14,                                  // Figma 01/Font Size
    fontWeight:    500,                                 // Figma Font Weight/Medium
    lineHeight:    12,                                  // Figma label leading[12px]
    letterSpacing: 0.28,                                // Figma label tracking[0.28px]
  },
  /** Universal tokens used by Outline+Colored* appearances regardless of intent. */
  shared: {
    surfaceClear:   '#ffffff', // Neutrals/Surface/Clear
    borderDefault:  '#e1e1e1', // Neutrals/Border/Default
    contentPrimary: '#2a2a2a', // Neutrals/Content/Primary
  },
  /** Per-intent palette. Each appearance picks one role from this palette. */
  intent: {
    black: {
      base:           '#2a2a2a',           // Neutrals/Surface/Dark
      subtle:         'rgba(7,7,7,0.08)',  // Neutrals/Overlays/Soft
      clear:          '#f2f2f2',           // Neutrals/Surface/Subtle
      borderSubtle:   '#cbcbcb',           // Neutrals/Border/Soft
      borderFocused:  '#e1e1e1',           // Neutrals/Border/Default
      contentDefault: '#2a2a2a',           // Neutrals/Content/Primary
      contentOnSolid: '#ffffff',           // Neutrals/Content/On-solid
    },
    neutral: {
      base:           '#8f8f8f',           // Neutrals/Surface/Muted
      subtle:         'rgba(7,7,7,0.04)',  // Neutrals/Overlays/Light x2
      clear:          '#fcfcfc',           // Neutrals/Surface/Default
      borderSubtle:   '#cbcbcb',           // Neutrals/Border/Soft
      borderFocused:  '#e1e1e1',           // Neutrals/Border/Default
      contentDefault: '#6d6d6d',           // Neutrals/Content/Secondary
      contentOnSolid: '#ffffff',
    },
    brand: {
      base:           '#005cf8',           // Brand/Surface/Base
      subtle:         '#a6c5ff',           // Brand/Surface/Subtle
      clear:          '#ebf2ff',           // Brand/Surface/Clear
      borderSubtle:   '#3582ff',           // Brand/Border/Subtle
      borderFocused:  '#87b3ff',           // Brand/Border/Focused
      contentDefault: '#005cf8',           // Brand/Content/Default
      contentOnSolid: '#ffffff',
    },
    success: {
      base:           '#2ed714',           // Success/Surface/Base
      subtle:         '#cbfac2',           // Success/Surface/Subtle
      clear:          '#f4fef2',           // Success/Surface/Clear
      borderSubtle:   '#56ee3d',           // Success/Border/Subtle
      borderFocused:  '#acf79e',           // Success/Border/Focused
      contentDefault: '#229a14',           // Success/Content/Default
      contentOnSolid: '#ffffff',
    },
    warning: {
      base:           '#ff9000',           // Warning/Surface/Base
      subtle:         '#ffe2c4',           // Warning/Surface/Subtle
      clear:          '#fffaf5',           // Warning/Surface/Clear
      borderSubtle:   '#ffa83c',           // Warning/Border/Subtle
      borderFocused:  '#ffd19f',           // Warning/Border/Focused
      contentDefault: '#be6a00',           // Warning/Content/Default
      contentOnSolid: '#ffffff',
    },
    error: {
      base:           '#ec0d33',           // Error/Surface/Base
      subtle:         '#fac6d0',           // Error/Surface/Subtle
      clear:          '#fef4f6',           // Error/Surface/Clear
      borderSubtle:   '#f34261',           // Error/Border/Subtle
      borderFocused:  '#f8a3b3',           // Error/Border/Focused
      contentDefault: '#ec0d33',           // Error/Content/Default
      contentOnSolid: '#ffffff',
    },
    /** Disabled is a flat surface/content combo applied to every appearance. */
    disabled: {
      surface:      '#f2f2f2', // Neutrals/Surface/Disabled
      content:      '#cbcbcb', // Neutrals/Content/Disabled
      borderFlat:   '#f2f2f2', // Neutrals/Border/Disabled — Tint+Outline / Outline+Colored*
      borderRaised: '#e1e1e1', // Neutrals/Border/Default — Lighter+Outline only
    },
  },
} as const;

// ─── Banner semantic tokens ───────────────────────────────────────────────────
// Sourced from Figma "Banner [1.0]" (node 5194:3142).
// Variant axes: 5 intents × 4 appearances × 4 boolean modifiers.

export const bannerTokens = {
  geometry: {
    /** Figma Spacing/48 — root padding-inline. */
    paddingInline:  48,
    /** Figma Spacing/12 — root padding-block. */
    paddingBlock:   12,
    /** Figma Spacing/12 — gap between icon / text / action. */
    gap:            12,
    /** Figma gap-[8px] — gap between title, separator, description. */
    textGap:        8,
    /** Figma Button/Icon/Icon Size — left icon + dismiss icon. */
    iconSize:       20,
    /** Figma Button/Scale-Tetiary/Content-Spacing — action label/icon gap. */
    actionGap:      8,
    /** Figma p-[4px] — action button padding. */
    actionPadding:  4,
    /** Figma --xs-8 — action button radius. */
    actionRadius:   8,
    /** Figma right-[12px] — dismiss icon offset from edge. */
    dismissInset:   12,
    /** Figma "Icons/close" group opacity — default (non-hover) dismiss icon. */
    dismissOpacity: 0.72,
    /** Stroke appearance — bottom border width. */
    borderWidth:    1,
  },
  typography: {
    title: {
      fontFamily:    "'Satoshi', system-ui, sans-serif", // Figma TypeScale/Label-md-Medium/Font
      fontSize:      14,                                  // Figma TypeScale/Label-md-Medium/Size
      fontWeight:    500,                                 // Figma TypeScale/Label-md-Medium/Weight = Medium
      lineHeight:    1.4,                                 // Figma TypeScale/Label-md-Medium — line-height
      letterSpacing: -0.21,                               // Figma TypeScale/Label-md-Medium — tracking (-1.5%)
    },
    description: {
      fontFamily:    "'Satoshi', system-ui, sans-serif", // Figma TypeScale/Label-md-Regular/Font
      fontSize:      14,                                  // Figma TypeScale/Label-md-Regular/Size
      fontWeight:    400,                                 // Figma TypeScale/Label-md-Regular/Weight = Regular
      lineHeight:    1.4,                                 // Figma TypeScale/Label-md-Regular — line-height
      letterSpacing: -0.154,                              // Figma TypeScale/Label-md-Regular — tracking (-1.1%)
    },
    separator: {
      fontFamily:    "'Inter', system-ui, sans-serif", // Figma Label/Small — the '∙' glyph uses Inter, not Satoshi
      fontSize:      14,                                // Figma Label/Small/Size
      fontWeight:    500,                                // Figma Label/Small/Weight = Medium
      lineHeight:    20,                                 // Figma Label/Small — line-height (px)
      letterSpacing: -0.084,                             // Figma Label/Small — tracking (-0.6%)
    },
    action: {
      fontFamily: "'Satoshi', system-ui, sans-serif", // Figma Font Family/Primary
      fontSize:   16,                                  // Figma Button/Typography/Font Size
      fontWeight: 600,                                 // Figma Font Weight/SemiBold
      lineHeight: 1.5,                                 // Figma action label — line-height
    },
  },
  /** Universal tokens used by Light/Lighter/Stroke appearances regardless of intent. */
  shared: {
    neutralText:   '#2a2a2a', // Neutrals/Content/Primary — text + icon for Light/Lighter/Stroke, every intent
    strokeSurface: '#ffffff', // Neutrals/Surface/Clear — Stroke appearance bg
    strokeBorder:  '#f2f2f2', // Neutrals/Border/Subtle — Stroke appearance bottom border
  },
  /** Per-intent palette. Each appearance picks one role from this palette. */
  intent: {
    error: {
      base:    '#ec0d33', // Error/Surface/Base — Filled bg
      light:   '#fac6d0', // Error/Surface/Subtle — Light bg
      lighter: '#fef4f6', // Error/Surface/Clear — Lighter bg
      onSolid: '#ffffff', // Error/Content/On-solid — Filled text + icon
      content: '#ec0d33', // Error/Content/Default — non-Filled icon
    },
    warning: {
      base:    '#ff9000', // Warning/Surface/Base — Filled bg
      light:   '#ffe2c4', // Warning/Surface/Subtle — Light bg
      lighter: '#fffaf5', // Warning/Surface/Clear — Lighter bg
      onSolid: '#ffffff', // Warning/Content/On-solid — Filled text + icon
      content: '#ff9000', // Warning/Content/Subtle — non-Filled icon
    },
    success: {
      base:    '#229a14', // Success/Surface/Strong — Filled bg
      light:   '#cbfac2', // Success/Surface/Subtle — Light bg
      lighter: '#f4fef2', // Success/Surface/Clear — Lighter bg
      onSolid: '#ffffff', // Success/Content/On-solid — Filled text + icon
      content: '#229a14', // Success/Content/Default — non-Filled icon
    },
    information: {
      base:    '#005cf8',              // Brand/Surface/Base — Filled bg
      light:   '#c9dcff',              // Brand/Surface/Soft — Light bg
      lighter: 'rgba(206,223,255,0.4)', // Figma literal (no named variable) — Lighter bg
      onSolid: '#ffffff',              // Brand/Content/On-solid — Filled text + icon
      content: '#005cf8',              // Brand/Content/Default — non-Filled icon
    },
    feature: {
      base:    '#4c4c4c', // Neutrals/Surface/Strong — Filled bg
      light:   '#f2f2f2', // Neutrals/Surface/Disabled — Light bg
      lighter: '#fcfcfc', // Neutrals/Surface/Default — Lighter bg
      onSolid: '#ffffff', // Neutrals/Content/On-solid — Filled text + icon
      content: '#2a2a2a', // Neutrals/Content/Primary — non-Filled icon (Feature has no hue)
    },
  },
} as const;

// ─── Typography ──────────────────────────────────────────────────────────────

export const fontFamily = {
  primary: "'Satoshi', system-ui, sans-serif",
  mono:    "'JetBrains Mono', ui-monospace, monospace",
} as const;

export const fontWeight = {
  regular:  400,
  medium:   500,
  semiBold: 600, // Figma Font Weight/SemiBold
  bold:     700,
} as const;

export const fontSize = {
  xs:  12,
  sm:  14,
  md:  16, // Figma Button/Typography/Font Size
  lg:  18,
  xl:  20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
} as const;

export const lineHeight = {
  tight:   1.25,
  snug:    1.375,
  normal:  1.5,   // Figma button label leading[1.5]
  relaxed: 1.625,
} as const;

export const letterSpacing = {
  tight:  '-0.02em',
  normal: '0em',
  wide:   '0.04em',
} as const;

// ─── Spacing ─────────────────────────────────────────────────────────────────

export const spacing = {
  0:   0,
  0.5: 2,   // Figma spacing-2
  1:   4,   // Figma spacing-4
  1.5: 6,   // Figma spacing-6
  2:   8,   // Figma spacing-8 / Button content-spacing
  2.5: 10,  // Figma spacing-10
  3:   12,  // Figma spacing-12
  3.5: 14,  // Figma spacing-14
  4:   16,  // Figma spacing-16
  5:   20,
  6:   24,
  7:   28,  // Button icon size
  8:   32,  // Button h-padding (primary)
  10:  40,
  12:  48,  // Figma spacing-48
  14:  56,
  15:  60,  // Button fixed-height (primary)
  16:  64,
  20:  80,
  24:  96,
  32:  128,
} as const;

// ─── Border radius ───────────────────────────────────────────────────────────

export const borderRadius = {
  none: 0,
  sm:   4,    // Figma radius-4
  tag:  6,    // Figma radius-6 / Tag --xs
  md:   8,    // Figma radius-8
  'md-10': 10, // Figma radius-10
  lg:   12,   // Figma radius-12
  xl:   16,   // Figma radius-16 / Button/Radius/Radius-Box
  'xl-20': 20, // Figma radius-20
  '2xl': 24,  // Figma radius-24
  full: 9999, // Figma radius-full / pill
} as const;

export const borderWidth = {
  none: 0,
  sm:   1,
  md:   2, // secondary button
  lg:   4,
} as const;

// ─── Shadows ─────────────────────────────────────────────────────────────────

export const shadow = {
  none:         'none',
  xs:           '0 1px 2px rgba(0,0,0,0.05)',
  sm:           '0 1px 3px rgba(0,0,0,0.10), 0 1px 2px rgba(0,0,0,0.06)',
  md:           '0 4px 6px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.06)',
  lg:           '0 10px 15px rgba(0,0,0,0.10), 0 4px 6px rgba(0,0,0,0.05)',
  xl:           '0 20px 25px rgba(0,0,0,0.10), 0 10px 10px rgba(0,0,0,0.04)',
  '2xl':        '0 25px 50px rgba(0,0,0,0.25)',
  rangeSliderThumb: '0px 2px 4px rgba(14,18,27,0.03), 0px 6px 10px rgba(14,18,27,0.06)', // Figma range slider thumb node 5289:8442
  datePickerPanel: '0px 2px 4px rgba(7,7,7,0.06)', // Figma date picker panel node 4914:15089
  datePickerBadge: '0px -4px 16px rgba(7,7,7,0.08), 0px 4px 16px rgba(7,7,7,0.08)', // Figma date label badge node 4916:18863
  timePickerCard: '0px -4px 32px rgba(7,7,7,0.08), 0px 4px 32px rgba(7,7,7,0.08)', // Figma time-picker cards nodes 5364:84435, 5395:92621, 5404:94707
  timePickerPopover: '0px 16px 8px rgba(7,7,7,0.02), 0px 12px 6px rgba(7,7,7,0.04), 0px 4px 4px rgba(7,7,7,0.06), 0px 1.5px 3px rgba(7,7,7,0.08)', // Figma time-picker popover node 5380:87722
  colorPickerCard: '0px 8px 10px rgba(7,7,7,0.12)', // Color picker outer card shadow
  colorPickerThumb: '0px 2px 4px rgba(14,18,27,0.12), 0px 6px 10px rgba(14,18,27,0.06)', // Color picker slider/thumb shadow
  focusBrand:   '0 0 0 3px rgba(0,92,248,0.35)',
  focusNeutral: '0 0 0 3px rgba(52,58,64,0.35)',
  tooltip:      '0px 12px 24px 0px rgba(14,18,27,0.06), 0px 1px 2px 0px rgba(14,18,27,0.03)', // Figma Tooltip node 5289-8652
  editorSoft:   '0px 8px 10px rgba(7,7,7,0.12)', // Figma Editor Normal Shadows/Soft
  editorSubtle: '0px 2px 4px rgba(7,7,7,0.06)', // Figma Editor Normal Shadows/Subtle
  editorHover:  '0px 18px 40px rgba(0,0,0,0.05), 0px 74px 74px rgba(0,0,0,0.04), 0px 166px 99px rgba(0,0,0,0.03), 0px 294px 118px rgba(0,0,0,0.01), 0px 460px 129px rgba(0,0,0,0)', // Figma Editor Normal Shadows/Hover
  editorHeavy:  '0px 25px 55px rgba(7,7,7,0.24), 0px 100px 100px rgba(7,7,7,0.12), 0px 225px 135px rgba(7,7,7,0.08), 0px 400px 160px rgba(0,0,0,0.01), 0px 625px 175px rgba(0,0,0,0)', // Figma Editor Normal Shadows/Heavy
  // ── Figma Shadow page — Normal Shadows ────────────────────
  normalLight:   '0px 1px 2px rgba(0,0,0,0.03)', // Figma Normal Shadows/Light
  normalSubtle:  '0px 2px 4px rgba(7,7,7,0.06)', // Figma Normal Shadows/Subtle
  normalSoft:    '0px 8px 10px rgba(7,7,7,0.12)', // Figma Normal Shadows/Soft
  normalDefault: '0px 4px 32px rgba(7,7,7,0.08), 0px -4px 32px rgba(7,7,7,0.08)', // Figma Normal Shadows/Default (bidirectional)
  normalStrong:  '0px 9px 20px rgba(7,7,7,0.12), 0px 36px 36px rgba(7,7,7,0.08), 0px 80px 48px rgba(7,7,7,0.08), 0px 143px 57px rgba(0,0,0,0.01), 0px 223px 63px rgba(0,0,0,0)', // Figma Normal Shadows/Strong
  normalHeavy:   '0px 25px 55px rgba(7,7,7,0.24), 0px 100px 100px rgba(7,7,7,0.12), 0px 225px 135px rgba(7,7,7,0.08), 0px 400px 160px rgba(0,0,0,0.01), 0px 625px 175px rgba(0,0,0,0)', // Figma Normal Shadows/Heavy
  // ── Figma Shadow page — Overlay / Floating ────────────────
  overlayFloat:  '0px 25px 54px rgba(0,0,0,0.04), 0px 99px 99px rgba(0,0,0,0.03), 0px 223px 134px rgba(0,0,0,0.02), 0px 396px 158px rgba(0,0,0,0.01), 0px 619px 173px rgba(0,0,0,0)', // Figma Overlay/Overlay
  overlayPopOver:'0px 41px 91px rgba(0,0,0,0.05), 0px 165px 165px rgba(0,0,0,0.04), 0px 371px 223px rgba(0,0,0,0.03), 0px 660px 250px rgba(0,0,0,0.01), 0px 1031px 250px rgba(0,0,0,0)', // Figma Overlay/Pop-Over
  overlaySticky: '0px 12px 48px rgba(0,0,0,0.08)', // Figma Overlay/Sticky
} as const;

// ─── Button semantic tokens ───────────────────────────────────────────────────

export const buttonTokens = {
  scale: {
    primary: {
      fixedHeight:    spacing[15], // 60px
      hPadding:       spacing[8],  // 32px
      contentSpacing: spacing[2],  // 8px
      effectFocusBase: 3,          // inner white gap spread
      effectFocusRing: 6,          // outer colour ring spread
      borderWidth:    2,           // secondary/focused inner shadow ring (= secondary border)
    },
    tertiary: {
      fixedHeight:    52,
      hPadding:       spacing[3], // 12px
      contentSpacing: spacing[2], // 8px
    },
    group: {
      sm: { fixedHeight: 36, hPadding: spacing[4] }, // 36px / 16px — Figma Small(36)
      md: { fixedHeight: 40, hPadding: spacing[4] }, // 40px / 16px
      lg: { fixedHeight: 44, hPadding: spacing[4] }, // 44px / 16px
      contentSpacing: spacing[2], // 8px
      borderRadius:   borderRadius.sm, // 4px
      borderWidth:    borderWidth.sm,  // 1px
    },
  },
  radius: {
    box:  borderRadius.xl,   // 16px
    pill: borderRadius.full, // 9999px
  },
  typography: {
    fontSize:   fontSize.md,         // 16
    fontWeight: fontWeight.semiBold, // 600
    fontFamily: fontFamily.primary,
  },
  icon: {
    size: spacing[7], // 28px
  },
  color: {
    brand: {
      default:         colorBrandPrimary[600], // #005cf8
      hover:           colorBrandPrimary[700], // #0042b7
      pressed:         colorBrandPrimary[900], // #002873
      focused:         colorBrandPrimary[300], // #87b3ff — focus ring
      secondaryHoverBg:   '#cedfff', // Figma Brand/Secondary/Hover — secondary button bg on hover
      secondaryPressedBg: '#a6c5ff', // Figma Brand/Secondary/Pressed — secondary button bg on pressed
    },
    neutral: {
      default: colorNeutral[800],
      hover:   colorNeutral[900],
      pressed: colorNeutral[1000],
      focused: 'rgba(7, 7, 7, 0.2)', // Figma neutrals/border/focused
    },
    inverseOnDark: {
      primary: {
        default: '#ffffff',
        hover: '#f2f2f2',
        pressed: '#cbcbcb',
        content: '#2a2a2a',
      },
      secondary: {
        default: 'rgba(255, 255, 255, 0)',
        hover: 'rgba(255, 255, 255, 0.01)',
        pressed: 'rgba(255, 255, 255, 0.24)',
        focused: 'rgba(255, 255, 255, 0.25)',
        border: '#e1e1e1',
        content: colorContent.onSolid,
      },
      tertiary: {
        default: 'rgba(255, 255, 255, 0)',
        hover: 'rgba(255, 255, 255, 0.08)',
        pressed: 'rgba(255, 255, 255, 0.16)',
        content: colorContent.onSolid,
      },
    },
    onSolid: colorContent.onSolid,
  },
} as const;

// ─── Editor semantic tokens ──────────────────────────────────────────────────

// ─── Grouped Toggle Button (segmented tabs) tokens ────────────────────────────
// Sourced from Figma "Grouped Toggle Button/Tabs Components" (node 7315:31660).

export const groupedToggleButtonTokens = {
  scale: {
    lg:  { padding: 8, gap: 8, containerRadius: 24, faceHeight: 52, faceRadius: 16, hPadding: 20, hPaddingPill: 32, contentSpacing: 8, faceSpread: 1.5 },
    md:  { padding: 8, gap: 8, containerRadius: 16, faceHeight: 48, faceRadius: 12, hPadding: 16, hPaddingPill: 24, contentSpacing: 8, faceSpread: 1.5 },
    sm:  { padding: 4, gap: 4, containerRadius: 16, faceHeight: 44, faceRadius: 12, hPadding: 14, hPaddingPill: 20, contentSpacing: 6, faceSpread: 1   },
    xs:  { padding: 4, gap: 4, containerRadius: 12, faceHeight: 40, faceRadius: 8,  hPadding: 12, hPaddingPill: 16, contentSpacing: 4, faceSpread: 1   },
    xxs: { padding: 4, gap: 4, containerRadius: 12, faceHeight: 32, faceRadius: 8,  hPadding: 12, hPaddingPill: 12, contentSpacing: 4, faceSpread: 0.8 },
  },
  color: {
    containerBg:        'rgba(7,7,7,0.04)',
    containerBorder:    '#f2f2f2',
    containerShadow:    '0px 1px 2px 0px rgba(0,0,0,0.031), 0px 0px 6px 0px rgba(0,0,0,0.020)',
    activeFaceBg:       '#ffffff',
    activeText:         '#2a2a2a',
    inactiveText:       '#6d6d6d',
    inactiveTextHover:  '#2a2a2a',
    disabledText:       '#cbcbcb',
    focusRing:          'rgba(7,7,7,0.2)',
    /** Skeuomorphic shadow stack — relies on --gtb-face-spread CSS var supplied by the scale class. */
    activeShadow:       'inset 0 1px 2px rgba(255,255,255,0.122), 0 0 0 var(--gtb-face-spread,1.5px) #f2f2f2, 0 1.5px 3px rgba(7,7,7,0.078), 0 4px 4px rgba(7,7,7,0.059), 0 12px 6px rgba(7,7,7,0.039), 0 16px 8px rgba(7,7,7,0.020)',
  },
  typography: {
    fontFamily: fontFamily.primary,
    fontWeight: fontWeight.semiBold,
    fontSize:   15, // Figma Button/Typography/Font Size
    lineHeight: 1.5,
  },
  border: {
    width: 1,
  },
} as const;

export const editorTokens = {
  toolbar: {
    height: 64,
    padding: { x: 8, y: 8, gap: 8 },
    radius: { default: 16, pill: 9999 },
    divider: { width: 1, height: 40 },
  },
  control: {
    height: 40,
    paddingX: 16,
    radius: 12,
    iconButtonSize: 40,
    iconSize: 16,
  },
  canvas: {
    minHeight: 336,
    radius: 16,
    padding: 24,
  },
  typography: {
    toolbarLabel: {
      size: 14,
      weight: 500,
      lineHeight: 1.5,
    },
  },
  color: {
    surface: {
      base: '#ffffff',
      subtle: '#f2f2f2',
    },
    border: {
      default: '#e1e1e1',
      soft: '#cbcbcb',
    },
    content: {
      primary: '#2a2a2a',
      secondary: '#6d6d6d',
      onSolid: '#ffffff',
    },
  },
  shadow: {
    soft: shadow.editorSoft,
    subtle: shadow.editorSubtle,
    hover: shadow.editorHover,
    heavy: shadow.editorHeavy,
  },
} as const;

// ─── Named CSS custom property helpers (mirrors .figma variable names) ───────

export const cssVarMap = {
  '--orvain-color-brand-primary-600':   colorBrandPrimary[600],
  '--orvain-color-brand-primary-700':   colorBrandPrimary[700],
  '--orvain-color-brand-primary-900':   colorBrandPrimary[900],
  '--orvain-color-neutral-surface-dark': colorSurface.dark,
  '--orvain-color-neutral-content-on-solid': colorContent.onSolid,
  '--orvain-color-neutral-800':          colorNeutral[800],
  '--orvain-color-neutral-900':          colorNeutral[900],
  '--orvain-color-neutral-1000':         colorNeutral[1000],
  '--orvain-color-success-500':          colorSuccess[500],
  '--orvain-color-success-700':          colorSuccess[700],
  '--orvain-color-success-100':          colorSuccess[100],
  '--orvain-color-warning-500':          colorWarning[500],
  '--orvain-color-warning-700':          colorWarning[700],
  '--orvain-color-warning-100':          colorWarning[100],
  '--orvain-color-error-500':            colorError[500],
  '--orvain-color-error-700':            colorError[700],
  '--orvain-color-error-100':            colorError[100],
  '--orvain-font-family-primary':        fontFamily.primary,
  '--orvain-font-weight-semibold':       fontWeight.semiBold,
  '--orvain-font-size-md':               `${fontSize.md}px`,
  '--orvain-spacing-2':                  `${spacing[2]}px`,
  '--orvain-spacing-8':                  `${spacing[8]}px`,
  '--orvain-spacing-15':                 `${spacing[15]}px`,
  '--orvain-border-radius-xl':           `${borderRadius.xl}px`,
  '--orvain-border-radius-full':         `${borderRadius.full}px`,
} as const;

export type CssVarKey = keyof typeof cssVarMap;

// ─── Input / Form tokens ──────────────────────────────────────────────────────

export const inputTokens = {
  height: { sm: 40, md: 48, lg: 56 },
  padding: { x: 16, y: 12, icon: 12 },
  radius:    borderRadius.lg,    // 12px
  fontSize:  fontSize.md,        // 16px
  lineHeight: 1.5,
  iconSize:  20,
  borderWidth: 1,
  textArea: {
    /** Figma 376 fixed width on the variant captured (4865:11865). */
    width: 376,
    /** Figma InputField Container fixed height (120). */
    height: 120,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Figma --lg (24) — radius applied to the field when pill=Yes. */
    radiusPill: 24,
    /** Figma TextField/Border. */
    borderWidth: 1,
    padding: {
      /** Figma TextField/Left Padding-Field (18) + 1px border = 19. */
      left:            19,
      /** Figma TextField/Right Padding-Field (12) + 1px border = 13. */
      right:           13,
      /** Figma py applied to the inner content column. */
      y:               19,
      /** Figma TextField/Pill Padding (22) + 1px border = 23 when pill=Yes. */
      leftPill:        23,
      /** Figma Read Only / Disabled field has no border, so padding collapses to 18px. */
      borderless:      18,
      /** Figma TextField/Content Spacing-Field — gap between textarea and count row. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers — header / field / footer. */
      betweenSections: spacing[1], // 4px
    },
    /** Figma "Count" row — character counter + resize-handle glyph. */
    counter: {
      /** Figma TypeScale/Overline-sm. */
      fontSize:      10,
      lineHeight:    1.5,
      letterSpacing: 0.15,
      /** Figma Resize glyph size. */
      iconSize:      12,
      /** Figma gap between count number and resize glyph. */
      gap:           6,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:     spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
      /** Figma info icon size in the header row. */
      iconSize: 16,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer — gap between footer items. */
      gap: 6,
      /** Figma Footer info+alert glyph size. */
      iconSize: 16,
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    /** Figma TextField Effects/Focused Rings — 2px white gap + 4px focus halo. */
    fieldShadowFocused:
      '0 0 0 2px #ffffff, 0 0 0 4px rgba(7,7,7,0.2)',
    typography: {
      /** Header title + textarea text (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  /**
   * Tokens for "Text Area [2.0]" (Figma node 4868:29476) — chat-style
   * input bar. Composition is a horizontal row: optional left action,
   * pill input field (auto-grows in Typing+Long), optional right main
   * action (send), with up to two in-field 40×40 buttons.
   */
  textArea2: {
    /** Figma container fixed width on every variant. */
    width: 358,
    /** Figma TextField/Content Spacing-Field — gap between row items. */
    rowGap: spacing[2], // 8px
    field: {
      /** Figma TextField/FixedHeight-Field — single-line min height. */
      minHeight: 48,
      /** Figma --lg — pill rounding (half of 48). */
      radius: 24,
      /** Figma TextField/Border. */
      borderWidth: 1,
      /** Figma TextField/Pill Padding (when no in-field button). */
      padPill: 19,
      /** Figma TextField/External Padding (when an in-field 40px button is present). */
      padExternal: 5,
      /** Figma TextField/Content Spacing-Field — gap inside the field row. */
      innerGap: spacing[2], // 8px
      /** Cap on auto-grow rows for "Typing + Long" before scrolling. */
      maxRows: 5,
    },
    button: {
      /** Outer (separate) action button — 48×48. */
      outer: 48,
      /** In-field action button — 40×40 (max-h/w 40 with aspect-1). */
      inner: 40,
      /** In-field action button radius (Button/Radius/Radius-Box). */
      innerRadius: 12,
      /** Outer button radius (Button/Radius/Radius-Pill — fully round). */
      outerRadius: 256,
      /** Skeuomorphic outer ring spread (Button/Scale-Primary+Secondary/Effect-Spread). */
      ringSpread: 1.5,
      /** Default icon size used inside the 48px / 40px buttons. */
      iconSize: 28,
    },
    /** Field background — uses Neutrals/Overlays/Light x3 for the muted "empty" look. */
    fieldBg: 'rgba(7,7,7,0.02)',
    /** Field background when "shadow=Yes" + Default — solid white over the drop shadow. */
    fieldBgShadow: 'rgba(7,7,7,0.02)',
    /**
     * Field shadow stops (Text Area Shadow/Md - Default) used when shadow=Yes.
     * 1) flat 1px ring matching the border + 2) soft drop.
     */
    fieldShadowDefault:
      '0 0 0 1px #e1e1e1, 0 2px 4px rgba(0,0,0,0.04)',
    /** Active/typing variant of the shadow — subtle 1px ring + slightly stronger drop. */
    fieldShadowActive:
      '0 0 0 1px #f2f2f2, 0 2px 4px rgba(7,7,7,0.06)',
    /** Focused additive ring — appended to the default stack, never replaces it. */
    fieldShadowFocusedExtra:
      '0 0 0 2px #ffffff, 0 0 0 6px rgba(7,7,7,0.2)',
    typography: {
      /** Placeholder + typed text (Label/Medium Regular). */
      input: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
    },
  },
  checkbox: {
    size: 20,
    inset: 2, // Figma 10% inset from 20px hit area
    radius: borderRadius.sm,
    markWidth: 12,
    markHeight: 10,
  },
  checkboxLabel: {
    maxWidth: 300,                                       // Figma frame width
    gap: {
      checkboxToText: spacing[2], // 8px — Figma --xs (gap Checkbox ↔ content column)
      textItems: spacing[1],      // 4px — Figma --xxs (gap title/description/link)
    },
    typography: {
      label: {
        size: fontSize.sm, // 14px — Figma TypeScale/Label-md-Medium/Size
        lineHeight: 1.4,
        weight: fontWeight.medium,
        letterSpacing: -0.21,
      },
      subLabel: {
        size: fontSize.sm, // 14px — Figma TypeScale/Label-md-Regular/Size
        lineHeight: 1.4,
        weight: fontWeight.regular,
        letterSpacing: -0.154,
      },
      description: {
        size: fontSize.sm, // 14px — Figma TypeScale/Body-sm/Size
        lineHeight: 1.4,
        weight: fontWeight.regular,
        letterSpacing: -0.084,
      },
      linkLabel: {
        size: fontSize.xs, // 12px — Figma Button/Typography/Font Size
        lineHeight: 1.5,
        weight: fontWeight.semibold,
      },
    },
    badge: {
      height: 20,                       // Figma 01/Height (small badge)
      paddingX: spacing[2],             // 8px — Figma 01/Equal Padding Pill
      radius: 256,                      // Figma --pill
      fontSize: 10,                     // Figma 01/Font Size (small badge text)
      fontWeight: fontWeight.medium,    // Figma Font Weight/Medium
      lineHeight: 12,                   // Figma leading-[12px]
      letterSpacing: 0.28,              // Figma tracking-[0.28px]
    },
    link: {
      padding: spacing[1], // 4px — Figma p-[xxs]
      radius: 8,           // Figma --xs-8 (rounded-[8px])
      gap: spacing[1],     // 4px — Figma Button/Scale-Tetiary/Content Spacing
    },
  },
  radio: {
    size: 20,
    inset: 2, // Figma 10% inset from 20px hit area
    borderWidth: 1.5,
    dotSize: 8,
  },
  radioLabel: {
    maxWidth: 300,                                       // Figma frame width
    gap: {
      radioToText: spacing[2], // 8px — Figma --xs (gap Radio ↔ content column)
      textItems: spacing[1],   // 4px — Figma --xxs (gap title/description/link)
    },
    typography: {
      label: {
        size: fontSize.sm, // 14px — Figma TypeScale/Label-md-Medium/Size
        lineHeight: 1.4,
        weight: fontWeight.medium,
        letterSpacing: -0.21,
      },
      subLabel: {
        size: fontSize.sm, // 14px — Figma TypeScale/Label-md-Regular/Size
        lineHeight: 1.4,
        weight: fontWeight.regular,
        letterSpacing: -0.154,
      },
      description: {
        size: fontSize.sm, // 14px — Figma TypeScale/Body-sm/Size
        lineHeight: 1.4,
        weight: fontWeight.regular,
        letterSpacing: -0.084,
      },
      linkLabel: {
        size: fontSize.xs, // 12px — Figma Button/Typography/Font Size
        lineHeight: 1.5,
        weight: fontWeight.semibold,
      },
    },
    badge: {
      height: 20,                       // Figma 01/Height (small badge)
      paddingX: spacing[2],             // 8px — Figma 01/Equal Padding Pill
      radius: 256,                      // Figma --pill
      fontSize: 10,                     // Figma 01/Font Size (small badge text)
      fontWeight: fontWeight.medium,    // Figma Font Weight/Medium
      lineHeight: 12,                   // Figma leading-[12px]
      letterSpacing: 0.28,              // Figma tracking-[0.28px]
    },
    link: {
      padding: spacing[1], // 4px — Figma p-[xxs]
      radius: 8,           // Figma --xs-8 (rounded-[8px])
      gap: spacing[1],     // 4px — Figma Button/Scale-Tetiary/Content Spacing
    },
  },
  toggle: {
    trackWidth: 44,
    trackWidthSm: 37,
    trackWidthXs: 29,
    trackHeight: 24,
    trackHeightSm: 20,
    trackHeightXs: 16,
    thumbSize: 18,
    thumbSizeSm: 14,
    thumbSizeXs: 10,
    thumbOffset: 3,
    colors: {
      trackOff: '#f2f2f2',
      trackCheckedDark: '#2a2a2a',
      trackCheckedBrand: '#005cf8',
      thumb: '#ffffff',
      thumbDisabled: '#f2f2f2',
    },
  },
  toggleLabel: {
    maxWidth: 300,
    gap: {
      toggleToText: spacing[2], // 8px
      textItems: spacing[1], // 4px
    },
    badge: {
      height: 20,
      paddingX: spacing[2], // 8px
      radius: 256,
    },
    typography: {
      label: {
        size: fontSize.lg, // 18px
        lineHeight: 1.3,
        weight: fontWeight.medium,
        letterSpacing: 0,
      },
      subLabel: {
        size: fontSize.sm, // 14px
        lineHeight: 1.4,
        weight: fontWeight.regular,
        letterSpacing: -0.154,
      },
    },
    colors: {
      label: '#2a2a2a',
      subLabel: '#6d6d6d',
      description: '#6d6d6d',
      link: '#2a2a2a',
      labelDisabled: '#cbcbcb',
      trackOff: '#f2f2f2',
      trackCheckedDark: '#2a2a2a',
      trackCheckedBrand: '#005cf8',
    },
  },
  toggleCard: {
    sizes: {
      horizontalWidth: 544,
      verticalWidth: 310,
      leadingSize: 40,
      actionHeight: 40,
    },
    surface: {
      radius: 12,
      padding: 17,
      borderColor: '#f2f2f2',
      activeOutline: '#005cf8',
      shadow: '0px 2px 4px rgba(7,7,7,0.06)',
    },
  },
  rangeSlider: {
    width: 320,
    height: 38,
    gap: spacing[1], // 4px
    labelGap: spacing[0.5], // 2px
    slider: {
      height: 16,
      trackHeight: 6,
      thumbSize: 16,
      thumbInnerSize: 6,
    },
    tooltip: {
      paddingX: 6,
      paddingY: 2,
      radius: borderRadius.sm, // 4px
      tailWidth: 8,
      tailHeight: 4,
    },
    typography: {
      label: {
        size: fontSize.xs, // 12px
        lineHeight: lineHeight.normal,
        weight: fontWeight.medium,
      },
      subLabel: {
        size: fontSize.xs, // 12px
        lineHeight: lineHeight.normal,
        weight: fontWeight.regular,
      },
    },
  },
  datePicker: {
    panel: {
      width: 368,
      radius: borderRadius['2xl'], // 24px
      padding: 20,
      gap: spacing[2], // 8px
    },
    dayCell: {
      size: 40,
      radius: borderRadius.md, // 8px
      markerSize: 3,
    },
    selector: {
      buttonSize: 32,
      height: 44,
    },
    footer: {
      height: 44,
      radius: borderRadius.lg, // 12px
    },
    periodRange: {
      width: 168,
      height: 36,
    },
  },
  timePicker: {
    fieldItem: {
      width: 160,
      height: 44,
      radius: borderRadius.lg, // 12px
      padding: 12,
    },
    panel: {
      width: 368,
      radius: borderRadius.md, // 8px
      padding: 25,
    },
    stepper: {
      itemSize: 64,
      itemRadius: borderRadius.lg, // 12px
      arrowButtonHeight: 42,
    },
    card: {
      width: 452,
      radius: borderRadius['2xl'], // 24px
      padding: 25,
    },
    stringCard: {
      width: 350,
      height: 600,
      radius: borderRadius.xl, // 16px
    },
  },
  multiPurposeField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36737). */
    width: 376,
    padding: {
      /** Figma TextField/Left Padding-Field. */
      left:            19,
      /** Figma TextField/Right Padding-Field. */
      right:           13,
      /** Figma py applied to the inner content row. */
      y:               13,
      /** Figma TextField/Content Spacing-Field. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers. */
      betweenSections: spacing[1], // 4px
    },
    icon: {
      /** Figma left "Profile Icon" size. */
      left:   20,
      /** Figma right "Flat Arrow Set" size. */
      right:  18,
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    verifyFlat: {
      /** Flat verify button (shadow=No). */
      height:    40,
      radius:    borderRadius.md, // 8px
      paddingX:  spacing[3], // 12px
      fontSize:  fontSize.xs, // 12px
      lineHeight: lineHeight.normal,
    },
    verifySkeuomorphic: {
      /** Skeuomorphic verify button (shadow=Yes). */
      height:     40,
      radius:     borderRadius.lg, // 12px (--sm in Figma)
      paddingX:   spacing[4], // 16px (--md in Figma)
      fontSize:   fontSize.md, // 16px (Button/Typography/Font Size)
      lineHeight: 1.5,
      ringWidth:  2, // Button/Scale-Primary+Secondary/Effect-Spread
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    /** Figma Skeuomorphic Button Effects/Neutral - Default — composed in CSS as
     *  inset-highlight + 2px ring + 4-stop drop stack (drops only). */
    verifyShadowDrops:
      '0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    verifyShadowHighlight: 'inset 0 1px 2px rgba(255,255,255,0.12)',
    typography: {
      /** Header title (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  phoneNumberField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36555). */
    width: 376,
    padding: {
      /** Figma TextField/Inner Padding for Drop downs — left padding when the
       *  field starts with a dropdown (country selector) instead of an icon. */
      left:            12,
      /** Figma TextField/Right Padding-Field. */
      right:           12,
      /** Figma py applied to the inner content row. */
      y:               13,
      /** Figma TextField/Content Spacing-Field. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers. */
      betweenSections: spacing[1], // 4px
    },
    countrySelector: {
      /** Trigger button height (fits inside the 60px field with 13px py). */
      height:    34,
      /** Trigger button radius (xs). */
      radius:    borderRadius.sm, // 4px
      /** Inline padding inside the trigger button. */
      paddingX:  spacing[1], // 4px
      /** Gap between flag, dial code, and chevron. */
      gap:       spacing[1], // 4px
      /** Flag glyph diameter. */
      flagSize:  20,
      /** Trigger chevron glyph size. */
      chevronSize: 16,
    },
    icon: {
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    verifyFlat: {
      /** Flat verify button (shadow=No). */
      height:    40,
      radius:    borderRadius.md, // 8px
      paddingX:  spacing[3], // 12px
      fontSize:  fontSize.xs, // 12px
      lineHeight: lineHeight.normal,
    },
    verifySkeuomorphic: {
      /** Skeuomorphic verify button (shadow=Yes). */
      height:     40,
      radius:     borderRadius.lg, // 12px (--sm in Figma)
      paddingX:   spacing[4], // 16px (--md in Figma)
      fontSize:   fontSize.md, // 16px (Button/Typography/Font Size)
      lineHeight: 1.5,
      ringWidth:  2, // Button/Scale-Primary+Secondary/Effect-Spread
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    /** Figma Skeuomorphic Button Effects/Neutral - Default — drop stack. */
    verifyShadowDrops:
      '0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    verifyShadowHighlight: 'inset 0 1px 2px rgba(255,255,255,0.12)',
    typography: {
      /** Header title + dial code (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  passwordField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36667). */
    width: 376,
    padding: {
      /** Figma TextField/Left Padding-Field. */
      left:            19,
      /** Figma TextField/Right Padding-Field. */
      right:           13,
      /** Figma py applied to the inner content row. */
      y:               13,
      /** Figma TextField/Content Spacing-Field. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers. */
      betweenSections: spacing[1], // 4px
    },
    icon: {
      /** Figma TextField/Icon Scale — left lock + right eye toggle. */
      left:   20,
      right:  20,
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    /** Visibility-toggle button hit area (square around the eye glyph). */
    toggle: {
      size:   34,
      radius: borderRadius.sm, // 4px
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    typography: {
      /** Header title (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  currencyField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36744). */
    width: 376,
    padding: {
      /** Figma TextField/Inner Padding for Drop downs — left padding for the
       *  amount column (currency symbol + input). */
      left:            12,
      /** Figma TextField/Right Padding-Field — padding before the trailing
       *  currency selector. */
      right:           12,
      /** Figma py applied to the inner content row. */
      y:               13,
      /** Figma TextField/Content Spacing-Field. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers. */
      betweenSections: spacing[1], // 4px
    },
    currencySelector: {
      /** Trigger button height (fits inside the 60px field with 13px py). */
      height:    34,
      /** Trigger button radius (xs). */
      radius:    borderRadius.sm, // 4px
      /** Inline padding inside the trigger button. */
      paddingX:  spacing[1], // 4px
      /** Gap between flag, code, and chevron. */
      gap:       spacing[1], // 4px
      /** Flag glyph diameter. */
      flagSize:  20,
      /** Trigger chevron glyph size. */
      chevronSize: 16,
    },
    divider: {
      /** Vertical separator between the field column and the currency
       *  selector — height = field minus py*2, width = TextField/Border. */
      width:  1,
      height: 34,
    },
    icon: {
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    verifyFlat: {
      /** Flat verify button (shadow=No). */
      height:    40,
      radius:    borderRadius.md, // 8px
      paddingX:  spacing[3], // 12px
      fontSize:  fontSize.xs, // 12px
      lineHeight: lineHeight.normal,
    },
    verifySkeuomorphic: {
      /** Skeuomorphic verify button (shadow=Yes). */
      height:     40,
      radius:     borderRadius.lg, // 12px (--sm in Figma)
      paddingX:   spacing[4], // 16px (--md in Figma)
      fontSize:   fontSize.md, // 16px (Button/Typography/Font Size)
      lineHeight: 1.5,
      ringWidth:  2, // Button/Scale-Primary+Secondary/Effect-Spread
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    /** Figma Skeuomorphic Button Effects/Neutral - Default — drop stack. */
    verifyShadowDrops:
      '0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    verifyShadowHighlight: 'inset 0 1px 2px rgba(255,255,255,0.12)',
    typography: {
      /** Header title + currency code + amount input (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  searchField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36478). */
    width: 376,
    padding: {
      /** Figma TextField/Left Padding-Field. */
      left:            18,
      /** Figma TextField/Right Padding-Field. */
      right:           12,
      /** Figma py applied to the inner content row. */
      y:               13,
      /** Figma TextField/Content Spacing-Field. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers. */
      betweenSections: spacing[1], // 4px
    },
    /** Figma TextField/Icon Scale — leading search glyph. */
    leftIcon: 20,
    icon: {
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    actionButton: {
      /** Figma Button/Scale-Primary+Secondary/Fixed Height — square trailing button
       *  rendered inside the field (sliders / filter icon). */
      size:        32,
      /** Figma TextField/Radius Default for this trailing button. */
      radius:      borderRadius.md, // 8px
      /** Figma right-side icon (filter-horizontal) — drawn at 20px square. */
      iconSize:    20,
      /** Figma Button/Scale-Primary+Secondary/Effect-Spread — 0.8px ring used
       *  in the flat (shadow=No) state. */
      ringWidthFlat:        0.8,
      /** Skeuomorphic ring width when shadow=Yes (matches sibling fields). */
      ringWidthSkeuomorphic: 2,
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    /** Figma Skeuomorphic Button Effects/Neutral - Secondary - Default — drop stack. */
    actionShadowDrops:
      '0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    actionShadowHighlight: 'inset 0 1px 2px rgba(255,255,255,0.6)',
    typography: {
      /** Header title + input (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  shareLinkField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36711). */
    width: 376,
    padding: {
      /** Figma TextField/Left Padding-Field — left padding for the link icon. */
      left:            18,
      /** Figma TextField/Right Padding-Field — padding before the copy button. */
      right:           12,
      /** Figma py applied to the inner content row. */
      y:               13,
      /** Figma TextField/Content Spacing-Field. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers. */
      betweenSections: spacing[1], // 4px
    },
    /** Figma TextField/Icon Scale — leading link glyph. */
    leftIcon: 20,
    icon: {
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    copyFlat: {
      /** Flat copy button (shadow=No) — square, icon-only. */
      size:      40,
      radius:    borderRadius.md, // 8px
      iconSize:  20,
    },
    copySkeuomorphic: {
      /** Skeuomorphic copy button (shadow=Yes) — square, icon-only. */
      size:      40,
      radius:    borderRadius.lg, // 12px (--sm in Figma)
      iconSize:  20,
      ringWidth: 2, // Button/Scale-Primary+Secondary/Effect-Spread
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    /** Figma Skeuomorphic Button Effects/Neutral - Default — drop stack. */
    copyShadowDrops:
      '0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    copyShadowHighlight: 'inset 0 1px 2px rgba(255,255,255,0.12)',
    typography: {
      /** Header title + URL input (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  cardPaymentField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36550). */
    width: 376,
    padding: {
      /** Figma TextField/Left Padding-Field. */
      left:            19,
      /** Figma TextField/Right Padding-Field. */
      right:           13,
      /** Figma py applied to the inner content row. */
      y:               13,
      /** Figma TextField/Content Spacing-Field. */
      gap:             spacing[2], // 8px
      /** Figma TextField/Space Between Containers. */
      betweenSections: spacing[1], // 4px
    },
    cardProvider: {
      /** Figma Card Providers badge — width. */
      width:  37.333,
      /** Figma Card Providers badge — height. */
      height: 28,
      /** Figma Card Providers badge — corner radius. */
      radius: borderRadius.sm, // 4px
    },
    icon: {
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    infoButton: {
      /** Figma Button/Scale-Tetiary/Fixed Height Icon Only — square, icon-only. */
      size:      42,
      /** Figma Button/Radius/Radius-Box. */
      radius:    borderRadius.xl, // 16px
      /** Figma Skeuomorphic Button Tertiary/Neutral icon size at this scale. */
      iconSize:  24,
      /** Figma Button/Scale-Primary+Secondary/Effect-Spread — focus ring stop. */
      focusRing: 2,
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    typography: {
      /** Header title + input (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  webLinkField: {
    /** Figma TextField/FixedHeight-Field. */
    height: 60,
    /** Figma TextField/Radius Default. */
    radius: borderRadius.xl, // 16px
    /** Pill border-radius. */
    radiusPill: 9999,
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma 376 fixed width on the variant captured (4853:36546). */
    width: 376,
    /** Outer trough padding — leaves the "https://" prefix peeking on the left,
     *  inner field flush to top/right/bottom (only the 1px border shows). */
    trough: {
      paddingLeft: 5,
      paddingRight: 1,
      paddingY:     1,
      /** Figma TextField/Content Spacing-Field — gap between prefix and inner. */
      gap:          spacing[2], // 8px
      /** Figma TextField/Space Between Containers — header/field/footer. */
      betweenSections: spacing[1], // 4px
    },
    /** Prefix section ("https://") — padding inside the left dropdown-style slot. */
    prefix: {
      paddingLeft:  10,
      paddingRight: 6,
      paddingY:     10,
    },
    /** Inner right "InputField Container" — white background, own border, rounded
     *  only on the right (square edge against the prefix). */
    inner: {
      /** Figma TextField/Inner Padding for Drop downs (renders as 13). */
      paddingLeft:  13,
      /** Figma TextField/Right Padding-Field. */
      paddingRight: 13,
      paddingY:     13,
      /** Figma TextField/Content Spacing-Footer — gap between label and button. */
      gap:          6,
    },
    icon: {
      /** Figma Footer/Header info+alert glyph size. */
      footer: 16,
    },
    header: {
      /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
      gap:   spacing[1], // 4px
      /** Figma --xxs (4) — gap between title items inside the row. */
      itemGap: 4,
    },
    footer: {
      /** Figma TextField/Content Spacing-Footer. */
      gap: 6,
    },
    verifyFlat: {
      /** Flat verify button (shadow=No). */
      height:    40,
      radius:    borderRadius.md, // 8px
      paddingX:  spacing[3], // 12px
      fontSize:  fontSize.xs, // 12px
      lineHeight: lineHeight.normal,
    },
    verifySkeuomorphic: {
      /** Skeuomorphic verify button (shadow=Yes). */
      height:     40,
      radius:     borderRadius.lg, // 12px (--sm in Figma)
      paddingX:   spacing[4], // 16px (--md in Figma)
      fontSize:   fontSize.md, // 16px (Button/Typography/Font Size)
      lineHeight: 1.5,
      ringWidth:  2, // Button/Scale-Primary+Secondary/Effect-Spread
    },
    /** Figma TextField Effects/xs — drop shadow on the field when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0,0,0,0.04)',
    /** Figma Skeuomorphic Button Effects/Neutral - Default — drop stack. */
    verifyShadowDrops:
      '0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    verifyShadowHighlight: 'inset 0 1px 2px rgba(255,255,255,0.12)',
    typography: {
      /** Header title, prefix, input (Label/Medium Medium). */
      labelMd:    { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.21 },
      /** "(Optional)" suffix (Label/Medium Regular). */
      labelMdReg: { size: fontSize.sm, lineHeight: 1.4, letterSpacing: -0.154 },
      /** Header hint + footer text (Label/Small Regular / Help Text/Footnote). */
      labelSm:    { size: fontSize.xs, lineHeight: 1.5, letterSpacing: 0 },
    },
  },
  fileUpload: {
    container: {
      radius: borderRadius['2xl'],
      paddingX: spacing[5],
      paddingY: spacing[4],
    },
    uploadingItem: {
      height: 100,
      radius: borderRadius.lg,
    },
    dropzone: {
      radius: borderRadius.xl,
      minHeight: 120,
    },
    progress: {
      trackHeight: 6,
    },
    icon: {
      buttonRound: 48,
      buttonGhost: 28,
      filePreview: 60,
    },
    colors: {
      borderSubtle: '#f2f2f2',
      borderDefault: '#e1e1e1',
      contentPrimary: '#2a2a2a',
      contentSecondary: '#6d6d6d',
      contentMuted: '#8f8f8f',
      overlaySoft: 'rgba(7,7,7,0.08)',
      overlayLight: 'rgba(7,7,7,0.04)',
      xlsGreen: '#0f7d56',
    },
  },
} as const;

export const inputColors = {
  border: {
    default:  '#ced4da', // neutral/400
    hover:    '#adb5bd', // neutral/500
    focus:    '#005cf8', // brand/600
    error:    '#e03131', // error/500
    disabled: '#e9ecef', // neutral/200
  },
  bg: {
    default:  '#ffffff',
    filled:   '#f8f9fa', // neutral/50
    disabled: '#f1f3f5', // neutral/100
  },
  label:       '#1a1a1a', // content/primary
  hint:        '#868e96', // neutral/600
  errorMsg:    '#e03131', // error/500
  placeholder: '#adb5bd', // neutral/500
  text:        '#1a1a1a', // content/primary
  icon:        '#868e96', // neutral/600
  iconActive:  '#005cf8', // brand/600
  multiPurposeField: {
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorSubtle:      '#f34261', // Figma error/content/subtle
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    iconDefault:      '#2a2a2a', // Figma neutrals/content/primary (icons)
    verifyBackground: '#2a2a2a', // Figma neutrals/surface/dark
    verifyBackgroundHover: '#4c4c4c', // matches Skeuomorphic Buttons hover
    verifyBackgroundPressed: '#070707', // matches Skeuomorphic Buttons pressed
    verifyRing:       '#070707', // Figma neutrals/border/strong (skeuo ring)
    verifyText:       '#ffffff', // Figma neutrals/content/on-solid
    verifyFocusHalo:  'rgba(7,7,7,0.2)', // matches SkeuomorphicButton focus halo
  },
  phoneNumberField: {
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorSubtle:      '#f34261', // Figma error/content/subtle
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    inputText:        '#2a2a2a', // Figma neutrals/content/primary
    dialCode:         '#2a2a2a', // Figma neutrals/content/primary
    chevron:          '#2a2a2a', // Figma neutrals/content/primary
    countryHover:     'rgba(7,7,7,0.04)', // subtle hover wash on country trigger
    verifyBackground: '#2a2a2a', // Figma neutrals/surface/dark
    verifyBackgroundHover: '#4c4c4c', // matches Skeuomorphic Buttons hover
    verifyBackgroundPressed: '#070707', // matches Skeuomorphic Buttons pressed
    verifyRing:       '#070707', // Figma neutrals/border/strong (skeuo ring)
    verifyText:       '#ffffff', // Figma neutrals/content/on-solid
    verifyFocusHalo:  'rgba(7,7,7,0.2)', // matches SkeuomorphicButton focus halo
    /** Default flag glyph fills (US flag — circular, simplified). */
    flagUsRed:        '#bd3d44',
    flagUsWhite:      '#ffffff',
    flagUsBlue:       '#192f5d',
  },
  passwordField: {
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorSubtle:      '#f34261', // Figma error/content/subtle
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    inputText:        '#2a2a2a', // Figma neutrals/content/primary
    /** Lock glyph — muted when the field is empty/idle (matches Figma). */
    lockIcon:         '#8f8f8f', // Figma neutrals/content/muted
    /** Eye/eye-off toggle glyph — primary so it reads as interactive. */
    toggleIcon:       '#2a2a2a', // Figma neutrals/content/primary
    /** Subtle wash on the visibility toggle when hovered. */
    toggleHover:      'rgba(7,7,7,0.04)',
    /** Disabled flat lock-out colors. */
    disabledFieldBg:  '#f2f2f2', // Figma neutrals/surface/disabled
    disabledContent:  '#cbcbcb', // Figma neutrals/content/faint
  },
  textArea: {
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    inputText:        '#2a2a2a', // Figma neutrals/content/primary
    /** Counter + resize-handle glyph color (Count row). */
    counter:          '#8f8f8f', // Figma neutrals/content/muted
    /** Hover wash applied to the field — Neutrals/Overlays/Light x2. */
    hoverBackground:  'rgba(7,7,7,0.04)',
    /** Active/Typing wash applied to the field — Neutrals/Overlays/Light x3. */
    activeBackground: 'rgba(7,7,7,0.02)',
    /** Strong border used in active / typing / focused states. */
    focusBorder:      '#070707', // Figma neutrals/border/strong
    /** Read-only flat surface — no border, surface/default. */
    readOnlyFieldBg:  '#fcfcfc', // Figma neutrals/surface/default
    /** Disabled flat lock-out colors. */
    disabledFieldBg:  '#f2f2f2', // Figma neutrals/surface/disabled
    disabledContent:  '#cbcbcb', // Figma neutrals/content/faint
  },
  currencyField: {
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorSubtle:      '#f34261', // Figma error/content/subtle
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    inputText:        '#2a2a2a', // Figma neutrals/content/primary
    currencySymbol:   '#2a2a2a', // Figma neutrals/content/primary
    currencyCode:     '#2a2a2a', // Figma neutrals/content/primary
    chevron:          '#2a2a2a', // Figma neutrals/content/primary
    selectorHover:    'rgba(7,7,7,0.04)', // subtle hover wash on selector trigger
    divider:          '#e1e1e1', // Figma neutrals/border/default
    verifyBackground: '#2a2a2a', // Figma neutrals/surface/dark
    verifyBackgroundHover: '#4c4c4c', // matches Skeuomorphic Buttons hover
    verifyBackgroundPressed: '#070707', // matches Skeuomorphic Buttons pressed
    verifyRing:       '#070707', // Figma neutrals/border/strong (skeuo ring)
    verifyText:       '#ffffff', // Figma neutrals/content/on-solid
    verifyFocusHalo:  'rgba(7,7,7,0.2)', // matches SkeuomorphicButton focus halo
    /** Default flag glyph fills (US flag — circular, simplified). */
    flagUsRed:        '#bd3d44',
    flagUsWhite:      '#ffffff',
    flagUsBlue:       '#192f5d',
  },
  shareLinkField: {
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorSubtle:      '#f34261', // Figma error/content/subtle
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    inputText:        '#2a2a2a', // Figma neutrals/content/primary
    /** Leading link glyph — muted when the field is empty/idle (matches PasswordField lock). */
    linkIcon:         '#8f8f8f', // Figma neutrals/content/muted
    copyBackground:        '#2a2a2a', // Figma neutrals/surface/dark
    copyBackgroundHover:   '#4c4c4c', // matches Skeuomorphic Buttons hover
    copyBackgroundPressed: '#070707', // matches Skeuomorphic Buttons pressed
    copyRing:              '#070707', // Figma neutrals/border/strong (skeuo ring)
    copyIcon:              '#ffffff', // Figma neutrals/content/on-solid
    copyFocusHalo:         'rgba(7,7,7,0.2)', // matches SkeuomorphicButton focus halo
    /** Disabled flat lock-out colors. */
    disabledFieldBg:  '#f2f2f2', // Figma neutrals/surface/disabled
    disabledContent:  '#cbcbcb', // Figma neutrals/content/faint
  },
  cardPaymentField: {
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorSubtle:      '#f34261', // Figma error/content/subtle
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    inputText:        '#2a2a2a', // Figma neutrals/content/primary
    /** Card provider badge (Mastercard mark on a dark surface). */
    cardProviderBg:   '#2a2a2a', // Figma neutrals/surface/dark
    /** Mastercard wordmark colors (well-known brand). */
    mastercardRed:    '#eb001b',
    mastercardYellow: '#f79e1b',
    mastercardOrange: '#ff5f00',
    /** Info button (tertiary/neutral skeuomorphic): icon at rest = secondary,
     *  active (hover/pressed/focused) = primary, matching SkeuomorphicButton. */
    infoIcon:         '#6d6d6d', // Figma neutrals/content/secondary
    infoIconActive:   '#2a2a2a', // Figma neutrals/content/primary
    infoHover:        'rgba(7,7,7,0.06)',
    infoPressed:      'rgba(7,7,7,0.08)',
    infoFocusHalo:    'rgba(7,7,7,0.2)',
    /** Disabled flat lock-out colors. */
    disabledFieldBg:  '#f2f2f2', // Figma neutrals/surface/disabled
    disabledContent:  '#cbcbcb', // Figma neutrals/content/faint
  },
  webLinkField: {
    /** Outer trough — uses surface/disabled grey to read as a recessed slot. */
    troughBackground: '#f2f2f2', // Figma neutrals/surface/disabled
    troughBorder:     '#e1e1e1', // Figma neutrals/border/default
    /** Inner right inputfield container. */
    fieldBorder:      '#e1e1e1', // Figma neutrals/border/default
    fieldBackground:  '#ffffff', // Figma neutrals/surface/clear
    headerLabel:      '#2a2a2a', // Figma neutrals/content/primary
    secondaryText:    '#6d6d6d', // Figma neutrals/content/secondary
    mutedText:        '#8f8f8f', // Figma neutrals/content/muted
    error:            '#ec0d33', // Figma error/content/default
    errorSubtle:      '#f34261', // Figma error/content/subtle
    errorBorder:      '#ec0d33', // Figma error/border/default
    placeholder:      '#8f8f8f', // Figma neutrals/content/muted (placeholder)
    inputText:        '#2a2a2a', // Figma neutrals/content/primary
    /** "https://" prefix label — primary content color. */
    prefixText:       '#2a2a2a', // Figma neutrals/content/primary
    verifyBackground: '#2a2a2a', // Figma neutrals/surface/dark
    verifyBackgroundHover: '#4c4c4c', // matches Skeuomorphic Buttons hover
    verifyBackgroundPressed: '#070707', // matches Skeuomorphic Buttons pressed
    verifyRing:       '#070707', // Figma neutrals/border/strong (skeuo ring)
    verifyText:       '#ffffff', // Figma neutrals/content/on-solid
    verifyFocusHalo:  'rgba(7,7,7,0.2)', // matches SkeuomorphicButton focus halo
    /** Disabled flat lock-out colors. */
    disabledFieldBg:  '#f2f2f2', // Figma neutrals/surface/disabled
    disabledContent:  '#cbcbcb', // Figma neutrals/content/faint
  },
  checkboxLabel: {
    label: '#2a2a2a',           // Figma neutrals/content/primary
    subLabel: '#6d6d6d',        // Figma neutrals/content/secondary
    description: '#6d6d6d',     // Figma neutrals/content/secondary — Body/Small text
    link: '#6d6d6d',            // Figma neutrals/content/secondary — Link Label resting
    linkHover: '#2a2a2a',       // Matches LinkButton neutral hover
    linkFocusRing: 'rgba(7,7,7,0.2)', // Matches LinkButton neutral focus ring
    disabled: '#cbcbcb',        // Figma neutrals/content/disabled
    badgeBackground: '#cedfff', // Figma brand/surface/clear
    badgeText: '#005cf8',       // Figma brand/content/default
  },
  radioLabel: {
    label: '#2a2a2a',           // Figma neutrals/content/primary
    subLabel: '#6d6d6d',        // Figma neutrals/content/secondary
    description: '#6d6d6d',     // Figma neutrals/content/secondary — Body/Small text
    link: '#6d6d6d',            // Figma neutrals/content/secondary — Link Label resting
    linkHover: '#2a2a2a',       // Matches LinkButton neutral hover
    linkFocusRing: 'rgba(7,7,7,0.2)', // Matches LinkButton neutral focus ring
    disabled: '#cbcbcb',        // Figma neutrals/content/disabled
    badgeBackground: '#cedfff', // Figma brand/surface/clear
    badgeText: '#005cf8',       // Figma brand/content/default
  },
  toggleLabel: {
    label: '#2a2a2a', // Figma neutrals/content/primary
    subLabel: '#6d6d6d', // Figma neutrals/content/secondary
    trackOff: '#f2f2f2', // Figma neutrals/surface/disabled
    trackCheckedDark: '#2a2a2a', // Figma neutrals/surface/dark
    trackCheckedBrand: '#005cf8', // Figma brand/surface/base
  },
  rangeSlider: {
    label: '#2a2a2a', // Figma neutrals/content/primary
    subLabel: '#8f8f8f', // Figma neutrals/content/muted
    amount: '#6d6d6d', // Figma neutrals/content/secondary
    track: '#f2f2f2', // Figma neutrals/surface/disabled
    tooltipBg: '#070707', // Figma neutrals/surface/inverse
    tooltipText: '#ffffff', // Figma neutrals/content/on-solid
  },
  datePicker: {
    panelBg: '#ffffff', // Date picker surface
    panelBorder: '#f2f2f2', // Date picker border
    weekday: '#cbcbcb', // Weekday labels
    day: '#6d6d6d', // Day default text
    dayMuted: '#cbcbcb', // Outside month day text
    daySelectedBg: '#005cf8', // Selected day surface
    daySelectedText: '#ffffff', // Selected day content
    marker: '#005cf8', // Marked day dot
    footerCancel: '#6d6d6d', // Footer cancel text
    footerSaveBg: '#005cf8', // Footer save background
    footerSaveText: '#ffffff', // Footer save text
  },
  timePicker: {
    panelBg: '#ffffff', // Time picker panel surface
    panelBorder: '#f2f2f2', // Time picker panel border
    fieldBg: 'rgba(7,7,7,0.04)', // Compact field default background
    fieldBgHover: 'rgba(7,7,7,0.06)', // Compact field hover background
    fieldLabel: '#8f8f8f', // Compact field label
    fieldValue: '#2a2a2a', // Compact field value
    fieldValueDisabled: '#cbcbcb', // Compact field disabled value
    accent: '#005cf8', // Primary active accent
    error: '#ec0d33', // Error helper text
  },
  colorPicker: {
    surface: '#fcfcfc', // Figma neutrals/surface/default
    surfaceAlt: '#ffffff', // Figma neutrals/surface/clear
    surfaceMuted: '#f2f2f2', // Figma neutrals/surface/disabled
    border: '#e1e1e1', // Figma neutrals/border/default
    borderSubtle: '#f2f2f2', // Figma neutrals/border/subtle
    contentPrimary: '#2a2a2a',
    contentSecondary: '#6d6d6d',
    recent: {
      gray: '#6f6f6f',
      blue: '#1164e7',
      orange: '#f68d00',
      red: '#f0143f',
      green: '#35c91b',
      yellow: '#e8c81d',
      purple: '#9050d4',
      cyan: '#4ab1e8',
      pink: '#cb49c8',
      teal: '#32c6b1',
    },
  },
} as const;

export const checkboxColors = {
  bg:           '#ffffff',
  bgChecked:    '#005cf8', // brand/600
  bgDisabled:   '#f1f3f5', // neutral/100
  border:       '#e1e1e1', // Figma neutrals/border/default
  borderHover:  '#adb5bd', // neutral/500
  borderFocus:  '#005cf8', // brand/600
  borderError:  '#e03131', // error/500
  mark:         '#ffffff',
} as const;

export const radioColors = {
  bg:           '#ffffff',
  bgChecked:    '#005cf8', // brand/600
  bgDisabled:   '#f1f3f5', // neutral/100
  border:       '#e1e1e1', // Figma neutrals/border/default
  borderHover:  '#adb5bd', // neutral/500
  borderFocus:  '#005cf8', // brand/600
  borderError:  '#e03131', // error/500
  dot:          '#ffffff',
} as const;

export const toggleColors = {
  track:         '#ced4da', // neutral/400
  trackSubtle:   '#f2f2f2', // Figma neutrals/surface/disabled
  trackOn:       '#005cf8', // brand/600
  trackOnDark:   '#2a2a2a', // Figma neutrals/surface/dark
  trackDisabled: '#e9ecef', // neutral/200
  thumb:         '#ffffff',
} as const;

// ─── Skeleton tokens ──────────────────────────────────────────────────────────
// Sourced from Figma "Skeleton" (node 7034:13297).
// 4 intents × 3 sizes — Text, Double Text, Avatar, Card.
// Every variant is a composition of one or more rounded fills using
// neutrals/surface/subtle (#f2f2f2). No animation, no shadow.

// ─── Scrollbar tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Scroll [1.0]" (node 5307:10456).
// 3 tones × 3 sizes; visual-only presentational scrollbar.
//   • tone: default | outline | tint
//   • size: md | sm | xs (Figma Medium / Small / x-Small)
// Padding values below are the *CSS* padding on the track wrapper.
// The Outline/Tint variants additionally render a 1px left border, so
// their visible left margin is `padding + 1px` (matching Figma's reported
// pl-7 / pl-5 / pl-3 for outline/tint tracks).

export const scrollbarTokens = {
  geometry: {
    /** Figma — track py across every variant. */
    trackPaddingBlock: 4,
    /** Per-size track padding-inline (Default tone — equal both sides). */
    trackPadding: {
      lg: 8,
      md: 6,
      sm: 4,
      xs: 2,
    },
    /** Figma — left border thickness on Outline/Tint tracks. */
    trackBorderWidth: 1,
    /** Figma — fixed thumb width across every size. */
    thumbWidth: 4,
    /**
     * Figma — thumb height as shown in the static preview frame
     * (the preview frame is 377px tall; the thumb fills 79px ≈ 21%).
     * Consumers can override via the `--scr-thumb-height` custom property.
     */
    thumbHeight: 79,
    /** Figma `Full` (999) — pill-shaped thumb. */
    thumbBorderRadius: borderRadius.full, // 9999
  },
  color: {
    /** Neutrals/Content/Faint — thumb fill (constant across every variant). */
    thumb:       '#cbcbcb',
    /** Neutrals/Border/Subtle — Outline+Tint left border. */
    trackBorder: '#f2f2f2',
    /** Neutrals/Overlays/Light x3 — Tint track background. */
    tintSurface: 'rgba(7,7,7,0.02)',
  },
} as const;

// ─── ScrollIndicator tokens ───────────────────────────────────────────────────
// Sourced from Figma "Scroll [1.1]" (node 5307:10485).
// 2 styles × 3 sizes; visual-only presentational scroll-position indicator.
//   • style: default | pill   (thumb border-radius — square vs pill)
//   • size:  md | sm | xs     (thumb width — Figma Medium / Small / x-Small)
// Track is a constant 2px-wide pill; thumb is brand-blue and overlays the
// track centred horizontally. Demo thumb height/top mirror Figma's preview
// frame (379px tall) and are overridable via CSS custom properties.

export const scrollIndicatorTokens = {
  geometry: {
    /** Figma — track width is constant across every variant. */
    trackWidth: 2,
    /** Figma `Full` — track is fully rounded (pill). */
    trackBorderRadius: borderRadius.full, // 9999
    /** Per-size thumb widths. */
    thumbWidth: {
      lg: 10,
      md: 8,
      sm: 6,
      xs: 4,
    },
    /** Figma — sample thumb height shown in the 379px preview frame. */
    thumbHeight: 39,
    /** Figma — sample thumb top offset shown in the preview frame. */
    thumbTop: 17,
    /** Figma `Default` style — square thumb (no rounding). */
    thumbRadiusDefault: 0,
    /** Figma `Pill` style — pill-shaped thumb. */
    thumbRadiusPill: 256,
  },
  color: {
    /** Neutrals/Surface/Subtle — track background (constant across every variant). */
    track: '#f2f2f2',
    /** Brand/Surface/Base — thumb fill (constant across every variant). */
    thumb: '#005cf8',
  },
} as const;

export const skeletonTokens = {
  geometry: {
    /** Figma — default container width on every variant (w-[256px]). */
    width:      256,
    /** Figma --radius/rounded-md (8) — bar / image-block corner radius. */
    barRadius:  borderRadius.md, // 8
    /** Figma --radius/rounded-full (9999) — Avatar circle. */
    circleRadius: borderRadius.full, // 9999
    /** Figma — bar height per size axis. Lg=h-4, Md=12, Sm=xxs. */
    barHeight:  { lg: 16, md: 12, sm: 8 },
    /** Figma — Avatar circle size per size axis (Lg matches --height/h-12). */
    avatarSize: { lg: 48, md: 40, sm: 24 },
    /** Figma --spacing/2 (8) — Avatar row gap (circle ↔ text col), constant across sizes. */
    rowGap: spacing[2], // 8
    /** Figma — gap between stacked bars (Double Text outer gap, Avatar/Card text col gap). */
    barsGap:    { lg: 8, md: 8, sm: 4 },
    /** Figma — Card flex-col gap (image area ↔ text col). Lg=12, Md/Sm=8. */
    cardOuterGap: { lg: 12, md: 8, sm: 8 },
    /** Figma — Card total height per size axis (image area is the flex-1 remainder). */
    cardHeight: { lg: 177, md: 131, sm: 100 },
    /** Figma — right-padding on the trailing bar (shortens it) per intent. */
    secondBarPaddingRight: {
      /** Figma --xxxl (64) — Double Text trailing bar. */
      doubleText: 64,
      /** Figma --xxl (48) — Avatar trailing bar. */
      avatar:     48,
      /** Figma --xxxl (64) — Card trailing bar. */
      card:       64,
    },
  },
  color: {
    /** Figma Neutrals/Surface/Subtle — every skeleton bar / circle / block fill. */
    fill: '#f2f2f2',
  },
} as const;

// ─── Avatar tokens ────────────────────────────────────────────────────────────
// Sourced from Figma "Avatar [1.0]" (node 4895:11061).
// 9 sizes × 6 style modes (image / imageWithBg / memoji / illustration / text / icon).

export const avatarTokens = {
  /** Pixel sizes per Figma "📏 Size" axis. */
  size: {
    xs:  24,
    sm:  32,
    md:  40,
    lg:  48,
    xl:  56,
    '2xl': 64,
    '3xl': 72,
    '4xl': 80,
    '5xl': 100,
  },
  /** Initials font-size keyed by size variant — measured per-variant in Figma. */
  fontSize: {
    xs:  10,
    sm:  12,
    md:  14,
    lg:  16,
    xl:  18,
    '2xl': 20,
    '3xl': 24,
    '4xl': 28,
    '5xl': 32,
  },
  /**
   * Inner subtle-border width keyed by size — Figma uses `border-2` (2px) at
   * sizes ≥ 56 and `border` (1px) at sizes ≤ 48.
   */
  innerBorderWidth: {
    xs:  1,
    sm:  1,
    md:  1,
    lg:  1,
    xl:  2,
    '2xl': 2,
    '3xl': 2,
    '4xl': 2,
    '5xl': 2,
  },
  /** Outer 1px border on every size — neutrals/border/default. */
  outerBorderWidth: 1,
  typography: {
    fontFamily: "'Satoshi', system-ui, sans-serif", // Figma typescale/h2/font
    fontWeight: 700,                                 // Figma font-weight/bold
    lineHeight: 1.2,                                 // Figma p.leading-[1.2]
    /** Disables ligatures + contextual alternates per Figma's rendering. */
    fontFeatureSettings: "'calt' 0, 'liga' 0",
  },
  color: {
    /** Outer 1px ring — Figma neutrals/border/default. */
    outerBorder: '#e1e1e1',
    /** Inner subtle ring under the disc — Figma neutrals/border/subtle. */
    innerBorder: '#f2f2f2',
    /** Disc fill behind text/icon/illustration/memoji — Figma neutrals/surface/default. */
    surface:     '#fcfcfc',
    /** Initials text — Figma neutrals/content/primary. */
    initials:    '#2a2a2a',
  },
  /** Built-in status badge slots (top-right + bottom-right). */
  statusSlot: {
    /** Slot box edge length as a fraction of avatar size (Figma: 40%). */
    fraction: 0.4,
    /**
     * Soft halo around the in-avatar status badge — Figma uses 16px blur
     * (vs. 32px for the freestanding StatusBadge).
     */
    shadow: '0px -4px 16px rgba(7,7,7,0.08), 0px 4px 16px rgba(7,7,7,0.08)',
    /**
     * Top-edge offset of the bottom slot (and bottom-edge offset of the top
     * slot) as a fraction of avatar size — Figma: 64%.
     */
    edgeOffset: 0.64,
    /** Corner overhang past the avatar circle — Figma: -4% per side (≈ -1px). */
    overhang: -0.04,
  },
} as const;

// ─── Avatar Group tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Avatar Group [1.0]" (node 4906:23690).
// 9 sizes mirroring Avatar's size axis. Each avatar in the group overlaps
// its successor via a size-specific negative right-margin; a trailing
// "+N" counter (avatar size + 4 px circle) is optional.

export const avatarGroupTokens = {
  /** Negative right-margin per avatar (overlap). Last avatar inherits this too. */
  overlap: {
    xs:  4,   // size 24
    sm:  4,   // size 32
    md:  8,   // size 40
    lg:  8,   // size 48
    xl:  12,  // size 56
    '2xl': 16, // size 64
    '3xl': 16, // size 72
    '4xl': 20, // size 80
    '5xl': 20, // size 100
  },
  /** "More" counter circle Ø — Figma rule is `avatar size + 4px` on every size. */
  counterSize: {
    xs:  28,
    sm:  36,
    md:  44,
    lg:  52,
    xl:  60,
    '2xl': 68,
    '3xl': 76,
    '4xl': 84,
    '5xl': 104,
  },
  /** "More" counter text font-size — measured per Figma; does not match Avatar's initials ramp. */
  counterTextSize: {
    xs:  10,
    sm:  12,
    md:  14,
    lg:  14,
    xl:  16,
    '2xl': 18,
    '3xl': 24,
    '4xl': 24,
    '5xl': 24,
  },
  /**
   * Counter ring width — Figma uses a 2 px border in the same colour as the
   * fill (`neutrals/border/light` = `#fcfcfc` = surface), creating a flat
   * disc without a visible outline. Captured for parity with the Figma node.
   */
  counterRingWidth: 2,
  color: {
    /** Counter background — Figma neutrals/surface/default. */
    counterBg:     '#fcfcfc',
    /** Counter border — same colour as bg per Figma. */
    counterBorder: '#fcfcfc',
    /** Counter text — Figma neutrals/content/primary. */
    counterText:   '#2a2a2a',
  },
  typography: {
    fontFamily: "'Satoshi', system-ui, sans-serif",
    fontWeight: 700,
    /** Figma counter uses leading "normal" (no fixed line-height ratio). */
    lineHeight: 'normal',
    fontFeatureSettings: "'calt' 0, 'liga' 0",
  },
} as const;

// ─── Status Badge tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Status/Activity Icons/Badges" (node 4900:11102).

export const statusBadgeTokens = {
  /** Outer frame size (square). */
  size: 32,
  /** Drop-shadow stack — Figma "Normal Shadows/Default". */
  shadow:
    'drop-shadow(0 -4px 32px rgba(7,7,7,0.08)) drop-shadow(0 4px 32px rgba(7,7,7,0.08))',
  /** Inner bounding box where icons (check/info/star/plus/x) live (10×10 centred). */
  iconBox: 10,
  /** Icon stroke weight — Figma Button/Icon/Icon Weight 0.8 of base 2px. */
  iconStrokeWidth: 1.6,
  /** Concentric layout per type (Figma inset percentages on a 32px frame). */
  layout: {
    /** Online/Offline/Busy/Away — 20px halo + 12px dot. */
    statusDot:    { halo: 20, dot: 12 },
    /** Notifications — 16px halo + 12px dot. */
    notification: { halo: 16, dot: 12 },
    /** Verified Badge — ~28.5px white starburst + ~23.2px coloured starburst. */
    badge:        { haloOuterR: 14, haloInnerR: 11.5, bgOuterR: 11.6, bgInnerR: 9.5 },
    /** Info/Rating/Add/Button-Function/Remove — 28px halo + 24px disc. */
    disc:         { halo: 28, bg: 24 },
    /** Logo — 28px disc only (no white halo per Figma). */
    logo:         { bg: 28 },
  },
  /** Per-type colour roles. Halo is always neutrals/surface/clear (#fff). */
  color: {
    online:         { dot:  '#2ed714' /* success/surface/base */ },
    offline:        { dot:  '#cbcbcb' /* neutrals/surface/soft */ },
    busy:           { dot:  '#ec0d33' /* error/surface/base */ },
    away:           { dot:  '#ff9000' /* warning/surface/base */ },
    notifications:  { dot:  '#ec0d33' /* error/surface/base */ },
    badge:          { bg:   '#3582ff' /* brand/surface/default */, ink: '#ffffff' },
    info:           { bg:   '#005cf8' /* brand/surface/base */,    ink: '#ffffff' },
    rating:         { bg:   '#2ed714' /* success/surface/base */,  ink: '#ffffff' },
    add:            { bg:   '#4c4c4c' /* neutrals/surface/strong */, ink: '#ffffff' },
    buttonFunction: { bg:   '#ffffff' /* neutrals/surface/clear */,  ink: '#4c4c4c' },
    remove:         { bg:   '#ec0d33' /* error/surface/base */,    ink: '#ffffff' },
    logo:           { bg:   '#070707' /* neutrals/surface/inverse */, ink: '#ffffff' },
  },
  halo:  '#ffffff', // neutrals/surface/clear — white outer ring on every type except logo.
} as const;

// ─── Progress Bar Stack tokens ────────────────────────────────────────────────
// Sourced from Figma "Progress Bar Items [1.0]" (node 4931:52560).
// 15 variants: 3 stack styles × 5 colours. Each variant is a single item —
// Figma does not compose a multi-segment stack, so no segment count or gap.

export const progressBarStackTokens = {
  flatVertical: {
    width:  32,   // Figma Sizing/32
    height: 6,
    radius: 999,  // Figma Radius/999 — pill
  },
  flatHorizontal: {
    width:  20,   // Figma Sizing/20
    height: 60,
    radius: 4,    // Figma Radius/4
  },
  fancy: {
    width:   20,
    height:  60,
    viewBox: '0 0 19.4991 60',
    /** Figma Fancy item — tapered SVG path (drawn narrow-at-top; rendered vertically-flipped by the component to match Figma). */
    path:
      'M2.44555 6.0804C2.55247 3.94196 2.60593 2.87274 3.05621 2.06054C3.45255 1.34563 4.05841 0.769305 4.79222 0.409158C5.62589 0 6.69645 0 8.83756 0L10.6616 0C12.8027 0 13.8732 0 14.7069 0.409158C15.4407 0.769305 16.0466 1.34563 16.4429 2.06054C16.8932 2.87274 16.9467 3.94196 17.0536 6.0804L19.4136 53.2804C19.5306 55.6209 19.5891 56.7911 19.1699 57.6902C18.8014 58.4806 18.1847 59.1289 17.4137 59.5364C16.5366 60 15.365 60 13.0216 60H6.47756C4.13418 60 2.96249 60 2.08539 59.5364C1.31441 59.1289 0.697716 58.4806 0.329222 57.6902C-0.0899894 56.7911 -0.0314779 55.6209 0.0855451 53.2804L2.44555 6.0804Z',
  },
  color: {
    empty:  'rgba(7, 7, 7, 0.08)', // Figma Neutrals/Overlays/Soft
    blue:   '#005cf8',             // Figma Brand/Surface/Base
    orange: '#ff9000',             // Figma Warning/Surface/Base
    green:  '#2ed714',             // Figma Success/Surface/Base
    red:    '#ec0d33',             // Figma Error/Surface/Base
  },
} as const;

// ─── Tag semantic tokens ─────────────────────────────────────────────────────

export const tagTokens = {
  geometry: {
    /** Figma Tag — frame height (4px py + 18px line-box). */
    minHeight:            26,
    /** Figma --xxs (4) — vertical padding. */
    paddingBlock:         4,
    /** Figma --xs (8) — horizontal padding for Basic/Icon/Country/Logo leading types. */
    paddingInlineDefault: 8,
    /** Figma --xxs (4) — left padding when leadingType="avatar" (Avatar+Label tightens). */
    paddingInlineAvatarL: 4,
    /** Figma --xxs (4) — gap between leading glyph and the text block. */
    gapLeading:           4,
    /** Figma — gap between label, sub-label, and dismiss icon. */
    gapText:              2,
    /** Figma Tag radius (Pill=No). */
    radius:               6,
    /** Figma --full — Pill=Yes radius. */
    radiusPill:           999,
    /** Figma stroke width (default + selected outlines). */
    borderWidth:          1,
  },
  /** Per-leadingType glyph slot sizes (Figma). */
  icon: {
    smiley:  14, // Type=Icon+Label
    avatar:  16, // Type=Avatar+Label
    country: 16, // Type=Country+Label
    logo:    16, // Type=Logos+Label
    dismiss: 12, // Button/Icon/Icon Size — dismiss X
  },
  /** Per-appearance × per-state colour roles (Figma). */
  color: {
    stroke: {
      /** bg=Neutrals/Surface/Clear, border=Neutrals/Border/Subtle, text=Neutrals/Content/Secondary. */
      default:  { bg: '#ffffff',         border: '#f2f2f2',     text: '#6d6d6d' },
      /** bg=Neutrals/Overlays/Light, border=transparent (Figma drops the stroke on hover), text=Secondary. */
      hover:    { bg: 'rgba(7,7,7,0.06)', border: 'transparent', text: '#6d6d6d' },
      /** bg=Surface/Clear, border=Brand/Border/Default, text=Brand/Content/Default. */
      selected: { bg: '#ffffff',         border: '#005cf8',     text: '#005cf8' },
    },
    gray: {
      /** bg=Neutrals/Overlays/Light x2, no border, text=Secondary. */
      default:  { bg: 'rgba(7,7,7,0.04)', border: 'transparent', text: '#6d6d6d' },
      /** bg=Surface/Clear, border=Subtle — Figma lifts Gray to white-with-stroke on hover. */
      hover:    { bg: '#ffffff',         border: '#f2f2f2',     text: '#6d6d6d' },
      /** bg=Brand/Surface/Base, border=Brand/Border/Default, text=Brand/Content/On-solid. */
      selected: { bg: '#005cf8',         border: '#005cf8',     text: '#ffffff' },
    },
    /** Disabled is identical for both appearances (Figma). */
    disabled: { bg: '#f2f2f2', border: 'transparent', text: '#cbcbcb' },
    /** Sub-label colour (Neutrals/Content/Muted) for default + hover states. */
    subLabel: '#8f8f8f',
    /** Sub-label colour when state=selected (Neutrals/Content/Secondary). */
    subLabelSelected: '#6d6d6d',
  },
  /** Standard Orvain focus ring (white gap + brand-300) — role-implied for keyboard a11y. */
  focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff',
} as const;

// ─── Skeuomorphic Tag tokens ──────────────────────────────────────────────────
// Sourced from Figma "Skeuomorphic Tag" (node 4989:35593).
// Variant axes: 6 states × 2 pill values.

export const skeuomorphicTagTokens = {
  geometry: {
    /** Figma — px on .root for default/hover/active/disabled. */
    paddingInline:        6,
    /** Figma — px on .root when focused (compensates 1px border). */
    paddingInlineFocused: 7,
    /** Figma --xxs — py on .root for default/hover/active/disabled. */
    paddingBlock:         4,
    /** Figma — py on .root when focused (compensates 1px border). */
    paddingBlockFocused:  5,
    /** Figma button/scale-primary+secondary/content-spacing. */
    gap:                  4,
    /** Figma --xs-8 — Pill=No outer radius. */
    radius:               8,
    /** Figma --pill — Pill=Yes outer radius. */
    radiusPill:           256,
    /** Figma — solid border, applied only on Focused state. */
    borderWidth:          1,
    /** Figma — 14×14 leading icon (cake). */
    iconSize:             14,
    /** Figma — 14×14 trailing × glyph. */
    dismissSize:          14,
    /** Figma button/scale-primary+secondary/effect-spread — Active-Brand outer ring. */
    ringSpread:           0.8,
    /** Figma — px white halo between root and brand focus ring. */
    focusGap:             2.5,
    /** Figma — px brand focus ring stops (4 - 2.5 = 1.5px). */
    focusRing:            1.5,
  },
  color: {
    default: {
      bg:         '#ffffff',  // Neutrals/Surface/Clear
      text:       '#6d6d6d',  // Neutrals/Content/Secondary
      icon:       '#2a2a2a',  // Figma cake fill — neutrals/content/primary
      ringSubtle: '#f2f2f2',  // Neutrals/Border/Subtle — 1px outer ring
    },
    focused: {
      border:    '#e1e1e1',   // Neutrals/Border/Default — solid 1px border
      haloWhite: '#ffffff',   // Neutrals/Surface/Clear — focus halo
      haloBrand: '#87b3ff',   // Brand/Border/Focused — brand focus ring
    },
    activeGrey: {
      ringStrong: '#070707',  // Neutrals/Border/Strong — 1px outer ring
      text:       '#2a2a2a',  // Neutrals/Content/Primary
    },
    activeBrand: {
      bg:   '#005cf8',        // Brand/Surface/Base
      ring: '#005cf8',        // Brand/Primary/Default — 0.8px outer ring
      text: '#ffffff',        // Brand/Content/On-solid
      icon: '#ffffff',        // Active-Brand cake/× ink
    },
    disabled: {
      bg:   '#f2f2f2',        // Neutrals/Surface/Disabled
      text: '#cbcbcb',        // Neutrals/Content/Disabled
      icon: '#cbcbcb',        // Disabled cake/× ink
    },
  },
  /**
   * Figma "Skeuomorphic Button Effects" decomposed.
   * Default/Hover/Focused/Active-Grey share the same ambient drops; Active-Brand
   * uses a distinct positive-elevation drop stack. Inner highlights differ per state.
   */
  shadow: {
    ambientGrey:
      '0px -4px 12px rgba(7,7,7,0.02), 0px -2px 6px rgba(7,7,7,0.02), 0px 1px 1px rgba(7,7,7,0.03), 0px 1.5px 3px rgba(7,7,7,0.04)',
    ambientBrand:
      '0px 16px 8px rgba(7,7,7,0.02), 0px 12px 6px rgba(7,7,7,0.04), 0px 4px 4px rgba(7,7,7,0.06), 0px 1.5px 3px rgba(7,7,7,0.08)',
    innerHighlightDefault:
      'inset -2px 2px 4px rgba(255,255,255,0.32), inset -1px 1px 2px rgba(255,255,255,0.12), inset 2px -2px 4px rgba(255,255,255,0.24), inset 1px -1px 2px rgba(255,255,255,0.12)',
    innerHighlightHover:
      'inset -1px 1px 2px rgba(255,255,255,0.12), inset -2px 2px 4px rgba(255,255,255,0.24), inset 1px -1px 2px rgba(255,255,255,0.12), inset 2px -2px 4px rgba(255,255,255,0.24)',
    innerHighlightFocused:
      'inset -2px 2px 4px rgba(255,255,255,0.24), inset -1px 1px 2px rgba(255,255,255,0.12), inset 2px -2px 4px rgba(255,255,255,0.24), inset 1px -1px 2px rgba(255,255,255,0.12)',
    innerHighlightActiveGrey:
      'inset -2px 2px 4px rgba(255,255,255,0.24), inset -1px 1px 2px rgba(255,255,255,0.12), inset 2px -2px 4px rgba(255,255,255,0.24), inset 1px -1px 2px rgba(255,255,255,0.12)',
    innerHighlightActiveBrand:
      'inset 0px 1px 2px rgba(255,255,255,0.12)',
  },
  typography: {
    fontFamily:    "'Satoshi', system-ui, sans-serif", // TypeScale/Label-sm-Medium/Font
    fontSize:      12,                                  // TypeScale/Label-sm-Medium/Size
    fontWeight:    500,                                 // TypeScale/Label-sm-Medium/Weight
    lineHeight:    1.5,                                 // Figma leading[1.5]
    letterSpacing: 0,                                   // Figma tracking 0
  },
} as const;

// ─── Divider tokens ──────────────────────────────────────────────────────────
// Sourced from Figma "New Content Divider [1.0]" (node 5194:3119).
// Figma axes: 9 Type values × 1 Style (Subtle) × 2 patterns (+ Show Dash).
//   • type:    sectionDivider | centerLabelDivider | orbDivider | leftLabelDivider |
//              solidTextDivider | iconButton | textButton | groupedIconButtons |
//              groupedTextButtons
//   • pattern: solid | dashed
// The divider line is a 1px stroke spanning each segment; the dashed pattern
// matches Figma stroke-dasharray="2 2" (2px dash + 2px gap).

export const dividerTokens = {
  geometry: {
    /** Figma — 1px stroke on every separator SVG. */
    lineThickness:           1,
    /** Figma --sm (12) — gap between line segments and inline content. */
    gap:                     12,
    /** Figma --xs (8) — Left Label / Left Or px. */
    leftLabelPaddingInline:  8,
    /** Figma — Left Label / Left Or py. */
    leftLabelPaddingBlock:   2,
    /** Figma --md (16) — Solid Text Divider px. */
    solidTextPaddingInline:  16,
    /** Figma --xxs (4) — Solid Text Divider py. */
    solidTextPaddingBlock:   4,
    /** Figma — orb box size (12px); the 1px stroke renders outside the box via box-shadow. */
    orbSize:                 12,
    /** Figma — 1px stroke on the orb circle. */
    orbBorderWidth:          1,
    /** Figma stroke-dasharray="2 2" — dash segment length. */
    dashLength:              2,
    /** Figma stroke-dasharray="2 2" — gap between dashes. */
    dashGap:                 2,
  },
  /** Colour roles — Figma "Style" axis only ships Subtle. */
  color: {
    line:      '#f2f2f2',          // Neutrals/Border/Subtle
    label:     '#6d6d6d',          // Neutrals/Content/Secondary — Center Label
    leftLabel: '#8f8f8f',          // Neutrals/Content/Muted — Left Label / Solid Text
    solidBg:   'rgba(7,7,7,0.02)', // Neutrals/Overlays/Light x3
    orbFill:   '#ffffff',          // Neutrals/Surface/Clear
    orbStroke: '#e1e1e1',          // Neutrals/Border/Default
  },
  typography: {
    /** Figma "Label/Medium Medium" — Center Label / Date Divider text. */
    centerLabel: {
      fontFamily:    "'Satoshi', system-ui, sans-serif",
      fontSize:      14,
      fontWeight:    500,
      lineHeight:    1.4,
      letterSpacing: -0.21, // tracking -1.5% of 14
      textTransform: 'none' as const, // sentence case: text renders as authored
    },
    /** Figma "Help Text/Overline-md" — Left Label / Solid Text Divider label. */
    leftLabel: {
      fontFamily:    "'Satoshi', system-ui, sans-serif",
      fontSize:      14,
      fontWeight:    500,
      lineHeight:    1.5,
      letterSpacing: 0.21,  // tracking 1.5% of 14
      textTransform: 'uppercase' as const,
    },
  },
} as const;

export const colorPickerTokens = {
  width: 366,
  radius: {
    box: borderRadius.xl,
    pill: 24,
  },
  spectrum: {
    size: 232,
    radius: borderRadius.xl,
    pointer: 16,
  },
  sliders: {
    stopHeight: 40,
    channelHeight: 20,
    thumbSize: 16,
  },
  swatch: {
    size: 16,
    gap: 10,
  },
  colors: inputColors.colorPicker,
  shadows: {
    card: shadow.colorPickerCard,
    thumb: shadow.colorPickerThumb,
  },
} as const;

// ─── Tooltip tokens ───────────────────────────────────────────────────────────
// Sourced from Figma "Tooltip [1.0]" (node 5289:8646).
// Variant axes: 8 placements × 3 sizes × 2 themes = 48 variants.
//   • placement: top-left | top-center | top-right | bottom-left | bottom-center | bottom-right | left | right
//   • size:      2x-small | x-small | large
//   • theme:     light | dark
// 2X-Small + X-Small are single-line text labels; Large composes
// (optional left icon) + (title + description) + (optional dismiss button).

export const tooltipTokens = {
  geometry: {
    /** Solid border on every variant (Figma — 1px). */
    borderWidth: 1,
    size2xs: {
      paddingInline: 6,  // Figma 2X-Small px
      paddingBlock:  2,  // Figma 2X-Small py
      radius:        4,  // Figma --xs (4)
      tailWidth:     8,  // Figma 2X-Small tail width
      tailHeight:    4,  // Figma 2X-Small tail height
      tailOffset:    8,  // Figma 2X-Small — pl/pr offset for top/bottom-left/right tails
    },
    sizeXs: {
      paddingInline: 10, // Figma X-Small px
      paddingBlock:  4,  // Figma X-Small py
      radius:        8,  // Figma --xs-8 (8)
      tailWidth:     12, // Figma X-Small tail width
      tailHeight:    6,  // Figma X-Small tail height
      tailOffset:    12, // Figma X-Small — pl/pr offset
    },
    sizeLarge: {
      padding:         12, // Figma Large — uniform padding
      radius:          16, // Figma --md (16)
      gap:             12, // Figma — gap between icon, label, dismiss
      labelGap:        4,  // Figma --xs (4) — gap between title and description
      iconSize:        20, // Figma Button/Icon/Icon Size
      dismissHitArea:  20, // Figma — dismiss button hit area
      dismissIconSize: 14, // Figma — close glyph inside the 20px hit area
      tailWidth:       12,
      tailHeight:      6,
      tailOffset:      16, // Figma Large — pl/pr offset
      defaultWidth:    280, // Figma Large — outer container width when content has no intrinsic width
    },
  },
  color: {
    light: {
      bg:          '#ffffff', // Neutrals/Surface/Clear
      border:      '#f2f2f2', // Neutrals/Border/Subtle
      title:       '#2a2a2a', // Neutrals/Content/Primary — title (Large) and label (Small)
      description: '#6d6d6d', // Neutrals/Content/Secondary
      icon:        '#8f8f8f', // Neutrals/Content/Muted — left icon and dismiss glyph
    },
    dark: {
      bg:          '#070707',                // Neutrals/Surface/Inverse
      border:      '#070707',                // Neutrals/Border/Strong
      title:       '#ffffff',                // Neutrals/Content/On-solid
      description: 'rgba(203,203,203,0.7)',  // Neutrals/Content/Disabled @ 70%
      icon:        '#cbcbcb',                // Neutrals/Content/Disabled
    },
  },
  /** Figma Tooltip shadow — drop 12/24 + ground 1/2 (matches `shadow.tooltip`). */
  shadow: shadow.tooltip,
  /** Standard Orvain focus ring (white gap + brand-300) for the dismiss button. */
  focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff',
  typography: {
    /** TypeScale/Label-sm-Medium — 2X-Small label. */
    label2xs: {
      fontFamily:    fontFamily.primary,
      fontSize:      12,
      fontWeight:    fontWeight.medium,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
    /** TypeScale/Label-md-Medium — X-Small label. */
    labelXs: {
      fontFamily:    fontFamily.primary,
      fontSize:      14,
      fontWeight:    fontWeight.medium,
      lineHeight:    1.4,
      letterSpacing: -0.21, // Figma tracking -1.5% of 14
    },
    /** TypeScale/H6 — Large title. */
    titleLarge: {
      fontFamily:    fontFamily.primary,
      fontSize:      16,
      fontWeight:    fontWeight.medium,
      lineHeight:    1.3,
      letterSpacing: 0,
    },
    /** TypeScale/Body-sm — Large description. */
    descriptionLarge: {
      fontFamily:    fontFamily.primary,
      fontSize:      14,
      fontWeight:    fontWeight.regular,
      lineHeight:    1.4,
      letterSpacing: -0.084, // Figma tracking -0.6% of 14
    },
  },
} as const;

// ─── Hover Pop-Up tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Hover Pop-Up Effect" (node 4931:29694).
// Variant axes: 2 appearances × 2 pill × 2 themes = 8 variants.
//   • appearance: solid-border | flat
//   • pill:       false (radius 8) | true (radius 256)
//   • theme:      light | dark  (Figma "Grey/Black" — No=light, Yes=dark)
// A single-line "Icon Name" label bubble. Solid+Border has a solid fill,
// a heavy drop shadow, and a downward arrow ("point"); Flat has a gradient
// fill, a 1px border, a softer "hover" drop shadow + inner highlight, no arrow.

export const hoverPopUpTokens = {
  geometry: {
    solid: {
      paddingInline: 10.5, // Figma Solid+Border px-[10.5px]
      paddingBlock:  4,    // Figma Solid+Border py-[4px]
    },
    flat: {
      paddingInline: 11.5, // Figma Flat px-[11.5px] (inside 1px border)
      paddingBlock:  5,    // Figma Flat py-[5px] (inside 1px border)
      borderWidth:   1,    // Figma Flat — 1px solid border (Solid+Border has none)
    },
    radiusDefault: 8,      // Figma --xs-8 (8) — Pill=No
    radiusPill:    256,    // Figma --pill (256) — Pill=Yes
    gap:           10,     // Figma gap-[10px]
    tailWidth:     8.774,  // Figma point — arrow width (Solid+Border only)
    tailHeight:    4.857,  // Figma point — arrow height (Solid+Border only)
    tailOverlap:   2,      // Figma point top-[24px] vs 26px surface — 2px overlap
  },
  color: {
    solid: {
      light: {
        bg:   '#fcfcfc', // Neutrals/Surface/Default — fill + arrow
        text: '#2a2a2a', // Neutrals/Content/Primary
      },
      dark: {
        bg:   '#2a2a2a', // Neutrals/Surface/Dark — fill + arrow
        text: '#ffffff', // Neutrals/Content/On-solid
      },
    },
    flat: {
      light: {
        gradientFrom: '#ffffff',                              // Neutrals/Surface/Clear
        gradientTo:   '#fcfcfc',                              // Neutrals/Surface/Default
        border:       '#f2f2f2',                              // Neutrals/Border/Subtle
        text:         '#2a2a2a',                              // Neutrals/Content/Primary
        inset:        'inset 0px -1px 4px 0px rgba(0,0,0,0.08)', // Figma inner highlight
      },
      dark: {
        gradientFrom: '#2a2a2a',                                  // Neutrals/Surface/Dark
        gradientTo:   '#070707',                                  // Neutrals/Surface/Inverse
        border:       '#070707',                                  // Neutrals/Border/Strong
        text:         '#ffffff',                                  // Neutrals/Content/On-solid
        inset:        'inset 0px 2px 8px 0px rgba(255,255,255,0.06)', // Figma inner highlight
      },
    },
  },
  shadow: {
    /** Figma Normal Shadows/Heavy — Solid+Border drop stack (tight→wide). */
    heavy:
      '0px 25px 55px 0px rgba(7,7,7,0.24), 0px 100px 100px 0px rgba(7,7,7,0.12), 0px 225px 135px 0px rgba(7,7,7,0.08), 0px 400px 160px 0px rgba(0,0,0,0.01), 0px 625px 175px 0px rgba(0,0,0,0)',
    /** Figma Normal Shadows/Hover — Flat drop stack (tight→wide). */
    hover:
      '0px 18px 40px 0px rgba(0,0,0,0.05), 0px 74px 74px 0px rgba(0,0,0,0.04), 0px 166px 99px 0px rgba(0,0,0,0.03), 0px 294px 118px 0px rgba(0,0,0,0.01), 0px 460px 129px 0px rgba(0,0,0,0)',
  },
  typography: {
    /** TypeScale/Label-sm-Medium — single-line label. */
    label: {
      fontFamily:    fontFamily.primary,
      fontSize:      12,
      fontWeight:    fontWeight.medium,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
  },
} as const;

// ─── File Upload Image Item tokens ────────────────────────────────────────────
// Sourced from Figma "File Upload Image Items [1.0]" (node 5420:3392).
// Type axis: vertical (484×175) | portrait (484×568) | square (281×281).
// Each variant is a media thumbnail with optional re-upload + delete actions
// pinned bottom-right over a blurred dark vignette.

export const fileUploadImageItemTokens = {
  geometry: {
    /** Per-type outer dimensions (Figma fixed sizes). */
    vertical: { width: 484, height: 175 },
    portrait: { width: 484, height: 568 },
    square:   { width: 281, height: 281 },
    /** Figma --lg (24) — container border-radius. */
    radius:              24,
    /** Figma — 1px solid border on container. */
    borderWidth:         1,
    /** Figma — bottom + right inset of the actions row. */
    actionsInset:        12,
    /** Figma --sm (12) — gap between action buttons. */
    actionsGap:          12,
    /** Figma — fixed 40×40 round action button. */
    actionButtonSize:    40,
    /** Figma --pill (256) — action button border-radius. */
    actionButtonRadius:  256,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — 1px border. */
    actionButtonBorderWidth: 1,
    /** Figma --lg (24) — visible icon glyph size inside the action button. */
    actionIconSize:      24,
    /** Figma Overlay Opacity — height of the blurred dark blob behind actions. */
    overlayHeight:       164,
    /** Figma Overlay Opacity — blur radius (px) of the dark blob. */
    overlayBlur:         50,
    /** Per-type blob width / left-offset / center-Y offset (from container midline). */
    overlay: {
      vertical: { width: 491, left: -8,  centerYOffset: 96.5 },
      portrait: { width: 504, left: -11, centerYOffset: 202  },
      square:   { width: 504, left: -78, centerYOffset: 129.5 },
    },
  },
  color: {
    /** Neutrals/Surface/Clear — container background. */
    bg:           '#ffffff',
    /** Neutrals/Border/Default — container border. */
    border:       '#e1e1e1',
    /** Neutrals/Surface/Clear — action button background. */
    actionBg:     '#ffffff',
    /** Neutrals/Border/Subtle — action button border. */
    actionBorder: '#f2f2f2',
    /** Neutrals/Content/Primary — re-upload glyph color. */
    reUploadIcon: '#2a2a2a',
    /** Error/Secondary/Content — delete glyph color. */
    deleteIcon:   '#ec0d33',
    /** Figma Overlay Opacity — blurred dark blob color. */
    overlay:      'rgba(0, 0, 0, 0.5)',
  },
  /** Standard Orvain focus ring (white gap + brand-300) for action buttons. */
  focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff',
} as const;

// ─── File Upload [1.0] semantic tokens ───────────────────────────────────────
// Sourced from Figma "File Upload [1.0]" (node 4931:52776). Variant axis:
//   • state: uploading | paused | failed | completed | removed
// State 'uploading' covers the Starting / 1% / 60% Figma frames — they are
// visually identical except for the progress fill width (driven by `progress`).
//
// The component composes:
//   • a 60x60 document thumbnail slot (default <UploadDocumentType />)
//   • title (H6) + footer ("current / total") + 6px progress bar
//   • right-aligned side column: counter %, optional buffer icon, badge slot,
//     icon-only pause/play + cancel buttons (uploading/paused), or a Retry
//     button with divider + error message (failed).

export const fileUploadTokens = {
  geometry: {
    /** Figma --lg (24) — outer container border-radius. */
    radius:              24,
    /** Figma — 1px solid container border. */
    borderWidth:         1,
    /** Figma --md (16) — container padding-block. */
    paddingBlock:        16,
    /** Figma --md (16) — container padding-left. */
    paddingInlineStart:  16,
    /** Figma --md-20 (20) — container padding-right. */
    paddingInlineEnd:    20,
    /** Figma — gap between content column and side column. */
    rowGap:              16,
    /** Figma --md (16) — gap between thumbnail and text column. */
    contentGap:          16,
    /** Figma --xxs (4) — vertical gap between title / footer / progress. */
    textGap:             4,
    /** Figma — horizontal gap between size segments ("7.68 MB / 12.8 MB"). */
    footerInlineGap:     6,
    /** Figma — progress bar height. */
    progressBarHeight:   6,
    /** Figma --full (999) — progress bar border-radius (fully rounded). */
    progressBarRadius:   999,
    /** Figma — fixed thumbnail size. */
    thumbnailSize:       60,
    /** Figma — buffer icon visual size. */
    bufferIconSize:      28,
    /** Figma — icon-only pause/play/cancel button size. */
    actionButtonSize:    28,
    /** Figma Button/Radius/Radius-Box — icon-only action button border-radius. */
    actionButtonRadius:  12,
    /** Figma Button/Icon/Icon Size — glyph size inside icon-only action button. */
    actionIconSize:      20,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — retry button height. */
    retryHeight:         44,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — retry button padding-inline. */
    retryPaddingInline:  14,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing — gap between retry icon and label. */
    retryContentGap:     6,
    /** Figma Button/Radius/Radius-Box — retry button border-radius. */
    retryRadius:         12,
    /** Figma — visual icon slot size inside retry button. */
    retryIconSize:       28,
    /** Figma 01/Height — inline badge height. */
    badgeHeight:         24,
    /** Figma 01/Equal Padding — inline badge padding-inline. */
    badgePaddingInline:  6,
    /** Figma --xs (4) — inline badge border-radius. */
    badgeRadius:         4,
    /** Figma --xs — extra vertical gap between row, divider, and error message in Failed state. */
    failedGap:           8,
  },
  color: {
    /** Neutrals/Surface/Clear — container background. */
    bg:               '#ffffff',
    /** Neutrals/Border/Subtle — container border (Removed state uses Neutrals/Border/Disabled; same hex). */
    border:           '#f2f2f2',
    /** Neutrals/Content/Primary — title text. */
    title:            '#2a2a2a',
    /** Neutrals/Content/Secondary — file size text. */
    footer:           '#6d6d6d',
    /** Neutrals/Content/Secondary — counter text (e.g. "4%"). */
    counter:          '#6d6d6d',
    /** Neutrals/Content/Disabled — title + footer color in Removed state. */
    disabledText:     '#cbcbcb',
    /** Neutrals/Overlays/Soft — progress bar track. */
    progressTrack:    'rgba(7, 7, 7, 0.08)',
    /** Brand/Surface/Base — progress bar fill (uploading/paused). */
    progressFill:     '#005cf8',
    /** Neutrals/Content/Muted — icon-only pause/play/cancel glyph color. */
    actionIcon:       '#8f8f8f',
    /** Neutrals/Overlays/Light-x2 — retry button background. */
    retryBg:          'rgba(7, 7, 7, 0.04)',
    /** Neutrals/Content/Secondary — retry button text + icon color. */
    retryText:        '#6d6d6d',
    /** Neutrals/Border/Default — divider above the error message in Failed state. */
    divider:          '#e1e1e1',
    /** Error/Content/Default — error message text in Failed state. */
    errorMessage:     '#ec0d33',
    /** Brand/Surface/Clear — default inline badge background. */
    badgeBrandBg:     '#cedfff',
    /** Brand/Content/Default — default inline badge text. */
    badgeBrandText:   '#005cf8',
    /** Error/Surface/Clear — Removed-state badge background. */
    badgeRemovedBg:   '#fef4f6',
    /** Error/Content/Default — Removed-state badge text. */
    badgeRemovedText: '#ec0d33',
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:           'Satoshi',
    /** Figma TypeScale/H6/Size — title size. */
    titleFontSize:        16,
    /** Figma Heading/H6 Title weight. */
    titleFontWeight:      500,
    /** Figma Heading/H6 Title unitless line-height. */
    titleLineHeight:      1.3,
    /** Figma TypeScale/Body-sm/Size — footer size. */
    footerFontSize:       14,
    /** Figma Body/Small weight. */
    footerFontWeight:     400,
    /** Figma Body/Small unitless line-height. */
    footerLineHeight:     1.4,
    /** Figma Body/Small letter-spacing (px). */
    footerLetterSpacing:  -0.084,
    /** Figma TypeScale/Body-md/Size — counter size. */
    counterFontSize:      16,
    /** Figma Body/Medium weight. */
    counterFontWeight:    400,
    /** Figma Body/Medium unitless line-height. */
    counterLineHeight:    1.5,
    /** Figma Body/Medium letter-spacing (px). */
    counterLetterSpacing: -0.176,
    /** Figma TypeScale/Label-md-Medium/Size — error message size. */
    errorFontSize:        14,
    /** Figma Label/Medium Medium weight. */
    errorFontWeight:      500,
    /** Figma Label/Medium Medium unitless line-height. */
    errorLineHeight:      1.4,
    /** Figma Label/Medium Medium letter-spacing (px). */
    errorLetterSpacing:   -0.21,
    /** Figma 01/Font Size — inline badge label size. */
    badgeFontSize:        14,
    /** Figma — inline badge label line-height. */
    badgeLineHeight:      12,
    /** Figma Font Weight/Medium — inline badge label weight. */
    badgeFontWeight:      500,
    /** Figma — inline badge label letter-spacing (px). */
    badgeLetterSpacing:   0.28,
    /** Figma Button/Typography/Font Size — retry button label size. */
    retryFontSize:        13,
    /** Figma Font Weight/SemiBold — retry button label weight. */
    retryFontWeight:      600,
    /** Figma — retry button label unitless line-height. */
    retryLineHeight:      1.5,
  },
  /** Standard Orvain focus ring on every interactive control inside FileUpload. */
  focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff',
} as const;

// ─── FileUploadV2 tokens ─────────────────────────────────────────────────────
// Sourced from Figma "File Upload [2.0]" (node 4931:53336).
// Variant axes:
//   • state: default | 10% | paused | 70% | failed | 100% → modelled as
//     `default | uploading | paused | failed | completed`. The progress prop
//     drives the wash-fill width AND the thin bottom bar width.
export const fileUploadV2Tokens = {
  geometry: {
    /** Figma --lg (24) — outer container border-radius. */
    radius:               24,
    /** Figma — 1px solid container border. */
    borderWidth:          1,
    /** Figma --md (16) — container padding-block. */
    paddingBlock:         16,
    /** Figma --md (16) — container padding-inline. */
    paddingInline:        16,
    /** Figma --md (16) — gap between text column and right-side actions. */
    rowGap:               16,
    /** Figma --xxs (4) — vertical gap between title and caption. */
    textGap:              4,
    /** Figma --xs (8) — inline gap between counter and caption (· separated). */
    captionInlineGap:     8,
    /** Figma — bottom progress bar height. */
    progressBarHeight:    6,
    /** Figma --md (16) — gap between adjacent action controls. */
    actionsGap:           16,
    /** Figma — circular pause/play/close/refresh button size (between Tetiary 28 and Primary 48). */
    bigActionSize:        40,
    /** Figma --full (999) — circular action border-radius. */
    bigActionRadius:      999,
    /** Figma Button/Icon/Icon Size — glyph inside circular action. */
    bigActionIconSize:    20,
    /** Figma Button/Scale-Tetiary/Fixed Height Icon Only (28) — tertiary tap target. */
    smallActionSize:      28,
    /** Figma Button/Radius/Radius-Box — tertiary action border-radius. */
    smallActionRadius:    12,
    /** Figma Button/Icon/Icon Size — glyph inside tertiary action. */
    smallActionIconSize:  20,
  },
  color: {
    /** Neutrals/Surface/Clear — container background. */
    bg:                    '#ffffff',
    /** Neutrals/Border/Subtle — container border. */
    border:                '#f2f2f2',
    /** Neutrals/Content/Primary — title text. */
    title:                 '#2a2a2a',
    /** Neutrals/Content/Secondary — caption + counter text. */
    caption:               '#6d6d6d',
    /** Neutrals/Content/Faint — · separator dot. */
    captionSeparator:      '#cbcbcb',
    /** Brand/Surface/Clear — progress wash fill (uploading/completed). */
    fillBrand:             '#cedfff',
    /** Neutrals/Overlays/Light-x2 — progress wash fill (paused/failed). */
    fillNeutral:           'rgba(7, 7, 7, 0.04)',
    /** Brand/Surface/Base — bottom progress bar fill (uploading/completed). */
    progressBarBrand:      '#005cf8',
    /** Neutrals/Overlays/Light — bottom progress bar fill (paused). */
    progressBarNeutral:    'rgba(7, 7, 7, 0.06)',
    /** Neutrals/Overlays/Light — circular action background. */
    bigActionBg:           'rgba(7, 7, 7, 0.06)',
    /** Composed — circular action hover wash. */
    bigActionBgHover:      'rgba(7, 7, 7, 0.10)',
    /** Neutrals/Surface/Clear — circular action background when rendered over the brand fill. */
    bigActionBgEmphasized: '#ffffff',
    /** Neutrals/Content/Primary — glyph inside circular action. */
    bigActionIcon:         '#2a2a2a',
    /** Neutrals/Content/Muted — glyph inside tertiary action. */
    smallActionIcon:       '#8f8f8f',
    /** Neutrals/Overlays/Light-x2 — tertiary action hover wash. */
    smallActionBgHover:    'rgba(7, 7, 7, 0.04)',
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:           'Satoshi',
    /** Figma TypeScale/H6/Size — title size. */
    titleFontSize:        16,
    /** Figma Heading/H6 Title weight. */
    titleFontWeight:      500,
    /** Figma Heading/H6 Title unitless line-height. */
    titleLineHeight:      1.3,
    /** Figma TypeScale/Body-md/Size — caption + counter size. */
    captionFontSize:      16,
    /** Figma Body/Medium weight. */
    captionFontWeight:    400,
    /** Figma Body/Medium unitless line-height. */
    captionLineHeight:    1.5,
    /** Figma Body/Medium letter-spacing (px). */
    captionLetterSpacing: -0.176,
  },
  /** Standard Orvain focus ring on every interactive control inside FileUploadV2. */
  focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff',
} as const;

// ─── UploadedFile tokens ─────────────────────────────────────────────────────
// Sourced from Figma "Uploaded File" (node 4931:54161).
// Variant axes:
//   • state: default | error | uploaded
//   • styleVariant: basic | outline-fill | fancy
//   • size: large | medium | small
// Composition: file icon (<FileUploadIcon>) + text column (title + subtitle)
// + 3 circular action buttons (refresh, delete, download). Error message
// rendered below the subtitle row (Error state). Uploaded badge rendered
// inline after the subtitle (wraps to a new line when there is no room).
//
// Padding-block / box border / box background are only rendered in the
// Outline+Fill (#fcfcfc bg, 1px border) and Fancy (#ffffff bg, 1px border
// PLUS a 1px outer ring shadow) styles. Basic style is borderless and
// transparent.
export const uploadedFileTokens = {
  geometry: {
    /** Figma Border/md — 1px solid box border (Outline+Fill / Fancy styles). */
    boxBorderWidth:   1,
    /** Figma — outer container border-radius for Size=Large. */
    boxRadiusLarge:   16,
    /** Figma — outer container border-radius for Size=Medium. */
    boxRadiusMedium:  14,
    /** Figma — outer container border-radius for Size=Small. */
    boxRadiusSmall:   12,
    /** Figma — Outline+Fill/Fancy padding-block for Size=Large. */
    paddingBlockLarge:   12,
    /** Figma — Outline+Fill/Fancy padding-block for Size=Medium. */
    paddingBlockMedium:  10,
    /** Figma — Outline+Fill/Fancy padding-block for Size=Small. */
    paddingBlockSmall:   8,
    /** Figma --md (16) — Outline+Fill/Fancy padding-inline for Size=Large. */
    paddingInlineLarge:  16,
    /** Figma — Outline+Fill/Fancy padding-inline for Size=Medium. */
    paddingInlineMedium: 14,
    /** Figma --sm (12) — Outline+Fill/Fancy padding-inline for Size=Small. */
    paddingInlineSmall:  12,
    /** Figma --md (16) — gap between content column and actions for Size=Large. */
    rowGapLarge:    16,
    /** Figma — gap between content column and actions for Size=Medium. */
    rowGapMedium:   12,
    /** Figma — gap between content column and actions for Size=Small. */
    rowGapSmall:    10,
    /** Figma — gap between file icon and text column for Size=Large. */
    contentGapLarge:  12,
    /** Figma — gap between file icon and text column for Size=Medium. */
    contentGapMedium: 10,
    /** Figma --xs — gap between file icon and text column for Size=Small. */
    contentGapSmall:  8,
    /** Figma — vertical gap between title and subtitle line. */
    textGap:           2,
    /** Figma --xs (8) — horizontal gap between subtitle segments (size / extension / inline badge). */
    subtitleInlineGap: 8,
    /** Figma --xxs — horizontal gap around the middle-dot separator inside the subtitle. */
    subtitleDotGap:    4,
    /** Figma — vertical gap between subtitle and the error message line (state=Error). */
    errorMarginTop:    4,
    /** Figma — vertical gap before the Uploaded badge when it wraps to a new line. */
    badgeMarginTop:    4,
    /** Figma FileUploadIcon Size=48 — file icon for Size=Large. */
    iconSizeLarge:  48,
    /** Figma FileUploadIcon Size=40 — file icon for Size=Medium. */
    iconSizeMedium: 40,
    /** Figma FileUploadIcon Size=32 — file icon for Size=Small. */
    iconSizeSmall:  32,
    /** Figma — horizontal gap between adjacent action buttons. */
    actionGap:               4,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height=40 — circular action button size for Size=Large. */
    actionButtonSizeLarge:   40,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height=32 — circular action button size for Size=Medium. */
    actionButtonSizeMedium:  32,
    /** Figma — circular action button size for Size=Small. */
    actionButtonSizeSmall:   28,
    /** Figma Button/Icon/Icon Size=16 — glyph size for Size=Large. */
    actionIconSizeLarge:     16,
    /** Figma Button/Icon/Icon Size — glyph size for Size=Medium. */
    actionIconSizeMedium:    14,
    /** Figma Button/Icon/Icon Size — glyph size for Size=Small. */
    actionIconSizeSmall:     14,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread=1 — 1px ring on action buttons (Size=Large). */
    actionRingSpreadLarge:   1,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread=0.8 — 0.8px ring on action buttons (Size=Medium/Small). */
    actionRingSpreadSmall:   0.8,
    /** Figma 01/Height=26 — pill height for the Uploaded badge (Size=Large). */
    badgeHeightLarge:          26,
    /** Figma — pill height for the Uploaded badge (Size=Medium). */
    badgeHeightMedium:         22,
    /** Figma — pill height for the Uploaded badge (Size=Small). */
    badgeHeightSmall:          20,
    /** Figma 01/Equal Padding Pill=12 — pill horizontal padding (Size=Large). */
    badgePaddingInlineLarge:   12,
    /** Figma — pill horizontal padding (Size=Medium). */
    badgePaddingInlineMedium:  10,
    /** Figma — pill horizontal padding (Size=Small). */
    badgePaddingInlineSmall:   8,
    /** Figma 01/Space Between Elements=4 — gap between badge icon and label. */
    badgeIconGap:              4,
    /** Figma 01/Icon Size=14 — Uploaded badge icon size (Size=Large). */
    badgeIconSizeLarge:        14,
    /** Figma — Uploaded badge icon size (Size=Medium). */
    badgeIconSizeMedium:       12,
    /** Figma — Uploaded badge icon size (Size=Small). */
    badgeIconSizeSmall:        12,
  },
  color: {
    /** Figma Neutrals/Surface/Default — Outline+Fill background. */
    boxBg:         '#fcfcfc',
    /** Figma Neutrals/Surface/Clear — Fancy background. */
    boxBgFancy:    '#ffffff',
    /** Figma Neutrals/Border/Default — Outline+Fill / Fancy border + Fancy outer ring shadow. */
    boxBorder:     '#e1e1e1',
    /** Figma Neutrals/Content/Primary — file name. */
    title:         '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — file size + extension. */
    subtitle:      '#6d6d6d',
    /** Figma Neutrals/Content/Faint — middle-dot separator. */
    subtitleFaint: '#cbcbcb',
    /** Figma Neutrals/Border/Default — circular action button outer ring. */
    actionRing:    '#e1e1e1',
    /** Figma Neutrals/Content/Primary — refresh / download icon color. */
    actionIcon:    '#2a2a2a',
    /** Figma Neutrals/Surface/Clear — action button background. */
    actionBg:      '#ffffff',
    /** Neutrals/Overlays/Light-x2 — action button hover wash. */
    actionHoverBg: 'rgba(7, 7, 7, 0.04)',
    /** Figma Error/Content/Default — trash icon color. */
    deleteIcon:    '#ec0d33',
    /** Figma Error/Secondary/Content — error message text. */
    errorMessage:  '#ec0d33',
    /** Figma Success/Surface/Subtle — Uploaded badge background. */
    badgeBg:       '#cbfac2',
    /** Figma Success/Content/Default — Uploaded badge label and icon. */
    badgeText:     '#229a14',
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:                 'Satoshi',
    /** Figma TypeScale/Label-l-Medium/Size — title (Size=Large). */
    titleFontSizeLarge:         16,
    /** Figma TypeScale/Label-md-Medium/Size — title (Size=Medium). */
    titleFontSizeMedium:        14,
    /** Figma TypeScale/Label-sm-Medium/Size — title (Size=Small). */
    titleFontSizeSmall:         12,
    /** Figma Font Weight/Medium — title weight. */
    titleFontWeight:            500,
    /** Figma Label/Large Medium unitless line-height. */
    titleLineHeightLarge:       1.4,
    /** Figma Label/Medium Medium unitless line-height. */
    titleLineHeightMedium:      1.4,
    /** Figma Label/Small Medium unitless line-height. */
    titleLineHeightSmall:       1.5,
    /** Figma Label/Large Medium letter-spacing (px). */
    titleLetterSpacingLarge:    -1.5,
    /** Figma Label/Medium Medium letter-spacing (px). */
    titleLetterSpacingMedium:   -1.5,
    /** Figma Label/Small Medium letter-spacing (0). */
    titleLetterSpacingSmall:    0,
    /** Figma TypeScale/Label-md-Regular/Size — subtitle (Size=Large). */
    subtitleFontSizeLarge:      14,
    /** Figma TypeScale/Label-sm-Regular/Size — subtitle (Size=Medium). */
    subtitleFontSizeMedium:     12,
    /** Figma TypeScale/Caption-xs/Size — subtitle (Size=Small). */
    subtitleFontSizeSmall:      10,
    /** Figma Font Weight/Regular — subtitle weight. */
    subtitleFontWeight:         400,
    /** Figma Label/Medium Regular unitless line-height. */
    subtitleLineHeightLarge:    1.4,
    /** Figma Label/Small Regular unitless line-height. */
    subtitleLineHeightMedium:   1.5,
    /** Figma Caption/X Small unitless line-height. */
    subtitleLineHeightSmall:    1.3,
    /** Figma Label/Medium Regular letter-spacing (px). */
    subtitleLetterSpacingLarge: -1.1,
    /** Figma Label/Small Regular letter-spacing (0). */
    subtitleLetterSpacingMedium: 0,
    /** Figma Caption/X Small letter-spacing (px). */
    subtitleLetterSpacingSmall: -1.1,
    /** Figma TypeScale/Label-md-Medium/Size — error message (Size=Large). */
    errorFontSizeLarge:         14,
    /** Figma — error message (Size=Medium). */
    errorFontSizeMedium:        13,
    /** Figma — error message (Size=Small). */
    errorFontSizeSmall:         12,
    /** Figma Font Weight/Medium — error message weight. */
    errorFontWeight:            500,
    /** Figma Label/Medium Medium unitless line-height. */
    errorLineHeight:            1.4,
    /** Figma Label/Medium Medium letter-spacing (px). */
    errorLetterSpacing:         -0.21,
    /** Figma 01/Font Size=14 — Uploaded badge label (Size=Large). */
    badgeFontSizeLarge:         14,
    /** Figma — Uploaded badge label (Size=Medium). */
    badgeFontSizeMedium:        12,
    /** Figma — Uploaded badge label (Size=Small). */
    badgeFontSizeSmall:         11,
    /** Figma Font Weight/Medium — Uploaded badge label weight. */
    badgeFontWeight:            500,
    /** Figma — Uploaded badge label unitless line-height. */
    badgeLineHeight:            1.2,
  },
  /** Standard Orvain focus ring on every interactive control inside UploadedFile. */
  focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff',
} as const;

// ─── Password Strength Items tokens ──────────────────────────────────────────
// Sourced from Figma "Password Strength Items [1.0]" (node 4844:5874).
// Variant axes:
//   • type:     iconText | smiley | smileyShadow | smileyPill | smileyShadowPill
//   • strength: empty | weak | moderate | strong
// The "iconText" type is the only one that renders the 4-bar strength
// indicator. Smiley types render each criterion as a bordered box with
// the label and an emoji on the right; only the * + Shadow variants get
// the TextField Effects/xs drop-shadow, only the * + Pill variants use
// pill (--pill, 256px) corner radius.

export const passwordStrengthItemsTokens = {
  geometry: {
    /** Figma — Icon + Text container width (w-[300px]). */
    widthIconText:      300,
    /** Figma — Smiley* container width (w-[184px], all four smiley variants). */
    widthSmiley:        184,
    /** Figma --pt-[6px] — container top padding above stages/header. */
    paddingTop:         6,
    /** Figma --xs (8) — vertical gap between Stages, Header, Conditions list. */
    outerGap:           spacing[2], // 8
    /** Figma — strength bar height (h-[4px]). */
    barHeight:          4,
    /** Figma --xs (8) — gap between strength bars. */
    barGap:             spacing[2], // 8
    /** Figma — strength bar corner radius (rounded-[1.2px]). */
    barRadius:          1.2,
    /** Figma Button/Icon/Icon Size (14) — Icon + Text criterion glyph. */
    iconSize:           14,
    /** Figma --gap-[4px] — gap between icon and text in Icon + Text row. */
    iconTextRowGap:     4,
    /** Figma — smiley emoji size (size-[16px]). */
    smileySize:         16,
    /** Figma --gap-[6px] — gap between text and smiley inside criterion box. */
    smileyRowGap:       6,
    /** Figma --xs (9) — horizontal padding for non-pill smiley criterion box. */
    smileyPaddingX:     9,
    /** Figma --xxs (5) — vertical padding for non-pill smiley criterion box. */
    smileyPaddingY:     5,
    /** Figma --xs-8 (8) — non-pill smiley criterion box corner radius. */
    smileyRadius:       8,
    /** Figma --sm (13) — horizontal padding for pill smiley criterion box. */
    smileyPillPaddingX: 13,
    /** Figma --py-[7px] — vertical padding for pill smiley criterion box. */
    smileyPillPaddingY: 7,
    /** Figma --pill (256) — pill smiley criterion box corner radius. */
    smileyPillRadius:   256,
    /** Figma — smiley criterion box border width (1px). */
    boxBorderWidth:     1,
  },
  color: {
    /** Figma Neutrals/Content/Secondary — 'Must contain at least;' header text. */
    headerText:        '#6d6d6d',
    /** Figma Neutrals/Content/Secondary — criterion label color when not yet met. */
    criterionTextIdle: '#6d6d6d',
    /** Figma Neutrals/Content/Primary — criterion label color when met (success or warning). */
    criterionTextMet:  '#2a2a2a',
    /** Figma Neutrals/Surface/Subtle — strength bar fill in idle/empty positions. */
    barIdle:           '#f2f2f2',
    /** Figma Constants/Success — strength bar fill for met positions. */
    barSuccess:        '#2ed714',
    /** Figma Warning/Surface/Base — bar fill for the 'okay' position in Weak strength. */
    barWarning:        '#ff9000',
    /** Figma Neutrals/Content/Faint — Icon + Text idle (empty check) and error (X) color. */
    iconIdle:          '#cbcbcb',
    /** Figma Constants/Success — Icon + Text success check color. */
    iconSuccess:       '#2ed714',
    /** Figma Warning/Surface/Base — Icon + Text warning check color. */
    iconWarning:       '#ff9000',
    /** Figma Neutrals/Content/Muted — sad smiley stroke color (idle/error in Smiley types). */
    smileyIdle:        '#8f8f8f',
    /** Figma Constants/Success — happy smiley fill. */
    smileySuccess:     '#2ed714',
    /** Figma Warning/Surface/Base — neutral smiley fill. */
    smileyWarning:     '#ff9000',
    /** Figma Neutrals/Surface/Clear — smiley criterion box background. */
    boxBg:             '#ffffff',
    /** Figma Neutrals/Border/Subtle — smiley criterion box border. */
    boxBorder:         '#f2f2f2',
  },
  effect: {
    /** Figma TextField Effects/xs — drop shadow on smileyShadow / smileyShadowPill boxes. */
    boxShadow: '0px 1px 2px 0px rgba(0, 0, 0, 0.04)',
  },
} as const;

// ─── Carousel tokens ──────────────────────────────────────────────────────────
// Sourced from Figma "Carousel" (node 7033:7797).
// Intent axis: vertical (column) | horizontal (row).
// Carousel is a navigation chrome around a scrollable track of slides; the
// prev/next buttons are FlatButton iconOnly secondary neutral pill (60×60
// with a 28px chevron). Carousel itself only owns the layout gap and the
// dimensions it forwards to its prev/next buttons.

export const carouselTokens = {
  geometry: {
    /** Figma --md (16) — spacing between buttons and track / between slides. */
    gap:        16,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height (60) — prev/next icon-only button. */
    buttonSize: 60,
    /** Figma Button/Icon/Icon Size (28) — chevron glyph size inside the prev/next button. */
    iconSize:   28,
  },
} as const;

// ─── TextArea3 tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Text Area [3.0]" (node 4874:13385).
// Variant axes: state (default | focus | typing | epistle | upload-* | generating
// | disabled) × shadow (No | Yes). Most "states" are content/CSS-driven; the
// shadow axis switches the outer container between flat and md-strong drop.

export const textArea3Tokens = {
  geometry: {
    /** Figma container fixed width on every variant. */
    width:              800,
    /** Figma --xl — outer container corner radius. */
    outerRadius:        32,
    /** Figma --xxs — gap between hint top and field container. */
    outerGap:           4,
    /** Figma --sm — hint Field Top padding-top. */
    hintPaddingTop:     12,
    /** Figma --xs — hint Field Top padding-bottom. */
    hintPaddingBottom:  8,
    /** Figma --xl — hint Field Top padding-inline. */
    hintPaddingInline:  32,
    /** Figma TextField/Content Spacing-Footer — gap inside hint row. */
    hintGap:            6,
    /** Figma Button/Icon/Icon Size — hint leading icon glyph. */
    hintIconSize:       28,
    /** Figma --xxs — hint action LinkButton inner padding. */
    hintActionPadding:  4,
    /** Figma --xs-8 — hint action LinkButton corner radius. */
    hintActionRadius:   8,
    /** Figma Button/Scale-Tetiary/Content Spacing — hint action icon/label gap. */
    hintActionGap:      8,
    /** Figma Field Container fixed height. */
    fieldHeight:        180,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — field outline width. */
    fieldBorder:        1.5,
    /** Figma --xl — field container corner radius. */
    fieldRadius:        32,
    /** Figma --md — field padding-top. */
    fieldPaddingTop:    16,
    /** Figma --md-20 — field padding-bottom. */
    fieldPaddingBottom: 20,
    /** Figma --md-20 — field padding-inline. */
    fieldPaddingInline: 20,
    /** Figma --sm — vertical gap between separator and footer row. */
    innerGap:           12,
    /** Figma --sm — gap between left cluster buttons. */
    footerLeftGap:      12,
    /** Figma --sm — gap between right cluster buttons. */
    footerRightGap:     12,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — secondary icon-only button. */
    iconBtnSize:        48,
    /** Figma Button/Radius/Radius-Box — secondary icon-only button radius. */
    iconBtnRadius:      12,
    /** Figma Button/Icon/Icon Size — every button glyph. */
    iconSize:           28,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing — model selector inner gap. */
    modelBtnGap:        8,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — model selector horizontal padding. */
    modelBtnPaddingX:   16,
    /** Figma Button/Scale-Tetiary/Fixed Height — right tertiary model selector height. */
    rightModelHeight:   44,
    /** Figma --xxs — right tertiary model selector horizontal padding. */
    rightModelPaddingX: 4,
    /** Figma Button/Scale-Tetiary/V-Padding — right tertiary model selector vertical padding. */
    rightModelPaddingY: 10,
    /** Figma Button/Scale-Tetiary/Content Spacing — right model label / chevron gap. */
    rightModelGap:      8,
    /** Figma Button/Scale-Tetiary/Fixed Height Icon Only — mic icon-only tertiary. */
    micSize:            28,
    /** Figma --xs — gap between upload strip items. */
    uploadGap:          8,
    /** Avatar / Doc-thumb cell size in the upload strip. */
    uploadItemSize:     48,
    /** Figma --md — gap between upload strip and textarea (above separator). */
    uploadStripGap:     16,
    /** Cap on auto-grow rows before scrolling inside the 180px field. */
    maxRows:            8,
  },
  color: {
    /** Neutrals/Surface/Default — outer container background. */
    outerBg:           '#fcfcfc',
    /** Neutrals/Surface/Clear — field container background. */
    fieldBg:           '#ffffff',
    /** Neutrals/Border/Subtle — field default border. */
    fieldBorder:       '#f2f2f2',
    /** Neutrals/Border/Strong — field border when focused / active. */
    fieldBorderActive: '#070707',
    /** Neutrals/Border/Subtle — horizontal separator stroke. */
    separator:         '#f2f2f2',
    /** Neutrals/Border/Default — secondary icon button outline. */
    iconBtnBorder:     '#e1e1e1',
    /** Neutrals/Content/Secondary — default icon tint. */
    iconDefault:       '#6d6d6d',
    /** Brand/Primary/Content-Disabled — disabled icon tint. */
    iconDisabled:      '#cbcbcb',
    /** Neutrals/Content/Primary — typed text + right model label. */
    textPrimary:       '#2a2a2a',
    /** Neutrals/Content/Secondary — hint title + Andreno label. */
    textSecondary:     '#6d6d6d',
    /** Neutrals/Content/Muted — placeholder. */
    textMuted:         '#8f8f8f',
    /** Brand/Tertiary/Content — hint action link color. */
    hintAction:        '#005cf8',
    /** Brand/Primary/Surface-Disabled — send button when empty. */
    sendIdleBg:        '#f2f2f2',
    /** Brand/Primary/Content-Disabled — send glyph when empty. */
    sendIdleIcon:      '#cbcbcb',
    /** Brand/Primary/Default — send button when typing. */
    sendActiveBg:      '#005cf8',
    /** Brand/Content/On-solid — send glyph when typing. */
    sendActiveIcon:    '#ffffff',
    /** Neutrals/Surface/Dark — send button while generating. */
    sendStopBg:        '#2a2a2a',
    /** Neutrals/Content/On-solid — stop glyph while generating. */
    sendStopIcon:      '#ffffff',
    /** Brand/Primary/Surface-Disabled — disabled flat surface. */
    disabledSurface:   '#f2f2f2',
    /** Brand/Primary/Content-Disabled — disabled flat content. */
    disabledContent:   '#cbcbcb',
    /** Neutrals/Border/Focused — outer halo color. */
    focusRingHalo:     'rgba(7,7,7,0.2)',
    /** Inner white gap inside the additive focus halo. */
    focusRingGap:      '#ffffff',
  },
  shadow: {
    /** Text Area Shadow/Md - Strong — outer container drop stack when Shadow=Yes.
     * Figma layer order: INNER_SHADOW(0,-1)/1/-0.5 #07070714, then 7 DROP_SHADOWS
     * (1px ring + 6-stop drop pyramid). Preserved in this order so the soft drops
     * render below the inset highlight. */
    outerStrong:
      'inset 0 -1px 1px -0.5px rgba(7,7,7,0.078), 0 0 0 1px rgba(7,7,7,0.078), 0 48px 48px -24px rgba(7,7,7,0.04), 0 24px 24px -12px rgba(7,7,7,0.04), 0 12px 12px -6px rgba(7,7,7,0.04), 0 6px 6px -3px rgba(7,7,7,0.04), 0 3px 3px -1.5px rgba(7,7,7,0.04), 0 1px 1px 0.5px rgba(7,7,7,0.04)',
    /** Text Area Shadow/Md - Focused — additive halo: white 4px gap + 8px tinted ring. */
    outerFocused:
      '0 0 0 4px #ffffff, 0 0 0 8px rgba(7,7,7,0.2)',
  },
  typography: {
    hintTitle: {
      /** TypeScale/Label-l-Medium/Font. */
      fontFamily:    'Satoshi',
      /** TypeScale/Label-l-Medium/Size. */
      fontSize:      16,
      /** TypeScale/Label-l-Medium/Weight (Medium). */
      fontWeight:    500,
      /** Label/Large Medium line-height. */
      lineHeight:    1.4,
      /** Label/Large Medium letter-spacing — Figma -1.5% × 16px ≈ -0.24px. */
      letterSpacing: -0.24,
    },
    input: {
      /** TypeScale/Label-l-Regular/Font. */
      fontFamily:    'Satoshi',
      /** TypeScale/Label-l-Regular/Size. */
      fontSize:      16,
      /** TypeScale/Label-l-Regular/Weight (Regular). */
      fontWeight:    400,
      /** Label/Large Regular line-height. */
      lineHeight:    1.4,
      /** Label/Large Regular letter-spacing — Figma -1.5% × 16px ≈ -0.24px. */
      letterSpacing: -0.24,
    },
    buttonLabel: {
      /** Font Family/Primary. */
      fontFamily:    'Satoshi',
      /** Button/Typography/Font Size (16 across both model selectors). */
      fontSize:      16,
      /** Font Weight/SemiBold. */
      fontWeight:    600,
      /** Figma leading-[1.5]. */
      lineHeight:    1.5,
    },
  },
} as const;

// ─── TextArea4 tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Text Area [4.0]" (node 4876:20699).
// Variant axes: state (default | container-focused | text-field-focused
// | typing-editing | placeholder) × shadow (No | Yes). Most "states" are
// content/CSS-driven; the shadow axis switches the outer between flat
// and Component/Soft drop. A drag handle, a tab bar (Description / User Stories
// / Bugs / Relations), a multi-line textarea body and a rich-text toolbar
// row (font / size / color / B|I|U / align / Send) decompose this component.

export const textArea4Tokens = {
  geometry: {
    /** Figma container fixed width on every variant. */
    width:               796,
    /** Figma container fixed height on every variant. */
    height:              312,
    /** Figma --xl — outer container corner radius. */
    outerRadius:         32,
    /** Figma --lg — outer container border width. */
    outerBorder:         2,
    /** Figma Frame padding-inline / padding-block. */
    outerPadding:        26,
    /** Figma --md-20 — gap between drag handle column and contents. */
    outerGap:            20,
    /** Figma --md-20 — vertical gap between tabs / textarea / toolbar group. */
    contentsGap:         20,
    /** Figma --sm — gap inside toolbar group (separator → toolbar). */
    innerGap:            12,
    /** Figma --xxs — gap between adjacent tab buttons. */
    tabsGap:             4,
    /** Figma Button/Scale-Tetiary/Fixed Height — tab button height. */
    tabHeight:           44,
    /** Figma Button/Scale-Tetiary/H-Padding — tab horizontal padding. */
    tabPaddingInline:    10,
    /** Figma Button/Scale-Tetiary/V-Padding — tab vertical padding. */
    tabPaddingBlock:     10,
    /** Figma Button/Radius/Radius-Box — tab top corner radius (bottom is square). */
    tabRadiusTop:        12,
    /** Figma --lg — active tab underline thickness. */
    tabUnderline:        2,
    /** Figma drag-drop/Move Icons glyph size. */
    dragHandleSize:      24,
    /** Figma --sm — drag handle wrapper vertical padding. */
    dragHandlePaddingY:  12,
    /** Figma Toolbar row gap — between clusters and divider. */
    toolbarGap:          20,
    /** Figma --xs — gap inside a single toolbar cluster. */
    toolbarClusterGap:   8,
    /** Figma Font / Size select button height. */
    selectHeight:        40,
    /** Figma --xxs — select horizontal padding. */
    selectPaddingInline: 4,
    /** Figma Select V-Padding — vertical padding (9.5 ≈ 40 − 21 line-height / 2). */
    selectPaddingBlock:  9.5,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing — label↔chevron gap. */
    selectGap:           6,
    /** Figma Button/Radius/Radius-Box — select corner radius. */
    selectRadius:        12,
    /** Figma chevron icon slot width. */
    selectChevronWidth:  28,
    /** Figma chevron icon slot height. */
    selectChevronHeight: 16,
    /** Figma toolbar icon-only button hit-area. */
    iconBtnSize:         24,
    /** Figma Button/Radius/Radius-Box — icon button corner radius. */
    iconBtnRadius:       12,
    /** Figma icon glyph size (overflows the 24px hit area, like Figma). */
    iconGlyphSize:       28,
    /** Figma Black Orb — color indicator width. */
    colorOrbWidth:       30,
    /** Figma Black Orb — color indicator height. */
    colorOrbHeight:      18,
    /** Figma Button/Outline/Clicked — white inner ring width. */
    colorOrbBorder:      1.5,
    /** Figma active alignment button hit-area. */
    alignActiveSize:     28,
    /** Figma --xs-8 — active alignment button corner radius. */
    alignActiveRadius:   8,
    /** Figma send button height. */
    sendHeight:          40,
    /** Figma Button/Scale-Primary+Secondary/H-Padding (Pill) — send horizontal padding. */
    sendPaddingInline:   16,
    /** Figma --xxs — send label↔icon gap. */
    sendGap:             4,
    /** Figma Button/Radius/Radius-Box — send corner radius. */
    sendRadius:          12,
    /** Figma send arrow icon slot height. */
    sendIconHeight:      14,
    /** Figma send arrow icon slot width. */
    sendIconWidth:       28,
    /** Figma vertical separator height between toolbar clusters. */
    verticalDividerH:    21,
  },
  color: {
    /** Neutrals/Surface/Clear — outer container background. */
    outerBg:            '#ffffff',
    /** Neutrals/Border/Subtle — default outer border. */
    outerBorder:        '#f2f2f2',
    /** Neutrals/Border/Strong — outer border on container focus. */
    outerBorderFocused: '#070707',
    /** Neutrals/Surface/Clear — inner textarea wrapper bg when text-field focused. */
    fieldBg:            '#ffffff',
    /** Neutrals/Border/Strong — textarea wrapper border when text-field focused. */
    fieldBorderFocused: '#070707',
    /** Neutrals/Border/Subtle — horizontal/vertical separators. */
    separator:          '#f2f2f2',
    /** Neutrals/Content/Primary — typed text + active tab + color orb. */
    textPrimary:        '#2a2a2a',
    /** Neutrals/Content/Secondary — select labels + default icons. */
    textSecondary:      '#6d6d6d',
    /** Neutrals/Content/Muted — placeholder + inactive tabs. */
    textMuted:          '#8f8f8f',
    /** Neutrals/Border/Strong — active tab underline. */
    tabUnderline:       '#070707',
    /** Brand/Surface/Clear @ 20% — pressed toolbar toggle background. */
    toggleActiveBg:     'rgba(166,197,255,0.2)',
    /** Neutrals/Content/Primary — default toolbar icon tint. */
    iconDefault:        '#2a2a2a',
    /** Brand/Primary/Content-Disabled — disabled icon tint. */
    iconDisabled:       '#cbcbcb',
    /** Brand/Primary/Surface-Disabled — send bg when empty. */
    sendIdleBg:         '#f2f2f2',
    /** Brand/Primary/Content-Disabled — send glyph when empty. */
    sendIdleIcon:       '#cbcbcb',
    /** Brand/Primary/Default — send bg when typing. */
    sendActiveBg:       '#005cf8',
    /** Brand/Content/On-solid — send glyph when typing. */
    sendActiveIcon:     '#ffffff',
    /** Neutrals/Surface/Inverse — color picker indicator fill. */
    colorOrbBg:         '#070707',
    /** Neutrals/Content/On-solid — color orb inner ring. */
    colorOrbInner:      '#ffffff',
    /** Neutrals/Border/Strong — color orb outer ring. */
    colorOrbRing:       '#070707',
    /** Brand/Primary/Surface-Disabled — disabled flat surface. */
    disabledSurface:    '#f2f2f2',
    /** Brand/Primary/Content-Disabled — disabled flat content. */
    disabledContent:    '#cbcbcb',
    /** Neutrals/Border/Focused — additive halo color. */
    focusRingHalo:      'rgba(7,7,7,0.2)',
    /** Neutrals/Surface/Clear — inner white gap inside focus halo. */
    focusRingGap:       '#ffffff',
  },
  shadow: {
    /** Component/Soft — outer container drop stack when Shadow=Yes.
     * Figma layer order: INNER_SHADOW(0,-1)/1/-0.5 #07070714, then 7 DROP_SHADOWS
     * (1px ring + 6-stop drop pyramid). Preserved in source order. */
    outerSoft:
      'inset 0 -1px 1px -0.5px rgba(7,7,7,0.078), 0 0 0 1px rgba(7,7,7,0.078), 0 48px 48px -24px rgba(7,7,7,0.04), 0 24px 24px -12px rgba(7,7,7,0.04), 0 12px 12px -6px rgba(7,7,7,0.04), 0 6px 6px -3px rgba(7,7,7,0.04), 0 3px 3px -1.5px rgba(7,7,7,0.04), 0 1px 1px 0.5px rgba(7,7,7,0.04)',
    /** Additive halo on outer container when state=Container Focused
     * (4px white gap + 6px tinted ring, per Figma). */
    containerFocused:
      '0 0 0 4px #ffffff, 0 0 0 6px rgba(7,7,7,0.2)',
    /** Additive halo around inner textarea wrapper when state=Text Field Focused. */
    textFieldFocused:
      '0 0 0 4px #ffffff, 0 0 0 6px rgba(7,7,7,0.2)',
  },
  typography: {
    tab: {
      /** Font Family/Primary. */
      fontFamily:    'Satoshi',
      /** Button/Typography/Font Size — tab label. */
      fontSize:      16,
      /** SemiBold. */
      fontWeight:    600,
      /** Figma leading-[1.5]. */
      lineHeight:    1.5,
    },
    input: {
      /** TypeScale/Label-l-Regular/Font. */
      fontFamily:    'Satoshi',
      /** TypeScale/Label-l-Regular/Size. */
      fontSize:      16,
      /** Regular. */
      fontWeight:    400,
      /** Label/Large Regular line-height. */
      lineHeight:    1.4,
      /** Figma -1.5% × 16px ≈ -0.24px. */
      letterSpacing: -0.24,
    },
    selectLabel: {
      /** Font Family/Primary. */
      fontFamily:    'Satoshi',
      /** Button/Typography/Font Size — select label. */
      fontSize:      16,
      /** SemiBold. */
      fontWeight:    600,
      /** Figma leading-[1.5]. */
      lineHeight:    1.5,
    },
    sendLabel: {
      /** Font Family/Primary. */
      fontFamily:    'Satoshi',
      /** Button/Typography/Font Size — send button label. */
      fontSize:      16,
      /** SemiBold. */
      fontWeight:    600,
      /** Figma leading-[1.5]. */
      lineHeight:    1.5,
    },
  },
} as const;

// ─── Checkbox tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Checkbox [1.0]" (node 4885:35205).
// Variant axes: 2 brand × 3 appearance (Resting/Active/Unspecified) ×
// 4 state (Default/Hover/Focused/Disabled) × 2 shadow = 48 visual cells.

export const checkboxTokens = {
  /** 20×20 outer click target (Figma frame). */
  size:            20,
  /** Visible 16×16 surface (Figma Base/Bg, inset 10% of 20). */
  boxSize:         16,
  /** Elevated 13×13 inner tile for shadow=Yes + Resting (inset 17.5% of 20). */
  innerSize:       13,
  /** Inner 12×12 icon bounding box (inset 20% of 20). */
  iconSize:        12,
  /** Figma --xs — border radius for every surface. */
  radius:          4,
  borderWidth:     1,
  /** Stroke weight for the inner check / minus glyphs at 12px. */
  iconStrokeWidth: 1.6,
  /** Figma Normal Shadows/Soft — drop on the elevated inner box. */
  shadow:          '0 8px 10px 0 rgba(7,7,7,0.12)',
  color: {
    neutral: {
      restingDefault:  { bg: '#ffffff' /* neutrals/surface/clear */,        border: '#e1e1e1' /* neutrals/border/default */ },
      restingHover:    { bg: 'rgba(7,7,7,0.06)' /* neutrals/overlays/light */, border: '#e1e1e1' },
      restingFocused:  { bg: '#ffffff',                                     border: 'rgba(7,7,7,0.2)' /* neutrals/border/focused */, ring: 'rgba(7,7,7,0.2)' },
      activeDefault:   { bg: '#4c4c4c' /* neutrals/surface/strong */,       icon: '#ffffff' /* neutrals/content/on-solid */ },
      activeHover:     { bg: '#2a2a2a' /* neutrals/surface/dark */ },
      activeFocused:   { bg: '#070707' /* neutrals/surface/inverse */,      border: '#ffffff' /* content/on-solid — 1px inset */, ring: 'rgba(7,7,7,0.2)' /* single 1px outer ring */ },
    },
    brand: {
      activeDefault:        { bg: '#005cf8' /* brand/primary/default */ },
      activeHover:          { bg: '#0042b7' /* brand/primary/hover */ },
      activeFocused:        { bg: '#002873' /* brand/primary/pressed */,    border: '#ffffff',                                     ring: '#87b3ff' /* brand/border/focused */ },
      /** Brand outer focus ring on Resting (replaces the neutral rgba(7,7,7,0.2) ring). */
      restingFocusedRing:   '#87b3ff',
    },
    shadow: {
      /** Outer 16×16 surface when shadow=Yes + Resting + Default — Figma neutrals/surface/subtle. */
      outerRestingDefault: '#f2f2f2',
      /** Outer 16×16 surface when shadow=Yes + Resting + Hover — Figma neutrals/surface/soft. */
      outerRestingHover:   '#cbcbcb',
      /** Inner 13×13 elevated tile fill. */
      innerBg:             '#ffffff',
    },
    disabled: {
      /** Flat #f2f2f2 across every variant when disabled — Figma neutrals/surface/disabled. */
      bg:   '#f2f2f2',
      /** Figma neutrals/content/disabled — check / minus glyph fill when disabled. */
      icon: '#cbcbcb',
    },
  },
} as const;

// ─── CheckboxCard tokens ─────────────────────────────────────────────────────
// Sourced from Figma "Checkbox Card [1.0]" (node 4885:35306).
// Variant axes: 2 intent × 3 type × 5 state × 2 curvedRadius = 60 visual cells.

export const checkboxCardTokens = {
  /** Figma frame width — 360px. */
  width:         360,
  /** Figma --md — outer padding. */
  padding:       16,
  /** Figma --sm — gap between content column and checkbox tile (interactive). */
  gap:           12,
  /** Figma --sm — gap inside Type=Avatars/Logos between media + text. */
  contentGap:    12,
  /** Read-Only + Disabled collapse the gap to 0 (no tile slot). */
  gapDisabled:   0,
  /** Figma --xxs — title/description and inner-title gaps. */
  stackGap:      4,
  /** Figma 1px outer border. */
  borderWidth:   1,
  /** Figma --sm — Curved Radius=No. */
  radius:        12,
  /** Figma --lg — Curved Radius=Yes. */
  radiusCurved:  24,
  /** Figma Avatar [1.0] size=lg — 48×48 media slot. */
  avatarSize:    48,
  /** Figma logo glyph slot — 40×40. */
  logoSize:      40,
  tile: {
    /** Outer 20×20 hit area. */
    size:            20,
    /** Visible 16×16 surface (inset 10%). */
    boxSize:         16,
    /** Inner 12×12 check glyph (inset 20%). */
    iconSize:        12,
    /** Figma --xs — tile corner radius. */
    radius:          4,
    borderWidth:     1,
    /** Stroke weight for the inner check glyph at 12px. */
    iconStrokeWidth: 1.6,
  },
  typography: {
    label: {
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    500,
      lineHeight:    1.4,
      /** Figma -1.5% of 14 ≈ -0.21px. */
      letterSpacing: -0.21,
    },
    subLabel: {
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** Figma -1.1% of 14 ≈ -0.154px. */
      letterSpacing: -0.154,
    },
    description: {
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** Figma -0.6% of 14 ≈ -0.084px. */
      letterSpacing: -0.084,
    },
  },
  badge: {
    height:        20,
    paddingX:      8,
    radius:        256,
    fontSize:      10,
    fontWeight:    500,
    lineHeight:    12,
    letterSpacing: 0.28,
  },
  color: {
    /** Figma neutrals/content/primary — label text. */
    label:           '#2a2a2a',
    /** Figma neutrals/content/secondary — sublabel + description. */
    subLabel:        '#6d6d6d',
    description:     '#6d6d6d',
    /** Figma brand/surface/clear — badge bg. */
    badgeBg:         '#cedfff',
    /** Figma brand/content/default — badge text. */
    badgeText:       '#005cf8',
    /** Figma neutrals/content/disabled — content tint in Disabled state. */
    disabledContent: '#cbcbcb',
    default: {
      bg:         '#ffffff' /* neutrals/surface/clear */,
      border:     '#e1e1e1' /* neutrals/border/default */,
      tileBg:     '#ffffff',
      tileBorder: '#e1e1e1',
    },
    hover: {
      /** Figma neutrals/overlays/light-x2 — surface overlay on hover. */
      bg:         'rgba(7,7,7,0.04)',
      border:     '#e1e1e1',
      /** Figma neutrals/overlays/light — tile picks up card hover. */
      tileBg:     'rgba(7,7,7,0.06)',
      tileBorder: '#e1e1e1',
    },
    neutralActive: {
      bg:         '#ffffff',
      /** Figma neutrals/border/strong — active outline. */
      border:     '#070707',
      /** Figma neutrals/surface/strong — filled checkbox in neutral active. */
      tileBg:     '#4c4c4c',
      /** Figma neutrals/content/on-solid — tick glyph. */
      tileTick:   '#ffffff',
    },
    brandActive: {
      bg:         '#ffffff',
      /** Figma brand/border/default — brand active outline. */
      border:     '#005cf8',
      /** Figma brand/primary/default — filled checkbox in brand active. */
      tileBg:     '#005cf8',
      /** Figma brand/content/on-solid — tick glyph. */
      tileTick:   '#ffffff',
    },
    readOnly: {
      /** Figma neutrals/surface/disabled. */
      bg:     '#f2f2f2',
      /** Figma neutrals/border/disabled. */
      border: '#f2f2f2',
    },
    disabled: {
      bg:     '#f2f2f2',
      border: '#f2f2f2',
    },
    focusRing: {
      /** Figma neutrals/border/focused — neutral focus halo. */
      neutral: 'rgba(7,7,7,0.2)',
      /** Figma brand/border/focused — brand focus halo. */
      brand:   '#87b3ff',
    },
  },
} as const;

// ─── RadioCard tokens ────────────────────────────────────────────────────────
// Sourced from Figma "Radio Button Card [1.0]" (node 4931:16118).
// Variant axes: 2 intent × 3 type × 5 state × 2 curvedRadius = 60 visual cells.

export const radioCardTokens = {
  /** Figma frame width — 360px. */
  width:         360,
  /** Figma --md — outer padding. */
  padding:       16,
  /** Figma --sm — gap between content column and radio tile (interactive). */
  gap:           12,
  /** Figma --sm — gap inside Type=Avatars/Logos between media + text. */
  contentGap:    12,
  /** Read-Only + Disabled collapse the gap to 0 (no tile slot). */
  gapDisabled:   0,
  /** Figma --xxs — title/description and inner-title gaps. */
  stackGap:      4,
  /** Figma 1px outer border. */
  borderWidth:   1,
  /** Figma --sm — Curved Radius=No. */
  radius:        12,
  /** Figma --lg — Curved Radius=Yes. */
  radiusCurved:  24,
  /** Figma Avatar [1.0] size=lg — 48×48 media slot. */
  avatarSize:    48,
  /** Figma logo glyph slot — 40×40. */
  logoSize:      40,
  tile: {
    /** Outer 20×20 hit area. */
    size:               20,
    /** Visible 16×16 circle (inset 10% of 20). */
    boxSize:            16,
    /** Figma Border/1-&-half — resting ring thickness. */
    borderWidth:        1.5,
    /** Figma border-3 — active ring thickness, same width/token as the standalone Radio component. */
    borderWidthActive:  3,
  },
  typography: {
    label: {
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    500,
      lineHeight:    1.4,
      /** Figma -1.5% of 14 ≈ -0.21px. */
      letterSpacing: -0.21,
    },
    subLabel: {
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** Figma -1.1% of 14 ≈ -0.154px. */
      letterSpacing: -0.154,
    },
    description: {
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** Figma -0.6% of 14 ≈ -0.084px. */
      letterSpacing: -0.084,
    },
  },
  badge: {
    height:        20,
    paddingX:      8,
    radius:        256,
    fontSize:      10,
    fontWeight:    500,
    lineHeight:    12,
    letterSpacing: 0.28,
  },
  color: {
    /** Figma neutrals/content/primary — label text. */
    label:           '#2a2a2a',
    /** Figma neutrals/content/secondary — sublabel + description. */
    subLabel:        '#6d6d6d',
    description:     '#6d6d6d',
    /** Figma brand/surface/clear — badge bg. */
    badgeBg:         '#cedfff',
    /** Figma brand/content/default — badge text. */
    badgeText:       '#005cf8',
    /** Figma neutrals/content/disabled — content tint in Disabled state. */
    disabledContent: '#cbcbcb',
    default: {
      bg:         '#ffffff' /* neutrals/surface/clear */,
      border:     '#e1e1e1' /* neutrals/border/default */,
      tileBg:     '#ffffff',
      tileBorder: '#e1e1e1',
    },
    hover: {
      /** Figma neutrals/overlays/light-x2 — surface overlay on hover. */
      bg:         'rgba(7,7,7,0.04)',
      border:     '#e1e1e1',
      /** Figma neutrals/overlays/light — tile picks up card hover. */
      tileBg:     'rgba(7,7,7,0.06)',
      tileBorder: '#e1e1e1',
    },
    neutralActive: {
      bg:         '#ffffff',
      /** Figma neutrals/border/strong — the card's own outer border. */
      border:     '#070707',
      /** Tile centre stays white; the thick coloured border creates the ring. */
      tileBg:     '#ffffff',
      /** Figma neutrals/content/primary — tile ring diverges from the card's own #070707 outer border. */
      tileBorder: '#2a2a2a',
    },
    brandActive: {
      bg:         '#ffffff',
      /** Figma brand/border/default — brand active outline. */
      border:     '#005cf8',
      tileBg:     '#ffffff',
      /** Figma brand/border/default — brand ring. */
      tileBorder: '#005cf8',
    },
    readOnly: {
      /** Figma neutrals/surface/disabled. */
      bg:     '#f2f2f2',
      /** Figma neutrals/border/disabled. */
      border: '#f2f2f2',
    },
    disabled: {
      bg:     '#f2f2f2',
      border: '#f2f2f2',
    },
    focusRing: {
      /** Figma neutrals/border/focused — neutral focus halo. */
      neutral: 'rgba(7,7,7,0.2)',
      /** Figma brand/border/focused — brand focus halo. */
      brand:   '#87b3ff',
    },
  },
} as const;

// ─── SwitchToggleCard tokens ─────────────────────────────────────────────────
// Sourced from Figma "Switch/Toggle Card [1.0]" (node 5337:76068).
// Variant axes: 6 type × 2 style × 2 active × 4 state × 2 outline = 192 visual cells.
//   • type:    basic | leftIcon | avatar | cardProvider | brand | company
//   • intent:  grey | brand   (Figma "🎨 Style")
//   • active:  bound to switch checked state
//   • state:   default | hover | readOnly | disabled
//   • outline: when checked, swap the F2 border for an intent-strong outline

export const switchToggleCardTokens = {
  /** Figma frame width — 360px. */
  width:         360,
  /** Figma --md — outer padding. */
  padding:       16,
  /** Figma --sm — gap between content column and switch. */
  gap:           12,
  /** Figma --sm — gap inside content row between media + text. */
  contentGap:    12,
  /** Figma --xxs — gap between title row and description. */
  stackGap:      4,
  /** Figma 1px outer border. */
  borderWidth:   1,
  /** Figma --sm — outer corner radius. */
  radius:        12,
  media: {
    /** Figma media slot — 32×32 for Type=Avatar/LeftIcon/Brand/Company. */
    size:                  32,
    /** Figma media slot width for Type=Card Provider — 32×24 card aspect. */
    cardWidth:             32,
    /** Figma media slot height for Type=Card Provider. */
    cardHeight:            24,
    /** Figma --xs — rounded-square frame for Brand/Company/Card Provider. */
    squareRadius:          8,
    /** Figma --full — circular frame for LeftIcon/Avatar. */
    circleRadius:          999,
    /** Outlined circle border for Type=LeftIcon. */
    leftIconBorderWidth:   1,
  },
  typography: {
    label: {
      /** Figma TypeScale/H5/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/H5/Size = 18. */
      fontSize:      18,
      /** Figma TypeScale/H5/Weight = Medium. */
      fontWeight:    500,
      lineHeight:    1.3,
      letterSpacing: 0,
    },
    subLabel: {
      /** Figma TypeScale/Label-sm-Regular/Font. */
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    400,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
    description: {
      /** Figma TypeScale/Body-sm/Font. */
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** Figma -0.6% of 14 ≈ -0.084px. */
      letterSpacing: -0.084,
    },
  },
  badge: {
    height:        20,
    paddingX:      8,
    radius:        256,
    fontSize:      10,
    fontWeight:    500,
    lineHeight:    12,
    letterSpacing: 0.28,
  },
  color: {
    /** Figma neutrals/content/primary — label text. */
    label:           '#2a2a2a',
    /** Figma neutrals/content/secondary — sublabel + description. */
    subLabel:        '#6d6d6d',
    description:     '#6d6d6d',
    /** Figma brand/surface/clear — badge bg. */
    badgeBg:         '#cedfff',
    /** Figma brand/content/default — badge text. */
    badgeText:       '#005cf8',
    /** Figma neutrals/border/default — outline circle for LeftIcon frame. */
    leftIconBorder:  '#e1e1e1',
    default: {
      bg:     '#ffffff' /* neutrals/surface/clear */,
      border: '#f2f2f2' /* neutrals/border/subtle */,
    },
    readOnly: {
      /** Figma neutrals/surface/disabled. */
      bg:     '#f2f2f2',
      /** Figma neutrals/border/disabled. */
      border: '#f2f2f2',
    },
    disabled: {
      bg:          '#f2f2f2',
      border:      '#f2f2f2',
      /** Figma neutrals/content/muted — label dimmed in Disabled. */
      label:       '#8f8f8f',
      /** Figma neutrals/content/disabled — sub-label + description. */
      subLabel:    '#cbcbcb',
      description: '#cbcbcb',
    },
  },
  shadow: {
    /** Figma Normal Shadows/Strong — applied on Hover only. */
    hover:
      '0 9px 20px 0 rgba(7,7,7,0.12), ' +
      '0 36px 36px 0 rgba(7,7,7,0.08), ' +
      '0 80px 48px 0 rgba(7,7,7,0.08), ' +
      '0 143px 57px 0 rgba(0,0,0,0.01), ' +
      '0 223px 63px 0 rgba(0,0,0,0)',
  },
} as const;

// ─── Radio tokens ────────────────────────────────────────────────────────────
// Sourced from Figma "Radio [1.0]" (node 4888:9837).
// Variant axes: 2 brand × 2 active × 2 shadow × 4 state (Default/Hover/Focused/Disabled) = 32 visual cells.

export const radioTokens = {
  /** 20×20 outer click target (Figma frame). */
  size:               20,
  /** Visible 16×16 circle (Figma Base/Bg, inset 10% of 20). */
  boxSize:            16,
  /** Elevated 13×13 inner tile for Resting + Shadow=Yes (inset 17.5% of 20). */
  innerSize:          13,
  /** Floating dot for Active=Yes + Shadow=Yes only (inset 25% of 20 — 10×10). Shadow=No renders Active as a hollow ring with no dot. */
  dotSize:            10,
  /** Default ring thickness when Resting — Figma Border/1-&-half. */
  borderWidth:        1.5,
  /** Ring thickness when Active=Yes + Shadow=No (hollow ring, centre stays visible — Figma border-3). */
  borderWidthActive:  3,
  /** Figma Normal Shadows/Default — dual drop applied to the floating inner tile/dot (never the outer circle) when Shadow=Yes. */
  shadowDefault:      '0 4px 32px 0 rgba(7,7,7,0.08), 0 -4px 32px 0 rgba(7,7,7,0.08)',
  color: {
    neutral: {
      restingDefault:  { bg: '#ffffff' /* neutrals/surface/clear */,         border: '#e1e1e1' /* neutrals/border/default */ },
      restingHover:    { bg: '#fcfcfc' /* neutrals/surface/default */,       border: '#e1e1e1' },
      restingFocused:  { bg: '#ffffff',                                      border: 'rgba(7,7,7,0.2)' /* neutrals/border/focused */, ring: 'rgba(7,7,7,0.2)' },
      activeDefault:   { bg: '#ffffff' /* neutrals/surface/clear — not filled */, border: '#2a2a2a' /* neutrals/content/primary — 3px ring */ },
      activeHover:     { bg: '#f2f2f2' /* neutrals/surface/subtle */,        border: '#070707' /* neutrals/content/inverse */ },
      activeFocused:   { bg: '#ffffff',                                      border: '#2a2a2a',                                      ring: 'rgba(7,7,7,0.2)' /* white gap + 2px outer ring (additive) */ },
    },
    brand: {
      activeDefault:        { bg: '#ffffff',                                 border: '#005cf8' /* brand/border/default */ },
      activeHover:          { bg: '#ebf2ff' /* brand/surface/clear */,       border: '#0042b7' /* brand/border/dark */ },
      activeFocused:        { bg: '#ffffff',                                 border: '#005cf8',                                      ring: '#87b3ff' /* brand/border/focused — white gap + 2px outer ring */ },
      /** Brand outer focus ring on Resting (replaces the neutral rgba(7,7,7,0.2) ring). */
      restingFocusedRing:   '#87b3ff',
    },
    shadow: {
      /** Outer 16×16 surface when shadow=Yes + Resting + Default — Figma neutrals/surface/subtle. */
      outerRestingDefault: '#f2f2f2',
      /** Outer 16×16 surface when shadow=Yes + Resting + Hover — Figma neutrals/surface/soft. */
      outerRestingHover:   '#cbcbcb',
      /** Inner 13×13 elevated tile fill — Resting/Default — Figma neutrals/surface/clear. */
      innerDefaultBg:      '#ffffff',
      /** Inner 13×13 elevated tile fill — Resting/Hover — Figma neutrals/surface/subtle. */
      innerHoverBg:        '#f2f2f2',
      /** Outer 16×16 (solid fill, no border) when shadow=Yes + Active + Default — Figma neutrals/surface/dark. */
      outerActiveDefault:  '#2a2a2a',
      /** Outer 16×16 when shadow=Yes + Active + Hover — Figma neutrals/content/inverse. */
      outerActiveHover:    '#070707',
      /** Floating 10×10 dot for shadow=Yes + Active (Default/Hover/Focused, neutral) — Figma neutrals/surface/clear. */
      dotBg:               '#ffffff',
      /** Outer 16×16 when shadow=Yes + Active + Default (brand) — Figma brand/primary/default. */
      brandOuterActiveDefault: '#005cf8',
      /** Outer 16×16 when shadow=Yes + Active + Hover (brand) — Figma brand/surface/strong. */
      brandOuterActiveHover:   '#0042b7',
      /** Floating dot on shadow=Yes + Active + Hover (brand only) — Figma brand/surface/clear. Diverges from the white dot used elsewhere. */
      brandDotHover:           '#ebf2ff',
    },
    disabled: {
      /** Flat #f2f2f2 across every variant when disabled — Figma neutrals/surface/disabled. */
      bg:  '#f2f2f2',
      /** Figma neutrals/border/disabled — Active ring collapses to disabled tone. */
      box: '#f2f2f2',
    },
  },
} as const;

// ─── SwitchToggleItem tokens ─────────────────────────────────────────────────
// Sourced from Figma "Switch/Toggle Items [1.0]" (node 5335:73967).
// Variant axes: 4 type × 3 state × 3 scale = 36 visual cells.
//   • type:  light | dark | brand | greyX (greyX renders the X glyph)
//   • state: default | active | disabled
//   • scale: medium=16 | small=14 | xSmall=12

export const switchToggleItemTokens = {
  scale: {
    /** Figma 📏 Scale=Medium. */
    medium: 16,
    /** Figma 📏 Scale=Small. */
    small:  14,
    /** Figma 📏 Scale=x-Small. */
    xSmall: 12,
  },
  color: {
    light: {
      default:  { bg: '#ffffff' /* Neutrals/Surface/Clear */,    fg: '#cbcbcb' /* Neutrals/Content/Faint */ },
      active:   { bg: '#ffffff' /* Neutrals/Surface/Clear */,    fg: '#2a2a2a' /* Neutrals/Content/Primary */ },
      disabled: { bg: '#f2f2f2' /* Neutrals/Surface/Disabled */, fg: '#cbcbcb' /* Neutrals/Content/Disabled */ },
    },
    dark: {
      default:  { bg: '#ffffff' /* Neutrals/Surface/Clear */,    fg: '#cbcbcb' /* Neutrals/Content/Faint */ },
      active:   { bg: '#2a2a2a' /* Neutrals/Surface/Dark */,     fg: '#ffffff' /* Neutrals/Content/On-solid */ },
      disabled: { bg: '#f2f2f2' /* Neutrals/Surface/Disabled */, fg: '#cbcbcb' /* Neutrals/Content/Disabled */ },
    },
    brand: {
      default:  { bg: '#ffffff' /* Neutrals/Surface/Clear */,    fg: '#cbcbcb' /* Neutrals/Content/Faint */ },
      active:   { bg: '#ffffff' /* Constants/White */,           fg: '#005cf8' /* Brand/Content/Default */ },
      disabled: { bg: '#f2f2f2' /* Neutrals/Surface/Disabled */, fg: '#cbcbcb' /* Neutrals/Content/Disabled */ },
    },
    greyX: {
      /** Grey X renders the cross glyph; its "active" state stays at the
       *  same neutral tones as default (the design's "always-faint" indicator). */
      default:  { bg: '#ffffff' /* Neutrals/Surface/Clear */,    fg: '#cbcbcb' /* Neutrals/Content/Faint */ },
      active:   { bg: '#ffffff' /* Neutrals/Surface/Clear */,    fg: '#cbcbcb' /* Neutrals/Content/Faint */ },
      disabled: { bg: '#f2f2f2' /* Neutrals/Surface/Disabled */, fg: '#cbcbcb' /* Neutrals/Content/Disabled */ },
    },
  },
} as const;

// ─── SwitchToggle tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Switch/Toggle [1.0]" (node 5335:74691).
// Variant axes: 4 state × 3 active × 2 icon × 2 rings × 3 size = 144 visual cells.
//   • state: default | hover | pressed | disabled  (driven by :hover / :active / :disabled / :focus-visible)
//   • active: No | Yes-Grey | Yes-Brand  (modelled as checked:boolean + intent:'grey'|'brand')
//   • icon:  No | Yes  (showIcon)
//   • size:  medium=44×24 | small=37×20 | xSmall=29×16

export const switchToggleTokens = {
  geometry: {
    /** Figma 📏 Size=Medium — 44×24 track, 3px padding, 18×18 thumb. */
    medium: { width: 44, height: 24, padding: 3, paddingPressed: 4, thumb: 18, thumbPressed: 16 },
    /** Figma 📏 Size=Small — 37×20 track, 2px padding, 16×16 thumb. */
    small:  { width: 37, height: 20, padding: 2, paddingPressed: 3, thumb: 16, thumbPressed: 14 },
    /** Figma 📏 Size=x-Small — 29×16 track, 2px padding, 12×12 thumb. */
    xSmall: { width: 29, height: 16, padding: 2, paddingPressed: 3, thumb: 12, thumbPressed: 10 },
  },
  track: {
    off: {
      default:  { bg: '#f2f2f2' /* Neutrals/Surface/Disabled */ },
      hover:    { bg: '#f2f2f2' /* Neutrals/Surface/Subtle */,  border: '#f2f2f2' /* Neutrals/Border/Subtle */ },
      pressed:  { bg: '#f2f2f2' /* Neutrals/Surface/Disabled */ },
      disabled: { bg: '#ffffff' /* Neutrals/Surface/Clear */,   border: '#f2f2f2' /* Neutrals/Border/Disabled */ },
    },
    grey: {
      default:  { bg: '#2a2a2a' /* Neutrals/Surface/Dark */ },
      hover:    { bg: '#070707' /* Neutrals/Surface/Inverse */ },
      pressed:  { bg: '#2a2a2a' /* Neutrals/Surface/Dark — padding shrinks instead */ },
    },
    brand: {
      default:  { bg: '#005cf8' /* Brand/Surface/Base */ },
      hover:    { bg: '#0042b7' /* Brand/Surface/Strong */ },
      pressed:  { bg: '#005cf8' /* Brand/Surface/Base — padding shrinks instead */ },
    },
    /** Figma opacity-20 — applied to whole track when ON + disabled. */
    disabledOnOpacity: 0.2,
  },
  thumb: {
    /** Thumb base bg — white in every state except OFF + disabled. */
    bg:            '#ffffff' /* Neutrals/Surface/Clear */,
    /** Thumb bg when OFF + disabled (with no shadow). */
    bgDisabledOff: '#f2f2f2' /* Neutrals/Surface/Disabled */,
    /** Glyph color when OFF (× cross, icon=Yes). */
    fgOff:         '#cbcbcb' /* Neutrals/Content/Faint */,
    /** Glyph color when ON + intent=grey (✓ check). */
    fgOnGrey:      '#2a2a2a' /* Neutrals/Content/Primary */,
    /** Glyph color when ON + intent=brand (✓ check). */
    fgOnBrand:     '#005cf8' /* Brand/Content/Default */,
    /** Glyph color when OFF + disabled (× cross at disabled-faint). */
    fgDisabled:    '#cbcbcb' /* Neutrals/Content/Disabled */,
    /** Figma Normal Shadows/Strong — applied to thumb when not (OFF + disabled). */
    shadow:
      '0 9px 20px 0 rgba(7,7,7,0.12), 0 36px 36px 0 rgba(7,7,7,0.08), 0 80px 48px 0 rgba(7,7,7,0.08), 0 143px 57px 0 rgba(0,0,0,0.01), 0 223px 63px 0 rgba(0,0,0,0)',
  },
  focusRing: {
    /** Single 3px halo using Neutrals/Overlays/Soft (rgba(7,7,7,0.08)). */
    off:   '0 0 0 3px rgba(7, 7, 7, 0.08)',
    /** Two concentric rings — Neutrals/Overlays/Heavy (rgba(7,7,7,0.4))
     *  rendered at opacity 0.2, with the inner ring compositing twice. */
    grey:  '0 0 0 3px rgba(7, 7, 7, 0.16), 0 0 0 6px rgba(7, 7, 7, 0.08)',
    /** Two concentric rings — Brand/Surface/Default (#3582ff) at opacity 0.2. */
    brand: '0 0 0 3px rgba(53, 130, 255, 0.36), 0 0 0 6px rgba(53, 130, 255, 0.2)',
  },
} as const;

// ─── SwitchToggleLabel tokens ─────────────────────────────────────────────────
// Sourced from Figma "Switch/Toggle Label [1.0]" (node 5337:74839).
// Variant axes: 2 style (grey | brand) × 2 rightSwitch × 2 active × 4 state
//   (default | active | read-only | disabled) × 2 description = 64 visual cells.
//   Composes <SwitchToggle> + label (H5) + sublabel + badge + description + link.
//   The "label" type-scale is H5 (18 Medium) — distinct from CheckboxLabel /
//   RadioLabel which use Label-md-Medium (14).

export const switchToggleLabelTokens = {
  maxWidth: 300,                            // Figma frame width
  gap: {
    switchToText: 8,                        // Figma --xs (gap SwitchToggle ↔ content column)
    textItems:    4,                        // Figma --xxs (gap title/description/link)
  },
  typography: {
    label: {
      fontFamily:    'Satoshi',             // Figma TypeScale/H5/Font
      fontSize:      18,                    // Figma TypeScale/H5/Size
      fontWeight:    500,                   // Figma TypeScale/H5/Weight = Medium
      lineHeight:    1.3,                   // Figma H5 line-height
      letterSpacing: 0,                     // Figma H5 letterSpacing = 0
    },
    subLabel: {
      fontFamily:    'Satoshi',             // Figma TypeScale/Label-md-Regular/Font
      fontSize:      14,                    // Figma TypeScale/Label-md-Regular/Size
      fontWeight:    400,                   // Figma TypeScale/Label-md-Regular/Weight = Regular
      lineHeight:    1.4,
      letterSpacing: -0.154,                // Figma -1.1% of 14 ≈ -0.154px
    },
    description: {
      fontFamily:    'Satoshi',             // Figma TypeScale/Body-sm/Font
      fontSize:      14,                    // Figma TypeScale/Body-sm/Size
      fontWeight:    400,
      lineHeight:    1.4,
      letterSpacing: -0.084,                // Figma -0.6% of 14 ≈ -0.084px
    },
    linkLabel: {
      fontFamily: 'Satoshi',                // Figma Font Family/Primary
      fontSize:   12,                       // Figma Button/Typography/Font Size
      fontWeight: 600,                      // Figma Font Weight/SemiBold
      lineHeight: 1.5,                      // Figma leading-[1.5]
    },
  },
  badge: {
    height:        20,                      // Figma 01/Height
    paddingX:      8,                       // Figma 01/Equal Padding Pill
    radius:        256,                     // Figma --pill
    fontSize:      10,                      // Figma 01/Font Size
    fontWeight:    500,                     // Figma Font Weight/Medium
    lineHeight:    12,                      // Figma leading-[12px]
    letterSpacing: 0.28,                    // Figma tracking-[0.28px]
  },
  link: {
    padding: 4,                             // Figma --xxs (p-1)
    radius:  8,                             // Figma --xs-8 (rounded-[8px])
    gap:     4,                             // Figma Button/Scale-Tetiary/Content Spacing
  },
  color: {
    label:           '#2a2a2a',                  // Figma neutrals/content/primary
    subLabel:        '#6d6d6d',                  // Figma neutrals/content/secondary
    description:     '#6d6d6d',                  // Figma neutrals/content/secondary
    link:            '#6d6d6d',                  // Figma neutrals/content/secondary — Link Label resting
    linkHover:       '#2a2a2a',                  // Matches LinkButton neutral hover
    linkFocusRing:   'rgba(7, 7, 7, 0.2)',       // Matches LinkButton neutral focus ring
    disabled:        '#cbcbcb',                  // Figma neutrals/content/disabled
    badgeBackground: '#cedfff',                  // Figma brand/surface/clear
    badgeText:       '#005cf8',                  // Figma brand/content/default
  },
} as const;

// ─── IntegrationToggle tokens ─────────────────────────────────────────────────
// Sourced from Figma "Integration Switch/Toggle [1.0]" (node 5347:82511).
// Variant axes: 3 type × 2 style × 2 alignment × 2 active = 24 visual cells.
//   • type:      default | bottomOutline | contained   (Figma "🧩 Type")
//   • intent:    grey | brand                          (Figma "🎨 Style")
//   • alignment: vertical | horizontal                 (Figma "↔️ Alignment")
//   • active:    bound to switch checked state         (Figma "🟢 Active")

export const integrationToggleTokens = {
  width: {
    /** Figma vertical card width — 310px. */
    vertical:   310,
    /** Figma horizontal card width — 544px. */
    horizontal: 544,
  },
  /** Figma --md — vertical card padding. */
  padding:           16,
  /** Figma --sm — horizontal card padding. */
  paddingHorizontal: 12,
  /** Figma --sm — outer corner radius. */
  radius:            12,
  /** Figma 1px outer border. */
  borderWidth:       1,
  /** Figma --sm — gap between header column elements. */
  rowGap:            12,
  /** Figma --xxs — gap inside title row. */
  stackGap:          4,
  /** Figma --xs — gap between media and content (horizontal). */
  contentGap:        8,
  /** Figma --sm — gap above the manage section. */
  manageSectionGap:  12,
  media: {
    /** Figma media slot (Brand logo) — 32×32. */
    size:   32,
    /** Figma --full — circular brand logo frame. */
    radius: 999,
  },
  typography: {
    label: {
      /** Figma TypeScale/Label-md-Medium/Font. */
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    500,
      lineHeight:    1.4,
      /** Figma -1.5% of 14 ≈ -0.21px. */
      letterSpacing: -0.21,
    },
    subLabel: {
      /** Figma TypeScale/Label-sm-Regular/Font. */
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    400,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
    description: {
      /** Figma TypeScale/Body-sm/Font. */
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** Figma -0.6% of 14 ≈ -0.084px. */
      letterSpacing: -0.084,
    },
    manage: {
      fontFamily: 'Satoshi',
      /** Figma Button/Typography/Font Size. */
      fontSize:   12,
      /** Figma Font Weight/Medium. */
      fontWeight: 500,
      lineHeight: 1.4,
    },
  },
  badge: {
    height:        20,
    paddingX:      8,
    radius:        256,
    fontSize:      10,
    fontWeight:    500,
    lineHeight:    12,
    letterSpacing: 0.28,
  },
  manage: {
    /** Manage button — 32h fits 14px gear + 12px label. */
    height:          32,
    /** Figma Button/Scale-Primary+Secondary/H-Padding. */
    paddingX:        12,
    /** Gap between gear icon and label. */
    gap:             6,
    /** Figma Button/Radius/Radius-Box. */
    radius:          8,
    /** Figma Button/Icon/Icon Size. */
    iconSize:        14,
    iconStrokeWidth: 1.5,
  },
  color: {
    /** Figma neutrals/surface/clear. */
    bg:              '#ffffff',
    /** Figma neutrals/border/subtle. */
    border:          '#f2f2f2',
    /** Figma neutrals/border/default — between header and manage section. */
    divider:         '#e1e1e1',
    /** Figma neutrals/content/primary. */
    label:           '#2a2a2a',
    /** Figma neutrals/content/secondary. */
    subLabel:        '#6d6d6d',
    description:     '#6d6d6d',
    /** Figma brand/surface/clear. */
    badgeBg:         '#cedfff',
    /** Figma brand/content/default. */
    badgeText:       '#005cf8',
    /** Figma neutrals/border/default. */
    manageBorder:    '#e1e1e1',
    /** Figma neutrals/content/primary. */
    manageText:      '#2a2a2a',
    /** Computed neutral overlay for hover state. */
    manageHoverBg:   'rgba(7, 7, 7, 0.04)',
    focusRing: {
      /** Neutral focus ring matches LinkButton neutral. */
      grey:  'rgba(7, 7, 7, 0.2)',
      /** Brand focus ring tinted 32%. */
      brand: 'rgba(0, 92, 248, 0.32)',
    },
    disabled: {
      /** Figma neutrals/surface/disabled. */
      bg:           '#f2f2f2',
      border:       '#f2f2f2',
      /** Figma neutrals/content/muted. */
      label:        '#8f8f8f',
      /** Figma neutrals/content/disabled. */
      subLabel:     '#cbcbcb',
      description:  '#cbcbcb',
      manageText:   '#cbcbcb',
    },
  },
} as const;

// ─── Slider tokens ───────────────────────────────────────────────────────────
// Sourced from Figma "Slider [1.0]" (node 5289:8366).
// Variant axis: Percentage (0% | 25% | 50% | 75% | 100%) — purely visual demos
// of fill progression; the production component is generic over min/max/step.
// Structure: Text row (Label + (Optional) + Value) above a Slider row
// (BG + Progress(ProgressLine + Dot(Base ellipse 16×16 + Top ellipse 6×6))).

export const sliderTokens = {
  geometry: {
    /** Figma — gap between label row (y=0..18) and slider row (y=22..38) = 4. */
    headerGap:    4,
    /** Figma — gap between Label (ends x=30) and (Optional) (starts x=32) = 2. */
    labelGap:     2,
    /** Figma Slider frame height — driven by thumb diameter. */
    sliderHeight: 16,
    /** Figma BG / Progress Line height = 6. */
    trackHeight:  6,
    /** Figma corner radius = Full (999) on both BG and Progress Line. */
    trackRadius:  999,
    /** Figma Dot frame = 16×16 (Base ellipse fills it). */
    thumbSize:    16,
    /** Figma Top ellipse = 6×6 centered inside the 16×16 Base (radius 3px). */
    thumbDotSize: 6,
  },
  track: {
    /** Figma Neutrals/Surface/Disabled — BG track unfilled. */
    bg:   '#f2f2f2',
    /** Figma Brand/Surface/Base — Progress Line filled portion. */
    fill: '#005cf8',
  },
  thumb: {
    /** Figma Neutrals/Surface/Clear — Base ellipse fill. */
    bg:          '#ffffff',
    /** Figma Neutrals/Surface/Subtle — Top ellipse at Percentage=0% (matches BG, near-invisible). */
    dotAtMin:    '#f2f2f2',
    /** Figma Brand/Surface/Base — Top ellipse when value > min (matches the fill). */
    dotActive:   '#005cf8',
    /** Neutrals/Content/Disabled — inner dot when disabled. */
    dotDisabled: '#cbcbcb',
    /** Figma toggle/switch effect — drop shadow on Base ellipse. */
    shadow:
      '0 2px 4px 0 rgba(14, 18, 27, 0.03), 0 6px 10px 0 rgba(14, 18, 27, 0.06)',
  },
  /** Brand focus ring — matches SwitchToggle.focusRing.brand inner (Brand/Surface/Default @ 0.36). */
  focusRing: '0 0 0 3px rgba(53, 130, 255, 0.36)',
  typography: {
    label: {
      /** Figma TypeScale/Label-sm-Medium/Font. */
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    500,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
    optional: {
      /** Figma TypeScale/Label-sm-Regular/Font. */
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    400,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
    value: {
      /** Figma TypeScale/Label-sm-Regular/Font. */
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    400,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
  },
  color: {
    /** Figma Neutrals/Content/Primary — Label text. */
    label:         '#2a2a2a',
    /** Figma Neutrals/Content/Muted — (Optional) text. */
    optional:      '#8f8f8f',
    /** Figma Neutrals/Content/Secondary — value text. */
    value:         '#6d6d6d',
    /** Neutrals/Content/Muted — label when disabled. */
    labelDisabled: '#8f8f8f',
    /** Neutrals/Content/Disabled — value when disabled. */
    valueDisabled: '#cbcbcb',
  },
} as const;

export const rangeSliderTokens = {
  geometry: {
    /** Figma — gap between label row and slider row = 4. */
    headerGap:    4,
    /** Figma — gap between Label and (Optional) = 2. */
    labelGap:     2,
    /** Figma Slider frame height — driven by thumb diameter. */
    sliderHeight: 16,
    /** Figma BG / Progress Line height = 6 (same as Slider). */
    trackHeight:  6,
    /** Figma corner radius = Full (999) on both BG and Progress Line. */
    trackRadius:  999,
    /** Figma Dot frame = 16×16 (Base ellipse fills it) — both thumbs. */
    thumbSize:    16,
    /** Figma Top ellipse = 6×6 centered inside the 16×16 Base (radius 3px). */
    thumbDotSize: 6,
  },
  track: {
    /** Figma Neutrals/Surface/Disabled — BG track unfilled. */
    bg:   '#f2f2f2',
    /** Figma Brand/Surface/Base — Progress Line between thumbs. */
    fill: '#005cf8',
  },
  thumb: {
    /** Figma Neutrals/Surface/Clear — Base ellipse fill. */
    bg:          '#ffffff',
    /** Figma Neutrals/Surface/Subtle — Top ellipse when no fill segment (lower==upper). */
    dotAtMin:    '#f2f2f2',
    /** Figma Brand/Surface/Base — Top ellipse when fill segment exists (lower<upper). */
    dotActive:   '#005cf8',
    /** Neutrals/Content/Disabled — inner dot when disabled. */
    dotDisabled: '#cbcbcb',
    /** Figma toggle/switch effect — drop shadow on Base ellipse. */
    shadow:
      '0 2px 4px 0 rgba(14, 18, 27, 0.03), 0 6px 10px 0 rgba(14, 18, 27, 0.06)',
  },
  /** Brand focus ring — matches Slider.focusRing (Brand/Surface/Default @ 0.36). */
  focusRing: '0 0 0 3px rgba(53, 130, 255, 0.36)',
  typography: {
    label: {
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    500,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
    optional: {
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    400,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
    value: {
      fontFamily:    'Satoshi',
      fontSize:      12,
      fontWeight:    400,
      lineHeight:    1.5,
      letterSpacing: 0,
    },
  },
  color: {
    /** Figma Neutrals/Content/Primary — Label text. */
    label:         '#2a2a2a',
    /** Figma Neutrals/Content/Muted — (Optional) text. */
    optional:      '#8f8f8f',
    /** Figma Neutrals/Content/Secondary — value text. */
    value:         '#6d6d6d',
    /** Neutrals/Content/Muted — label when disabled. */
    labelDisabled: '#8f8f8f',
    /** Neutrals/Content/Disabled — value when disabled. */
    valueDisabled: '#cbcbcb',
  },
} as const;

// ─── Rating tokens ───────────────────────────────────────────────────────────
// Sourced from Figma "Rating Items [1.0]" (5288:2929), "Rating Cell [1.0]"
// (5288:192) and "Rating & Review [1.0]" (5288:122), page "Rating"
// (canvas 4621:22).
// Variant axes (Rating Items):
//   • type: Star Rating | Heart
//   • style: Outline | Twotone | Half | Solid — modelled as a single
//     `fillState` axis (empty | half | full): Outline → empty, Half → half,
//     Solid → full. Each icon is rendered as an outline base (`empty` color)
//     with a solid overlay clipped to 0/50/100% width — this is exactly how
//     the Figma "Half" variant itself composes (outline + 50%-clipped solid).
// Icon sizes (sm/md/lg) reuse the existing `@orvain/icons` size scale
// (16/20/24) — Figma only renders the 20px (md) instance, sm/lg are
// generated from the same scale used by every other icon-driven component.
export const ratingTokens = {
  geometry: {
    /** Figma "Rating" row (5288:140) — gap between adjacent icons. */
    itemGap:  2,
    /** `@orvain/icons` IconSizeToken scale — sm. */
    sizeSm:   16,
    /** Figma Sizing/20 / Button/Icon/Icon Size — md (the only size Figma renders). */
    sizeMd:   20,
    /** `@orvain/icons` IconSizeToken scale — lg. */
    sizeLg:   24,
  },
  color: {
    /** Neutrals/Content/Faint — empty icon (outline base, unfilled). */
    empty:     '#cbcbcb',
    /** Constants/Warning — Star Rating solid fill. */
    starFill:  '#ff9000',
    /** Constants/Error — Heart solid fill. */
    heartFill: '#ec0d33',
  },
  /** Brand focus ring — matches Slider.focusRing (Brand/Surface/Default @ 0.36). */
  focusRing: '0 0 0 3px rgba(53, 130, 255, 0.36)',
  typography: {
    /** Figma TypeScale/Label-md-Medium/Font — value/count text next to the icons. */
    value: {
      fontFamily:    'Satoshi',
      fontSize:      14,
      fontWeight:    500,
      lineHeight:    1.4,
      letterSpacing: -0.21,
    },
  },
  textColor: {
    /** Neutrals/Content/Primary — value text (e.g. "4.5"). */
    value: '#2a2a2a',
    /** Neutrals/Content/Secondary — count/review text (e.g. "5.2K Ratings"). */
    count: '#6d6d6d',
  },
} as const;

// ─── RatingBar tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Rating Type Items [1.0]" (5321:17820, "⭐️ Progress"
// variant) on the "Rating" page (canvas 4621:22). A single distribution row:
// Label (fixed 50px) + Progress Bar [1.0] (flex-1, 24px, radius 999,
// track = Neutrals/Overlays/Soft) + percentage text.
export const ratingBarTokens = {
  geometry: {
    /** Figma gap (sm) between label / bar / percentage. */
    gap:         12,
    /** Figma Label column width. */
    labelWidth:  50,
    /** Figma Progress Bar [1.0] height. */
    barHeight:   24,
    /** Figma Full — fully-rounded track + fill. */
    barRadius:   999,
  },
  color: {
    /** Neutrals/Overlays/Soft — unfilled track. */
    track:         'rgba(7, 7, 7, 0.08)',
    /** Brand/Surface/Base — default ("brand") fill, matches the Figma sample fill. */
    fillBrand:     '#fdda2a',
    /** Constants/Warning — "warning" intent fill. */
    fillWarning:   '#ff9000',
  },
  typography: {
    /** Figma TypeScale/Label-l-Medium/Font — label + percentage text. */
    text: {
      fontFamily:    'Satoshi',
      fontSize:      16,
      fontWeight:    500,
      lineHeight:    1.4,
      letterSpacing: -0.24,
    },
  },
  textColor: {
    /** Neutrals/Content/Primary — label + percentage text. */
    text: '#2a2a2a',
  },
} as const;

// ─── RatingBarItem tokens ────────────────────────────────────────────
// Sourced from Figma "Rating Bar Items [3.0]" (5307:15333). A decorative
// gauge atom: Type (Vehicle=semicircular tick gauge with car glyph,
// Wave=arc of vertical bars) × State (Empty/Half/Completed). Colors pulled
// verbatim from mcp_figma_get_variable_defs on the node — Brand/Surface/Clear
// (#ebf2ff) shown at 30% opacity for empty ticks, Brand/Surface/Base
// (#005cf8) for vehicle fills, Success/Surface/Base (#2ed714) for wave fills.

export const ratingBarItemTokens = {
  color: {
    /** Vehicle empty-tick color — Brand/Surface/Clear (from get_variable_defs on 5307:15333). */
    vehicleTrack:          '#ebf2ff',
    /** Vehicle empty-tick opacity — Figma inlines opacity="0.3" on every non-filled tick group. */
    vehicleTrackOpacity:   0.3,
    /** Brand/Surface/Base — filled vehicle tick + car glyph body. */
    vehicleFill:           '#005cf8',
    /** Wave empty-tick color — Neutrals/Overlays/Soft (7,7,7 @ 0.08). Base hex, opacity applied separately. */
    waveTrack:             '#070707',
    /** Wave empty-tick opacity — Figma inlines the 0.08 alpha as a separate opacity attribute after export. */
    waveTrackOpacity:      0.08,
    /** Success/Surface/Base — filled wave bar color. */
    waveFill:              '#2ed714',
  },
  geometry: {
    /** Figma frame heights differ per variant — auto-cropped by Figma to visible content. */
    vehicleEmptyViewBox:      '0 0 400 400',
    vehicleHalfViewBox:       '0 0 400 385',
    vehicleCompletedViewBox:  '0 0 400 372',
    /** Wave frames are all 400×213.7 → rounded to 214. */
    waveViewBox:              '0 0 400 214',
  },
} as const;

// ─── SteppedSlider tokens ────────────────────────────────────────────
// Sourced from Figma "Range Slider Items [2.0]" (5321:55223).
// Axes: Type (01 dots / 02 gradient / 03 chevron) × State (Empty/Entry/
// Half/Full — discrete value progressions, not interaction states).

export const steppedSliderTokens = {
  geometry: {
    /** Figma "Range Slider Items [2.0]" frame height — 300×32, the entire row is the track (Types 01/02). */
    trackHeight:      32,
    /** Figma Full (999) corner radius — pill track. */
    trackRadius:      999,
    /** Figma --xxs (4) — inner padding so the white thumb sits 4px inset on top, bottom, and both edges of the track. */
    trackPadding:     4,
    /** Figma circular thumb diameter — trackHeight (32) − 2×trackPadding (4) = 24. */
    thumbSize:        24,
    /** Figma Full — circular thumb (dots/gradient variants). */
    thumbRadius:      999,
    /** Figma "Progress Bar Items [2.0]" sub-frame — Type 03's track is thin (12px), vertically centred in the 32px row, unlike Types 01/02 where the track fills the full row. */
    chevronTrackHeight: 12,
    /** Figma "Action" pill outer width. */
    chevronWidth:     52,
    /** Figma "Action" pill outer height — floats over the thin 12px track, centred in the 32px row. */
    chevronHeight:    30,
    /** Figma "Progress" wrapper — 1px inset from the track's left edge at pos=0. */
    chevronInset:     1,
    /** Figma Action pill is justify-between: 52 − 2×1 border − 2×5 padding − 2×14 icons = 12px between the arrows. */
    chevronGap:       12,
    /** Figma --xxs (5) — inline padding inside the Action pill. */
    chevronPadX:      5,
    /** Figma --xs (9) — block padding inside the Action pill. */
    chevronPadY:      9,
    /** Figma Cuts SVG bounding box — 8×8 box containing a 6×6 inner circle with a 2px white stroke. */
    dotSize:          8,
    /** Figma Cuts SVG stroke-width — the white ring around the dot's dark inner core. */
    dotStrokeWidth:   2,
    /** Figma Icons/arrow-left, arrow-right glyph size (Type 03). */
    iconSize:         14,
    /** Figma "Menu Icons" instance size (Type 02) — distinct from the 14px arrow icons on Type 03. */
    gripIconSize:     16,
  },
  track: {
    /** Figma Neutrals/Surface/Disabled — track surface when not yet filled. */
    bgEmpty:          '#f2f2f2',
    /** Figma Neutrals/Surface/Disabled — flat track when disabled. */
    bgDisabled:       '#f2f2f2',
    /** Figma Brand/Surface/Default — solid fill for dots/chevron variants. */
    fill:             '#3582ff',
    /** Neutrals/Surface/Disabled — fill hidden when disabled. */
    fillDisabled:     '#f2f2f2',
    /** Figma Brand/Surface/Default — gradient left stop (Type 02). */
    gradientStart:    '#3582ff',
    /** Figma gradient mid-stop position (%) — the gradient spans the full-width Progress pill, which slides with the thumb, so the darkest stop always sits at the thumb. */
    gradientMidStop:  58.173,
    /** Figma Brand/Surface/Base — gradient mid stop (Type 02). */
    gradientMid:      '#005cf8',
    /** Figma Brand/Surface/Strong — gradient right stop (Type 02). */
    gradientEnd:      '#0042b7',
  },
  dot: {
    /** Figma Cuts SVG fill — #070707 at 8% opacity, the dot's dark inner core (same value on blue fill and gray track). */
    fill:             'rgba(7, 7, 7, 0.08)',
    /** Figma Cuts SVG stroke — solid white ring around the dark core, gives the dot its visible silhouette on any background. */
    stroke:           '#ffffff',
  },
  thumb: {
    /** Figma Neutrals/Surface/Clear / Constants/White — thumb fill. */
    bg:               '#ffffff',
    /** Figma Neutrals/Border/Subtle — chevron pill border. */
    border:           '#f2f2f2',
    /** Figma Brand/Content/Subtle — chevron glyph color. */
    icon:             '#3582ff',
    /** Figma Neutrals/Content/Primary — grip-square glyph color (Type 02). */
    iconGrip:         '#2a2a2a',
    /** Neutrals/Content/Disabled — icon color when disabled. */
    iconDisabled:     '#cbcbcb',
    /** Figma Normal Shadows/Soft — DROP_SHADOW #0707071F (12%) offset (0,8) radius 10 spread 0. Type 03 pill only; Types 01/02 thumbs have no shadow. */
    shadow:           '0 8px 10px 0 rgba(7, 7, 7, 0.12)',
  },
  /** System focus ring (docs/design-decisions.md) — matches Slider.focusRing. */
  focusRing: '0 0 0 2px #1a6ef8',
} as const;

// ─── DropdownSlider tokens ───────────────────────────────────────────
// Sourced from Figma "Drop Down Slider [1.0]" (5321:55263).
// Single axis: Active = No (collapsed, 440×88) | Yes (expanded, 440×132).
// Composition: header (title + subtitle + chevron) over a SteppedSlider
// (variant=gradient, steps=5) rendered only when active.

export const dropdownSliderTokens = {
  geometry: {
    /** Figma --md-20 (20) — uniform card padding. Collapsed = 20+content+20 = 88h. */
    padding:        20,
    /** Figma Button/Radius/Radius-Box (12) — outer corner radius. */
    radius:         12,
    /** Figma 1px outer border. */
    borderWidth:    1.5,
    /** Figma --xxs (4) — gap between title and subtitle inside the header. */
    stackGap:       4,
    /** Figma --sm (12) — gap between header and slider when open. */
    sectionGap:     12,
    /** Figma Button/Scale-Tetiary/Fixed Height Icon Only (24) — chevron icon size. */
    chevronSize:    24,
  },
  typography: {
    title: {
      /** Figma TypeScale/H6/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/H6/Size. */
      fontSize:      16,
      /** Figma TypeScale/H6/Weight = Medium. */
      fontWeight:    500,
      /** Figma Heading/H6 Title lineHeight. */
      lineHeight:    1.3,
      /** Figma Heading/H6 Title letterSpacing. */
      letterSpacing: 0,
    },
    subtitle: {
      /** Figma TypeScale/Body-sm/Font. */
      fontFamily:    'Satoshi',
      fontSize:      14,
      /** Figma Body-sm Regular. */
      fontWeight:    400,
      lineHeight:    1.4,
      /** Figma -0.6 of 14 ≈ -0.084px. */
      letterSpacing: -0.084,
    },
  },
  color: {
    /** Figma Neutrals/Surface/Clear. */
    bg:           '#ffffff',
    /** Figma Neutrals/Border/Default — closed state border. */
    border:       '#e1e1e1',
    /** Figma Neutrals/Border/Strong — open state border. */
    borderActive: '#070707',
    /** Figma Neutrals/Content/Primary. */
    title:        '#2a2a2a',
    /** Figma Neutrals/Content/Secondary. */
    subtitle:     '#6d6d6d',
    /** Figma Icons/arrow-down stroke — #8F8F8F closed, #2A2A2A open. */
    chevron:      '#8f8f8f',
    /** System focus colour (docs/design-decisions.md). */
    focusRing:    '#1a6ef8',
    disabled: {
      /** Figma Neutrals/Surface/Disabled. */
      bg:       '#f2f2f2',
      /** Figma Neutrals/Border/Disabled (matches surface). */
      border:   '#f2f2f2',
      /** Figma Neutrals/Content/Muted. */
      title:    '#8f8f8f',
      /** Figma Neutrals/Content/Disabled. */
      subtitle: '#cbcbcb',
      chevron:  '#cbcbcb',
    },
  },
} as const;

// ─── OptionSlider tokens ─────────────────────────────────────────────
// Sourced from Figma "Option Slider [1.0]" (5321:55401).
// Axis: State (Unselected / Selected - Collapsed / Active). Active state
// composes a SteppedSlider (variant=dots, steps=5) with Min/Max labels.

export const optionSliderTokens = {
  geometry: {
    /** Figma --md-20 — top + bottom inner padding of every state. */
    padY:            20,
    /** Figma --md-20 — horizontal inner padding. */
    padX:            20,
    /** Figma 8px — gap between radio / text / chevron in the header row. */
    rowGap:          8,
    /** Figma --xxs (4) — gap between title and description in the text column. */
    stackGap:        4,
    /** Figma --sm (12) — vertical gap between header row and slider row (Active). */
    sectionGap:      12,
    /** Figma 16px — gap between Min label, slider and Max label (Active). */
    sliderRowGap:    16,
    /** Figma --md (1.5) — bottom border thickness (subtle divider). */
    borderWidth:     1.5,
    /** Figma Radio [1.0] outer hit area — 24×24 (NOT the existing Radio's 20×20). */
    radioSize:       24, // Selected; Figma Unselected radio is 20
    /** Figma inset-[10%] — visible radio circle is 19.2×19.2 inside 24×24. */
    radioRingInset:  10,
    /** Figma inset-1/4 — inner white disc (12×12) when checked; 3.6px ring. */
    radioInnerInset: 25,
    /** Figma Button/Scale-Tetiary/Fixed Height Icon Only (24) — chevron hit area. */
    chevronSize:     24,
    /** Figma Icons/arrow-down instance (16) inside the 24px Flat Button. */
    chevronIcon:     16,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — option row background. */
    bg:               '#ffffff',
    /** Figma Neutrals/Border/Subtle — bottom divider. */
    border:           '#f2f2f2',
    /** Figma Neutrals/Content/Primary — title in all enabled states. */
    title:            '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — description copy. */
    description:      '#6d6d6d',
    /** Figma Neutrals/Content/Secondary — Min/Max range labels. */
    label:            '#6d6d6d',
    /** Figma Neutrals/Content/Primary — chevron glyph. */
    chevron:          '#2a2a2a',
    /** Figma Neutrals/Border/Default — unselected radio ring. */
    radioRing:        '#e1e1e1',
    /** Figma Brand/Surface/Base — selected radio ring colour. */
    radioRingChecked: '#005cf8',
    /** Figma Neutrals/Surface/Clear — unselected radio fill (white). */
    radioBg:          '#ffffff',
    /** Figma Neutrals/Surface/Clear — inner disc on selected radio. */
    radioInner:       '#ffffff',
    disabled: {
      /** Figma Neutrals/Surface/Disabled — flat surface when disabled. */
      bg:          '#f2f2f2',
      /** Figma Neutrals/Content/Muted — disabled title. */
      title:       '#8f8f8f',
      /** Figma Neutrals/Content/Disabled — disabled description / labels / chevron. */
      description: '#cbcbcb',
      /** Neutrals/Content/Disabled — disabled radio ring. */
      ring:        '#cbcbcb',
      /** Matches surface — disabled radio inner disc. */
      inner:       '#f2f2f2',
    },
  },
  shadow: {
    /** Figma Normal Shadows/Default — dual drop shadow on selected radio's inner disc. */
    radioInner: '0 -4px 32px 0 rgba(7, 7, 7, 0.08), 0 4px 32px 0 rgba(7, 7, 7, 0.08)',
  },
  /** Radio brand focus ring (white gap + system focus colour) — wraps the radio on focus-visible. */
  focus: {
    ring: '0 0 0 1px #ffffff, 0 0 0 2px #1a6ef8',
  },
  typography: {
    titleUnselected: {
      /** Figma TypeScale/H4/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/H4/Size. */
      fontSize:      24,
      /** Figma TypeScale/H4/Weight = SemiBold. */
      fontWeight:    600,
      /** Figma Heading/H4 Title lineHeight. */
      lineHeight:    1.3,
      /** Figma Heading/H4 Title letterSpacing — −0.5% of 24px. */
      letterSpacing: -0.12,
    },
    titleSelected: {
      /** Figma TypeScale/H5/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/H5/Size. */
      fontSize:      18,
      /** Figma TypeScale/H5/Weight = Medium. */
      fontWeight:    500,
      /** Figma Heading/H5 Title lineHeight. */
      lineHeight:    1.3,
      /** Figma Heading/H5 Title letterSpacing. */
      letterSpacing: 0,
    },
    description: {
      /** Figma TypeScale/Body-sm/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/Body-sm/Size. */
      fontSize:      14,
      /** Figma TypeScale/Body-sm/Weight = Regular. */
      fontWeight:    400,
      /** Figma Body/Small lineHeight. */
      lineHeight:    1.4,
      /** Figma Body/Small letterSpacing — −0.6% of 14px. */
      letterSpacing: -0.084,
    },
    label: {
      /** Figma TypeScale/Label-l-Medium/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/Label-l-Medium/Size. */
      fontSize:      16,
      /** Figma TypeScale/Label-l-Medium/Weight = Medium. */
      fontWeight:    500,
      /** Figma Label/Large Medium lineHeight. */
      lineHeight:    1.4,
      /** Figma Label/Large Medium letterSpacing — −1.5% of 16px. */
      letterSpacing: -0.24,
    },
  },
} as const;

// ─── ProductSlider tokens ─────────────────────────────────────────────
// Sourced from Figma "Product Slider [1.0]" (5321:55593).
// Axis: State (Empty / Half / Full) — the inner range slider's discrete
// value position (0 / 1 / 2). Renders a fixed-3-step pill slider inside
// an image + title + description card with a soft top-to-bottom overlay
// gradient and Min / Mid / Max footer labels.

export const productSliderTokens = {
  geometry: {
    /** Figma frame width — 260px fixed (matches all three State variants). */
    cardWidth:        260,
    /** Figma --md-20 — inner padding on all sides of the card. */
    cardPadding:      20,
    /** Figma --md (1.5) — solid outer border thickness. */
    cardBorderWidth:  1.5,
    /** Figma --lg (24) — outer corner radius. */
    cardRadius:       24,
    /** Figma 20px — vertical gap between the image, content, slider and footer. */
    cardGap:          20,
    /** Figma image slot width — 29px (Figma node 'Image'). */
    imageWidth:       29,
    /** Figma image slot height — 97.055px rounded to 97 (Figma node 'Image'). */
    imageHeight:      97,
    /** Figma --xxs (4) — gap between title and description in the text column. */
    titleGap:         4,
    /** Figma py-[10px] — vertical padding around the 12px track so the 30px thumb has room. */
    sliderPadY:       10,
    /** Figma track 'Progress Bar Items' height — 12px. */
    trackHeight:      12,
    /** Figma --full — pill rounding on the track and fill. */
    trackRadius:      999,
    /** Figma 'Progress' fill height — 16px (overflows the 12px track by 2px above and below). */
    fillHeight:       16,
    /** Figma 'Action' handle width — 52px (chevron pill). */
    thumbWidth:       52,
    /** Figma 'Action' handle height — 30px. */
    thumbHeight:      30,
    /** Figma 'Action' border — 1px solid Neutrals/Border/Subtle. */
    thumbBorderWidth: 1,
    /** Figma px-[var(--xxs,5px)] — horizontal padding inside the handle. */
    thumbPadX:        5,
    /** Figma py-[var(--xs,9px)] — vertical padding inside the handle. */
    thumbPadY:        9,
    /** Figma Button/Icon/Icon Size (14) — chevron-left + chevron-right glyph size. */
    thumbIconSize:    14,
    /** Figma 'Cuts' icon — 8×8 step indicator dot. */
    dotSize:          8,
    /** Figma 'Cuts' container left/right inset (%). */
    dotInset:         1.34,
    /** Figma exposes exactly three positions (Empty / Half / Full = 0 / 1 / 2). */
    steps:            3,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — card background. */
    bg:             '#ffffff',
    /** Figma Neutrals/Border/Default — outer 1.5px card border. */
    border:         '#e1e1e1',
    /** Figma Neutrals/Surface/Disabled — top of the soft overlay gradient. */
    gradientTop:    '#f2f2f2',
    /** Figma Neutrals/Surface/Clear — bottom of the soft overlay gradient. */
    gradientBottom: '#ffffff',
    /** Figma Neutrals/Content/Primary — title (H4). */
    title:          '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — body description copy. */
    description:    '#6d6d6d',
    /** Figma Neutrals/Content/Muted — Min/Mid/Max footer labels. */
    label:          '#8f8f8f',
    /** Figma Neutrals/Surface/Disabled — slider track background. */
    trackBg:        '#f2f2f2',
    /** Figma Brand/Surface/Default — slider progress fill. */
    trackFill:      '#3582ff',
    /** Figma Neutrals/Overlays/White (#fcfcfc @ 24%) — step dots. */
    dot:            '#fcfcfc3d',
    /** Figma Neutrals/Surface/Clear — handle background. */
    thumbBg:        '#ffffff',
    /** Figma Neutrals/Border/Subtle — handle border. */
    thumbBorder:    '#f2f2f2',
    /** Figma Brand/Content/Subtle — chevron icon colour inside the handle. */
    thumbIcon:      '#3582ff',
    disabled: {
      /** Figma Neutrals/Surface/Disabled — flat card surface when disabled. */
      bg:          '#f2f2f2',
      /** Figma Neutrals/Content/Muted — disabled title. */
      title:       '#8f8f8f',
      /** Figma Neutrals/Content/Disabled — disabled description / labels. */
      description: '#cbcbcb',
      /** Track stays the same muted bg when disabled. */
      trackBg:     '#f2f2f2',
      /** Figma Neutrals/Border/Default — flat fill when disabled (no blue). */
      trackFill:   '#e1e1e1',
      /** Figma Neutrals/Content/Disabled — disabled chevron colour. */
      thumbIcon:   '#cbcbcb',
    },
  },
  shadow: {
    /** Figma Normal Shadows/Soft — drop shadow under the card. */
    card:  '0 8px 10px 0 rgba(7, 7, 7, 0.12)',
    /** Figma Normal Shadows/Soft — drop shadow under the slider handle. */
    thumb: '0 8px 10px 0 rgba(7, 7, 7, 0.12)',
  },
  /** Brand focus ring tinted 36% — appended to thumb shadow on :focus-visible. */
  focus: {
    ring: '0 0 0 3px rgba(53, 130, 255, 0.36)',
  },
  typography: {
    title: {
      /** Figma TypeScale/H4/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/H4/Size. */
      fontSize:      24,
      /** Figma TypeScale/H4/Weight = SemiBold. */
      fontWeight:    600,
      /** Figma Heading/H4 Title lineHeight. */
      lineHeight:    1.3,
      /** Figma Heading/H4 Title letterSpacing — −0.5% of 24px. */
      letterSpacing: -0.12,
    },
    description: {
      /** Figma TypeScale/Body-sm/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/Body-sm/Size. */
      fontSize:      14,
      /** Figma TypeScale/Body-sm/Weight = Regular. */
      fontWeight:    400,
      /** Figma Body/Small lineHeight. */
      lineHeight:    1.4,
      /** Figma Body/Small letterSpacing — −0.6% of 14px. */
      letterSpacing: -0.084,
    },
    label: {
      /** Figma TypeScale/Label-md-Medium/Font. */
      fontFamily:    'Satoshi',
      /** Figma TypeScale/Label-md-Medium/Size. */
      fontSize:      14,
      /** Figma TypeScale/Label-md-Medium/Weight = Medium. */
      fontWeight:    500,
      /** Figma Label/Medium Medium lineHeight. */
      lineHeight:    1.4,
      /** Figma Label/Medium Medium letterSpacing — −1.5% of 14px. */
      letterSpacing: -0.21,
    },
  },
} as const;

// ─── DayCell tokens ──────────────────────────────────────────────────────────
// Sourced from Figma "Day Cells [1.0]" (node 4915:18519).
// Variant axes: Type (Basic/Marked/Range/Today) × State (Default/Hover/Active/
// Disabled) × Pill (Yes/No) × Border (Yes/No). 64 variants total.
// Active state is the "selected" date in a calendar; Disabled uses flat
// `textDisabled` (no opacity fallback).

export const dayCellTokens = {
  geometry: {
    /** Figma — 40×40 outer cell (border-box). */
    size:           40,
    /** Figma --xs-8 — Pill=No corner radius. */
    radius:         8,
    /** Figma --full — Pill=Yes corner radius. */
    radiusPill:     999,
    /** Figma — Border=Yes / Today brand border 1px stroke. */
    borderWidth:    1,
    /** Figma --xxs — gap between cell and footer tag (flex column). */
    rootGap:        4,
    /** Figma — 3×3 marker dot (Marked type). */
    markSize:       3,
    /** Figma — 6px from outer cell edge to marker dot's near edge. */
    markInset:      6,
    /** Figma — gap between footer icon and footer label. */
    footerGap:      2,
    /** Figma — footer tag icon 12×12. */
    footerIconSize: 12,
  },
  color: {
    /** Figma — Default cell background (all types). */
    bgDefault:        'transparent',
    /** Figma Brand/Surface/Clear (#cedfff) at 0.4 opacity — Hover overlay. */
    bgHover:          'rgba(206, 223, 255, 0.4)',
    /** Figma Brand/Surface/Base — Active (selected) cell bg. */
    bgActive:         '#005cf8',
    /** Figma — Disabled cell bg (flat, no opacity fallback). */
    bgDisabled:       'transparent',
    /** Figma Neutrals/Content/Secondary — Basic/Marked Default text. */
    textBasicDefault: '#6d6d6d',
    /** Figma Neutrals/Content/Primary — Basic/Marked Hover text. */
    textBasicHover:   '#2a2a2a',
    /** Figma Brand/Content/Default — Range/Today Default+Hover text. */
    textBrandDefault: '#005cf8',
    /** Figma Brand/Content/On-solid — Active text (all types). */
    textActive:       '#ffffff',
    /** Figma Neutrals/Content/Disabled — Disabled text (flat token). */
    textDisabled:     '#cbcbcb',
    /** Figma Neutrals/Border/Subtle — Border=Yes stroke (Basic/Marked/Range). */
    borderNeutral:    '#f2f2f2',
    /** Figma Brand/Border/Default — Today type stroke (Default+Hover). */
    borderBrand:      '#005cf8',
    /** Figma Brand/Secondary/Focused — focus-visible outer ring. */
    focusRing:        '#87b3ff',
    /** Figma Neutrals/Content/Muted — footer tag label. */
    footerLabel:      '#8f8f8f',
  },
  typography: {
    /** Figma TypeScale/Label-md-Medium/Font. */
    labelFontFamily:     'Satoshi',
    /** Figma TypeScale/Label-md-Medium/Size. */
    labelFontSize:       14,
    /** Figma TypeScale/Label-md-Medium/Weight = Medium. */
    labelFontWeight:     500,
    /** Figma Label/Medium Medium lineHeight. */
    labelLineHeight:     1.4,
    /** Figma Label/Medium Medium letterSpacing — −1.5% of 14px. */
    labelLetterSpacing:  -0.21,
    /** Figma TypeScale/Caption-xs/Font. */
    footerFontFamily:    'Satoshi',
    /** Figma TypeScale/Caption-xs/Size. */
    footerFontSize:      10,
    /** Figma TypeScale/Caption-xs/Weight = Regular. */
    footerFontWeight:    400,
    /** Figma Caption/xs lineHeight. */
    footerLineHeight:    1.3,
    /** Figma Caption/xs letterSpacing — −1.1% of 10px. */
    footerLetterSpacing: -0.11,
  },
} as const;

// ─── DayLabel tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Day Labels [2.0]" (node 4916:18903).
// Variant axes (96 total): type (Basic|Marked|Today) × state (Default|Hover|
// Active|Disabled) × Pill (Yes/No) × Border (Yes/No) × FooterTag (Yes/No).

export const dayLabelTokens = {
  geometry: {
    /** Figma --xs-8 — Pill=No corner radius. */
    radius:           8,
    /** Figma --pill — Pill=Yes corner radius. */
    radiusPill:       256,
    /** Figma — 1px solid stroke (Border=Yes Basic/Marked; always-on for Today). */
    borderWidth:      1,
    /** Figma --xxs — gap between weekday / date / footer rows. */
    rootGap:          4,
    /** Figma --md — block padding when FooterTag=No. */
    paddingY:         16,
    /** Figma --md — inline padding when Pill=No, FooterTag=No. */
    paddingX:         16,
    /** Figma --xs — inline padding when Pill=Yes, FooterTag=No. */
    paddingXPill:     8,
    /** Figma --sm — block padding when FooterTag=Yes. */
    paddingYFooter:   12,
    /** Figma --lg — inline padding when Pill=No, FooterTag=Yes. */
    paddingXFooter:   24,
    /** Figma — fixed weekday paragraph width (centred). */
    weekdayWidth:     40,
    /** Figma — fixed date paragraph width (centred). */
    dateWidth:        40,
    /** Figma — 4×4 marker dot below the date (Marked + Today types). */
    markDotSize:      4,
    /** Figma — dot edge 9px from the OUTER cell bottom edge. */
    markDotInset:     9,
    /** Figma — gap between footer icon and label. */
    footerGap:        2,
    /** Figma — footer tag icon 12×12. */
    footerIconSize:   12,
    /** Figma — notification badge container 24×24 (halo + dot). */
    badgeSize:        24,
    /** Figma — badge left offset (overflows outer edge). */
    badgeOffsetX:     -2,
    /** Figma — badge top offset (overflows outer edge). */
    badgeOffsetY:     -2,
    /** Figma — badge white halo radius (12px diameter). */
    badgeHaloRadius:  8,
    /** Figma — badge red dot radius (9px diameter, slightly inside halo). */
    badgeDotRadius:   6,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — chip background (Default/Hover/Disabled). */
    bgDefault:            '#ffffff',
    /** Figma Brand/Surface/Base — Active (selected) flat fill. */
    bgActive:             '#005cf8',
    /** Figma Brand/Surface/Clear — Hover overlay base colour. */
    bgHoverOverlay:       '#cedfff',
    /** Figma — Hover overlay opacity. */
    hoverOverlayOpacity:  0.4,
    /** Figma Neutrals/Content/Muted — weekday label (Default/Hover/Disabled). */
    textWeekday:          '#8f8f8f',
    /** Figma Neutrals/Content/Primary — date colour for Basic/Marked Default+Hover. */
    textDate:             '#2a2a2a',
    /** Figma Brand/Content/Default — date colour for Today Default+Hover. */
    textDateBrand:        '#005cf8',
    /** Figma Neutrals/Content/Disabled — date colour when state=disabled. */
    textDateDisabled:     '#cbcbcb',
    /** Figma Brand/Content/On-solid — weekday + date + footer when state=active. */
    textActive:           '#ffffff',
    /** Figma — weekday text opacity in Active state. */
    weekdayActiveOpacity: 0.6,
    /** Figma Neutrals/Border/Subtle — Border=Yes stroke for Basic/Marked. */
    borderNeutral:        '#f2f2f2',
    /** Figma Brand/Border/Default — always-on stroke for Today (Default+Hover). */
    borderBrand:          '#005cf8',
    /** Figma Brand/Surface/Base — marker dot fill (Default/Hover). */
    markDot:              '#005cf8',
    /** Figma — marker dot fill when state=active. */
    markDotActive:        '#ffffff',
    /** Figma — marker dot fill when state=disabled. */
    markDotDisabled:      '#cbcbcb',
    /** Figma Neutrals/Content/Secondary — footer tag label colour. */
    footerLabel:          '#6d6d6d',
    /** Figma — notification badge white halo. */
    badgeHalo:            '#ffffff',
    /** Figma Error/Surface/Base — notification badge red dot. */
    badgeDot:             '#ec0d33',
    /** Figma Normal Shadows/Default — opposing drop-shadow stops around badge. */
    badgeShadow:          'rgba(7, 7, 7, 0.08)',
    /** Figma Brand/Secondary/Focused — focus-visible outer ring. */
    focusRing:            '#87b3ff',
  },
  typography: {
    /** Figma TypeScale/Label-sm-Medium/Font. */
    weekdayFontFamily:    'Satoshi',
    /** Figma TypeScale/Label-sm-Medium/Size. */
    weekdayFontSize:      12,
    /** Figma TypeScale/Label-sm-Medium/Weight = Medium. */
    weekdayFontWeight:    500,
    /** Figma Label/Small Medium lineHeight. */
    weekdayLineHeight:    1.5,
    /** Figma Label/Small Medium letterSpacing. */
    weekdayLetterSpacing: 0,
    /** Figma TypeScale/Label-l-Semi-Bold/Font. */
    dateFontFamily:       'Satoshi',
    /** Figma TypeScale/Label-l-Semi-Bold/Size. */
    dateFontSize:         16,
    /** Figma TypeScale/Label-l-Semi-Bold/Weight = Bold. */
    dateFontWeight:       700,
    /** Figma Label/Large SemiBold lineHeight. */
    dateLineHeight:       1.4,
    /** Figma Label/Large SemiBold letterSpacing — −1.5% of 16px. */
    dateLetterSpacing:    -0.24,
    /** Figma TypeScale/Caption-xs/Font. */
    footerFontFamily:     'Satoshi',
    /** Figma TypeScale/Caption-xs/Size. */
    footerFontSize:       10,
    /** Figma TypeScale/Caption-xs/Weight = Regular. */
    footerFontWeight:     400,
    /** Figma Caption/X Small lineHeight. */
    footerLineHeight:     1.3,
    /** Figma Caption/X Small letterSpacing — −1.1% of 10px. */
    footerLetterSpacing:  -0.11,
  },
} as const;

// ─── PeriodRange tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Period Range [1.0]" (node 4914:15068).
// Variant axes: state (Default | Hover | Active | Active-Brand |
// Active-Brand-Border | Disabled) × Pill (Yes/No) × Border (Yes/No) — 24 total.
// Width 168 / height 36 fixed across every variant.

export const periodRangeTokens = {
  geometry: {
    /** Figma — fixed outer width on every variant. */
    width:                            168,
    /** Figma — fixed outer height on every variant. */
    height:                           36,
    /** Figma --xs — gap between left icon, label, right icon. */
    gap:                              8,
    /** Figma — 16×16 slot for both swap icons. */
    iconSize:                         16,
    /** Figma --xs-8 — Pill=No corner radius. */
    radius:                           8,
    /** Figma --pill — Pill=Yes corner radius. */
    radiusPill:                       256,
    /** Figma --full — Active-Brand-Border + Pill rounding. */
    radiusBrandBorderPill:            999,
    /** Figma — Border=Yes 1px solid stroke. */
    borderWidth:                      1,
    /** Figma — Active-Brand-Border + Border=Yes bottom border (1.5px). */
    borderWidthBrandBorderBottom:     1.5,
    /** Figma --sm — left padding for Pill=No and every Active-Brand-Border variant. */
    paddingInlineStart:               12,
    /** Figma --md — left padding for Pill=Yes (except Active-Brand-Border). */
    paddingInlineStartPill:           16,
    /** Figma --xs — right padding on every variant. */
    paddingInlineEnd:                 8,
    /** Figma --xs — top + bottom padding (except Active-Brand-Border bottom). */
    paddingBlock:                     8,
    /** Figma — Active-Brand-Border + Border=Yes bottom padding compensating for the 1.5px border. */
    paddingBlockEndBrandBorder:       9.5,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — Default state surface. */
    bgDefault:                  '#ffffff',
    /** Figma Neutrals/Surface/Disabled — Hover surface. */
    bgHover:                    '#f2f2f2',
    /** Figma Neutrals/Surface/Disabled — Active surface. */
    bgActive:                   '#f2f2f2',
    /** Figma Brand/Surface/Base — Active-Brand + Border=Yes fill. */
    bgActiveBrandFill:          '#005cf8',
    /** Figma Brand/Surface/Clear — Active-Brand + Border=No tint. */
    bgActiveBrandClear:         '#cedfff',
    /** Figma Neutrals/Surface/Clear — Active-Brand-Border gradient start. */
    bgBrandBorderGradientFrom:  '#ffffff',
    /** Figma Brand/Surface/Clear — Active-Brand-Border gradient end. */
    bgBrandBorderGradientTo:    '#cedfff',
    /** Figma — Disabled state has no surface fill. */
    bgDisabled:                 'transparent',
    /** Figma Neutrals/Content/Secondary — Default + Hover label. */
    textDefault:                '#6d6d6d',
    /** Figma Neutrals/Content/Primary — Active label. */
    textActive:                 '#2a2a2a',
    /** Figma Brand/Content/Default — Active-Brand (Border=No) + Active-Brand-Border label. */
    textActiveBrand:            '#005cf8',
    /** Figma Brand/Content/On-solid — Active-Brand + Border=Yes label. */
    textActiveBrandFill:        '#ffffff',
    /** Figma Neutrals/Content/Disabled — Disabled label. */
    textDisabled:               '#cbcbcb',
    /** Figma Neutrals/Border/Subtle — Default + Hover Border=Yes stroke. */
    borderDefault:              '#f2f2f2',
    /** Figma Neutrals/Border/Default — Active Border=Yes stroke. */
    borderActive:               '#e1e1e1',
    /** Figma Brand/Border/Default — Active-Brand + Active-Brand-Border Border=Yes stroke. */
    borderBrand:                '#005cf8',
    /** Figma Neutrals/Border/Disabled — Disabled Border=Yes stroke. */
    borderDisabled:             '#f2f2f2',
    /** Figma Brand/Secondary/Focused — focus-visible outer ring. */
    focusRing:                  '#87b3ff',
  },
  effect: {
    /** Figma — only Active-Brand + Pill=Yes + Border=Yes carries this drop shadow. */
    shadowActiveBrandPillFill: '0px 1px 1px rgba(0,0,0,0.03)',
  },
  typography: {
    /** Figma Label/Small — Inter Medium 14/20. */
    fontFamily:    'Inter',
    /** Figma Label/Small size. */
    fontSize:      14,
    /** Figma Label/Small weight = Medium. */
    fontWeight:    500,
    /** Figma Label/Small lineHeight (px). */
    lineHeight:    20,
    /** Figma Label/Small letterSpacing — tracking[-0.084px]. */
    letterSpacing: -0.084,
  },
} as const;

export const dateSelectorTokens = {
  geometry: {
    /** Figma — fixed outer width on every variant (4914:15075). */
    width:                       288,
    /** Figma — outer height when no nav button is shown (label-only). */
    heightNoNav:                 36,
    /** Figma — outer height when at least one 32-tall nav button is shown. */
    heightWithNav:               44,
    /** Figma — gap between label and nav button(s). */
    gap:                         6,
    /** Figma — vertical padding when no nav button is shown. */
    paddingBlockNoNav:           8,
    /** Figma — vertical padding when at least one nav button is shown. */
    paddingBlockWithNav:         6,
    /** Figma — inline padding on a side that has (or could have) a nav button. */
    paddingInlineEdge:           6,
    /** Figma — inline padding on the side where a nav button is absent (asymmetric one-icon layout). */
    paddingInlineEmpty:          36,
    /** Figma --xs-8 — Pill=No corner radius. */
    radius:                      8,
    /** Figma --pill — Pill=Yes corner radius. */
    radiusPill:                  256,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — nav button is 32×32. */
    navButtonSize:               32,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — nav button horizontal padding. */
    navButtonPaddingInline:      12,
    /** Figma Button/Icon/Icon Size — chevron icon rendered at 12×12. */
    navButtonIconSize:           12,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — 0.8px border/ring width. */
    navButtonBorderWidth:        0.8,
  },
  color: {
    /** Figma Neutrals/Surface/Disabled — container surface when Fill=Yes. */
    containerBgFill:   '#f2f2f2',
    /** Figma — container surface when Fill=No. */
    containerBgClear:  'transparent',
    /** Figma Neutrals/Content/Secondary — label colour. */
    labelText:         '#6d6d6d',
    /** Figma Neutrals/Surface/Clear — nav button surface for Fill=Yes OR Shadow=Yes. */
    navButtonBg:       '#ffffff',
    /** Figma Neutrals/Border/Default — 0.8px stroke on flat unfilled nav buttons. */
    navButtonBorder:   '#e1e1e1',
    /** Figma Neutrals/Border/Subtle — 0.8px outer ring stop in the shadow stack. */
    navButtonRing:     '#f2f2f2',
    /** Figma Neutrals/Content/Primary — chevron icon stroke colour. */
    navButtonText:     '#2a2a2a',
    /** Figma Brand/Secondary/Focused — nav button focus-visible ring. */
    focusRing:         '#87b3ff',
  },
  effect: {
    /** Figma Skeuomorphic Button Effects/Clear-Default — drop-shadow stack (4 stops). */
    navButtonShadow:        '0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    /** Figma — 0.8px outer ring stop (Neutrals/Border/Subtle) appended after drop-shadows. */
    navButtonRingShadow:    '0 0 0 0.8px #f2f2f2',
    /** Figma Skeuomorphic Button Effects/Clear-Default — inset top highlight. */
    navButtonInnerHighlight:'inset 0 1px 2px rgba(255,255,255,0.12)',
  },
  typography: {
    /** Figma Label/Small — Inter Medium 14/20. */
    fontFamily:    'Inter',
    /** Figma Label/Small size. */
    fontSize:      14,
    /** Figma Label/Small weight = Medium. */
    fontWeight:    500,
    /** Figma Label/Small lineHeight (px). */
    lineHeight:    20,
    /** Figma Label/Small letterSpacing — tracking[-0.084px]. */
    letterSpacing: -0.084,
  },
} as const;

// ─── DatePicker tokens ───────────────────────────────────────────────────────
// Sourced from Figma "Date Range Picker [1.0]" — Type=Date Picker / Pill=No /
// Shadow=No variant (node 4914:15089). Composes DateSelector, DayLabel, DayCell
// and adds a Reset / Cancel / Save footer.

export const datePickerTokens = {
  geometry: {
    /** Figma — fixed outer width of the panel (4914:15089). */
    width:                     368,
    /** Figma --lg — panel corner radius. */
    radius:                    24,
    /** Figma — 1px Neutrals/Border/Subtle stroke around the panel. */
    borderWidth:               1,
    /** Figma — top padding of the Date Picker Items section. */
    headerPaddingTop:          20,
    /** Figma — bottom padding of the Date Picker Items section. */
    headerPaddingBottom:       21,
    /** Figma — inline padding of the Date Picker Items section. */
    headerPaddingInline:       20,
    /** Figma --xs — vertical gap between selector / weekday row / day rows. */
    rowGap:                    8,
    /** Figma --xs — horizontal gap between cells in a row. */
    cellGap:                   8,
    /** Figma — vertical padding around weekday labels. */
    weekdayPaddingBlock:       10,
    /** Figma — padding around the footer actions row. */
    footerPadding:             16,
    /** Figma — gap between footer buttons (Reset · Cancel · Save). */
    footerGap:                 16,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — Cancel/Save height. */
    footerButtonHeight:        44,
    /** Figma Button/Radius/Radius-Box (lg variant) — Cancel/Save radius. */
    footerButtonRadius:        12,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — Cancel/Save inline padding. */
    footerButtonPaddingInline: 14,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — Cancel 1px ring width. */
    footerButtonBorderWidth:   1,
    /** Figma Button/Scale-Tetiary/Fixed Height — Reset button height. */
    tertiaryHeight:            40,
    /** Figma Button/Scale-Tetiary/H-Padding — Reset button horizontal padding. */
    tertiaryPaddingInline:     9.5,
    /** Figma Button/Scale-Tetiary/V-Padding — Reset button vertical padding. */
    tertiaryPaddingBlock:      9.5,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — panel background. */
    panelBg:             '#ffffff',
    /** Figma Neutrals/Border/Subtle — panel border + inner section divider. */
    panelBorder:         '#f2f2f2',
    /** Figma Neutrals/Surface/Clear — Cancel button background. */
    footerCancelBg:      '#ffffff',
    /** Figma Neutrals/Border/Default — Cancel button 1px outer ring. */
    footerCancelBorder:  '#e1e1e1',
    /** Figma Neutrals/Content/Secondary — Cancel button label. */
    footerCancelText:    '#6d6d6d',
    /** Figma Brand/Primary/Default — Save button background. */
    footerSaveBg:        '#005cf8',
    /** Figma Brand/Primary/Hover — Save button hover background. */
    footerSaveBgHover:   '#0042b7',
    /** Figma Brand/Primary/Pressed — Save button pressed background. */
    footerSaveBgPressed: '#002873',
    /** Figma Brand/Content/On-solid — Save button label. */
    footerSaveText:      '#ffffff',
    /** Figma Neutrals/Content/Primary — Reset button label. */
    footerResetText:     '#2a2a2a',
    /** Figma Brand/Secondary/Focused — focus-visible ring on footer buttons. */
    focusRing:           '#87b3ff',
  },
  effect: {
    /** Figma Normal Shadows/Subtle — panel drop shadow. */
    panelShadow: '0 2px 4px rgba(7,7,7,0.06)',
  },
  typography: {
    /** Figma Font Family/Primary — footer button label font. */
    footerLabelFontFamily:   'Satoshi',
    /** Figma Button/Typography/Font Size — footer button label size. */
    footerLabelFontSize:     16,
    /** Figma Font Weight/SemiBold — footer button label weight. */
    footerLabelFontWeight:   600,
    /** Figma — footer button label line-height (unitless). */
    footerLabelLineHeight:   1.5,
  },
} as const;

// ─── RangePicker tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Date Range Picker [1.0]" — Type=Range Picker / Pill=No /
// Shadow=No variant (node 4914:15143). Composes PeriodRange (presets),
// DateSelector, DayCell and adds an in-range "tint bar" row visualization.

export const rangePickerTokens = {
  geometry: {
    /** Figma — fixed outer width of the Range Picker panel. */
    width:                   936,
    /** Figma --lg — panel corner radius. */
    panelRadius:             24,
    /** Figma — 1px Neutrals/Border/Subtle stroke around the panel. */
    panelBorderWidth:        1,
    /** Figma p-px — inner 1px gap between border and content. */
    panelPadding:            1,
    /** Figma — fixed width of the left Time Filter rail. */
    timeFilterWidth:         200,
    /** Figma — top padding of the Time Filter rail. */
    timeFilterPaddingTop:    20,
    /** Figma — bottom padding of the Time Filter rail. */
    timeFilterPaddingBottom: 2,
    /** Figma --md — left padding of the Time Filter rail. */
    timeFilterPaddingLeft:   16,
    /** Figma — right padding of the Time Filter rail. */
    timeFilterPaddingRight:  17,
    /** Figma --xs — vertical gap between preset chips in the Time Filter rail. */
    timeFilterGap:           8,
    /** Figma — top padding of each month column. */
    monthPaddingTop:         20,
    /** Figma — bottom padding of each month column. */
    monthPaddingBottom:      20,
    /** Figma — left padding of each month column. */
    monthPaddingLeft:        20,
    /** Figma — right padding of each month column. */
    monthPaddingRight:       21,
    /** Figma --xs — vertical gap between selector / weekday row / day rows. */
    monthRowGap:             8,
    /** Figma --xs — horizontal gap between day cells in a row. */
    monthCellGap:            8,
    /** Figma --xs-8 — corner radius of the range-row tint bar. */
    rangeBarRadius:          8,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — panel background. */
    panelBg:      '#ffffff',
    /** Figma Neutrals/Border/Subtle — panel border. */
    panelBorder:  '#f2f2f2',
    /** Figma Neutrals/Border/Subtle — vertical/horizontal section dividers. */
    monthDivider: '#f2f2f2',
    /** Figma — Brand/Primary/Default @ 10% opacity — range-row tint bar. */
    rangeBarBg:   'rgba(0, 92, 248, 0.1)',
    /** Figma Neutrals/Surface/Clear — opaque mask over out-of-range cells in a tinted row. */
    rangeMaskBg:  '#ffffff',
  },
  effect: {
    /** Figma Normal Shadows/Subtle — panel drop shadow (Shadow=No variant). */
    panelShadow: '0 2px 4px rgba(7,7,7,0.06)',
  },
} as const;

// ─── AlarmPickerItem tokens ──────────────────────────────────────────────────
// Sourced from Figma "Alarm Time Picker Item [1.0]" (node 5364:84303).
// Variant axes: state (Default | Hover | Active | Disabled) — 4 total.
// Width 160 / height 44 fixed across every variant.

export const alarmPickerTokens = {
  geometry: {
    /** Figma — fixed outer width on every variant. */
    width:       160,
    /** Figma — fixed outer height on every variant. */
    height:      44,
    /** Figma --sm — inner padding (12px all sides). */
    padding:     12,
    /** Figma --sm — corner radius. */
    radius:      12,
    /** Figma — gap between icon and text inside Left/Right Content groups. */
    gap:         4,
    /** Figma — 14×14 slot for optional left/right icons. */
    iconSize:    14,
    /** Figma — 1px stroke for Hover (neutral) and Active (strong). */
    borderWidth: 1,
  },
  color: {
    /** Figma Neutrals/Overlays/Light x2 — Default surface. */
    bgDefault:    'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Overlays/Light — Hover surface. */
    bgHover:      'rgba(7, 7, 7, 0.06)',
    /** Figma Neutrals/Overlays/Light x2 — Active surface (same fill as Default, strong border). */
    bgActive:     'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Surface/Disabled — Disabled flat surface. */
    bgDisabled:   '#f2f2f2',
    /** Figma Neutrals/Border/Default — Hover stroke. */
    borderHover:  '#e1e1e1',
    /** Figma Neutrals/Border/Strong — Active stroke. */
    borderActive: '#070707',
    /** Figma Neutrals/Content/Muted — label text colour for every state. */
    label:        '#8f8f8f',
    /** Figma Neutrals/Content/Primary — time text colour for Default/Hover/Active. */
    time:         '#2a2a2a',
    /** Figma Neutrals/Content/Disabled — time text colour when disabled. */
    timeDisabled: '#cbcbcb',
    /** Figma Neutrals/Border/Focused — focus-visible outer ring (a11y addition). */
    focusRing:    'rgba(7, 7, 7, 0.2)',
  },
  typography: {
    /** Figma TypeScale/Label-sm-Medium/Font. */
    labelFontFamily:    'Satoshi',
    /** Figma TypeScale/Label-sm-Medium/Size. */
    labelFontSize:      12,
    /** Figma TypeScale/Label-sm-Medium/Weight = Medium. */
    labelFontWeight:    500,
    /** Figma Label/Small Medium lineHeight. */
    labelLineHeight:    1.5,
    /** Figma Label/Small Medium letterSpacing. */
    labelLetterSpacing: 0,
    /** Figma TypeScale/Label-sm-Semi-Bold/Font. */
    timeFontFamily:     'Satoshi',
    /** Figma TypeScale/Label-sm-Semi-Bold/Size. */
    timeFontSize:       12,
    /** Figma TypeScale/Label-sm-Semi-Bold/Weight = Bold. */
    timeFontWeight:     700,
    /** Figma Label/Small SemiBold lineHeight. */
    timeLineHeight:     1.5,
    /** Figma Label/Small SemiBold letterSpacing. */
    timeLetterSpacing:  0,
  },
} as const;

// ─── RangeTimePicker semantic tokens ─────────────────────────────────────────
// Sourced from Figma "Range Time Picker [1.0]" (node 5364:84435).
// Variant axes: state (Default | Active | Range Added | Ranges Error State |
// Toggle Disabled). Modelled in code as data-driven props (`enabled`,
// `ranges`, `error`, `disabled`) since the visual states map 1:1 to runtime
// data combinations.

export const rangeTimePickerTokens = {
  geometry: {
    /** Figma — fixed outer width on every state. */
    width:                        452,
    /** Figma --lg — inner padding (24px on all sides). */
    padding:                      24,
    /** Figma --lg — outer corner radius. */
    radius:                       24,
    /** Figma — 1px outer border. */
    borderWidth:                  1,
    /** Figma — vertical gap between header / divider / timelines / divider / button when toggle is ON. */
    stackGap:                     16,
    /** Figma — gap between title row and description body. */
    headerStackGap:               4,
    /** Figma — horizontal gap between label, sublabel and badge in the title row. */
    titleGap:                     4,
    /** Figma — vertical gap between timeline rows. */
    timelineRowsGap:              12,
    /** Figma — horizontal gap between From / To / Remove inside one timeline row. */
    timelineRowGap:               12,
    /** Figma TextField/Content Spacing-Footer — gap between alert icon and error text. */
    footerGap:                    6,
    /** Figma — square dimension for the per-row remove button. */
    removeButtonSize:             44,
    /** Figma Button/Radius/Radius-Box — remove button corner radius. */
    removeButtonRadius:           12,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — remove button border. */
    removeButtonBorderWidth:      1,
    /** Figma — minus icon rendered at 24×24 inside the 44×44 remove button. */
    removeButtonIconSize:         24,
    /** Figma — Add New Range full-width button height. */
    addButtonHeight:              48,
    /** Figma Button/Radius/Radius-Box — Add New Range button corner radius. */
    addButtonRadius:              12,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing — gap between plus icon and label. */
    addButtonGap:                 8,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — outlined Add New Range border (Range Added state). */
    addButtonOutlineBorderWidth:  1.5,
    /** Figma — disabled Add New Range border (RangesError + Disabled states). */
    addButtonDisabledBorderWidth: 1,
    /** Figma — plus icon rendered at 20×20 inside the Add New Range button. */
    addButtonIconSize:            20,
    /** Figma — alert icon size in the error footer. */
    errorIconSize:                16,
    /** Figma 01/Height — header badge height. */
    badgeHeight:                  20,
    /** Figma 01/Equal Padding Pill — header badge horizontal padding. */
    badgePaddingInline:           8,
    /** Figma --pill — header badge pill radius. */
    badgeRadius:                  256,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — card surface. */
    bg:                       '#ffffff',
    /** Figma Neutrals/Border/Subtle — card outer border. */
    border:                   '#f2f2f2',
    /** Figma Neutrals/Content/Primary — header H6 title. */
    label:                    '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — header parenthetical sub-label. */
    subLabel:                 '#6d6d6d',
    /** Figma Neutrals/Content/Secondary — description body text. */
    description:              '#6d6d6d',
    /** Figma Brand/Surface/Clear — header badge background. */
    badgeBg:                  '#cedfff',
    /** Figma Brand/Content/Default — header badge text. */
    badgeText:                '#005cf8',
    /** Figma Neutrals/Border/Default — remove button outline. */
    removeButtonBorder:       '#e1e1e1',
    /** Figma Neutrals/Content/Primary — minus icon color. */
    removeButtonIcon:         '#2a2a2a',
    /** Figma Neutrals/Surface/Dark — Add New Range bg in Active state. */
    addButtonSolidBg:         '#2a2a2a',
    /** Figma Neutrals/Content/On-solid — Add New Range text in Active state. */
    addButtonSolidText:       '#ffffff',
    /** Figma Neutrals/Border/Default — Add New Range outline in Range Added state. */
    addButtonOutlineBorder:   '#e1e1e1',
    /** Figma Neutrals/Content/Secondary — Add New Range text in Range Added state. */
    addButtonOutlineText:     '#6d6d6d',
    /** Figma Neutrals/Border/Disabled — Add New Range outline when disabled. */
    addButtonDisabledBorder:  '#f2f2f2',
    /** Figma Neutrals/Content/Disabled — Add New Range text when disabled. */
    addButtonDisabledText:    '#cbcbcb',
    /** Figma Error/Content/Default — error footer text. */
    errorText:                '#ec0d33',
    /** Figma Error/Content/Default — error footer alert icon. */
    errorIcon:                '#ec0d33',
    /** Figma Neutrals/Border/Focused — focus-visible outer ring (a11y addition). */
    focusRing:                'rgba(7, 7, 7, 0.2)',
  },
  typography: {
    /** Figma TypeScale/H6/Font. */
    labelFontFamily:          'Satoshi',
    /** Figma TypeScale/H6/Size. */
    labelFontSize:            16,
    /** Figma TypeScale/H6/Weight = Medium. */
    labelFontWeight:          500,
    /** Figma Heading/H6 Title lineHeight. */
    labelLineHeight:          1.3,
    /** Figma TypeScale/Label-sm-Regular/Font. */
    subLabelFontFamily:       'Satoshi',
    /** Figma TypeScale/Label-sm-Regular/Size. */
    subLabelFontSize:         12,
    /** Figma TypeScale/Label-sm-Regular/Weight = Regular. */
    subLabelFontWeight:       400,
    /** Figma Label/Small Regular lineHeight. */
    subLabelLineHeight:       1.5,
    /** Figma TypeScale/Body-sm/Font. */
    descriptionFontFamily:    'Satoshi',
    /** Figma TypeScale/Body-sm/Size. */
    descriptionFontSize:      14,
    /** Figma TypeScale/Body-sm/Weight = Regular. */
    descriptionFontWeight:    400,
    /** Figma Body/Small lineHeight. */
    descriptionLineHeight:    1.4,
    /** Figma Body/Small letterSpacing (px). */
    descriptionLetterSpacing: -0.084,
    /** Figma Font Family/Primary. */
    badgeFontFamily:          'Satoshi',
    /** Figma 01/Font Size — header badge font size. */
    badgeFontSize:            10,
    /** Figma Font Weight/Medium. */
    badgeFontWeight:          500,
    /** Figma Badge label line-height (px). */
    badgeLineHeight:          12,
    /** Figma Badge letterSpacing (px). */
    badgeLetterSpacing:       0.28,
    /** Figma Font Family/Primary. */
    addButtonFontFamily:      'Satoshi',
    /** Figma Add New Range button label font size. */
    addButtonFontSize:        16,
    /** Figma Font Weight/SemiBold. */
    addButtonFontWeight:      600,
    /** Figma Add New Range button line-height. */
    addButtonLineHeight:      1.5,
    /** Figma TypeScale/Footnote/Font. */
    errorFontFamily:          'Satoshi',
    /** Figma TypeScale/Footnote/Size. */
    errorFontSize:            12,
    /** Figma TypeScale/Footnote/Weight = Medium. */
    errorFontWeight:          500,
    /** Figma Help Text/Footnote lineHeight. */
    errorLineHeight:          1.5,
  },
  shadow: {
    /** Figma Normal Shadows/Default — dual ±4px drop shadow on the card. */
    card: '0 -4px 32px 0 rgba(7, 7, 7, 0.08), 0 4px 32px 0 rgba(7, 7, 7, 0.08)',
  },
} as const;

// ─── PopOverTimePicker semantic tokens ───────────────────────────────────────
// Sourced from Figma "PopOver Time Picker [1.0]" (node 5380:87722).
// Variant axes captured at runtime in code:
//   • state:         Default | Hover | Active | Selecting | Saved
//   • seconds:       true | false (show the Seconds column)
//   • bottomDivider: true | false (divider between time picker and actions)
//   • buttons:       true | false (render the actions footer row)
//   • primary:       true | false (render Save)
//   • secondary:     true | false (render Reset)
//   • tertiary:      true | false (render Cancel)

export const popOverTimePickerTokens = {
  geometry: {
    /** Figma --lg — trigger horizontal padding. */
    triggerPaddingInline:        24,
    /** Figma --sm — trigger vertical padding. */
    triggerPaddingBlock:         12,
    /** Figma — gap between clock icon and time digits inside the trigger. */
    triggerGap:                  16,
    /** Figma --xs — trigger corner radius. */
    triggerRadius:               4,
    /** Figma — 1px stroke around the trigger pill. */
    triggerBorderWidth:          1,
    /** Figma — clock-add icon dimension inside the trigger. */
    triggerIconSize:             24,
    /** Figma `mb-[-8px]` — open-state trigger overlap with the popover so they fuse visually. */
    triggerOverlap:              -8,
    /** Figma — gap between time digit / colon segments. */
    timeDigitGap:                4,
    /** Figma — width of the directional tail SVG. */
    tailWidth:                   32,
    /** Figma — height of the directional tail SVG. */
    tailHeight:                  16,
    /** Figma px-[20px] — horizontal inset of the tail from the popover left edge. */
    tailOffsetInline:            20,
    /** Figma --xs-8 — popover panel corner radius. */
    panelRadius:                 8,
    /** Figma — popover panel 1px outer border. */
    panelBorderWidth:            1,
    /** Figma --lg — popover panel padding (literal 25px in Figma). */
    panelPadding:                25,
    /** Figma — vertical gap between time picker / divider / actions row. */
    panelStackGap:               12,
    /** Figma — horizontal gap between Hours / colon / Minutes / colon / Seconds columns. */
    columnsGap:                  4,
    /** Figma — vertical gap between column label and the up/cell/down stack. */
    columnStackGap:              4,
    /** Figma — up/down button row height inside the column stack. */
    columnButtonHeight:          42,
    /** Figma Button/Radius/Radius-Box — chevron button corner radius. */
    columnButtonRadius:          16,
    /** Figma — chevron icon slot width inside the up/down button. */
    columnButtonIconWidth:       28,
    /** Figma — chevron icon slot height inside the up/down button. */
    columnButtonIconHeight:      20,
    /** Figma --md — value cell padding (inside hour/minute/second column). */
    valueCellPadding:            16,
    /** Figma --sm — value cell corner radius. */
    valueCellRadius:             12,
    /** Figma — 1px stroke around the value cell. */
    valueCellBorderWidth:        1,
    /** Figma — vertical padding around the colon separator so it sits between the value cells. */
    colonPaddingBlock:           70,
    /** Figma — gap between Cancel / Reset / Save buttons in the actions row. */
    actionsGap:                  12,
    /** Figma — Cancel (tertiary) button height. */
    tertiaryButtonHeight:        44,
    /** Figma button/scale-tetiary/h-padding — Cancel button horizontal padding. */
    tertiaryButtonPaddingInline: 10,
    /** Figma Button/Radius/Radius-Box — Cancel button corner radius. */
    tertiaryButtonRadius:        12,
    /** Figma — Reset/Save button height. */
    primaryButtonHeight:         48,
    /** Figma button/scale-primary+secondary/h-padding — Reset/Save horizontal padding. */
    primaryButtonPaddingInline:  16,
    /** Figma Button/Radius/Radius-Box — Reset/Save corner radius. */
    primaryButtonRadius:         12,
    /** Figma button/scale-primary+secondary/content-spacing — gap between primary button icon and label. */
    primaryButtonGap:            8,
    /** Figma button/scale-primary+secondary/effect-spread — Reset (secondary) button outline width. */
    secondaryButtonBorderWidth:  1.5,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — trigger surface (Default / Active / Selecting / Saved). */
    triggerBg:           '#ffffff',
    /** Figma Neutrals/Overlays/Light x3 — trigger surface on hover. */
    triggerBgHover:      'rgba(7, 7, 7, 0.02)',
    /** Figma Neutrals/Border/Default — trigger 1px stroke. */
    triggerBorder:       '#e1e1e1',
    /** Figma Brand/Primary/Default — clock-add glyph when the popover is closed. */
    triggerIconClosed:   '#005cf8',
    /** Figma — clock-add glyph when the popover is open (Active / Selecting). */
    triggerIconOpen:     '#a4a4a4',
    /** Figma Neutrals/Content/Primary — time digit + colon text. */
    timeText:            '#2a2a2a',
    /** Figma Neutrals/Surface/Clear — popover panel surface. */
    panelBg:             '#ffffff',
    /** Figma Neutrals/Border/Default — popover panel outer 1px stroke. */
    panelBorder:         '#e1e1e1',
    /** Figma Neutrals/Border/Subtle — 0.8px spread inset ring around the popover. */
    panelBorderInset:    '#f2f2f2',
    /** Figma Skeuomorphic Button Effects/Clear-Default INNER_SHADOW — 12% white top highlight inside the panel. */
    panelHighlight:      'rgba(255, 255, 255, 0.12)',
    /** Figma Neutrals/Content/Primary — Hours / Minutes / Seconds heading. */
    columnLabel:         '#2a2a2a',
    /** Figma Neutrals/Overlays/Light x2 — value cell background fill. */
    valueCellBg:         'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Border/Default — value cell 1px stroke. */
    valueCellBorder:     '#e1e1e1',
    /** Figma Neutrals/Content/Primary — value cell number text. */
    valueCellText:       '#2a2a2a',
    /** Figma — up/down chevron glyph colour. */
    chevronColor:        '#2a2a2a',
    /** Figma Neutrals/Overlays/Light x2 — chevron button hover surface. */
    chevronBgHover:      'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Content/Muted — Cancel button text (Selecting/interactive). */
    cancelText:          '#8f8f8f',
    /** Figma Neutrals/Content/Disabled — Cancel button text when actions are inactive. */
    cancelTextDisabled:  '#cbcbcb',
    /** Figma Neutrals/Content/Secondary — Reset button text (Selecting/interactive). */
    resetText:           '#6d6d6d',
    /** Figma Neutrals/Content/Disabled — Reset button text when actions are inactive. */
    resetTextDisabled:   '#cbcbcb',
    /** Figma Neutrals/Border/Default — Reset button 1.5px outline (Selecting). */
    resetBorder:         '#e1e1e1',
    /** Figma Neutrals/Border/Disabled — Reset button outline when inactive. */
    resetBorderDisabled: '#f2f2f2',
    /** Figma Brand/Primary/Default — Save button background (Selecting/interactive). */
    saveBg:              '#005cf8',
    /** Figma Brand/Primary/Hover — Save button hover background. */
    saveBgHover:         '#0042b7',
    /** Figma Brand/Primary/Surface-Disabled — Save background when actions are inactive. */
    saveBgDisabled:      '#f2f2f2',
    /** Figma Brand/Content/On-Solid — Save button text (Selecting/interactive). */
    saveText:            '#ffffff',
    /** Figma Brand/Primary/Content-Disabled — Save button text when actions are inactive. */
    saveTextDisabled:    '#cbcbcb',
    /** Figma Neutrals/Border/Focused — focus-visible outer ring (a11y addition). */
    focusRing:           'rgba(7, 7, 7, 0.2)',
  },
  typography: {
    /** Figma TypeScale/Label-l-Medium/Font. */
    timeDigitFontFamily:      'Satoshi',
    /** Figma TypeScale/Label-l-Medium/Size. */
    timeDigitFontSize:        16,
    /** Figma TypeScale/Label-l-Medium/Weight = Medium. */
    timeDigitFontWeight:      500,
    /** Figma Label/Large Medium lineHeight. */
    timeDigitLineHeight:      1.4,
    /** Figma Label/Large Medium letterSpacing (px). */
    timeDigitLetterSpacing:   -0.24,
    /** Figma TypeScale/Label-sm-Semi-Bold/Font. */
    timeColonFontFamily:      'Satoshi',
    /** Figma TypeScale/Label-sm-Semi-Bold/Size. */
    timeColonFontSize:        12,
    /** Figma TypeScale/Label-sm-Semi-Bold/Weight = Bold. */
    timeColonFontWeight:      700,
    /** Figma Label/Small SemiBold lineHeight. */
    timeColonLineHeight:      1.5,
    /** Figma TypeScale/H6/Font. */
    columnLabelFontFamily:    'Satoshi',
    /** Figma TypeScale/H6/Size. */
    columnLabelFontSize:      16,
    /** Figma TypeScale/H6/Weight = Medium. */
    columnLabelFontWeight:    500,
    /** Figma Heading/H6 lineHeight. */
    columnLabelLineHeight:    1.3,
    /** Figma TypeScale/H4/Font. */
    valueCellFontFamily:      'Satoshi',
    /** Figma TypeScale/H4/Size. */
    valueCellFontSize:        24,
    /** Figma TypeScale/H4/Weight = SemiBold. */
    valueCellFontWeight:      600,
    /** Figma Heading/H4 lineHeight. */
    valueCellLineHeight:      1.3,
    /** Figma Heading/H4 letterSpacing (px). */
    valueCellLetterSpacing:   -0.12,
    /** Figma Font Family/Primary — action button label. */
    buttonFontFamily:         'Satoshi',
    /** Figma Button/Typography/Font-Size — action button label. */
    buttonFontSize:           16,
    /** Figma Font Weight/SemiBold — action button label. */
    buttonFontWeight:         600,
    /** Figma — action button line-height. */
    buttonLineHeight:         1.5,
  },
  shadow: {
    /** Figma popover stack — four drop-shadow stops + 0.8px subtle outer ring. */
    panel:
      '0 16px 8px 0 rgba(7, 7, 7, 0.02), 0 12px 6px 0 rgba(7, 7, 7, 0.04), 0 4px 4px 0 rgba(7, 7, 7, 0.06), 0 1.5px 3px 0 rgba(7, 7, 7, 0.08), 0 0 0 0.8px #f2f2f2',
    /** Figma Skeuomorphic Button Effects/Clear-Default INNER_SHADOW — 12% white top highlight inside the panel. */
    panelHighlight: 'inset 0 1px 2px 0 rgba(255, 255, 255, 0.12)',
  },
} as const;

// ─── AlarmTimePicker ────────────────────────────────────────────────────────
//
// Figma node 5395:92621 — "AlarmTimePicker [1.0]". The card orchestrates:
//   - Header row (label + sublabel + inline badge + description) + brand
//     SwitchToggle on the trailing edge.
//   - Optional note + set-alarm input rows (visible when toggle is on).
//   - Optional time picker panel (visible while the set-alarm trigger is open):
//     a 7-row vertical minute list with a left-side callout pointing at the
//     selected value, a trailing "Min" unit label, and Cancel/Reset/Save.
//
// Figma state axis (visual snapshots — all derived from internal behaviour):
//   • Default       — toggle off, header only
//   • Active        — toggle on, two blank input rows
//   • Field Modified — toggle on, note row populated, alarm row at placeholder
//   • Set Time      — toggle on, picker open, draft equals committed (actions disabled)
//   • Time Change   — toggle on, picker open, draft differs from committed (actions enabled)
//   • Valid Data    — toggle on, note row populated, alarm row shows committed value

export const alarmTimePickerTokens = {
  geometry: {
    /** Figma — fixed AlarmTimePicker card width. */
    cardWidth:               452,
    /** Figma --lg (literal 25px in the design). */
    cardPadding:             25,
    /** Figma --lg — card corner radius. */
    cardRadius:              24,
    /** Figma — 1px outer card border. */
    cardBorderWidth:         1,
    /** Figma — vertical gap between header / divider / fields when expanded. */
    cardStackGap:            16,
    /** Figma — gap between label, sublabel, and badge in the title row. */
    titleGap:                4,
    /** Figma — gap between title row and description in the text column. */
    titleStackGap:           4,
    /** Figma — gap between the note field and the set-alarm field. */
    fieldsStackGap:          8,
    /** Figma TextField/FixedHeight-Field — input row fixed height. */
    fieldHeight:             48,
    /** Figma TextField/Radius Default — input corner radius. */
    fieldRadius:             12,
    /** Figma TextField/Border — input 1px stroke. */
    fieldBorderWidth:        1,
    /** Figma — input left padding (literal 15px in the rendered design). */
    fieldPaddingLeft:        15,
    /** Figma — input right padding (literal 9px in the rendered design). */
    fieldPaddingRight:       9,
    /** Figma — input vertical padding (literal 9px in the rendered design). */
    fieldPaddingY:           9,
    /** Figma TextField/Content Spacing-Field — gap between icon / field / chevron. */
    fieldContentGap:         8,
    /** Figma — leading icon slot dimension inside the field. */
    fieldIconSize:           20,
    /** Figma — trailing chevron icon slot dimension inside the field. */
    fieldChevronSize:        18,
    /** Figma 01/Height — inline brand pill badge height. */
    badgeHeight:             20,
    /** Figma 01/Equal Padding Pill — badge horizontal padding. */
    badgePaddingX:           8,
    /** Figma Pill — full pill corner radius. */
    badgeRadius:             256,
    /** Figma — switch toggle track width (matches SwitchToggle medium). */
    toggleWidth:             44,
    /** Figma — switch toggle track height (matches SwitchToggle medium). */
    toggleHeight:            24,
    /** Figma --md-20 (literal 21px in the rendered design) — time picker panel padding. */
    panelPadding:            21,
    /** Figma --lg — time picker panel corner radius. */
    panelRadius:             24,
    /** Figma — time picker panel 1px outer border. */
    panelBorderWidth:        1,
    /** Figma — vertical gap between picker content / divider / actions. */
    panelStackGap:           20,
    /** Figma — horizontal padding inside the picker content row. */
    panelContentPaddingX:    34,
    /** Figma — vertical gap between stacked minute values. */
    numberStackGap:          24,
    /** Figma — horizontal padding around the numbers column. */
    numberColumnPaddingX:    20,
    /** Figma — horizontal padding around the trailing unit (Min) label. */
    minLabelPaddingX:        20,
    /** Figma — callout-bubble fixed width. */
    calloutWidth:            144,
    /** Figma --lg — callout-bubble left padding. */
    calloutPaddingLeft:      24,
    /** Figma --xxl — callout-bubble right padding (reserves space for the tail). */
    calloutPaddingRight:     48,
    /** Figma --sm — callout-bubble vertical padding. */
    calloutPaddingY:         12,
    /** Figma — width of the callout tail SVG that points to the selected number. */
    calloutTailWidth:        32,
    /** Figma — height of the callout tail SVG. */
    calloutTailHeight:       24,
    /** Figma — gap between Cancel / Reset / Save buttons. */
    actionsGap:              12,
    /** Figma Button/Scale-Tetiary/Fixed Height — Cancel button height. */
    cancelHeight:            44,
    /** Figma Button/Scale-Tetiary/H-Padding — Cancel button horizontal padding. */
    cancelPaddingX:          10,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — Reset/Save button height. */
    primaryHeight:           48,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — Reset/Save horizontal padding. */
    primaryPaddingX:         16,
    /** Figma Button/Radius/Radius-Box — action button corner radius. */
    buttonRadius:            12,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — Reset button outline width. */
    secondaryBorderWidth:    1.5,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — card background. */
    cardBg:                '#ffffff',
    /** Figma Neutrals/Border/Subtle — card 1px outer border. */
    cardBorder:            '#f2f2f2',
    /** Figma Neutrals/Content/Primary — main label text. */
    titleText:             '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — sublabel text. */
    subLabelText:          '#6d6d6d',
    /** Figma Neutrals/Content/Secondary — description body text. */
    descriptionText:       '#6d6d6d',
    /** Figma Brand/Surface/Clear — inline badge surface. */
    badgeBg:               '#cedfff',
    /** Figma Brand/Content/Default — inline badge label. */
    badgeText:             '#005cf8',
    /** Figma Neutrals/Overlays/Light x3 — input surface. */
    fieldBg:               'rgba(7, 7, 7, 0.02)',
    /** Figma Neutrals/Border/Default — input default 1px stroke. */
    fieldBorder:           '#e1e1e1',
    /** Figma Neutrals/Border/Strong — input stroke while the picker is open. */
    fieldBorderActive:     '#070707',
    /** Figma Neutrals/Content/Primary — committed input text. */
    fieldText:             '#2a2a2a',
    /** Figma Neutrals/Content/Muted — input placeholder text. */
    fieldPlaceholder:      '#8f8f8f',
    /** Figma — leading/trailing icon glyph colour inside the field. */
    fieldIcon:             '#2a2a2a',
    /** Figma Neutrals/Surface/Clear — time picker panel surface. */
    panelBg:               '#ffffff',
    /** Figma Neutrals/Border/Subtle — time picker panel 1px outer border. */
    panelBorder:           '#f2f2f2',
    /** Figma Brand/Content/Subtle — minute value text. */
    numberColor:           '#3582ff',
    /** Figma — trailing unit (Min) label colour. */
    minLabel:              '#8f8f8f',
    /** Figma Brand/Content/Inverse — callout label text. */
    calloutText:           '#000f2d',
    /** Figma — callout-bubble surface. */
    calloutBg:             '#ffffff',
    /** Figma Neutrals/Border/Default — callout-bubble 1px stroke. */
    calloutBorder:         '#e1e1e1',
    /** Figma Neutrals/Content/Muted — Cancel button label. */
    cancelText:            '#8f8f8f',
    /** Figma Neutrals/Border/Default — Reset button outline (interactive). */
    resetBorder:           '#e1e1e1',
    /** Figma Neutrals/Border/Disabled — Reset button outline when actions are inactive. */
    resetBorderDisabled:   '#f2f2f2',
    /** Figma Neutrals/Content/Secondary — Reset button label (interactive). */
    resetText:             '#6d6d6d',
    /** Figma Neutrals/Content/Disabled — Reset button label when inactive. */
    resetTextDisabled:     '#cbcbcb',
    /** Figma Brand/Primary/Default — Save button background (interactive). */
    saveBg:                '#005cf8',
    /** Figma Brand/Primary/Hover — Save button hover background. */
    saveBgHover:           '#0042b7',
    /** Figma Brand/Primary/Surface-Disabled — Save background when inactive. */
    saveBgDisabled:        '#f2f2f2',
    /** Figma Brand/Content/On-Solid — Save button label (interactive). */
    saveText:              '#ffffff',
    /** Figma Brand/Primary/Content-Disabled — Save button label when inactive. */
    saveTextDisabled:      '#cbcbcb',
    /** Focus-visible outer ring colour (a11y addition). */
    focusRing:             'rgba(7, 7, 7, 0.2)',
  },
  typography: {
    labelFontFamily:                'Satoshi',
    /** Figma TypeScale/H6/Size — main label. */
    labelFontSize:                  16,
    /** Figma TypeScale/H6/Weight = Medium. */
    labelFontWeight:                500,
    /** Figma Heading/H6 line-height. */
    labelLineHeight:                1.3,
    /** Figma TypeScale/Label-sm-Medium/Size. */
    subLabelFontSize:               12,
    /** Figma TypeScale/Label-sm-Medium/Weight = Medium. */
    subLabelFontWeight:             500,
    /** Figma Label/Small Medium line-height. */
    subLabelLineHeight:             1.5,
    /** Figma TypeScale/Body-sm/Size. */
    descriptionFontSize:            14,
    /** Figma TypeScale/Body-sm/Weight = Regular. */
    descriptionFontWeight:          400,
    /** Figma Body/Small line-height. */
    descriptionLineHeight:          1.4,
    /** Figma Body/Small letter-spacing (px). */
    descriptionLetterSpacing:       -0.084,
    /** Figma 01/Font Size — badge label. */
    badgeFontSize:                  14,
    /** Figma Font Weight/Medium — badge label. */
    badgeFontWeight:                500,
    /** Figma — badge label fixed 12px line-height (centers inside 20px badge). */
    badgeLineHeight:                12,
    /** Figma — badge label letter-spacing (px). */
    badgeLetterSpacing:             0.28,
    /** Figma TypeScale/Label-md-Regular/Size — placeholder + value. */
    fieldFontSize:                  14,
    /** Figma TypeScale/Label-md-Regular/Weight = Regular. */
    fieldPlaceholderFontWeight:     400,
    /** Figma TypeScale/Label-md-Medium/Weight = Medium. */
    fieldValueFontWeight:           500,
    /** Figma Label/Medium line-height. */
    fieldLineHeight:                1.4,
    /** Figma Label/Medium Regular letter-spacing (px). */
    fieldPlaceholderLetterSpacing:  -0.154,
    /** Figma Label/Medium Medium letter-spacing (px). */
    fieldValueLetterSpacing:        -0.21,
    /** Figma TypeScale/H4/Size — minute value. */
    numberFontSize:                 24,
    /** Figma Font Weight/Black — minute value weight. */
    numberFontWeight:               900,
    /** Figma Heading/H4 line-height. */
    numberLineHeight:               1.3,
    /** Figma Heading/H4 letter-spacing (px). */
    numberLetterSpacing:            -0.12,
    /** Figma — trailing unit label font-size. */
    minLabelFontSize:               16,
    /** Figma — trailing unit label weight (Satoshi Bold). */
    minLabelFontWeight:             700,
    /** Figma TypeScale/Label-md-Medium/Size — callout label. */
    calloutFontSize:                14,
    /** Figma TypeScale/Label-md-Medium/Weight = Medium — callout label. */
    calloutFontWeight:              500,
    /** Figma — callout label line-height. */
    calloutLineHeight:              1.4,
    /** Figma Label/Medium Medium letter-spacing (px). */
    calloutLetterSpacing:           -0.21,
    /** Figma — action button label rendered font-size. */
    buttonFontSize:                 16,
    /** Figma Font Weight/SemiBold — action button label. */
    buttonFontWeight:               600,
    /** Figma — action button line-height. */
    buttonLineHeight:               1.5,
  },
  shadow: {
    /** Figma Normal Shadows/Default — card drop shadow (above + below). */
    card:  '0 -4px 32px 0 rgba(7, 7, 7, 0.08), 0 4px 32px 0 rgba(7, 7, 7, 0.08)',
    /** Figma — time picker panel light drop shadow. */
    panel: '0 1px 2px 0 rgba(0, 0, 0, 0.03)',
  },
} as const;

// ─── DatePickerItem tokens ───────────────────────────────────────────────────
// Sourced from Figma "Date & Time Picker Items [1.0]" (node 5404:93622).
// Variant axes (6 total): type (Curved Border | Pill | Line) × active (No|Yes).
// Selectable carousel item for date/time pickers. Weekday is hidden on
// Curved/Pill Inactive (matches Figma which renders only the date number).

export const datePickerItemTokens = {
  geometry: {
    /** Figma — outer width on Inactive (all types) + Active Line. */
    width:              40,
    /** Figma — outer width on Active Curved/Pill (40 + 1.5px stroke each side). */
    widthActiveBorder:  43,
    /** Figma — outer height on Inactive variants. */
    height:             68,
    /** Figma — outer height on Active variants. */
    heightActive:       70,
    /** Figma — 40×40 slot containing the date number. */
    dateSlotSize:       40,
    /** Figma --md — 1.5px brand stroke around the date slot on Active Curved/Pill. */
    borderWidth:        1.5,
    /** Figma --md — corner radius for Active Curved date slot. */
    radiusCurved:       16,
    /** Figma --Full — corner radius for Active Pill date slot (circle). */
    radiusPill:         999,
    /** Figma --xs — width of the horizontal separator on Active Line. */
    lineWidth:          8,
    /** Figma --md — thickness of the horizontal separator on Active Line. */
    lineHeight:         1.5,
    /** Figma --xxs — vertical gap between date slot, separator (Line active), and weekday. */
    gap:                4,
  },
  color: {
    /** Figma Neutrals/Content/Primary — date number on Inactive (all types). */
    dateDefault:         '#2a2a2a',
    /** Figma Brand/Content/Default — date number on Active (all types). */
    dateActive:          '#005cf8',
    /** Figma Neutrals/Content/Muted — weekday on Inactive Line + Active Line. */
    weekdayDefault:      '#8f8f8f',
    /** Figma Brand/Content/Default — weekday on Active Curved/Pill. */
    weekdayActiveBrand:  '#005cf8',
    /** Figma Brand/Border/Default — 1.5px stroke on Active Curved/Pill. */
    border:              '#005cf8',
    /** Figma Brand/Surface/Base — horizontal separator on Active Line. */
    line:                '#005cf8',
    /** Figma Neutrals/Content/Disabled — date number when state=disabled (a11y). */
    dateDisabled:        '#cbcbcb',
    /** Figma Neutrals/Content/Disabled — weekday when state=disabled (a11y). */
    weekdayDisabled:     '#cbcbcb',
    /** Figma Brand/Secondary/Focused — focus-visible outer ring (a11y). */
    focusRing:           '#87b3ff',
  },
  typography: {
    /** Figma TypeScale/Label-l-Semi-Bold/Font. */
    dateFontFamily:        'Satoshi',
    /** Figma TypeScale/Label-l-Semi-Bold/Size. */
    dateFontSize:          16,
    /** Figma TypeScale/Label-l-Semi-Bold/Weight = Bold. */
    dateFontWeight:        700,
    /** Figma Label/Large SemiBold lineHeight. */
    dateLineHeight:        1.4,
    /** Figma Label/Large SemiBold letterSpacing — −1.5% of 16px. */
    dateLetterSpacing:     -0.24,
    /** Figma TypeScale/Label-md-Medium/Font. */
    weekdayFontFamily:     'Satoshi',
    /** Figma TypeScale/Label-md-Medium/Size. */
    weekdayFontSize:       14,
    /** Figma TypeScale/Label-md-Medium/Weight = Medium. */
    weekdayFontWeight:     500,
    /** Figma Label/Medium Medium lineHeight. */
    weekdayLineHeight:     1.4,
    /** Figma Label/Medium Medium letterSpacing — −1.5% of 14px. */
    weekdayLetterSpacing:  -0.21,
  },
} as const;

// ─── TimeStringItem semantic tokens ──────────────────────────────────────────
// Sourced from Figma "Time String Item [1.0]" (node 5404:93956).
// Variant axes: Type=Selector|String × Scale=Long|Short (4 variants).

export const timeStringItemTokens = {
  geometry: {
    /** Figma — outer width for Type=Selector (matches pin head diameter). */
    widthSelector:           16,
    /** Figma — outer width for Type=String (thin tick mark). */
    widthString:             3,
    /** Figma — outer container height for every variant
     *  (Long fills the slot; Short content is top-anchored). */
    heightSlot:              54,
    /** Figma — diameter of the circular pin head on Type=Selector. */
    headSize:                16,
    /** Figma — width of the vertical stem (Selector) and line (String). */
    stemWidth:               3,
    /** Figma — selector stem height on Scale=Long (head 16 + stem 38 = slot 54). */
    stemHeightSelectorLong:  38,
    /** Figma — selector stem height on Scale=Short (head 16 + stem 16 = 32 visible). */
    stemHeightSelectorShort: 16,
    /** Figma — string tick height on Scale=Long (fills the slot). */
    stemHeightStringLong:    54,
    /** Figma — string tick height on Scale=Short (~1/3 of Long, minor tick). */
    stemHeightStringShort:   18,
  },
  color: {
    /** Figma Brand/Surface/Base & Brand/Border/Default — pin head + stem fill on Type=Selector. */
    selector: '#005cf8',
    /** Figma Neutrals/Border/Default — line fill on Type=String. */
    string:   '#e1e1e1',
  },
} as const;

// ─── StringTimePicker semantic tokens ────────────────────────────────────────
// Sourced from Figma "String Time Picker [1.0]" (node 5404:94707).
// Variant axes: Type=01|02 × Active=No|Yes (4 variants).
//   • Type=01 — Hour/Min wheel time picker.
//   • Type=02 — String slider time picker (TimeStringItem ruler).
//   • Active — toggles the forward icon button between brand-filled and disabled.

export const stringTimePickerTokens = {
  geometry: {
    /** Figma — outer card width (frame 350×600). */
    cardWidth:                350,
    /** Figma — outer card height. */
    cardHeight:               600,
    /** Figma --lg — inner card padding on all sides. */
    cardPadding:              24,
    /** Figma Button/Radius/Radius-Box — card corner radius. */
    cardRadius:               16,
    /** Figma --sm — 1px card border. */
    cardBorderWidth:          1,
    /** Figma --md — vertical gap between section header and content. */
    sectionGap:               16,
    /** Figma --xxs — gap between section title and description. */
    titleStackGap:            4,
    /** Figma — fixed height of the month dropdown trigger. */
    monthSelectorHeight:      32,
    /** Figma --xxs — gap between month label and chevron. */
    monthSelectorGap:         4,
    /** Figma — chevron-down icon size next to the month label. */
    monthSelectorIconSize:    12,
    /** Figma — day cells are space-between across the row. */
    dayRowGap:                0,
    /** Figma --xs — gap between hour/min number stack and its unit label. */
    wheelColumnGap:           8,
    /** Figma — wheel columns share equal space-between. */
    wheelColumnsGap:          0,
    /** Figma — fixed height of each wheel number row. */
    wheelNumberHeight:        32,
    /** Figma --xs — vertical gap between wheel numbers. */
    wheelNumberGap:           8,
    /** Figma --xs — gap between big time text and ticks row. */
    sliderStackGap:           8,
    /** Figma — horizontal gap between TimeStringItem ticks. */
    sliderTicksGap:           5,
    /** Figma — TimeStringItem slot height (matches timeStringItem.heightSlot). */
    sliderTicksHeight:        54,
    /** Figma --xs — gap between Back and forward button (when not space-between). */
    footerGap:                8,
    /** Figma — fixed height of both Back and forward buttons. */
    footerHeight:             48,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — Back button H padding. */
    backHPadding:             16,
    /** Figma Button/Radius/Radius-Pill — Back button pill radius. */
    backRadius:               256,
    /** Figma — forward icon button is 48×48 round. */
    forwardSize:              48,
    /** Figma --Full — forward icon button full radius (circle). */
    forwardRadius:            999,
    /** Figma Button/Icon/Icon Size — arrow-right glyph size. */
    forwardIconSize:          24,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — card surface. */
    cardBg:               '#ffffff',
    /** Figma Neutrals/Border/Subtle — card 1px border. */
    cardBorder:           '#f2f2f2',
    /** Figma Neutrals/Content/Primary — section heading text. */
    titleText:            '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — section description text. */
    descriptionText:      '#6d6d6d',
    /** Figma Neutrals/Border/Subtle — divider line. */
    dividerLine:          '#f2f2f2',
    /** Figma Neutrals/Content/Primary — month label text. */
    monthText:            '#2a2a2a',
    /** Figma Neutrals/Content/Primary — chevron-down icon next to month label. */
    monthIcon:            '#2a2a2a',
    /** Figma Neutrals/Content/Primary — selected number in the wheel. */
    wheelNumberCenter:    '#2a2a2a',
    /** Figma Neutrals/Border/Soft — adjacent numbers above/below selected. */
    wheelNumberFaded:     '#cbcbcb',
    /** Figma Neutrals/Content/Muted — "Hour" / "Min" trailing label. */
    wheelUnitLabel:       '#8f8f8f',
    /** Figma Neutrals/Border/Subtle — vertical line between wheel columns. */
    wheelDivider:         '#f2f2f2',
    /** Figma Neutrals/Content/Primary — "12:30" digits. */
    sliderTimeText:       '#2a2a2a',
    /** Figma Neutrals/Content/Muted — "PM" meridiem suffix. */
    sliderMeridiemText:   '#8f8f8f',
    /** Figma Neutrals/Surface/Clear — Back pill background. */
    backBg:               '#ffffff',
    /** Figma Neutrals/Border/Default — Back pill outline. */
    backBorder:           '#e1e1e1',
    /** Figma Neutrals/Content/Primary — Back button label. */
    backText:             '#2a2a2a',
    /** Figma Brand/Primary/Default — forward button bg when active=Yes. */
    forwardBg:            '#005cf8',
    /** Figma Brand/Primary/Surface-Disabled — forward bg when active=No. */
    forwardBgInactive:    '#f2f2f2',
    /** Figma Brand/Content/On-solid — arrow glyph when active=Yes. */
    forwardIcon:          '#ffffff',
    /** Figma Brand/Primary/Content-Disabled — arrow glyph when active=No. */
    forwardIconInactive:  '#cbcbcb',
    /** Focus-visible outer ring colour (a11y addition). */
    focusRing:            'rgba(7, 7, 7, 0.2)',
  },
  typography: {
    /** Figma TypeScale/H6/Font — section heading family. */
    titleFontFamily:           'Satoshi',
    /** Figma TypeScale/H6/Size — section heading. */
    titleFontSize:             16,
    /** Figma TypeScale/H6/Weight = Bold. */
    titleFontWeight:           700,
    /** Figma Heading/H6 lineHeight. */
    titleLineHeight:           1.3,
    /** Figma — uppercased heading tracking (3% of 16px). */
    titleLetterSpacing:        0.48,
    /** Figma TypeScale/Body-sm/Size — section description. */
    descriptionFontSize:       14,
    /** Figma TypeScale/Body-sm/Weight = Regular. */
    descriptionFontWeight:     400,
    /** Figma Body/Small lineHeight. */
    descriptionLineHeight:     1.4,
    /** Figma Body/Small letterSpacing — −0.6% of 14px. */
    descriptionLetterSpacing:  -0.084,
    /** Figma TypeScale/Label-md-Medium/Size — month label. */
    monthFontSize:             14,
    /** Figma Font Weight/Medium — month label. */
    monthFontWeight:           500,
    /** Figma Label/Medium lineHeight. */
    monthLineHeight:           1.4,
    /** Figma Label/Medium Medium letterSpacing — −1.5% of 14px. */
    monthLetterSpacing:        -0.21,
    /** Figma TypeScale/Label-l-Semi-Bold/Size — wheel numbers. */
    wheelNumberFontSize:       16,
    /** Figma TypeScale/Label-l-Semi-Bold/Weight = Bold. */
    wheelNumberFontWeight:     700,
    /** Figma Label/Large SemiBold lineHeight. */
    wheelNumberLineHeight:     1.4,
    /** Figma Label/Large SemiBold letterSpacing — −1.5% of 16px. */
    wheelNumberLetterSpacing:  -0.24,
    /** Figma TypeScale/Label-md-Medium/Size — Hour / Min unit label. */
    wheelUnitFontSize:         14,
    /** Figma Font Weight/Medium. */
    wheelUnitFontWeight:       500,
    /** Figma Label/Medium lineHeight. */
    wheelUnitLineHeight:       1.4,
    /** Figma Label/Medium Medium letterSpacing — −1.5% of 14px. */
    wheelUnitLetterSpacing:    -0.21,
    /** Figma TypeScale/H4/Size — big time digits. */
    sliderTimeFontSize:        24,
    /** Figma TypeScale/H4/Weight = SemiBold. */
    sliderTimeFontWeight:      600,
    /** Figma Heading/H4 lineHeight. */
    sliderTimeLineHeight:      1.3,
    /** Figma Heading/H4 letterSpacing — −0.5% of 24px. */
    sliderTimeLetterSpacing:   -0.12,
    /** Figma Button/Typography/Font Size — Back button label. */
    buttonFontSize:            15,
    /** Figma Font Weight/SemiBold. */
    buttonFontWeight:          600,
    /** Figma — Back button label line-height. */
    buttonLineHeight:          1.5,
  },
  shadow: {
    /** Figma Normal Shadows/Default — card drop shadow (top + bottom blur stops). */
    card: '0 -4px 32px 0 rgba(7, 7, 7, 0.08), 0 4px 32px 0 rgba(7, 7, 7, 0.08)',
  },
} as const;

// ─── UploadDocumentType semantic tokens ──────────────────────────────────────
// Sourced from Figma "Upload Document Type [1.0]" (node 4874:11682).
// Variant axes (16 total):
//   • size:   large | medium | small | controlled
//   • pill:   true | false
//   • shadow: true | false
// The inner graphic is a PDF document tile (salmon body + darker folded
// corner + white "PDF" label) that scales proportionally with the outer
// container via percentage width/height.

// ─── File Upload Icon semantic tokens ─────────────────────────────────────────
// Sourced from Figma "File Upload Icons" (node 4989:34400).
// Variant axes: 14 types × 10 sizes. Colors are SVG-literal fills in Figma
// (variable_defs returned no per-icon tokens). PDF anchor matches the
// existing uploadDocumentTypeTokens.color.documentBody/Fold values; ZIP fold
// matches the Figma 'Green Shade' variable (#0f7d56).

export const fileUploadIconTokens = {
  geometry: {
    /** SVG viewBox width (matches Figma's 105.97 rendered width). */
    viewBoxWidth:       106,
    /** SVG viewBox height (matches Figma's 120 at the largest size). */
    viewBoxHeight:      120,
    /** Rounded corner radius on the body (~8% of height). */
    cornerRadius:       10,
    /** x where the folded-corner notch begins on the top edge (~73% across). */
    foldX:              78,
    /** y where the folded-corner notch meets the right edge (~23% down). */
    foldY:              28,
    /** Inner type-label font-size, in viewBox units (scales with the SVG). */
    labelFontSize:      22,
    /** Letter-spacing for the type label (scaled from UploadDocumentType's -0.4/8). */
    labelLetterSpacing: -1.1,
    /** Centered label x-anchor (half of viewBox width). */
    labelX:             53,
    /** Label baseline y (~73% of viewBox height). */
    labelY:             88,
    /** Discrete sizes from the Figma variant matrix. */
    size: {
      size18:   18,
      size24:   24,
      size32:   32,
      size40:   40,
      size48:   48,
      size56:   56,
      size68:   68,
      size80:   80,
      size100: 100,
      size120: 120,
    },
  },
  color: {
    /** White type-label text on every variant. */
    label: '#ffffff',
    pdf: { body: '#f76f73', fold: '#d85861' },
    svg: { body: '#ee6dc9', fold: '#c84497' },
    jpg: { body: '#df7fe8', fold: '#c54fd1' },
    ai:  { body: '#f59321', fold: '#d97b0d' },
    psd: { body: '#8c83fa', fold: '#5e4cce' },
    doc: { body: '#2da4e3', fold: '#0079b8' },
    xls: { body: '#6fb84e', fold: '#2f7c1a' },
    ppt: { body: '#f57966', fold: '#cc4338' },
    zip: { body: '#1fa770', fold: '#0f7d56' },
    txt: { body: '#99a1a8', fold: '#6b7177' },
    avi: { body: '#b56cea', fold: '#8c3ec1' },
    mp3: { body: '#6e9ee2', fold: '#3066c4' },
    gif: { body: '#8b78e8', fold: '#5d4dcb' },
    mkv: { body: '#c073e2', fold: '#9a4cc8' },
  },
} as const;

export const uploadDocumentTypeTokens = {
  geometry: {
    /** Figma — Size=Large outer container is 60×60. */
    sizeLarge:            60,
    /** Figma — Size=Medium outer container is 48×48. */
    sizeMedium:           48,
    /** Figma — Size=Small outer container is 36×36. */
    sizeSmall:            36,
    /** Figma Button/Icon/Icon Size — Controlled outer container is 28×28
     *  (driven by the global icon-size token). */
    sizeControlled:       28,
    /** Figma --sm — corner radius on Pill=No for Sizes Large/Medium/Small. */
    radiusLarge:          12,
    /** Figma --xs-8 — corner radius on Pill=No for Size=Controlled. */
    radiusControlled:     8,
    /** Figma --pill — corner radius on Pill=Yes (full circle/capsule). */
    radiusPill:           256,
    /** Figma — 1px solid border on every variant. */
    borderWidth:          1,
    /** Inner PDF document graphic width as a fraction of the container
     *  (~60%, derived from the 36/60 Large bounding box). */
    documentWidthRatio:   0.6,
    /** Inner PDF document graphic height as a fraction of the container
     *  (~73.3%, derived from the 44/60 Large bounding box). */
    documentHeightRatio:  0.7333,
  },
  color: {
    /** Figma Neutrals/Surface/Default — surface tile background. */
    bg:               '#fcfcfc',
    /** Figma Neutrals/Border/Subtle — 1px tile border. */
    border:           '#f2f2f2',
    /** Figma Neutrals/Overlays/Medium — Component/Subtle 1px outer ring on Shadow=Yes. */
    shadowRing:       'rgba(7, 7, 7, 0.12)',
    /** Figma Component/Subtle inner shadow — top highlight on Shadow=Yes. */
    shadowHighlight:  'rgba(255, 255, 255, 0.64)',
    /** Salmon body fill of the inner PDF document graphic. */
    documentBody:     '#f76f73',
    /** Darker fold-corner fill of the inner PDF document graphic. */
    documentFold:     '#d85861',
    /** White "PDF" label inside the inner document graphic. */
    documentLabel:    '#ffffff',
  },
  shadow: {
    /** Figma Component/Subtle — Shadow=Yes effect (inner highlight + 1px outer ring). */
    subtle: 'inset 0 0.75px 0.75px 0 rgba(255, 255, 255, 0.64), 0 0 0 1px rgba(7, 7, 7, 0.12)',
  },
} as const;

// ─── Tag [2.0] semantic tokens ───────────────────────────────────────────────
// Sourced from Figma "Tag [2.0]" (node 4919:33947).
// Variant axes: 2 onlyIcon × 6 states × 2 pill values = 24 variants.

export const tag2Tokens = {
  geometry: {
    /** Figma — fixed outer height. */
    height:                          32,
    /** Figma — outer width when onlyIcon=true (32×32 square). */
    size:                            32,
    /** Figma --xs-8 — outer radius (Pill=No). */
    radius:                          8,
    /** Figma --pill — outer radius (Pill=Yes). */
    radiusPill:                      256,
    /** Figma --xs — inner icon-square radius (Pill=No). */
    iconSquareRadius:                4,
    /** Figma --pill — inner icon-square radius (Pill=Yes). */
    iconSquareRadiusPill:            256,
    /** Figma — 1px solid border applied across all variants. */
    borderWidth:                     1,
    /** Figma --xxs — vertical padding for label variants. */
    paddingBlock:                    4,
    /** Figma --xxs — left padding (icon-square side) for label variants. */
    paddingInlineLeading:            4,
    /** Figma — right padding for label variants (default/hover/focused/read-only/disabled). */
    paddingInlineTrailing:           12,
    /** Figma --xs — right padding when state=selected (tightens to make room for the × close icon). */
    paddingInlineTrailingSelected:   8,
    /** Figma --xs — inset on every side when onlyIcon=true and state ≠ selected. */
    paddingOnlyIcon:                 8,
    /** Figma --xxs — inset on every side when onlyIcon=true and state=selected (inner square gets a visible bg). */
    paddingOnlyIconSelected:         4,
    /** Figma --xxs — gap between icon-square and the text block. */
    gapLeading:                      4,
    /** Figma — gap between label and sub-label (default/hover/focused/read-only/disabled). */
    gapText:                         2,
    /** Figma --xxs — gap between label, sub-label, and × icon when state=selected. */
    gapTextSelected:                 4,
  },
  icon: {
    /** Figma — smiley glyph rendered at 16×16 inside the icon-square. */
    glyph:   16,
    /** Figma — trailing × close glyph size when state=selected and dismissible. */
    dismiss: 14,
  },
  color: {
    default: {
      bg:           '#ffffff',          // Neutrals/Surface/Clear
      border:       '#f2f2f2',          // Neutrals/Border/Subtle
      label:        '#6d6d6d',          // Neutrals/Content/Secondary
      subLabel:     '#8f8f8f',          // Neutrals/Content/Muted
      iconSquareBg: 'rgba(7,7,7,0.04)', // Neutrals/Overlays/Light-x2
      iconColor:    '#2a2a2a',          // Neutrals/Content/Primary
    },
    hover: {
      bg:           '#f2f2f2',          // Neutrals/Surface/Disabled
      border:       '#f2f2f2',          // Neutrals/Border/Subtle (unchanged)
      label:        '#2a2a2a',          // Neutrals/Content/Primary (label darkens on hover)
      subLabel:     '#8f8f8f',          // Neutrals/Content/Muted (unchanged)
      iconSquareBg: '#ffffff',          // Neutrals/Surface/Clear (inner inverts to white)
      iconColor:    '#2a2a2a',          // Neutrals/Content/Primary
    },
    focused: {
      bg:           '#ffffff',          // Same as default — focus adds a ring only
      border:       '#f2f2f2',
      label:        '#6d6d6d',
      subLabel:     '#8f8f8f',
      iconSquareBg: 'rgba(7,7,7,0.04)',
      iconColor:    '#2a2a2a',
    },
    selected: {
      bg:           '#005cf8',          // Brand/Surface/Base
      border:       '#f2f2f2',          // Neutrals/Border/Subtle (Figma keeps the subtle border)
      label:        '#ffffff',          // Brand/Content/On-solid
      subLabel:     'rgba(255,255,255,0.6)', // Figma — count uses opacity 60 over on-solid
      iconSquareBg: '#3582ff',          // Brand/Surface/Default
      iconColor:    '#ffffff',          // Brand/Content/On-solid
    },
    readOnly: {
      bg:           '#f2f2f2',          // Neutrals/Surface/Disabled
      border:       '#f2f2f2',          // Neutrals/Border/Disabled
      label:        '#2a2a2a',          // Neutrals/Content/Primary
      subLabel:     '#2a2a2a',          // Inherits primary (Figma puts colour on the text wrapper)
      iconSquareBg: '#ffffff',          // Neutrals/Surface/Clear
      iconColor:    '#2a2a2a',          // Neutrals/Content/Primary
    },
    disabled: {
      bg:           '#f2f2f2',          // Neutrals/Surface/Disabled
      border:       '#f2f2f2',          // Neutrals/Border/Disabled
      label:        '#cbcbcb',          // Neutrals/Content/Disabled
      subLabel:     '#8f8f8f',          // Neutrals/Content/Muted (Figma keeps muted for the count even in disabled)
      iconSquareBg: 'rgba(7,7,7,0.04)', // Unchanged from default
      iconColor:    '#cbcbcb',          // Neutrals/Content/Disabled
    },
  },
  /** Figma — 1px Neutrals/Surface/Clear halo + 2px Brand/Border/Focused ring (additive on state=focused). */
  focusRing: '0 0 0 1px #ffffff, 0 0 0 2px #87b3ff',
} as const;

// ─── Button Group [1.0] semantic tokens ──────────────────────────────────────
// Sourced from Figma "Button Group [1.0]" (node 5158:17180).
// Variant axes: 3 sizes × 6 quantities (quantity is driven by children count,
// not a prop — only 3 size variants exist in code).

export const buttonGroupTokens = {
  geometry: {
    /** Figma — 1px solid border on wrapper and on every item. */
    borderWidth:       1,
    /** Figma --xs-8 — outer radius for Size=Small (36) and Size=X-Small (32). */
    radiusSm:          8,
    /** Figma --xs-6 — outer radius for Size=2X-Small (24). */
    radiusXxs:         6,
    /** Figma — outer wrapper height for Size=Small (36). */
    heightSm:          36,
    /** Figma — outer wrapper height for Size=X-Small (32). */
    heightXs:          32,
    /** Figma — outer wrapper height for Size=2X-Small (24). (Despite the size name "24" the rendered wrapper is 28px.) */
    heightXxs:         28,
    /** Figma --xxs — item py for Size=Small (36). */
    paddingBlockSm:    8,
    /** Figma --sm-16 — item px for Size=Small (36). */
    paddingInlineSm:   16,
    /** Figma — item py for Size=X-Small (32). */
    paddingBlockXs:    6,
    /** Figma — item px for Size=X-Small (32). */
    paddingInlineXs:   14,
    /** Figma --xxs — item py for Size=2X-Small (24). */
    paddingBlockXxs:   4,
    /** Figma --xs — item px for Size=2X-Small (24). */
    paddingInlineXxs:  12,
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:    'Satoshi',
    /** Figma Font Weight/Medium. */
    fontWeight:    500,
    /** Figma — item label font size. */
    fontSize:      14,
    /** Figma — item label line height. */
    lineHeight:    20,
    /** Figma — item label tracking (px). */
    letterSpacing: -0.084,
  },
  color: {
    /** Neutrals/Surface/Clear — wrapper + item default background. */
    bg:            '#ffffff',
    /** Neutrals/Border/Subtle — wrapper + item border. */
    border:        '#f2f2f2',
    /** Neutrals/Content/Secondary — item label color. */
    text:          '#6d6d6d',
    /** Neutrals/Content/Primary — item label color on hover/pressed/focused (derived; Figma static). */
    textHover:     '#2a2a2a',
    /** Neutrals/Content/Disabled — item label color when disabled. */
    textDisabled:  '#cbcbcb',
    /** Neutrals/Overlays/Light-x2 — subtle hover tint (derived; matches Tag2 hover overlay). */
    bgHover:       'rgba(7, 7, 7, 0.04)',
    /** Neutrals/Overlays/Light-x3 — slightly deeper pressed tint (derived). */
    bgPressed:     'rgba(7, 7, 7, 0.08)',
    /** Brand/Border/Focused — inset focus ring (wrapper overflow: clip would crop an outer ring). */
    focusRing:     '#87b3ff',
  },
} as const;

// ─── Pagination semantic tokens ───────────────────────────────────────────────
// Sourced from Figma "Button Group v2 [1.0]" (node 5166:10658). Pagination
// component — Previous + page items + Next, with axes:
//   Separated × Fancy × State (First / All / Last Active) × Quantity × Size.

export const paginationTokens = {
  geometry: {
    /** Figma --xs — padding inside the outer pill (Separated=No) and inside the inner pill (Separated=Yes). */
    wrapperPadding:        8,
    /** Figma — gap between page items inside the (inner) pill. */
    wrapperGap:            6,
    /** Figma --lg — outer/inner pill border-radius. */
    wrapperRadius:         24,
    /** Figma — gap between Previous, inner pill, and Next when Separated=Yes. */
    separatedGap:          12,

    /** Figma Size=36 — inner row height (outer = 52). */
    rowHeightSm:           36,
    /** Figma Size=32 — inner row height (outer = 48). */
    rowHeightXs:           32,
    /** Figma Size=28 — inner row height (outer = 44). */
    rowHeightXxs:          28,

    /** Figma — page item padding-inline (all sizes). */
    itemPaddingInline:     15,
    /** Figma --xxs — page item padding-block at Size=36. */
    itemPaddingBlockSm:    8,
    /** Figma — page item padding-block at Size=32. */
    itemPaddingBlockXs:    6,
    /** Figma --xxs — page item padding-block at Size=28. */
    itemPaddingBlockXxs:   4,
    /** Figma Pill — page item border-radius (pill). */
    itemRadius:            256,

    /** Figma Button/Scale-Primary+Secondary/H-Padding (Pill) — Prev/Next px at Size=36. */
    navPaddingInlineSm:    16,
    /** Figma — Prev/Next px at Size=32. */
    navPaddingInlineXs:    14,
    /** Figma — Prev/Next px at Size=28. */
    navPaddingInlineXxs:   12,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing — gap between Prev/Next label and chevron icon. */
    navContentSpacing:     4,
    /** Figma Button/Radius/Radius-Pill — Prev/Next border-radius (pill). */
    navRadius:             256,

    /** Figma — chevron icon visual width (Separated=Yes only). */
    chevronWidth:          14,
    /** Figma — chevron icon visual height (Separated=Yes only). */
    chevronHeight:         14,
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:        'Satoshi',
    /** Figma Font Weight/Medium — page item label. */
    itemFontWeight:    500,
    /** Figma — page item label font size (all sizes). */
    itemFontSize:      14,
    /** Figma — page item label line height. */
    itemLineHeight:    20,
    /** Figma — page item label tracking (px). */
    itemLetterSpacing: -0.084,
    /** Figma Font Weight/SemiBold — Prev/Next label weight. */
    navFontWeight:     600,
    /** Figma — Prev/Next label font size. Mirrors the page-item label size and matches the rendered text at 100% zoom across sizes. */
    navFontSize:       14,
    /** Figma — Prev/Next label line-height (unitless 1.5). */
    navLineHeight:     1.5,
  },
  color: {
    /** Neutrals/Surface/Disabled — outer pill background (Separated=No) and inner pill background (Separated=Yes). */
    wrapperBg:           '#f2f2f2',
    /** Neutrals/Surface/Clear — selected page background. */
    itemSelectedBg:      '#ffffff',
    /** Neutrals/Content/Primary — selected page text. */
    itemSelectedText:    '#2a2a2a',
    /** Neutrals/Surface/Disabled — unselected page background (blends with wrapper). */
    itemBg:              '#f2f2f2',
    /** Neutrals/Content/Secondary — unselected page text. */
    itemText:            '#6d6d6d',
    /** Neutrals/Content/Muted — ellipsis text. */
    ellipsisText:        '#8f8f8f',

    /** Neutrals/Surface/Disabled — Prev/Next background when disabled (boundary state). */
    navDisabledBg:       '#f2f2f2',
    /** Neutrals/Content/Disabled — Prev/Next text when disabled. */
    navDisabledText:     '#cbcbcb',
    /** Neutrals/Surface/Clear — enabled Previous background (secondary intent). */
    navSecondaryBg:      '#ffffff',
    /** Neutrals/Content/Primary — enabled Previous text. */
    navSecondaryText:    '#2a2a2a',
    /** Neutrals/Surface/Dark — enabled Next background (primary intent). */
    navPrimaryBg:        '#2a2a2a',
    /** Neutrals/Content/On-solid — enabled Next text. */
    navPrimaryText:      '#ffffff',

    /** Neutrals/Border/Subtle — skeuomorphic spread ring on Fancy=Yes light surfaces (selected page, enabled Previous). */
    fancyBorderClear:    '#f2f2f2',
    /** Neutrals/Border/Strong — skeuomorphic spread ring on Fancy=Yes dark surfaces (enabled Next). */
    fancyBorderStrong:   '#070707',
    /** Figma — inset highlight stop on every Fancy=Yes surface (alpha 1F = 0.12). */
    fancyInnerHighlight: 'rgba(255, 255, 255, 0.12)',
    /** Figma Skeuomorphic — drop stop #1 (0, 1.5px, 3px, 0). */
    fancyDrop1:          'rgba(7, 7, 7, 0.08)',
    /** Figma Skeuomorphic — drop stop #2 (0, 4px, 4px, 0). */
    fancyDrop2:          'rgba(7, 7, 7, 0.06)',
    /** Figma Skeuomorphic — drop stop #3 (0, 12px, 6px, 0). */
    fancyDrop3:          'rgba(7, 7, 7, 0.04)',
    /** Figma Skeuomorphic — drop stop #4 (0, 16px, 8px, 0). */
    fancyDrop4:          'rgba(7, 7, 7, 0.02)',

    /** Brand/Border/Focused — inset focus ring on every interactive element (wrapper overflow: clip would crop an outer ring). */
    focusRing:           '#87b3ff',
  },
  shadow: {
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — light-surface skeuomorphic spread ring width. */
    fancySpreadClear:  0.8,
    /** Figma — dark-surface skeuomorphic spread ring width. */
    fancySpreadStrong: 1,
  },
} as const;

// ─── ButtonGroupV3 [1.0] semantic tokens ──────────────────────────────────────
// Sourced from Figma "Button Group v3 [1.0]" (node 5166:25067). A TextField
// with chevron Button-Group-Items attached on the left, right, or both sides.
// Variant axes: Separated × Quantity (Single/Duo) × Buttons (Left/Right/Both).

export const buttonGroupV3Tokens = {
  geometry: {
    /** Figma — fixed frame width on Button Group v3 [1.0]. */
    fieldWidth:            396,
    /** Figma TextField/FixedHeight-Field — inner row height. */
    fieldHeight:           60,
    /** Figma TextField/Radius Default (--md) — outer container radius (Separated=No) and per-item radius (Separated=Yes). */
    fieldRadius:           16,
    /** Figma TextField/Border — 1px container/item border. */
    fieldBorderWidth:      1,
    /** Figma — 1px border on the inner InputField Container. */
    innerInputBorderWidth: 1,

    /** Figma --md — px on every Button Group Items [1.0]. */
    itemPaddingInline:     16,
    /** Figma — py on every Button Group Items [1.0]. */
    itemPaddingBlock:      8,
    /** Figma — chevron icon size inside every button. */
    itemIconSize:          20,

    /** Figma TextField/Left Padding-Field — input pl. */
    inputPaddingLeft:      19,
    /** Figma TextField/Right Padding-Field — input pr. */
    inputPaddingRight:     13,
    /** Figma — py on the input content row. */
    inputPaddingBlock:     13,
    /** Figma TextField/Content Spacing-Field — gap inside the input content row. */
    inputContentGap:       8,

    /** Figma --xs — vertical gap between header / field / footer. */
    stackGap:              8,
    /** Figma --xs — gap between left group, input, right group when Separated=Yes. */
    separatedFieldGap:     8,
    /** Figma — gap between the two items inside a Duo group when Separated=Yes. */
    separatedItemGap:      4,

    /** Figma TextField/Content Spacing-Header — gap between title row and hint. */
    headerGap:             4,
    /** Figma --xxs — gap between items inside the title row. */
    headerItemGap:         4,
    /** Figma — header info-icon size. */
    headerIconSize:        16,

    /** Figma TextField/Content Spacing-Footer — gap between footer items. */
    footerGap:             6,
    /** Figma — footer info-icon size. */
    footerIconSize:        16,
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:            'Satoshi',
    /** Figma TypeScale/Label-md-Medium/Size — title + input text. */
    labelFontSize:         14,
    /** Figma Label/Medium Medium — title + input text weight. */
    labelFontWeight:       500,
    /** Figma Label/Medium Medium — line-height (unitless). */
    labelLineHeight:       1.4,
    /** Figma Label/Medium Medium — letter-spacing px on title + input text. */
    labelLetterSpacing:    -0.21,
    /** Figma Label/Medium Regular — (Optional) suffix weight. */
    optionalFontWeight:    400,
    /** Figma Label/Medium Regular — letter-spacing px on (Optional) suffix. */
    optionalLetterSpacing: -0.154,
    /** Figma Label/Medium SemiBold — red asterisk weight. */
    requiredFontWeight:    700,
    /** Figma TypeScale/Label-sm-Regular/Size — header hint + footer text size. */
    hintFontSize:          12,
    /** Figma Label/Small Regular — header hint weight. */
    hintFontWeight:        400,
    /** Figma Label/Small Regular — line-height (unitless). */
    hintLineHeight:        1.5,
    /** Figma Help Text/Footnote — footer text weight. */
    footerFontWeight:      500,
  },
  color: {
    /** Neutrals/Surface/Clear — container + item + input background. */
    fieldBg:               '#ffffff',
    /** Neutrals/Border/Subtle — outer container border (Separated=No) and per-item border on every button. */
    containerBorder:       '#f2f2f2',
    /** Neutrals/Border/Default — inner InputField Container border. */
    inputBorder:           '#e1e1e1',
    /** Neutrals/Content/Primary — input border colour while focus is inside the field (derived from MultiPurposeField for role-implied focus styling; Figma static). */
    focusBorder:           '#2a2a2a',
    /** Neutrals/Content/Primary — title, typed input value, chevron glyph colour. */
    textPrimary:           '#2a2a2a',
    /** Neutrals/Content/Secondary — (Optional), header hint, footer text, header info-icon. */
    textSecondary:         '#6d6d6d',
    /** Neutrals/Content/Muted — placeholder text. */
    textMuted:             '#8f8f8f',
    /** Neutrals/Content/Disabled — text + chevron when the whole field is disabled. */
    textDisabled:          '#cbcbcb',
    /** Error/Content/Default — required asterisk colour. */
    asterisk:              '#ec0d33',
    /** Neutrals/Surface/Disabled — flat field surface when disabled (derived from MultiPurposeField; Figma has no Disabled variant for this frame). */
    disabledFieldBg:       '#f2f2f2',
    /** Neutrals/Overlays/Light-x2 — derived hover wash on chevron buttons (matches ButtonGroup; Figma has no hover variant). */
    itemHoverBg:           'rgba(7, 7, 7, 0.04)',
    /** Neutrals/Overlays/Light-x3 — derived pressed wash on chevron buttons. */
    itemPressedBg:         'rgba(7, 7, 7, 0.08)',
    /** Brand/Border/Focused — inset focus ring on chevron buttons. */
    focusRing:             '#87b3ff',
  },
} as const;

// ─── UploadContainer tokens ──────────────────────────────────────────────────
// Sourced from Figma "Upload Action Items [1.0]" (node 5436:46815).
// Single empty-state upload drop zone with two Style variants:
//   • style: flat  → 1px dashed border on #fcfcfc surface, no shadow
//   • style: fancy → 1px solid border on #ffffff with Skeuomorphic/Clear shadow
// The "Actions" variant on the same Figma frame is a composition of existing
// FlatButton / SkeuomorphicButton — no token row is needed for it.
export const uploadContainerTokens = {
  geometry: {
    /** Figma --lg (24) — outer container border-radius (matches FileUpload family). */
    radius:           24,
    /** Figma — 1px border on flat (dashed) variant. */
    borderWidth:      1,
    /** Figma — symmetric container padding (24 + icon(28) + 16 + label(20) + 4 + caption(17) + 24 ≈ 133). */
    padding:          24,
    /** Figma --md (16) — vertical gap between upload icon and label row. */
    iconLabelGap:     16,
    /** Figma --xxs (4) — vertical gap between label and caption rows. */
    labelCaptionGap:  4,
    /** Figma Button/Icon/Icon Size (28) — upload arrow size. */
    iconSize:         28,
    /** Figma Button/Icon/Icon Weight (1.5) — upload arrow stroke. */
    iconStrokeWidth:  1.5,
  },
  color: {
    /** Neutrals/Surface/Default — flat variant container background. */
    flatBg:           '#fcfcfc',
    /** Neutrals/Border/Subtle — flat variant dashed border color. */
    flatBorder:       '#f2f2f2',
    /** Neutrals/Surface/Clear — fancy variant container background. */
    fancyBg:          '#ffffff',
    /** Neutrals/Border/Subtle — fancy variant solid 1px border (matches inner ring of skeu shadow stack). */
    fancyBorder:      '#f2f2f2',
    /** Brand/Surface/Base — upload icon color. */
    icon:             '#005cf8',
    /** Neutrals/Content/Primary — main label text. */
    label:            '#2a2a2a',
    /** Brand/Content/Default — highlighted "Upload" word inside the label. */
    labelAccent:      '#005cf8',
    /** Neutrals/Content/Muted — secondary caption. */
    caption:          '#8f8f8f',
    /** Composed — subtle hover wash applied on top of the variant background. */
    hoverOverlay:     'rgba(7, 7, 7, 0.02)',
    /** Composed — pressed wash, slightly stronger than hover. */
    pressedOverlay:   'rgba(7, 7, 7, 0.04)',
  },
  /**
   * Figma Skeuomorphic Button Effects/Clear - Default — exact stop order:
   *   INNER #FFFFFF1F (0,1) blur 2 spread 0
   *   DROP  Neutrals/Border/Subtle (0,0) blur 0 spread 0.8
   *   DROP  #07070714 (0,1.5) blur 3 spread 0
   *   DROP  #0707070F (0,4)   blur 4 spread 0
   *   DROP  #0707070A (0,12)  blur 6 spread 0
   *   DROP  #07070705 (0,16)  blur 8 spread 0
   */
  shadow: {
    fancyDefault:
      'inset 0 1px 2px rgba(255,255,255,0.122), ' +
      '0 0 0 0.8px #f2f2f2, ' +
      '0 1.5px 3px rgba(7,7,7,0.078), ' +
      '0 4px 4px rgba(7,7,7,0.059), ' +
      '0 12px 6px rgba(7,7,7,0.039), ' +
      '0 16px 8px rgba(7,7,7,0.020)',
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:           'Satoshi',
    /** Figma TypeScale/Label-md-Medium/Size — label text size. */
    labelFontSize:        14,
    /** Figma Label/Medium Medium weight (Medium=500). */
    labelFontWeight:      500,
    /** Figma Label/Medium Medium unitless line-height. */
    labelLineHeight:      1.4,
    /** Figma Label/Medium Medium letter-spacing (px, negative tracking). */
    labelLetterSpacing:   -1.5,
    /** Figma TypeScale/Body-xs/Size — caption text size. */
    captionFontSize:      12,
    /** Figma Body/X Small weight (Regular=400). */
    captionFontWeight:    400,
    /** Figma Body/X Small unitless line-height. */
    captionLineHeight:    1.4,
    /** Figma Body/X Small letter-spacing (px). */
    captionLetterSpacing: 0,
  },
  /** Standard Orvain focus ring (white gap + brand-300) on the interactive UploadContainer button. */
  focusRing: '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff',
} as const;

// ─── ColorDots tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Color Dots [1.0]" (node 4939:9649).
// 10 colours × { Default, Hover, Selected, Disabled }.
// A 24×24 selectable colour swatch (radio semantics). Geometry:
//   • Default  — 16px solid disc, centred.
//   • Hover    — 14px solid disc (same fill).
//   • Selected — 12px disc + 2px white gap ring + 1.5px coloured outer ring
//     (Figma renders the outer ring as a dilated drop-shadow; reproduced here
//     as a stacked box-shadow `0 0 0 2px gap, 0 0 0 3.5px ring`, Σ 19px).
//   • Disabled — flat 16px #f2f2f2 disc, no ring (colour-independent).
// Sky and Teal have no distinct light token, so their Selected outer ring is
// the fill colour at 60% opacity; the other eight use a dedicated lighter shade.
export const colorDotsTokens = {
  geometry: {
    /** Outer click target (24×24). */
    size:           24,
    /** Default dot diameter (Color frame inset 16.667% of 24). */
    dotDefault:     16,
    /** Hover dot diameter (Color frame inset 20.833% of 24). */
    dotHover:       14,
    /** Selected inner disc diameter (16px fill masked by a 2px white stroke at r7). */
    dotSelected:    12,
    /** Selected white gap ring width (Figma white stroke-width 2). */
    gapRingWidth:   2,
    /** Selected coloured outer ring width (Figma feMorphology dilate 1.5). */
    outerRingWidth: 1.5,
  },
  /** Figma Neutrals/Surface/Clear — white gap ring (Selected). */
  gap:       '#ffffff',
  /** Figma Neutrals/Surface/Disabled — flat dot fill when disabled. */
  disabled:  '#f2f2f2',
  /** Neutral :focus-visible ring (a11y — no Figma focus variant). */
  focusRing: 'rgba(7,7,7,0.2)',
  color: {
    gray:   { fill: '#6d6d6d', ring: '#afafaf' },              // Figma Grey/700  · Grey/500
    blue:   { fill: '#005cf8', ring: '#87b3ff' },              // Figma Blue/700  · Blue/400
    orange: { fill: '#ff9000', ring: '#ffbe71' },              // Figma Orange/700 · Orange/500
    red:    { fill: '#ec0d33', ring: '#f5778d' },              // Figma Red/700   · Red/500
    green:  { fill: '#2ed714', ring: '#85f371' },              // Figma Green/700 · Green/500
    yellow: { fill: '#fdda2a', ring: '#fcea91' },              // Figma Yellow/600 · Yellow/400
    purple: { fill: '#9b49dd', ring: '#b180d8' },              // Figma Purple/600 · Purple/500
    sky:    { fill: '#47c2ff', ring: 'rgba(71,194,255,0.6)' }, // Figma Sky (raw) · fill @ 60%
    pink:   { fill: '#dd49d5', ring: '#d880d4' },              // Figma Pink/600  · Pink/500
    teal:   { fill: '#22d3bb', ring: 'rgba(34,211,187,0.6)' }, // Figma Teal (raw) · fill @ 60%
  },
} as const;

// ─── Color Type Icon ──────────────────────────────────────────────────────────
// Figma "Color Type Icons" (node 4940:10072). A 20×20 selectable fill-type swatch.
//   • Type (7)  — Solid · Gradient · Radial · Angular · Diamond · Image · Video.
//   • State (4) — Default · Hover · Focused · Active → CSS :hover / :focus-visible
//     / :active. Each interactive state renders a non-reflowing "halo" overlay
//     behind the swatch (Hover/Active 32×32 xs-8, Focused 24×24), so the swatch
//     keeps its 20×20 footprint and the row never shifts.
//   • Pill (2)  — No (rounded square, xs) · Yes (circle).
// Active also darkens the swatch border to Content/Primary; Image/Video carry
// that dark border in every state. The off-palette gradient stops (#c7c7c7 …)
// are raw Figma fills with no bound variable, so they live inline in the CSS.
export const colorTypeIconTokens = {
  geometry: {
    /** Swatch footprint (20×20) — the Default-state size. */
    size:       20,
    /** Square swatch corner radius (Figma xs, Pill=No). */
    radius:     4,
    /** Swatch border width (Figma sm). */
    border:     1,
    /** Hover/Active halo box (xs-8 sized, 32×32). */
    haloHover:  32,
    /** Focused halo box (24×24). */
    haloFocus:  24,
    /** Hover/Active halo grows 6px beyond the swatch on every side. */
    haloInset:  6,
    /** Focused halo grows 2px beyond the swatch on every side. */
    focusInset: 2,
    /** Hover/Active halo corner radius (Figma xs-8, Pill=No). */
    haloRadius: 8,
  },
  swatch: {
    /** Figma Neutrals/Border/Default — swatch border (gradient-family, non-active). */
    border:       '#e1e1e1',
    /** Figma Neutrals/Content/Primary — swatch border (Image/Video, and any type when Active). */
    borderStrong: '#2a2a2a',
    /** Figma Constants/White — Solid swatch fill + Image/Video backdrop. */
    surface:      '#ffffff',
  },
  halo: {
    /** Figma Neutrals/Overlays/Light x2 (#0707070a) — Hover halo background. */
    hoverBg:      'rgba(7,7,7,0.04)',
    /** Figma Neutrals/Border/Focused (#07070733) — Focused halo border. */
    focusBorder:  'rgba(7,7,7,0.2)',
    /** Figma Neutrals/Surface/Clear — Active halo background. */
    activeBg:     '#ffffff',
    /** Figma Normal Shadows/Light — Active halo elevation. */
    activeShadow: '0 1px 2px rgba(0,0,0,0.031), 0 0 6px rgba(0,0,0,0.02)',
  },
  fill: {
    white:  '#ffffff', // Figma Constants/White — gradient stop 0
    subtle: '#f2f2f2', // Figma Neutrals/Surface/Subtle — linear gradient mid stop
    muted:  '#8f8f8f', // Figma Neutrals/Surface/Muted — radial/angular/diamond mid stop
    strong: '#4c4c4c', // Figma Neutrals/Surface/Strong — radial/angular/diamond stop
    dark:   '#2a2a2a', // Figma Neutrals/Surface/Dark — gradient end stop
  },
} as const;

// ─── Color Spectrum ───────────────────────────────────────────────────────────
// Figma "Color Spectrum [1.0]" (node 4939:9765). A 232×232 saturation/brightness
// picker field with a draggable selection thumb.
//   • Border (2)  — No (borderless) · Yes (1.2px Neutrals/Border/Subtle).
// The field is a 135° white→Brand/Surface/Base gradient over a flat base fill
// (saturation), darkened by a 148px bottom→top black overlay (brightness). The
// thumb is a white-ringed disc whose inner fill is the selected colour
// (Figma Brand/Surface/Strong). Role-implied 2D slider: pointer drag + arrow
// keys move the thumb; the :focus-visible ring is a neutral a11y addition with
// no Figma counterpart.
export const colorSpectrumTokens = {
  geometry: {
    /** Square spectrum footprint (232×232). */
    size:          232,
    /** Spectrum corner radius (Figma md). */
    radius:        16,
    /** Border width (Border=Yes only). */
    border:        1.2,
    /** Black brightness overlay height, anchored to the bottom edge. */
    overlayHeight: 148,
    /** Selection thumb diameter. */
    handleSize:    16,
    /** White ring width around the thumb. */
    handleRing:    2,
  },
  color: {
    /** Figma Brand/Surface/Base — saturated spectrum hue (135° gradient end + flat fill). */
    base:       '#005cf8',
    /** Figma Constants/White — 135° gradient start (desaturated corner). */
    white:      '#ffffff',
    /** Figma — bottom→top black brightness overlay (opaque → transparent). */
    overlay:    '#000000',
    /** Figma Neutrals/Border/Subtle — outer border (Border=Yes). */
    border:     '#f2f2f2',
    /** Figma Brand/Surface/Strong — thumb inner fill (the selected colour). */
    handleFill: '#0042b7',
    /** Figma Neutrals/Surface/Clear — white ring around the thumb. */
    handleRing: '#ffffff',
    /** Figma Neutrals/Border/Focused — :focus-visible ring (a11y, no Figma focus variant). */
    focusRing:  'rgba(7,7,7,0.2)',
  },
} as const;

export const colorSlidersTokens = {
  geometry: {
    /** Slider track width (232px). */
    width:               232,
    /** Frame height for Hue/Opacity (20px). */
    frameHeightSingle:   20,
    /** Frame height for Gradient (40px). */
    frameHeightGradient: 40,
    /** Track height for Hue/Opacity (BG top-1/4 bottom-1/4 of 20px). */
    trackHeightSingle:   10,
    /** Track height for Gradient (BG top-1/4 bottom-1/4 of 40px). */
    trackHeightGradient: 20,
    /** Track border width. */
    trackBorder:         1,
    /** Figma radius-full — track corner radius. */
    trackRadius:         999,
    /** Thumb diameter for Hue/Opacity. */
    thumbSingle:         20,
    /** Thumb diameter for Gradient. */
    thumbGradient:       32,
    /** White ring width around the default thumb. */
    thumbRing:           2,
    /** Gradient thumb — blue core radius (% of thumb); white ring begins here. Measured from Figma 4940:12854/12857. */
    thumbCore:           75,
    /** Active gradient thumb — white ring outer radius (% of thumb); a thin blue rim fills 87→100%. Measured from Figma 4940:12857. */
    thumbRingOuter:      87,
  },
  color: {
    /** Figma Neutrals/Border/Subtle — track outer border. */
    trackBorder: '#f2f2f2',
    /** Figma Neutrals/Surface/Clear — opacity/gradient track white base. */
    base:        '#ffffff',
    /** Figma Blue/700 / Brand/Border/Default — opacity & gradient track end colour (prop-overridable). */
    color:       '#005cf8',
    /** Figma Blue/700 — thumb fill. */
    thumbFill:   '#005cf8',
    /** Figma Neutrals/Content/On-solid — thumb white ring. */
    thumbRing:   '#ffffff',
    /** Figma Neutrals/Border/Focused — :focus-visible ring (a11y, no Figma focus variant). */
    focusRing:   'rgba(7,7,7,0.2)',
  },
  shadow: {
    /** Figma toggle/switch effect — thumb drop shadow (DROP_SHADOW #0E121B08 0/2/4, #0E121B0F 0/6/10). */
    thumb: '0 2px 4px 0 rgba(14,18,27,0.03), 0 6px 10px 0 rgba(14,18,27,0.06)',
  },
} as const;

// ─── Color Input Type ─────────────────────────────────────────────────────────
// Figma "Color Input Type [1.0]" (node 4940:12989). A 326px row pairing a flat
// bordered format selector (Hex · RGB · CSS) with a filled text input that holds
// the colour value in the chosen format.
//   • Type (1) — Hex | RGB | CSS (drives the trigger label).
// Role-implied: the selector is a listbox-trigger (open/close, Escape, outside
// click, focus return); the input is a text form control. Hover/pressed/focused
// /disabled treatments are a11y additions — Figma ships only the three Type
// variants in their resting state.
export const colorInputTypeTokens = {
  geometry: {
    /** Component fixed width (326px). */
    width:         326,
    /** Figma xs — gap between trigger and field. */
    gap:           8,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — trigger height. */
    triggerHeight: 40,
    /** Figma xs-8 — trigger corner radius. */
    triggerRadius: 8,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — trigger border width. */
    triggerBorder: 1,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — trigger inline padding. */
    triggerPadX:   12,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing — label↔chevron gap. */
    triggerGap:    4,
    /** Figma Button/Icon/Icon Size — chevron-down glyph size. */
    chevronSize:   14,
    /** Figma TextField/FixedHeight-Field — input field height. */
    fieldHeight:   40,
    /** Figma TextField/Radius Default — input field corner radius. */
    fieldRadius:   8,
    /** Figma TextField/Left Padding-Field — input left padding. */
    fieldPadLeft:  10,
    /** Figma TextField/Right Padding-Field — input right padding. */
    fieldPadRight: 6,
    /** Figma TextField/Right Padding-Field — input block padding. */
    fieldPadY:     6,
    /** Figma TextField/Content Spacing-Field — input content spacing. */
    fieldGap:      8,
  },
  color: {
    /** Figma Neutrals/Content/Primary — trigger label + chevron. */
    triggerText:     '#2a2a2a',
    /** Figma Neutrals/Border/Default — trigger border. */
    triggerBorder:   '#e1e1e1',
    /** Figma — trigger has no fill (transparent over page). */
    triggerSurface:  'transparent',
    /** Figma Neutrals/Overlays/Light x2 (#0707070a) — input field fill. */
    fieldSurface:    'rgba(7,7,7,0.04)',
    /** Figma Neutrals/Content/Primary — input value text. */
    fieldText:       '#2a2a2a',
    /** Figma Neutrals/Content/Muted — input placeholder (a11y addition). */
    placeholder:     '#8f8f8f',
    /** Figma Neutrals/Overlays/Light x2 — trigger hover wash (role-implied). */
    hoverWash:       'rgba(7,7,7,0.04)',
    /** Figma Neutrals/Overlays/Light x3 — trigger pressed wash (role-implied). */
    pressedWash:     'rgba(7,7,7,0.08)',
    /** Figma Neutrals/Border/Focused — :focus-visible ring (a11y, no Figma focus variant). */
    focusRing:       'rgba(7,7,7,0.2)',
    /** Figma Neutrals/Content/Primary — focused border (a11y addition). */
    focusBorder:     '#2a2a2a',
    /** Figma Neutrals/Surface/Subtle — disabled field fill (role-implied). */
    disabledSurface: '#f2f2f2',
    /** Figma Neutrals/Content/Disabled — disabled text + chevron (role-implied). */
    disabledContent: '#cbcbcb',
    /** Figma Neutrals/Border/Default — disabled trigger border (role-implied). */
    disabledBorder:  '#e1e1e1',
    /** Figma Neutrals/Surface/Clear — format dropdown surface. */
    listSurface:     '#ffffff',
    /** Figma Neutrals/Border/Default — format dropdown border. */
    listBorder:      '#e1e1e1',
  },
  typography: {
    /** Figma Button/Typography/Font Size — trigger label size. */
    labelSize:          12,
    /** Figma Font Weight/SemiBold — trigger label weight. */
    labelWeight:        600,
    /** Figma TypeScale/Label-md-Medium/Size — input value size. */
    valueSize:          14,
    /** Figma TypeScale/Label-md-Medium/Weight — input value weight. */
    valueWeight:        500,
    /** Figma Label/Medium Medium — input value line height. */
    valueLineHeight:    1.4,
    /** Figma Label/Medium Medium (-1.5%) — input value letter spacing in px @14. */
    valueLetterSpacing: -0.21,
  },
} as const;

// ─── Color Picker ─────────────────────────────────────────────────────────────

/** ColorPicker [1.0] — Figma node 4943:18354 (Style × Pill). */
export const colorPickerTokens = {
  geometry: {
    /** Figma — panel fixed width. */
    width:            366,
    /** Figma — outer panel corner radius. */
    radius:           16,
    /** Figma p-px — 1px inset frame. */
    padding:          1,
    /** Figma md-20 — section padding. */
    sectionPad:       20,
    /** Figma md — gap between controls in the main section. */
    sectionGap:       16,
    /** Figma — main section vertical padding. */
    colorsPadY:       21,
    /** Figma sm — gap in the bottom section. */
    bottomGap:        12,
    /** Figma — Fancy section card corner radius (top/bottom). */
    fancyRadiusInner: 14,
    /** Figma md — Fancy header vertical padding. */
    headerPadY:       16,
    /** Figma — type-selector row height. */
    collectionHeight: 60,
    /** Figma lg — type-selector row inline padding (Basic). */
    collectionPadX:   24,
    /** Figma xs — type-selector row block padding (Basic). */
    collectionPadY:   8,
    /** Figma sm — type-selector row radius. */
    collectionRadius: 12,
    /** Figma xs — gap between Stops label and buttons. */
    typeGap:          8,
    /** Figma — add/refresh button footprint. */
    iconBtnSize:      32,
    /** Figma Button/Radius/Radius-Box — add/refresh button radius. */
    iconBtnRadius:    8,
    /** Figma Button Effect-Spread — add/refresh button border. */
    iconBtnBorder:    0.8,
    /** Figma — eyedropper button footprint. */
    eyedropperSize:   48,
    /** Figma Button/Radius/Radius-Box — eyedropper button radius. */
    eyedropperRadius: 12,
    /** Figma Button Effect-Spread — eyedropper button border. */
    eyedropperBorder: 1.5,
    /** Figma — colour spectrum height. */
    spectrumHeight:   232,
    /** Figma — gradient slider height. */
    gradientSlider:   40,
    /** Figma — hue/opacity slider height. */
    slider:           20,
    /** Figma — selected type-icon card footprint. */
    activeCardSize:   32,
    /** Figma — selected type-icon card padding. */
    activeCardPad:    10,
    /** Figma xs-8 — selected type-icon card radius. */
    activeCardRadius: 8,
    /** Figma — Fancy header icon button footprint. */
    headerBtnSize:    24,
    /** Figma — gap between recently-used dots. */
    dotsGap:          4,
    /** Figma Pill — pill/stadium radius. */
    pillRadius:       256,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — Basic panel surface. */
    surfaceBasic:      '#ffffff',
    /** Figma Neutrals/Surface/Default — Fancy panel surface. */
    surfaceFancy:      '#fcfcfc',
    /** Figma Neutrals/Surface/Clear — section surface. */
    sectionSurface:    '#ffffff',
    /** Figma Neutrals/Border/Subtle — panel + section divider border. */
    border:            '#f2f2f2',
    /** Figma Neutrals/Surface/Disabled — type-selector row surface. */
    collectionSurface: '#f2f2f2',
    /** Figma Neutrals/Border/Default — button + collection ring border. */
    elementBorder:     '#e1e1e1',
    /** Figma Neutrals/Border/Light — Fancy collection inner border. */
    fancyBorderLight:  '#fcfcfc',
    /** Figma Neutrals/Surface/Clear — icon button surface. */
    buttonSurface:     '#ffffff',
    /** Figma Neutrals/Content/Primary — Stops + active tab text. */
    textPrimary:       '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — Recently Used label. */
    textSecondary:     '#6d6d6d',
    /** Figma Neutrals/Content/Faint — inactive tab text. */
    textFaint:         '#cbcbcb',
    /** Figma Neutrals/Content/Primary — add/refresh/droplet/close glyphs. */
    iconPrimary:       '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — eyedropper glyph. */
    iconSecondary:     '#6d6d6d',
    /** Figma Neutrals/Overlays/Light x2 — icon button hover wash (role-implied). */
    hoverWash:         'rgba(7,7,7,0.04)',
    /** Figma Neutrals/Overlays/Light x3 — icon button pressed wash (role-implied). */
    pressedWash:       'rgba(7,7,7,0.08)',
    /** Figma Neutrals/Border/Focused — :focus-visible ring (a11y addition). */
    focusRing:         'rgba(7,7,7,0.2)',
  },
  typography: {
    /** Figma TypeScale/H5/Size — Stops heading size. */
    stopsSize:     18,
    /** Figma TypeScale/H5/Weight — Stops heading weight. */
    stopsWeight:   500,
    /** Figma Heading/H5 Title — Stops heading line height. */
    stopsLine:     1.3,
    /** Figma Button/Typography/Font Size — Fancy tab size. */
    tabSize:       16,
    /** Figma Font Weight/SemiBold — Fancy tab weight. */
    tabWeight:     600,
    /** Figma TypeScale/Label-md-Medium/Size — Recently Used label size. */
    labelSize:     14,
    /** Figma TypeScale/Label-md-Medium/Weight — Recently Used label weight. */
    labelWeight:   500,
    /** Figma Label/Medium Medium — Recently Used label line height. */
    labelLine:     1.4,
    /** Figma Label/Medium Medium — Recently Used label letter spacing (px @14). */
    labelTracking: -0.21,
  },
  effect: {
    /** Figma Normal Shadows/Soft — panel drop shadow. */
    panelShadow:       '0 8px 10px 0 rgba(7,7,7,0.12)',
    /** Figma — Basic selected type-icon card shadow. */
    activeCardShadow:  '0 1px 1px 0 rgba(0,0,0,0.03)',
    /** Figma — Fancy section card layered shadow + 2px subtle ring. */
    fancySection:      '0 16px 8px 0 rgba(234,234,234,0.02), 0 12px 6px 0 rgba(234,234,234,0.04), 0 4px 4px 0 rgba(234,234,234,0.06), 0 1.5px 3px 0 rgba(234,234,234,0.08), 0 0 0 2px #f2f2f2',
    /** Figma — Fancy section inner highlight. */
    fancySectionInset: 'inset 0 1px 2px 0 rgba(255,255,255,0.12)',
    /** Figma — Fancy type-selector row ring. */
    fancyCollection:   '0 0 0 1.5px #e1e1e1',
    /** Figma — Fancy selected type-icon card elevated shadow. */
    fancyActiveCard:   '0 0 0 1px #f2f2f2, 0 -1px 4px 0 rgba(234,234,234,0.12), 0 0 6px 0 rgba(0,0,0,0.02), 0 2px 4px 0 rgba(0,0,0,0.08)',
    /** Figma Skeuomorphic Button — add/refresh ring (Fancy). */
    skeuoButton:       '0 0 0 0.8px #e1e1e1',
  },
} as const;

// ─── Pop-up Form Layout tokens ──────────────────────────────────────────────
// Sourced from Figma "Pop-up Form Layout [1.0]" (node 7343:31517).
// Variant axes: Style (horizontal | vertical) × State (empty | filled) ×
// Shadow (no | yes). Composes MenuBanner + TextInput×3 + TextArea + FlatButton.

export const popUpFormLayoutTokens = {
  geometry: {
    /** Figma fixed container width on every variant. */
    width:       832,
    /** Figma --xl — container inner padding. */
    padding:     32,
    /** Figma --xl — container corner radius. */
    radius:      32,
    /** Figma --xl — gap between banner and lists. */
    gap:         32,
    /** Figma --md (border) — container border width. */
    borderWidth: 1.5,
    /** Figma --sm — gap between fields in the Lists column. */
    listsGap:    12,
    /** Figma — banner fixed height in the Vertical layout. */
    bannerHeight: 496,
  },
  color: {
    /** Neutrals/Surface/Clear — container background. */
    surface:        '#ffffff',
    /** Neutrals/Border/Default — container border. */
    border:         '#e1e1e1',
    /** Brand/Surface/Base — banner background. */
    bannerSurface:  '#005cf8',
    /** Neutrals/Border/Subtle — banner border. */
    bannerBorder:   '#f2f2f2',
    /** Brand/Content/On-solid — banner title + description. */
    bannerText:     '#ffffff',
    /** Neutrals/Surface/Inverse — banner legibility blur. */
    blur:           '#070707',
    /** Neutrals/Border/Subtle — skeuomorphic container ring. */
    fieldRingSubtle: '#f2f2f2',
  },
  shadow: {
    /** Overlay - Floating Actions/Overlay — container drop shadow when Shadow=No. */
    floatingOverlay:
      '0 619px 173px 0 rgba(0,0,0,0), 0 396px 158px 0 rgba(0,0,0,0.01), 0 223px 134px 0 rgba(0,0,0,0.02), 0 99px 99px 0 rgba(0,0,0,0.03), 0 25px 54px 0 rgba(0,0,0,0.04)',
    /** Skeuomorphic raised shadow + 0.8px subtle ring + inner highlight when Shadow=Yes. */
    skeuomorphic:
      '0 16px 8px 0 rgba(7,7,7,0.02), 0 12px 6px 0 rgba(7,7,7,0.04), 0 4px 4px 0 rgba(7,7,7,0.06), 0 1.5px 3px 0 rgba(7,7,7,0.08), 0 0 0 0.8px #f2f2f2, inset 0 1px 2px 0 rgba(255,255,255,0.12)',
    /** TextField Effects/xs — per-field drop shadow applied when Shadow=Yes. */
    fieldXs: '0 1px 2px 0 rgba(0,0,0,0.04)',
  },
  banner: {
    /** Figma --lg — banner corner radius. */
    radius:             24,
    /** Figma --xl — banner inner padding (border-box; +1px border = Figma 33). */
    padding:            32,
    /** Figma --sm (border) — banner border width. */
    borderWidth:        1,
    /** Figma --md — gap between title and description. */
    contentGap:         16,
    /** Figma — banner description opacity. */
    descriptionOpacity: 0.8,
    /** Figma — Gaussian blur radius of the legibility overlay. */
    blurRadius:         60,
    /** Figma — legibility blur opacity. */
    blurOpacity:        0.8,
    /** Figma — legibility blur element height. */
    blurHeight:         399,
    /** Figma — image placeholder fill behind the photo. */
    imagePlaceholder:   '#d9d9d9',
  },
  submit: {
    /** Figma — submit button fixed height in Horizontal layout. */
    heightHorizontal:   52,
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — Vertical layout (lg). */
    heightVertical:     60,
    /** Figma — submit horizontal padding in Horizontal layout. */
    hPaddingHorizontal: 20,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — Vertical layout (lg). */
    hPaddingVertical:   32,
  },
} as const;

// ─── Grouped Alt Sign-in Methods tokens ─────────────────────────────────────
// Sourced from Figma "Grouped Alt Sign in Methods [1.0]" (node 7345:39818).
// A row of social sign-in buttons (Google, Apple, Maps). Variant axes:
// Style (v1 labelled | v2 icon-only) × Shadow (No flat border | Yes raised ring).

export const altSignInTokens = {
  geometry: {
    /** Figma Button/Scale-Primary+Secondary/Fixed Height — button height + icon-only square size. */
    buttonHeight:   52,
    /** Figma Button/Radius/Radius-Box — button corner radius. */
    radius:         16,
    /** Figma Button/Scale-Primary+Secondary/H-Padding — labelled button inline padding. */
    hPadding:       20,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing — gap between logo and label. */
    contentSpacing: 8,
    /** Figma sm — gap between buttons in the group. */
    groupGap:       12,
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread — flat border width / raised ring spread. */
    borderWidth:    1.5,
    /** Figma Button/Icon/Icon Size — brand logo height. */
    iconHeight:     24,
    /** Figma Button/Typography/Font Size — label font size. */
    fontSize:       15,
  },
  color: {
    /** Neutrals/Content/Secondary — resting label color. */
    label:           '#6d6d6d',
    /** Neutrals/Content/Primary — label color on hover/pressed. */
    labelEngaged:    '#2a2a2a',
    /** Neutrals/Border/Subtle — flat (Shadow=No) button border. */
    flatBorder:      '#f2f2f2',
    /** Neutrals/Surface/Clear — raised (Shadow=Yes) button fill. */
    raisedSurface:   '#ffffff',
    /** Neutrals/Border/Default — raised button drop-shadow ring. */
    raisedRing:      '#e1e1e1',
    /** Neutrals/Overlays/Light — role-implied hover overlay. */
    overlayHover:    'rgba(7,7,7,0.04)',
    /** Neutrals/Overlays/Light x2 — role-implied pressed overlay. */
    overlayPressed:  'rgba(7,7,7,0.08)',
    /** Neutrals/Border/Focused — outer focus ring color. */
    focusRing:       'rgba(7,7,7,0.2)',
    /** Neutrals/Surface/Disabled — disabled button fill. */
    disabledSurface: '#f2f2f2',
    /** Neutrals/Content/Disabled — disabled label color. */
    disabledContent: '#cbcbcb',
  },
  shadow: {
    /** Skeuomorphic Button Effects/Neutral-Secondary-Default — DROP_SHADOW (0,0) blur 0 spread 1.5. */
    raised:    '0 0 0 1.5px #e1e1e1',
    /** Additive focus stack — 3px white gap + 3px Neutrals/Border/Focused ring. */
    focusHalo: '0 0 0 3px #ffffff, 0 0 0 6px rgba(7,7,7,0.2)',
  },
} as const;

// ─── DropdownItem tokens ─────────────────────────────────────────────────────
// Sourced from Figma "Dropdown Items [1.0]" (node 4917:14395).
// Variant axes: variant (Basic | Description + Badge) × pill (No | Yes) ×
// type (Icons | Icon Container | Avatars) × state (Default | Hover | Focused |
// Active - Neutral | Active - Brand | Disabled) — 72 combinations.

export const dropdownItemTokens = {
  geometry: {
    /** Figma — reference menu width; the item stretches to 100% of its container. */
    width:                    390,
    /** Figma — fixed outer height for the Basic style (content vertically centred). */
    heightBasic:              48,
    /** Figma --sm — corner radius (Pill=No). */
    radius:                   12,
    /** Figma --pill (256) — full radius when Pill=Yes. */
    radiusPill:               999,
    /** Figma --sm — block + inline padding for the Description + Badge style. */
    paddingDescription:       12,
    /** Figma --sm — inline padding when Type=Icons (Basic). */
    paddingInlineIcons:       12,
    /** Figma --xs — inline padding when Type=Icon Container / Avatars (Basic). */
    paddingInlineContainer:   8,
    /** Figma — gap between the main block and trailing elements. */
    gapRoot:                  8,
    /** Figma — gap between leading and text in the Basic style. */
    gapMainBasic:             8,
    /** Figma --sm — gap between leading and content column in the Description style. */
    gapMainDescription:       12,
    /** Figma --xxs — gap between label and sub-label / badge / description. */
    gapText:                  4,
    /** Figma — 1px stroke on Hover / Focused / Active - Brand. */
    borderWidth:              1,
    /** Figma Button/Icon/Icon Size — leading glyph slot. */
    leadingIconSize:          20,
    /** Figma — leading icon container size in the Basic style. */
    iconContainerBasic:       32,
    /** Figma — leading icon container size in the Description style. */
    iconContainerDescription: 44,
    /** Figma --xs-8 — leading icon container radius (Pill=No). */
    iconContainerRadius:      8,
    /** Figma — Avatar size (sm) in the Basic style. */
    avatarBasic:              32,
    /** Figma — Avatar size (xl) in the Description style. */
    avatarDescription:        56,
    /** Figma — trailing checkbox outer slot. */
    checkboxSize:             20,
    /** Figma — trailing checkbox visible box (inset 10% of the 20px slot). */
    checkboxBox:              16,
    /** Figma --xs — trailing checkbox radius. */
    checkboxRadius:           4,
    /** Figma — trailing chevron (Flat Arrow Set) size. */
    arrowSize:                16,
    /** Figma — keyboard shortcut chip size. */
    shortcutSize:             32,
    /** Figma --xs-8 — keyboard shortcut chip radius. */
    shortcutRadius:           8,
    /** Figma — gap between shortcut chips. */
    shortcutGap:              8,
    /** Figma 01/Height — badge chip height. */
    badgeHeight:              24,
    /** Figma --xs — badge chip radius (Pill=No). */
    badgeRadius:              4,
    /** Figma 01/Equal Padding — badge chip inline padding (Pill=No). */
    badgePaddingInline:       6,
    /** Figma 01/Equal Padding Pill — badge chip inline padding (Pill=Yes). */
    badgePaddingInlinePill:   10,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — Default surface. */
    surfaceDefault:       '#ffffff',
    /** Figma Neutrals/Overlays/Light x2 — Hover surface. */
    surfaceHover:         'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Surface/Clear — Focused surface. */
    surfaceFocused:       '#ffffff',
    /** Figma Neutrals/Surface/Default — Active - Neutral surface. */
    surfaceActiveNeutral: '#fcfcfc',
    /** Figma Brand/Surface/Base @ 4% — Active - Brand surface. */
    surfaceActiveBrand:   'rgba(0, 92, 248, 0.04)',
    /** Figma Neutrals/Surface/Disabled — Disabled flat surface. */
    surfaceDisabled:      '#f2f2f2',
    /** Figma Neutrals/Border/Subtle — Hover stroke. */
    borderHover:          '#f2f2f2',
    /** Figma Brand/Border/Focused — Focused stroke + focus-visible ring colour. */
    borderFocused:        '#87b3ff',
    /** Figma Neutrals/Border/Subtle — Active - Brand stroke. */
    borderActiveBrand:    '#f2f2f2',
    /** Figma Neutrals/Overlays/Soft — Active - Neutral 1px outline (Component/Outline Light). */
    shadowActiveNeutral:  'rgba(7, 7, 7, 0.08)',
    /** Figma Neutrals/Content/Primary — label text. */
    label:                '#2a2a2a',
    /** Figma Brand/Content/Default — label text on Active - Brand. */
    labelActiveBrand:     '#005cf8',
    /** Figma Neutrals/Content/Disabled — all text when disabled. */
    labelDisabled:        '#cbcbcb',
    /** Figma Neutrals/Content/Secondary — sub-label / description text. */
    subLabel:             '#6d6d6d',
    /** Figma Neutrals/Overlays/Light x2 — leading icon container fill (Default / Hover / Focused). */
    iconContainerBg:              'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Surface/Dark — leading icon container fill on Active - Neutral (white icon). */
    iconContainerBgActiveNeutral: '#2a2a2a',
    /** Figma Brand/Surface/Base — leading icon container fill on Active - Brand (white icon). */
    iconContainerBgActiveBrand:   '#005cf8',
    /** Figma Neutrals/Overlays/Light x3 — leading icon container fill when disabled. */
    iconContainerBgDisabled:      'rgba(7, 7, 7, 0.02)',
    /** Figma Neutrals/Content/On-solid — leading icon glyph on the filled Active containers. */
    iconContainerIconActive:      '#ffffff',
    /** Figma Neutrals/Surface/Disabled — shortcut chip fill on Default. */
    shortcutBgDefault:    '#f2f2f2',
    /** Figma Neutrals/Surface/Clear — shortcut chip fill on interactive states. */
    shortcutBgRaised:     '#ffffff',
    /** Figma Neutrals/Content/Muted — shortcut chip text. */
    shortcutText:         '#8f8f8f',
    /** Figma Neutrals/Border/Subtle — shortcut chip 1px outline on interactive states. */
    shortcutBorder:       '#f2f2f2',
    /** Figma Brand/Surface/Base — badge chip fill. */
    badgeBg:              '#005cf8',
    /** Figma Brand/Content/On-solid — badge chip text. */
    badgeText:            '#ffffff',
    /** Figma Neutrals/Surface/Clear — badge chip fill when disabled. */
    badgeBgDisabled:      '#ffffff',
    /** Figma Neutrals/Content/Disabled — badge chip text when disabled. */
    badgeTextDisabled:    '#cbcbcb',
    /** Figma Neutrals/Surface/Clear — trailing checkbox fill. */
    checkboxBg:           '#ffffff',
    /** Figma Neutrals/Border/Default — trailing checkbox stroke. */
    checkboxBorder:       '#e1e1e1',
    /** Figma Neutrals/Surface/Default — default Avatar disc fill. */
    avatarBg:             '#fcfcfc',
    /** Figma Neutrals/Border/Default — default Avatar outer stroke. */
    avatarBorder:         '#e1e1e1',
  },
  typography: {
    /** Figma TypeScale/Label-md/Font. */
    fontFamily:        'Satoshi',
    /** Figma TypeScale/Label-md-Medium/Size. */
    labelSize:         14,
    /** Figma TypeScale/Label-md-Medium/Weight = Medium. */
    labelWeight:       500,
    /** Figma label letter-spacing (-1.5%). */
    labelTracking:     -0.21,
    /** Figma Label/Medium lineHeight. */
    lineHeight:        1.4,
    /** Figma TypeScale/Label-md-Regular/Weight = Regular. */
    subLabelWeight:    400,
    /** Figma sub-label letter-spacing (-1.1%). */
    subLabelTracking:  -0.154,
    /** Figma badge letter-spacing (2%). */
    badgeTracking:     0.28,
    /** Figma badge fixed line height (px). */
    badgeLineHeight:   12,
  },
} as const;

// ─── Editor Icon Button tokens ────────────────────────────────────────────────
// Sourced from Figma "Editor Icon Interaction [1.0]" (node 4931:30036).
// Axes: style (basic | border | fancy) × state (default | hover | focused |
// pressed | active | disabled) × pill. A toolbar icon button that surfaces the
// glyph's name in a HoverPopUp on hover/focus.
//   • Basic/Border share geometry (36×32); they differ only in the Active state
//     (Border adds a 1px ring) and the tooltip appearance (Basic=solid, Border=flat).
//   • Fancy is a 48×50 "tray" (root) holding a raised "key" (icon container).
//   • Resting glyph is Content/Secondary; every other state is Content/Primary.

export const editorIconButtonTokens = {
  geometry: {
    /** Basic + Border outer box. */
    basic: { width: 36, minWidth: 36, height: 32, padding: 0, radius: 8 },
    /** Fancy tray outer box. */
    fancy: { width: 48, minWidth: 48, height: 50, minHeight: 36, padding: 6, radius: 12 },
    /** Inner icon container (the "Icon" node). */
    iconBox: {
      paddingInline: 8, // Figma --xs
      paddingBlock:  4, // Figma --xxs
      radiusBasic:   8, // Figma --xs-8 (Basic/Border)
      radiusFancy:   4, // Figma --xs (Fancy)
    },
    radiusPill:     256, // Figma --pill — Pill icon container + Fancy root
    rootRadiusPill: 999, // Figma --full — Pill Basic/Border focused root
    iconSize:       16,  // Figma Button/Icon/Icon Size — editor glyph
    dropdownSize:   12,  // Figma Sorting Icons/Drop down chevron
    gap:            10,  // Figma gap-[10px]
  },
  color: {
    iconDefault:     '#6d6d6d',          // Neutrals/Content/Secondary — resting glyph
    iconActive:      '#2a2a2a',          // Neutrals/Content/Primary — all other states
    overlayHover:    'rgba(7,7,7,0.04)', // Neutrals/Overlays/Light x2 — hover fill
    overlaySoft:     'rgba(7,7,7,0.08)', // Neutrals/Overlays/Soft — pressed fill
    overlayLight:    'rgba(7,7,7,0.06)', // Neutrals/Overlays/Light — Fancy pill hover tray
    surfaceDisabled: '#f2f2f2',          // Neutrals/Surface/Disabled — active fill / Fancy tray
    surfaceDefault:  '#fcfcfc',          // Neutrals/Surface/Default — Fancy hover (no-pill) key
    surfaceClear:    '#ffffff',          // Neutrals/Surface/Clear — Fancy focus tray / active key
    borderFocused:   'rgba(7,7,7,0.2)',  // Neutrals/Border/Focused — focus ring
    borderDefault:   '#e1e1e1',          // Neutrals/Border/Default — Border active ring / Fancy hover border
    borderSubtle:    '#f2f2f2',          // Neutrals/Border/Subtle — Fancy pressed tray border
  },
  shadow: {
    /** Border-style Active — 1px ring + soft drop on the icon container. */
    borderActive: '0 0 0 1px #e1e1e1, 0 1px 2px 0 rgba(0,0,0,0.12)',
    /** Figma Normal Shadows/Soft — Fancy Active raised icon container. */
    fancyActive:  '0 8px 10px 0 rgba(7,7,7,0.12)',
  },
} as const;

// ─── Text Editor (toolbar) ────────────────────────────────────────────────────

export const textEditorTokens = {
  container: {
    bg:           '#ffffff', // Neutrals/Surface/Clear — toolbar card surface
    /** Figma Normal Shadows/Hover — 5-stop ambient lift. */
    shadow:       '0 18px 40px 0 rgba(0,0,0,0.05), 0 74px 74px 0 rgba(0,0,0,0.04), 0 166px 99px 0 rgba(0,0,0,0.03), 0 294px 118px 0 rgba(0,0,0,0.01), 0 460px 129px 0 rgba(0,0,0,0)',
    radiusBasic:  16,  // Figma --md — Basic/Segmented card radius
    radiusLarge:  24,  // Figma --lg — Large Container card radius
    radiusPill:   999, // Figma --full — Pill card radius (all types)
    paddingBasic: 12,  // Figma --sm — Basic/Segmented card padding
    paddingInlinePill: 24, // Figma --lg — Basic/Segmented card padding-inline when Pill
    paddingLarge: 14,  // Figma p-[--sm] resolved 14 — Large Container card padding
    gapBasic:     12,  // Figma --sm — gap between Basic/Segmented row items
    gapSegments:  12,  // Figma --sm — gap between the two Segmented cards
    gapLarge:     32,  // Figma --xl — gap between Large Container groups
    borderLarge:  '2px solid #e1e1e1', // Neutrals/Border/Default — Large Container outline
  },
  group: {
    gapTight: 0,  // Figma --none — touching icon buttons inside a group
    gapLarge: 8,  // Figma --xs — Large Container Secondary Actions gap
    gapCta:   12, // Figma — Large Container CTA's group gap
  },
  separator: {
    width: 1,         // Figma 1px vertical rule
    color: '#f2f2f2', // Neutrals/Border/Subtle — separator line
  },
  flat: {
    height:     40,        // Figma Button/Scale-Tetiary/Fixed Height
    radius:     12,        // Figma Button/Radius/Radius-Box
    padInline:  4,         // Figma --xxs
    padBlock:   9.5,       // Figma Button/Scale-Tetiary/V-Padding
    gap:        6,         // Figma Button/Scale-Tetiary/Content Spacing
    fontSize:   16,        // Figma Button/Typography/Font Size (resolved 16)
    fontWeight: 600,       // Figma Font Weight/SemiBold
    color:      '#6d6d6d', // Neutrals/Content/Secondary
    chevron:    16,        // Figma Sorting Icons/Drop down chevron glyph
  },
  flatLarge: {
    height:    48,        // Figma Button/Scale-Primary+Secondary/Fixed Height
    radius:    12,        // Figma Button/Radius/Radius-Box
    padInline: 16,        // Figma --md
    gap:       8,         // Figma Button/Scale-Primary+Secondary/Content Spacing
    bg:        '#f2f2f2', // Neutrals/Surface/Disabled — Large flat tile fill
    tileSize:  48,        // Figma 48×48 — Large square tiles
  },
  orb: {
    basicWidth:  17.4,                 // Figma Black Orb w-[17.4px]
    basicHeight: 13.4,                 // Figma Black Orb h-[13.4px]
    basicBorder: '0.7px solid #ffffff',// Figma Button/Outline/Clicked + On-solid
    largeSize:   32,                   // Figma Large Black Orb fills 48 tile inner
    largeBorder: '1.5px solid #ffffff',// Figma Button/Outline/Clicked + On-solid
    radius:      256,                  // Figma --pill
    ring:        '0 0 0 1px #070707',  // Neutrals/Border/Strong — orb outer ring
    fillBrand:   '#005cf8',            // Brand/Surface/Base — Basic/Segmented swatch
    fillBlack:   '#070707',            // Neutrals/Surface/Inverse — Large swatch
  },
  more: {
    size:     40,        // Figma 40×40 — More skeuomorphic button
    radius:   8,         // Figma Button/Radius/Radius-Box
    bg:       '#ffffff', // Neutrals/Surface/Clear
    ring:     '0 0 0 1px #e1e1e1', // Skeuomorphic Neutral-Secondary-Default ring
    icon:     '#2a2a2a', // Neutrals/Content/Primary — More glyph
    iconSize: 16,        // Figma dots-vertical glyph 16px
  },
} as const;

// ─── Combine Tag Items tokens ─────────────────────────────────────────────────
// Sourced from Figma "Combine Tag Items [1.0]" (node 7189:27151).
// A horizontal collection of dismissible tag chips with overflow collapse
// (… breaker + total-count badge) and an optional trailing clear-all button.
// Tag chips reuse Tag (Shadow=No) / SkeuomorphicTag (Shadow=Yes); the overflow
// badge, breaker and clear button are private leaves of this composite.
export const combineTagItemsTokens = {
  geometry: {
    /** Figma --xs — gap between flat tags / breaker / badge / clear. */
    gapFlat:       8,
    /** Figma — gap between skeuomorphic (Shadow=Yes) tags / breaker / badge / clear. */
    gapShadow:     6,
    /** Figma — square dark count badge. */
    badgeSize:     26,
    /** Figma Tag radius. */
    badgeRadius:   6,
    /** Figma — "…" breaker slot width. */
    breakerWidth:  20,
    /** Figma Button/Scale-Tetiary/Fixed Height Icon Only. */
    clearSize:     16,
    /** Figma Button/Radius/Radius-Box. */
    clearRadius:   8,
    /** Figma Button/Icon/Icon Size — clear × glyph. */
    clearIconSize: 12,
  },
  color: {
    badgeBg:     '#2a2a2a', // Neutrals/Surface/Dark — count badge fill
    badgeText:   '#ffffff', // Neutrals/Content/On-solid — count badge ink
    badgeRing:   '#070707', // Neutrals/Border/Strong — 0.8px ring on Shadow=Yes badge
    breakerText: '#6d6d6d', // Neutrals/Content/Secondary — "…" breaker ink
    clearIcon:   '#6d6d6d', // Neutrals/Content/Secondary — clear × glyph
  },
  /**
   * Figma "Skeuomorphic Button Effects/Neutral - Default" decomposed for the
   * Shadow=Yes count badge: positive-elevation ambient drops + 0.8px strong ring
   * + a single inner top highlight.
   */
  badgeShadow: {
    ambient:
      '0px 16px 8px rgba(7,7,7,0.02), 0px 12px 6px rgba(7,7,7,0.04), 0px 4px 4px rgba(7,7,7,0.06), 0px 1.5px 3px rgba(7,7,7,0.08)',
    ring:           '0px 0px 0px 0.8px #070707',
    innerHighlight: 'inset 0px 1px 2px rgba(255,255,255,0.12)',
  },
  typography: {
    fontFamily:        "'Satoshi', system-ui, sans-serif", // TypeScale/Label-sm-Medium/Font
    fontSize:          12,                                  // TypeScale/Label-sm-Medium/Size
    lineHeight:        1.5,                                 // Figma leading[1.5]
    labelFontWeight:   500,                                 // TypeScale/Label-sm-Medium/Weight — badge number
    breakerFontWeight: 700,                                 // TypeScale/Label-sm-Semi-Bold/Weight — "…" breaker
  },
} as const;

// ─── Tag Input tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "Tag Input [v3]" (node 7199:8113). A multi-select tag
// combobox: a labelled trigger field (placeholder OR dismissible colour-tag
// chips) plus a floating listbox panel of colour options (dot + label + count
// + brand check). State axis = open/closed/filled/stack; Shadow axis = field xs
// drop shadow + panel soft shadow. Chips reuse Tag; chevron + check reuse Icon.
export const tagInputTokens = {
  geometry: {
    fieldHeight:   48, // TextField/FixedHeight-Field
    fieldRadius:   12, // TextField/Radius Default
    fieldBorder:   1,  // TextField/Border
    fieldPadLeft:  14, // TextField/Left Padding-Field
    fieldPadRight: 8,  // TextField/Right Padding-Field
    fieldPadBlock: 8,  // TextField/Right Padding-Field — vertical padding
    fieldGap:      8,  // TextField/Content Spacing-Field
    labelGap:      4,  // TextField/Space Between Containers
    chevronSize:   18, // TextField/Icon Scale
    chipGap:       8,  // --xs — gap between chips
    chipRowHeight: 26, // Figma Combine Tag Items single-line height
    panelGap:      8,  // Figma root gap — field bottom → panel top offset
  },
  field: {
    closedBg:     '#ffffff',          // Neutrals/Surface/Clear
    closedBorder: '#e1e1e1',          // Neutrals/Border/Default
    openBg:       'rgba(7,7,7,0.02)', // Neutrals/Overlays/Light x3 (#07070705)
    openBorder:   '#070707',          // Neutrals/Border/Strong
    shadowXs:     '0 1px 2px rgba(0,0,0,0.04)',                              // TextField Effects/xs
    focusRing:    '0 0 0 2px #ffffff, 0 0 0 4px rgba(7,7,7,0.2)',           // TextField Effects/Focused Rings
    placeholder:  '#8f8f8f',          // Neutrals/Content/Muted
    chevron:      '#2a2a2a',          // Neutrals/Content/Primary
    disabledBg:   '#f2f2f2',          // Neutrals/Surface/Disabled
    disabledText: '#cbcbcb',          // Neutrals/Content/Disabled
  },
  label: {
    color:         '#2a2a2a',                          // Neutrals/Content/Primary
    fontFamily:    "'Satoshi', system-ui, sans-serif", // TypeScale/Label-md-Medium/Font
    fontSize:      14,                                 // TypeScale/Label-md-Medium/Size
    fontWeight:    500,                                // Label/Medium Medium
    lineHeight:    1.4,                                // Figma leading[1.4]
    letterSpacing: '-0.21px',                          // Figma tracking[-0.21px]
  },
  panel: {
    bg:            '#ffffff', // Neutrals/Surface/Clear
    border:        '#f2f2f2', // Neutrals/Border/Subtle
    radius:        16,        // --md
    padding:       12,        // --sm
    rowGap:        4,         // --xxs
    shadowDefault: '0px -4px 32px 0px rgba(7,7,7,0.08), 0px 4px 32px 0px rgba(7,7,7,0.08)', // Normal Shadows/Default
    shadowSoft:    '0px 8px 10px 0px rgba(7,7,7,0.12)',                                     // Normal Shadows/Soft
  },
  option: {
    height:     44,                 // Figma tag Input Card Items height
    radius:     12,                 // --sm
    padLeft:    8,                  // --xs
    padRight:   12,                 // --sm
    padBlock:   12,                 // --sm
    gap:        8,                  // --xs
    checkSize:  20,                 // Figma Checks/Checkboxes/Good slot
    dotSize:    13,                 // Figma Tag Input Color Dots (list)
    hoverBg:    'rgba(7,7,7,0.04)', // Neutrals/Overlays/Light x2
    labelColor: '#2a2a2a',          // Neutrals/Content/Primary
    countColor: '#8f8f8f',          // Neutrals/Content/Muted
    checkColor: '#005cf8',          // Brand/Content/Default
  },
  chip: {
    dotSize: 14, // Figma chip color dot (Tag leadingType=icon slot)
  },
  dot: {
    white:       '#ffffff', // ⚪️ White (Neutrals/Surface/Clear)
    whiteBorder: '#f2f2f2', // Neutrals/Border/Subtle — 1px ring on white only
    black:       '#070707', // ⚫️ Black (Neutrals/Surface/Inverse)
    blue:        '#005cf8', // 🔵 Blue (Brand/Content/Default)
    purple:      '#9b49dd', // 🟣 Purple
    yellow:      '#fdda2a', // 🟡 Yellow
    green:       '#2ed714', // 🟢 Green (Success/Surface/Base)
    red:         '#ec0d33', // 🔴 Red (Error/Surface/Base)
  },
} as const;

// ─── Tag Input v2 tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Tag Input [v2]" (node 7198:15229). A typeahead/autocomplete
// free-text tag input: a labelled field holding dismissible text chips (reuse Tag)
// + an inline text combobox + an optional loading spinner, a footer hint, and a
// floating autocomplete menu whose matched prefix is highlighted in brand blue.
// State axis = default / active (focus) / filled / filled-active (runtime focus +
// selection); Shadow axis = field xs drop shadow.
export const tagInputV2Tokens = {
  geometry: {
    fieldHeight:   48, // TextField/FixedHeight-Field
    fieldRadius:   12, // TextField/Radius Default
    fieldBorder:   1,  // TextField/Border
    fieldPadLeft:  14, // TextField/Left Padding-Field
    fieldPadRight: 8,  // TextField/Right Padding-Field
    fieldPadBlock: 8,  // TextField/Right Padding-Field — vertical padding
    fieldGap:      8,  // TextField/Content Spacing-Field
    labelGap:      4,  // TextField/Space Between Containers
    chipGap:       8,  // --xs — gap between chips
    footerGap:     6,  // TextField/Content Spacing-Footer
    menuRadius:    16, // --md — autocomplete menu radius
    menuPadding:   12, // --sm — menu inner padding
    menuRowGap:    4,  // --xxs — gap between menu items
    menuOffset:    8,  // Figma root gap — field bottom → menu top offset
    optionHeight:  44, // Figma Auto Complete Items height
    optionRadius:  12, // --sm — menu item radius
    optionPad:     12, // --sm — menu item padding
    optionGap:     4,  // --xxs — gap between highlighted text fragments
    spinnerSize:   20, // Figma Circular Progress Bar [1.0] size
    spinnerStroke: 2,  // Spinner ring thickness (rasterised component; 2px matches the 20px ring)
  },
  field: {
    closedBg:     '#ffffff',          // Neutrals/Surface/Clear
    closedBorder: '#e1e1e1',          // Neutrals/Border/Default
    activeBg:     'rgba(7,7,7,0.02)', // Neutrals/Overlays/Light x3 (#07070705)
    activeBorder: '#070707',          // Neutrals/Border/Strong
    shadowXs:     '0 1px 2px rgba(0,0,0,0.04)',                    // TextField Effects/xs
    focusRing:    '0 0 0 2px #ffffff, 0 0 0 4px rgba(7,7,7,0.2)',  // TextField Effects/Focused Rings
    placeholder:  '#8f8f8f',          // Neutrals/Content/Muted
    inputText:    '#2a2a2a',          // Neutrals/Content/Primary
    disabledBg:   '#f2f2f2',          // Neutrals/Surface/Disabled
    disabledText: '#cbcbcb',          // Neutrals/Content/Disabled
  },
  input: {
    fontFamily:    "'Satoshi', system-ui, sans-serif", // TypeScale/Label-md-Medium/Font
    fontSize:      14,                                 // TypeScale/Label-md-Medium/Size
    fontWeight:    500,                                // Label/Medium Medium
    lineHeight:    1.4,                                // Figma leading[1.4]
    letterSpacing: '-0.21px',                          // Figma tracking[-0.21px]
  },
  label: {
    color:         '#2a2a2a',                          // Neutrals/Content/Primary
    fontFamily:    "'Satoshi', system-ui, sans-serif", // TypeScale/Label-md-Medium/Font
    fontSize:      14,                                 // TypeScale/Label-md-Medium/Size
    fontWeight:    500,                                // Label/Medium Medium
    lineHeight:    1.4,                                // Figma leading[1.4]
    letterSpacing: '-0.21px',                          // Figma tracking[-0.21px]
  },
  footer: {
    color:      '#6d6d6d',                          // Neutrals/Content/Secondary
    fontFamily: "'Satoshi', system-ui, sans-serif", // TypeScale/Footnote/Font
    fontSize:   12,                                 // TypeScale/Footnote/Size
    fontWeight: 500,                                // Help Text/Footnote
    lineHeight: 1.5,                                // Figma leading[1.5]
  },
  menu: {
    bg:     '#ffffff', // Neutrals/Surface/Clear
    radius: 16,        // --md
    shadow: '0px 25px 54px 0px rgba(0,0,0,0.04), 0px 99px 99px 0px rgba(0,0,0,0.03), 0px 223px 134px 0px rgba(0,0,0,0.02), 0px 396px 158px 0px rgba(0,0,0,0.01)', // Overlay - Floating Actions/Overlay
  },
  option: {
    hoverBg:       'rgba(7,7,7,0.04)', // Neutrals/Overlays/Light x2
    matchColor:    '#005cf8',          // Brand/Content/Default — matched prefix
    dimColor:      '#8f8f8f',          // Neutrals/Content/Muted — unmatched text
    fontFamily:    "'Satoshi', system-ui, sans-serif", // TypeScale/Label-md-Medium/Font
    fontSize:      14,                 // TypeScale/Label-md-Medium/Size
    fontWeight:    500,                // Label/Medium Medium
    lineHeight:    1.4,                // Figma leading[1.4]
    letterSpacing: '-0.21px',          // Figma tracking[-0.21px]
  },
  spinner: {
    track: 'rgba(7,7,7,0.08)', // Neutrals/Overlays/Soft (#07070714)
    arc:   '#005cf8',          // Brand/Surface/Base
  },
} as const;

// Sourced from Figma "Tag Input [v1]" (node 7190:10422). A select-style tag field:
// a labelled bordered field holding dismissible chips (reuse Tag; avatar/icon leading
// per item) + a trailing double-chevron selector, a clear-all × button, an optional
// "…" overflow breaker + count badge, and a footer hint. State axis = Empty /
// Filled-Avatars / Filled-Icons / Filled-Labels (data-driven: item leading +
// `appearance` palette); Shadow axis = field xs drop shadow.
export const tagInputV3Tokens = {
  geometry: {
    fieldHeight:   52, // TextField/FixedHeight-Field
    fieldRadius:   16, // TextField/Radius Default
    fieldBorder:   1,  // TextField/Border
    fieldPad:      11, // TextField/Right Padding-Field — applied on all sides
    fieldGap:      8,  // TextField/Content Spacing-Field — content ↔ chevron
    labelGap:      4,  // TextField/Space Between Containers
    footerGap:     6,  // TextField/Content Spacing-Footer
    chipRowGap:    8,  // --xs — gap between chips
    chipRowHeight: 26, // Figma Combine Tag Items height
    chevronSize:   18, // TextField/Icon Scale — double-chevron selector
    breakerWidth:  20, // Figma "…" overflow breaker width
    badgeSize:     26, // overflow count badge size
    badgeRadius:   6,  // overflow count badge radius
    clearSize:     16, // clear-all × button hit area
    clearIconSize: 12, // clear-all × glyph size
    clearRadius:   8,  // Button/Radius/Radius-Box
    avatarSize:    16, // chip leading avatar (Filled - Avatars)
    iconSize:      14, // chip leading icon (Filled - Icons)
  },
  field: {
    bg:           '#ffffff',                   // Neutrals/Surface/Clear
    border:       '#e1e1e1',                   // Neutrals/Border/Default
    shadowXs:     '0 1px 2px rgba(0,0,0,0.04)', // TextField Effects/xs
    focusRing:    '0 0 0 2px #ffffff, 0 0 0 4px #87b3ff', // Brand/Border/Focused (role-implied)
    chevron:      '#2a2a2a',                   // Neutrals/Content/Primary
    disabledBg:   '#f2f2f2',                   // Neutrals/Surface/Disabled (DS convention)
    disabledText: '#cbcbcb',                   // Neutrals/Content/Disabled
  },
  placeholder: {
    color:         '#8f8f8f',   // Neutrals/Content/Muted
    fontSize:      14,          // TypeScale/Label-md-Regular/Size
    fontWeight:    400,         // Label/Medium Regular
    lineHeight:    1.4,         // Figma leading[1.4]
    letterSpacing: '-0.154px',  // Figma tracking[-0.154px]
  },
  label: {
    color:         '#2a2a2a',   // Neutrals/Content/Primary
    fontSize:      14,          // TypeScale/Label-md-Medium/Size
    fontWeight:    500,         // Label/Medium Medium
    lineHeight:    1.4,         // Figma leading[1.4]
    letterSpacing: '-0.21px',   // Figma tracking[-0.21px]
  },
  footer: {
    color:      '#6d6d6d', // Neutrals/Content/Secondary
    fontSize:   12,        // TypeScale/Footnote/Size
    fontWeight: 500,       // Help Text/Footnote
    lineHeight: 1.5,       // Figma leading[1.5]
  },
  chipBrand: {
    bg:   '#cedfff', // Brand/Surface/Clear
    text: '#005cf8', // Brand/Content/Default
  },
  badge: {
    strokeBg:   '#2a2a2a', // Neutrals/Content/Primary (dark) — stroke palette
    brandBg:    '#005cf8', // Brand/Surface/Base — brand palette
    text:       '#ffffff', // Neutrals/Content/On-solid
    fontSize:   12,        // TypeScale/Label-sm-Medium/Size
    fontWeight: 500,       // Label/Small Medium
    lineHeight: 1.5,       // Figma leading[1.5]
  },
  breaker: {
    color:      '#6d6d6d', // Neutrals/Content/Secondary
    fontSize:   12,        // TypeScale/Label-sm-Semi-Bold/Size
    fontWeight: 700,       // Label/Small SemiBold
    lineHeight: 1.5,       // Figma leading[1.5]
  },
  clear: {
    color: '#6d6d6d', // Neutrals/Content/Secondary
  },
} as const;

// ─── Sort Icon ────────────────────────────────────────────────────────────────
// Figma "Sorting Icons / Drop down / Flat Chevrons [1.0]" (node 4930:11311).
// A 20×20 filled chevron glyph with a single Type axis: Default (neutral
// double chevron), Up (ascending), Down (descending). Purely presentational —
// fill is the only paint, inherited via the icon `color`.
export const sortIconTokens = {
  geometry: {
    /** Glyph footprint (20×20) — Figma Button/Icon/Icon Size. */
    size: 20,
  },
  color: {
    /** Figma Neutrals/Content/Primary — chevron fill. */
    icon: '#2a2a2a',
  },
} as const;

// ─── Table Header Cell ────────────────────────────────────────────────────────
// Figma "Table Header Cell [1.0]" (node 4930:11299). A 256×38 column-header cell
// composing an optional select-all Checkbox, a label, and an optional 16×16 sort
// glyph. Axes: State (Default / Disabled / Empty) × Border Direction (9 edge
// combinations). The tint background belongs only to the "None - Tint" variant;
// every other border direction is transparent. Each bordered edge adds a 1px
// Neutrals/Border/Subtle stroke plus 1px of padding on that edge (border-box).
export const tableHeaderCellTokens = {
  geometry: {
    /** Figma fixed cell width (Default/Disabled). */
    width: 256,
    /** Figma fixed cell width (Empty state). */
    widthEmpty: 64,
    /** Figma fixed cell height. */
    height: 38,
    /** Figma py — vertical padding. */
    paddingBlock: 8,
    /** Figma px — horizontal padding. */
    paddingInline: 12,
    /** Figma gap between checkbox and label. */
    gap: 10,
    /** Figma gap between label text and sort icon. */
    labelGap: 2,
    /** Figma stroke width per bordered edge. */
    borderWidth: 1,
    /** Figma Checkbox [1.0] footprint. */
    checkboxSize: 20,
    /** Figma Button/Icon/Icon Size — sort glyph footprint. */
    sortIconSize: 16,
  },
  color: {
    /** Figma Neutrals/Overlays/Light x2 — tint background (None - Tint, Default/Empty). */
    tint: 'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Surface/Disabled — tint background when disabled. */
    tintDisabled: '#f2f2f2',
    /** Figma Neutrals/Border/Subtle — cell edge stroke. */
    border: '#f2f2f2',
    /** Figma Neutrals/Content/Secondary — label text + sort glyph. */
    label: '#6d6d6d',
    /** Figma Neutrals/Content/Disabled — label text + sort glyph when disabled. */
    labelDisabled: '#cbcbcb',
  },
  typography: {
    /** Figma TypeScale/Label-md-Regular/Font. */
    fontFamily: "'Satoshi', system-ui, sans-serif",
    /** Figma TypeScale/Label-md-Regular/Size. */
    fontSize: 14,
    /** Figma TypeScale/Label-md-Regular/Weight. */
    fontWeight: 400,
    /** Figma line-height. */
    lineHeight: 1.4,
    /** Figma -1.1% of 14px. */
    letterSpacing: -0.154,
  },
} as const;

// ─── Table Row Cell ───────────────────────────────────────────────────────────
// Figma "Table Row Cell [1.0]" (node 4930:10959). A table body cell orchestrating
// a leading visual (avatar / icon / checkbox / brand …) + a title/description text
// block, OR — when Priority=None — a single centered Misc widget (button, rating,
// status badge, toggle, progress bar, badge/avatar group). Axes: State (Default ≡
// Active / Hover) × Priority (Leading ≡ Regular / Passive / None) × Size (X-Large 64
// / Large 48) × Border Direction (8 edge combinations, labels map directly to the
// rendered edges). Hover paints a translucent Light x2 overlay; Active matches
// Default. Each bordered edge adds a 1px Neutrals/Border/Subtle stroke plus 1px of
// padding on that edge (border-box). Large size renders the title only (no
// description).
export const tableRowCellTokens = {
  geometry: {
    /** Figma fixed cell width (content layout). */
    width: 256,
    /** Figma fixed cell height — Size=X-Large (64). */
    heightXLarge: 64,
    /** Figma fixed cell height — Size=Large (48). */
    heightLarge: 48,
    /** Figma py — vertical padding. */
    paddingBlock: 12,
    /** Figma pl — leading inline padding. */
    paddingLeft: 12,
    /** Figma pr — trailing inline padding (content layout). */
    paddingRight: 20,
    /** Figma p — uniform padding (Priority=None misc layout). */
    paddingMisc: 12,
    /** Figma gap between leading visual and text. */
    gap: 12,
    /** Figma gap between title and description. */
    textGap: 2,
    /** Figma stroke width per bordered edge. */
    borderWidth: 1,
    /** Figma Avatar footprint — Size=X-Large. */
    avatarXLarge: 40,
    /** Figma Avatar footprint — Size=Large. */
    avatarLarge: 32,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — cell background (Default/Active). */
    surface: '#ffffff',
    /** Figma Neutrals/Overlays/Light x2 — rgba(7,7,7,0.04) hover overlay. */
    overlayHover: 'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Border/Subtle — cell edge stroke. */
    border: '#f2f2f2',
    /** Figma Neutrals/Content/Primary — title (Leading/Regular). */
    titlePrimary: '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — title (Passive). */
    titlePassive: '#6d6d6d',
    /** Figma Neutrals/Content/Secondary — description. */
    description: '#6d6d6d',
  },
  /** Embedded Misc widgets without a dedicated DS component (Rating, Progress Bar). */
  misc: {
    /** Figma Button/Icon/Icon Size — star glyph footprint. */
    ratingStarSize: 24,
    /** Figma Button/Icon/Icon Weight — star stroke. */
    ratingStarWeight: 1.5,
    /** Round-join/cap stroke that rounds the solid star's points + valleys to match Figma. */
    ratingStarCorner: 2.5,
    /** Figma xxs — gap between stars. */
    ratingGap: 4,
    /** Figma Warning/Surface/Base — filled star. */
    ratingStarFill: '#ff9000',
    /** Figma preset rating (4 full + 1 half of 5). */
    ratingValue: 4.5,
    /** Figma Progress Bar Label width (196 cell - 24 padding). */
    progressWidth: 172,
    /** Figma gap between track and label. */
    progressGap: 8,
    /** Figma Progress Bar track height. */
    progressTrackHeight: 6,
    /** Figma Neutrals/Overlays/Soft — rgba(7,7,7,0.08) track. */
    progressTrackBg: 'rgba(7, 7, 7, 0.08)',
    /** Figma Brand/Surface/Base — progress line. */
    progressFill: '#005cf8',
    /** Figma track padding-right (pr-32) — fixed empty tail; the fill flexes to fill the rest. */
    progressTail: 32,
    /** Figma preset progress label percent. */
    progressValue: 80,
    /** Figma Neutrals/Content/Muted — % label. */
    progressLabelColor: '#8f8f8f',
    /** Figma TypeScale/Body-xs/Size — % label. */
    progressLabelSize: 12,
    /** Status Badge (Figma Badges [1.0], 24px size mode — outline + colored seal). */
    statusBadgeHeight: 24,
    statusBadgeRadius: 4,
    /** Figma Neutrals/Surface/Clear. */
    statusBadgeBg: '#ffffff',
    /** Figma Neutrals/Border/Default. */
    statusBadgeBorder: '#e1e1e1',
    /** Figma Neutrals/Content/Primary — label. */
    statusBadgeText: '#2a2a2a',
    /** Figma Success/Content/Default — checkmark-badge seal. */
    statusBadgeIcon: '#229a14',
    /** Figma 01/padding-with-icon. */
    statusBadgePadLeft: 4,
    /** Figma 01/equal-padding. */
    statusBadgePadRight: 7,
    /** Figma none — inner vertical padding. */
    statusBadgePadBlock: 1,
    /** Figma 01/space-between-elements — icon↔label gap. */
    statusBadgeGap: 4,
    statusBadgeIconWidth: 14,
    statusBadgeIconHeight: 12,
    statusBadgeFontSize: 14,
    statusBadgeLineHeight: 12,
    /** Figma +2% of 14px — label tracking. */
    statusBadgeLetterSpacing: 0.28,
    /** Badge Group (Figma Badges [1.0], 20px pill size mode — three tint badges). */
    badgeGroupGap: 8,
    badgeHeight: 20,
    /** Figma pill radius. */
    badgeRadius: 256,
    /** Figma 01/equal-padding-pill. */
    badgePadInline: 8,
    badgeFontSize: 14,
    badgeLineHeight: 12,
    /** Figma +2% of 14px. */
    badgeLetterSpacing: 0.28,
    /** Figma Brand/Surface/Clear — 1st badge. */
    badgeBlueBg: '#cedfff',
    /** Figma Brand/Content/Default — 1st badge label. */
    badgeBlueText: '#005cf8',
    /** Figma — 2nd badge background (purple clear). */
    badgePurpleBg: '#eae7ed',
    /** Figma — 2nd badge label (purple). */
    badgePurpleText: '#9b49dd',
    /** Figma Neutrals/Surface/Subtle — counter badge. */
    badgeNeutralBg: '#f2f2f2',
    /** Figma Neutrals/Content/Primary — counter badge label. */
    badgeNeutralText: '#2a2a2a',
  },
  typography: {
    /** Figma TypeScale/Label-l-Medium — title. */
    title: {
      fontFamily: "'Satoshi', system-ui, sans-serif",
      fontSize: 16,
      fontWeight: 500,
      lineHeight: 1.4,
      /** Figma -1.5% of 16px. */
      letterSpacing: -0.24,
    },
    /** Figma TypeScale/Label-md-Regular — description. */
    description: {
      fontFamily: "'Satoshi', system-ui, sans-serif",
      fontSize: 14,
      fontWeight: 400,
      lineHeight: 1.4,
      /** Figma -1.1% of 14px. */
      letterSpacing: -0.154,
    },
  },
} as const;

// ─── Table (container that composes header + row cells under a toolbar) ──────

export const tableTokens = {
  geometry: {
    /** Figma sm — flex-col gap between toolbar and grid. */
    gap: 12,
    /** Figma radius-box — header band rounding (overflow-clipped). */
    headerRadius: 8,
    /** Figma — body rows sit flush; each cell paints its own bottom border. */
    rowGap: 0,
  },
} as const;

// ─── Table Toolbar (Figma "Horizontal Filter [1.0]", node 8483:24177) ────────

export const tableToolbarTokens = {
  geometry: {
    /** Figma gap between segmented control / right-group buttons. */
    gap: 12,
    /** Figma fixed Segmented Control width. */
    segmentWidth: 220,
  },
  segment: {
    /** Figma Neutrals/Surface/Disabled — recessed track. */
    containerBg: '#f2f2f2',
    /** Figma radius-10. */
    containerRadius: 10,
    /** Figma p — track inset. */
    containerPadding: 4,
    /** Figma gap between segment items. */
    containerGap: 4,
    /** Figma fixed Switch Toggle height. */
    height: 40,
    /** Figma radius-6 — segment face corner. */
    itemRadius: 6,
    /** Figma Neutrals/Surface/Clear — selected face. */
    activeBg: '#ffffff',
    /** Figma Neutrals/Border/Subtle — selected face hairline. */
    activeBorder: '#f2f2f2',
    /** Figma Normal Shadows/Subtle — DROP_SHADOW #0707070F offset(0,2) blur 4. */
    activeShadow: '0 2px 4px rgba(7,7,7,0.06)',
    /** Figma Neutrals/Content/Primary — selected label. */
    activeText: '#2a2a2a',
    /** Figma Neutrals/Content/Muted — unselected label. */
    inactiveText: '#8f8f8f',
    /** Role-implied hover — unselected label darkens to Content/Primary. */
    hoverText: '#2a2a2a',
    /** Figma TypeScale/Label-md-Medium. */
    labelFontSize: 14,
    labelFontWeight: 500,
    labelLineHeight: 1.4,
    /** Figma -1.5% of 14px. */
    labelLetterSpacing: -0.21,
  },
  search: {
    /** Figma fixed Text Input width. */
    width: 300,
    /** Figma TextField/FixedHeight-Field. */
    height: 40,
    /** Figma Neutrals/Surface/Clear. */
    bg: '#ffffff',
    /** Figma Neutrals/Border/Default. */
    border: '#e1e1e1',
    /** Figma TextField/Border. */
    borderWidth: 1,
    /** Figma TextField/Radius Default. */
    radius: 8,
    /** Figma TextField/Left Padding-Field. */
    paddingLeft: 10,
    /** Figma TextField/Right Padding-Field. */
    paddingRight: 6,
    /** Figma TextField/Right Padding-Field — vertical. */
    paddingBlock: 6,
    /** Figma TextField/Content Spacing-Field. */
    gap: 8,
    /** Figma leading search-icon footprint. */
    iconSize: 20,
    /** Figma Neutrals/Content/Muted — leading icon. */
    iconColor: '#8f8f8f',
    /** Figma Neutrals/Content/Muted — placeholder. */
    placeholderColor: '#8f8f8f',
    /** Figma Neutrals/Content/Primary — typed value. */
    textColor: '#2a2a2a',
    /** Figma TypeScale/Label-md-Medium. */
    fontSize: 14,
    fontWeight: 500,
    /** Figma Neutrals/Border/Default — shortcut hint border. */
    hintBorder: '#e1e1e1',
    /** Figma TextField/Radius Default — shortcut hint corner. */
    hintRadius: 8,
    /** Figma TextField/Button Max Height — shortcut hint. */
    hintMaxHeight: 26,
    /** Figma shortcut hint inline padding. */
    hintPaddingInline: 10,
    /** Figma Neutrals/Content/Secondary — shortcut hint. */
    hintText: '#6d6d6d',
    /** Figma Button/Typography/Font Size — shortcut hint. */
    hintFontSize: 12,
  },
  button: {
    /** Figma Button/Scale-Primary+Secondary/Fixed Height. */
    height: 40,
    /** Figma Neutrals/Border/Default. */
    border: '#e1e1e1',
    /** Figma Button/Scale-Primary+Secondary/Effect-Spread. */
    borderWidth: 1,
    /** Figma Button/Radius/Radius-Box. */
    radius: 8,
    /** Figma Button/Scale-Primary+Secondary/H-Padding (Pill). */
    paddingInline: 16,
    /** Figma Button/Scale-Primary+Secondary/Content Spacing. */
    gap: 4,
    /** Figma leading button-icon footprint. */
    iconSize: 20,
    /** Figma settings icon-only square. */
    iconOnlySize: 40,
    /** Figma Sort By trailing chevron-down footprint. */
    chevronSize: 16,
    /** Figma Neutrals/Content/Secondary — label + icon. */
    text: '#6d6d6d',
    /** Figma button label size (matches segmented/search at 14px). */
    fontSize: 14,
    /** Figma Font Weight/SemiBold. */
    fontWeight: 600,
    /** Role-implied hover — Neutrals/Overlays/Light x2. */
    hoverBg: 'rgba(7,7,7,0.04)',
    /** Role-implied pressed — Neutrals/Overlays/Soft. */
    pressedBg: 'rgba(7,7,7,0.08)',
    /** Role-implied pressed — label darkens to Content/Primary. */
    pressedText: '#2a2a2a',
    /** Role-implied focus — neutral ring (matches FlatButton neutral). */
    focusRing: '0 0 0 3px #ffffff, 0 0 0 6px rgba(7,7,7,0.2)',
  },
} as const;

// ─── Accordion ────────────────────────────────────────────────────────────────
// Figma "Normal Accordion [1.0]" (node 5048:4260). A neutral disclosure with five
// layout templates (Type [01]–[05]) × State (Default/Hover/Focused/Active≡open/
// Disabled) × Interaction Icon Style (Plus↔Minus / Chevron). Type 01 = bordered
// card with leading info icon + drop shadow; 02 = bordered card, leading toggle,
// no shadow; 03 = borderless row with a leading "01" count (H5); 04 = bordered
// card split into a header row + a divider + a panel; 05 = bordered card (1.5px)
// with a leading info icon, a trailing Badge + 32px toggle pill, and a panel that
// hosts free content. Hover paints a translucent Overlays/Soft tint; Focused adds
// a white-gap + Border/Focused ring; Disabled flattens to Surface/Default, drops
// the title to Content/Secondary, and hides the toggle. Only Type 01 carries the
// rest drop shadow.
export const accordionTokens = {
  geometry: {
    /** Figma sm — card corner (types 01/02/04). */
    radius: 12,
    /** Figma md — card corner (type 05). */
    radius05: 16,
    /** Figma sm-as-length — hairline (types 01/02/04). */
    borderWidth: 1,
    /** Figma md-as-length — hairline (type 05). */
    borderWidth05: 1.5,
    /** Figma md — card padding (types 01/02/03/04). */
    pad: 16,
    /** Figma md-20 — card padding (type 05). */
    pad05: 20,
    /** Figma sm — header row gap (types 01/02/05). */
    rowGap: 12,
    /** Figma xl — header row gap (types 03/04). */
    rowGapWide: 32,
    /** Figma xs — header→body gap (types 01/02). */
    panelGapXs: 8,
    /** Figma md — header→body gap (type 03). */
    panelGapMd: 16,
    /** Figma lg — header→body gap (type 05). */
    panelGapLg: 24,
    /** Figma Button/Icon/Icon Size — info icon / count box. */
    leadingSize: 20,
    /** Figma Button/Icon/Icon Size — toggle glyph (types 01/02). */
    toggleSize: 20,
    /** Figma toggle glyph (types 03/04). */
    toggleSizeWide: 24,
    /** Figma toggle glyph inside pill (type 05). */
    toggleSizeSmall: 16,
    /** Figma type 05 toggle pill footprint. */
    pillSize: 32,
    /** Figma xl — type 04 panel top padding. */
    panelPadTop04: 32,
    /** Figma lg — type 04 panel bottom padding. */
    panelPadBottom04: 24,
    /** Figma lg — type 04 panel inline padding. */
    panelPadInline04: 24,
    /** Figma Button/Icon/Icon Weight — glyph stroke. */
    iconWeight: 1.5,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — card background. */
    surface: '#ffffff',
    /** Figma Neutrals/Surface/Default — disabled background. */
    surfaceDisabled: '#fcfcfc',
    /** Figma Neutrals/Border/Subtle — hairline + type 04 divider. */
    border: '#f2f2f2',
    /** Figma Neutrals/Overlays/Soft — hover tint. */
    overlayHover: 'rgba(7,7,7,0.08)',
    /** Figma Neutrals/Content/Primary — title (collapsed + types 03/04/05 open). */
    title: '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — title when open (types 01/02) + disabled title. */
    titleOpen: '#6d6d6d',
    /** Figma Neutrals/Content/Secondary — info icon. */
    leading: '#6d6d6d',
    /** Figma Neutrals/Content/Muted — count number (types 03/04). */
    count: '#8f8f8f',
    /** Figma Neutrals/Content/Muted — toggle glyph. */
    toggle: '#8f8f8f',
    /** Figma Neutrals/Content/Primary — body (types 01/02). */
    bodyPrimary: '#2a2a2a',
    /** Figma Neutrals/Content/Secondary — body (types 03/04/05). */
    bodySecondary: '#6d6d6d',
    /** Figma Neutrals/Surface/Disabled — type 05 toggle pill fill. */
    pillBg: '#f2f2f2',
    /** Figma Neutrals/Border/Subtle — type 05 toggle pill border. */
    pillBorder: '#f2f2f2',
  },
  shadow: {
    /** Figma Overlays/Soft DROP_SHADOW offset(0,2) blur 2 — type 01 only. */
    rest: '0 2px 2px 0 rgba(7,7,7,0.08)',
    /** Figma focus ring — white gap + Neutrals/Border/Focused ring. */
    focus: '0 0 0 2px #ffffff, 0 0 0 4px rgba(7,7,7,0.2)',
  },
  typography: {
    /** Figma TypeScale/H6/Size. */
    titleSize: 16,
    /** Figma TypeScale/H6/Weight (Medium). */
    titleWeight: 500,
    /** Figma H6 line-height. */
    titleLineHeight: 1.3,
    /** Figma TypeScale/H5/Size — count (type 03). */
    countSize: 18,
    /** Figma TypeScale/H6/Size — count (type 04). */
    countSize04: 16,
    /** Figma TypeScale/Body-sm/Size. */
    bodySmSize: 14,
    /** Figma Body/Small line-height. */
    bodySmLineHeight: 1.4,
    /** Figma -0.6% of 14px. */
    bodySmTracking: -0.084,
    /** Figma TypeScale/Body-md/Size. */
    bodyMdSize: 16,
    /** Figma Body/Medium line-height. */
    bodyMdLineHeight: 1.5,
    /** Figma -1.1% of 16px. */
    bodyMdTracking: -0.176,
    /** Figma Font Family/Primary. */
    fontFamily: 'Satoshi, sans-serif',
  },
} as const;

/**
 * Accordion [2.0] — Figma node 5048:8481.
 * Axes: brand (No|Yes) × fancy style (No|Yes) × state
 * (Default|Hover|Focused|Disabled|Active|Read-Only).
 */
export const accordionV2Tokens = {
  geometry: {
    /** Figma md-20 — header gap between text and toggle. */
    gap: 20,
    /** Figma lg — leading inline padding. */
    padInlineStart: 24,
    /** Figma trailing inline padding (collapsed + open, hugs the 48px toggle). */
    padInlineEnd: 6,
    /** Figma block padding (collapsed + open). */
    padBlock: 6,
    /** Figma lg — symmetric inline padding when there is no toggle (read-only). */
    padInlineReadOnly: 24,
    /** Figma read-only block padding. */
    padBlockReadOnly: 12,
    /** Figma Pill — collapsed corner radius. */
    radiusPill: 256,
    /** Figma xl — expanded card corner radius. */
    radiusOpen: 32,
    /** Figma sm — expanded card hairline. */
    borderWidth: 1,
    /** Figma Button/Scale Fixed Height — circular toggle footprint. */
    toggleSize: 48,
    /** Figma Button/Icon/Icon Size — plus/close glyph. */
    toggleIcon: 16,
    /** Figma md — gap between title, description and link. */
    textGap: 16,
    /** Figma — expanded text column block padding. */
    textPadBlock: 12,
  },
  color: {
    /** Figma Neutrals/Surface/Disabled (default) = Surface/Subtle (hover) — neutral pill/read-only surface. */
    surfaceNeutral: '#f2f2f2',
    /** Figma Neutrals/Surface/Clear — active (open) card surface. */
    surfaceOpen: '#ffffff',
    /** Figma Brand/Surface/Clear — brand pill/read-only surface. */
    surfaceBrand: '#cedfff',
    /** Figma Brand/Surface/Subtle — brand hover/focused surface. */
    surfaceBrandHover: '#a6c5ff',
    /** Figma Neutrals/Border/Subtle — expanded card hairline. */
    border: '#f2f2f2',
    /** Figma Neutrals/Border/Default — fancy surface 1px ring. */
    borderFancy: '#e1e1e1',
    /** Figma Neutrals/Content/Primary — title. */
    title: '#2a2a2a',
    /** Figma Neutrals/Content/Disabled — disabled title + glyph. */
    titleDisabled: '#cbcbcb',
    /** Figma Neutrals/Content/Secondary — description. */
    description: '#6d6d6d',
    /** Figma Brand/Tertiary/Content — link label. */
    link: '#005cf8',
    /** Figma Neutrals/Surface/Clear — collapsed toggle surface. */
    toggleSurface: '#ffffff',
    /** Figma Neutrals/Surface/Default — disabled toggle surface. */
    toggleSurfaceDisabled: '#fcfcfc',
    /** Figma Neutrals/Surface/Disabled — open (active) toggle surface (neutral). */
    toggleSurfaceOpen: '#f2f2f2',
    /** Figma Brand/Secondary/Hover — open (active) toggle surface (brand). */
    toggleSurfaceOpenBrand: '#cedfff',
    /** Figma Neutrals/Content/Primary — plus/close glyph. */
    glyph: '#2a2a2a',
    /** Figma Neutrals/Surface/Clear — focus ring inner white gap. */
    focusGap: '#ffffff',
    /** Figma Neutrals/Border/Focused — neutral focus ring. */
    focusRingNeutral: 'rgba(7,7,7,0.2)',
    /** Figma Brand/Border/Focused — brand focus ring. */
    focusRingBrand: '#87b3ff',
  },
  shadow: {
    /** Figma Fancy surface — drop stack + Border/Default ring + inner white highlights. */
    surfaceFancy:
      '0 -4px 12px 0 rgba(7,7,7,0.02), 0 -2px 6px 0 rgba(7,7,7,0.02), 0 1px 1px 0 rgba(7,7,7,0.03), 0 1.5px 3px 0 rgba(7,7,7,0.04), 0 0 0 1px #e1e1e1, inset -2px 2px 4px 0 rgba(255,255,255,0.32), inset -1px 1px 2px 0 rgba(255,255,255,0.12), inset 2px -2px 4px 0 rgba(255,255,255,0.24), inset 1px -1px 2px 0 rgba(255,255,255,0.12)',
    /** Figma Skeuomorphic Buttons/Clear-Default — fancy toggle drop stack + Border/Subtle 1.5px ring + inner highlight. */
    toggleFancy:
      '0 16px 8px 0 rgba(7,7,7,0.02), 0 12px 6px 0 rgba(7,7,7,0.04), 0 4px 4px 0 rgba(7,7,7,0.06), 0 1.5px 3px 0 rgba(7,7,7,0.08), 0 0 0 1.5px #f2f2f2, inset 0 1px 2px 0 rgba(255,255,255,0.12)',
    /** Figma Focused — white gap (Surface/Clear) + per-intent ring (neutral shown; brand uses #87b3ff). Appended to the surface shadow. */
    focusRing: '0 0 0 4px #ffffff, 0 0 0 6px rgba(7,7,7,0.2)',
  },
  typography: {
    /** Figma TypeScale/H5/Size. */
    titleSize: 18,
    /** Figma TypeScale/H5/Weight (Medium). */
    titleWeight: 500,
    /** Figma H5 line-height. */
    titleLineHeight: 1.3,
    /** Figma TypeScale/Body-sm/Size. */
    descSize: 14,
    /** Figma Body-sm weight (Regular). */
    descWeight: 400,
    /** Figma Body/Small line-height. */
    descLineHeight: 1.4,
    /** Figma -0.6% of 14px. */
    descTracking: -0.084,
    /** Figma Button/Typography/Font Size — link. */
    linkSize: 16,
    /** Figma Font Weight/SemiBold — link. */
    linkWeight: 600,
    /** Figma link line-height. */
    linkLineHeight: 1.5,
    /** Figma Font Family/Primary. */
    fontFamily: 'Satoshi, sans-serif',
  },
} as const;

export const accordionV3Tokens = {
  geometry: {
    /** Figma md — card corner radius. */
    radius: 16,
    /** Figma md-20 — top + collapsed block padding. */
    padTop: 20,
    /** Figma md-20 — inline padding. */
    padInline: 20,
    /** Figma md-20 — collapsed block padding. */
    padBottomCollapsed: 20,
    /** Figma xxl — expanded card bottom padding. */
    padBottomExpanded: 48,
    /** Figma xl (32) less 20% — gap between heading row and description panel. */
    bodyGap: 25.6,
    /** Figma md-20 — gap between icon slot and title. */
    headerGap: 20,
    /** Figma Flat Button footprint — leading icon slot width. */
    iconSlot: 28,
    /** Figma Button/Icon/Icon Size — plus/minus glyph. */
    iconSize: 20,
    /** Figma xxl — title indent in read-only (no icon slot). */
    readOnlyIndent: 48,
    /** Figma — description panel leading indent. */
    descIndent: 81,
    /** Figma md-20 — padding between accent bar and description text. */
    descBarPad: 20,
    /** Figma lg — description left accent bar width. */
    descBarWidth: 2,
    /** Figma sm — focused hairline border width. */
    borderWidth: 1,
  },
  color: {
    /** Figma Error/Content/Subtle — plus/minus glyph. */
    icon: '#f34261',
    /** Figma Neutrals/Content/Disabled — disabled glyph. */
    iconDisabled: '#cbcbcb',
    /** Figma Neutrals/Content/Primary — title. */
    title: '#2a2a2a',
    /** Figma Neutrals/Content/Disabled — disabled title. */
    titleDisabled: '#cbcbcb',
    /** Figma Neutrals/Content/Secondary — description. */
    description: '#6d6d6d',
    /** Figma Neutrals/Surface/Default — hover surface. */
    surfaceHover: '#fcfcfc',
    /** Figma Neutrals/Surface/Disabled — read-only surface. */
    surfaceReadOnly: '#f2f2f2',
    /** Figma Neutrals/Border/Focused — focused hairline. */
    borderFocused: 'rgba(7,7,7,0.2)',
    /** Figma Error/Border/Subtle — description left accent bar. */
    descBar: '#f34261',
  },
  typography: {
    /** Figma TypeScale/H5/Size. */
    titleSize: 18,
    /** Figma TypeScale/H5/Weight (Medium). */
    titleWeight: 500,
    /** Figma H5 line-height. */
    titleLineHeight: 1.3,
    /** Figma TypeScale/Body-md/Size. */
    descSize: 16,
    /** Figma Body-md weight (Regular). */
    descWeight: 400,
    /** Figma Body/Medium line-height. */
    descLineHeight: 1.5,
    /** Figma -1.1% of 16px. */
    descTracking: -0.176,
    /** Figma Font Family/Primary. */
    fontFamily: 'Satoshi, sans-serif',
  },
} as const;

// ─── Loader tokens ────────────────────────────────────────────────────────────
// Sourced from Figma "Spinner/Loading State Components [1.0]" (node 7123:3518).
// One component, one `type` axis with 9 values (3 spinners, 3 progress, animated
// icon, text loader, percentage indicator). Spinners / animated-icon / text-loader
// are indeterminate; progress-bar / circle / hybrid / percentage are determinate.

export const loaderTokens = {
  geometry: {
    /** Figma — spinner v1/v3 box (48px). */
    spinnerSize: 48,
    /** Figma — spinner v2 box (48.2778px raw vector bounds). */
    spinnerSizeV2: 48.278,
    /** Figma Button/Icon/Icon Size (28) — Animated Icon (Icons/timer) glyph. */
    iconSize: 28,
    /** Figma — Progress Bar container width. */
    barWidth: 156,
    /** Figma — Progress Bar track height. */
    barHeight: 6,
    /** Figma --Full (999) — Progress Bar track / fill radius. */
    barRadius: borderRadius.full, // 999
    /** Figma — Progress Circle viewBox (48×48). */
    ringViewBox: 48,
    /** Figma — Progress Circle stroke centre radius ((outer 24 + inner 17.28) / 2). */
    ringRadius: 20.64,
    /** Figma — Progress Circle stroke width (outer 24 − inner 17.28). */
    ringStroke: 6.72,
    /** Figma TypeScale/Overline-sm/Size (10) — Hybrid Circle centre number. */
    hybridNumberSize: 10,
    /** Figma --xs (8) — gap between visual and footnote label (most types). */
    gap: spacing[2], // 8
    /** Figma --md-20 (20) — gap between number and footnote in Percentage Indicator. */
    gapPercentage: 20,
  },
  color: {
    /** Figma Brand/Content/Default & Brand/Surface/Base — active spoke / arc / fill / number. */
    active: '#005cf8',
    /** Figma Brand/Surface/Soft — inactive spinner spokes / dots / ring track. */
    track: '#c9dcff',
    /** Figma Neutrals/Overlays/Soft — Progress Bar & Progress Circle track. */
    ringTrack: 'rgba(7, 7, 7, 0.08)',
    /** Figma Neutrals/Content/Primary — footnote label & Hybrid Circle number. */
    text: '#2a2a2a',
    /** Figma Brand/Content/Subtle — Text Loader 'Please Wait' eyebrow. */
    eyebrow: '#3582ff',
  },
  motion: {
    /** Spinner v1/v2/v3 full rotation period. */
    spinDuration: '1s',
    /** Animated Icon flip cycle. */
    hourglassDuration: '2.5s',
    /** Text Loader opacity pulse cycle. */
    pulseDuration: '1.6s',
    /** Determinate value change easing (bar width / ring offset). */
    valueTransition: '0.3s',
  },
} as const;

// ─── Kbd tokens ─────────────────────────────────────────────────────────────
// Figma "Kbd Items [1.0]" (node 7188:5273). Static keyboard key cap: white
// surface, 1px border, optional directional arrow glyph + label. Shadow=Yes
// appends a skeuomorphic depth stack. Geometry inherits the Button
// Scale-Primary+Secondary scale (32px fixed height, 12px pill padding).
export const kbdTokens = {
  /** Fixed cap height — Figma Button/Scale-Primary+Secondary/Fixed Height. */
  height: 32,
  /** Inline padding on label variants — Figma Button/Scale-Primary+Secondary/H-Padding (Pill). */
  hPadding: 12,
  /** Gap between arrow glyph and label — Figma Button/Scale-Primary+Secondary/Content Spacing. */
  gap: 4,
  /** Corner radius — Figma Button/Radius/Radius-Box. */
  radius: 8,
  /** Arrow glyph size — Figma Button/Icon/Icon Size. */
  iconSize: 16,
  /** 24-unit viewBox stroke → ~1px visual at 16px = Figma Button/Icon/Icon Weight 1. */
  iconStrokeWidth: 1.5,
  color: {
    /** Neutrals/Surface/Clear. */
    bg: '#ffffff',
    /** Neutrals/Border/Default. */
    border: '#e1e1e1',
    /** Neutrals/Content/Secondary — label + arrow glyph. */
    ink: '#6d6d6d',
  },
  font: {
    family: 'Satoshi',
    size: 14,
    weight: 500,
    lineHeight: 1.4,
    /** -1.5% of 14px — Figma Label/Medium Medium letterSpacing. */
    letterSpacing: -0.21,
  },
  /** Skeuomorphic depth stack — Figma "Skeuomorphic Button Effects/Clear - Default" (Shadow=Yes). */
  shadow:
    'inset 0 1px 2px 0 rgba(255,255,255,0.12), 0 0 0 0.8px #f2f2f2, 0 1.5px 3px 0 rgba(7,7,7,0.08), 0 4px 4px 0 rgba(7,7,7,0.06), 0 12px 6px 0 rgba(7,7,7,0.04), 0 16px 8px 0 rgba(7,7,7,0.02)',
} as const;

// ─── OTP Input tokens ─────────────────────────────────────────────────────────
// Sourced from Figma "OTP Input Field Component [1.0]" (node 7112:23521). A
// segmented one-time-code field: a row of square single-character cells + a footer
// hint (info icon + footnote). The 11-value Figma "State" axis is RUNTIME — it
// emerges from value + native :focus + error + disabled — so the real prop axes are
// length (Figma prop6thField → 5/6), error, disabled, shadow and hint. Each cell is
// an <input maxlength=1>; the focused cell renders the Figma "Active" visual (dark
// border + native blinking caret).
export const otpInputTokens = {
  geometry: {
    cellSize:   52, // Figma OTP cell size-[52px] (square)
    cellRadius: 12, // Radius/sm
    cellBorder: 1,  // Figma cell border width
    cellGap:    8,  // --xs — gap between cells
    rootGap:    10, // Figma root gap — cells row → footer
    footerGap:  6,  // TextField/Content Spacing-Footer
    iconSize:   16, // Button/Icon/Icon Size
  },
  cell: {
    bg:           '#ffffff',                  // Neutrals/Surface/Clear
    border:       '#e1e1e1',                  // Neutrals/Border/Default
    activeBorder: '#070707',                  // Neutrals/Content/Inverse — focused ("Active") cell
    errorBorder:  '#ec0d33',                  // Error/Content/Default
    disabledBg:   '#f2f2f2',                  // Neutrals/Surface/Disabled (border removed)
    shadowXs:     '0 1px 2px rgba(0,0,0,0.04)', // TextField Effects/xs
    caret:        '#070707',                  // Neutrals/Content/Inverse — blinking caret
  },
  digit: {
    color:         '#2a2a2a',                          // Neutrals/Content/Primary
    errorColor:    '#ec0d33',                          // Error/Content/Default
    fontFamily:    "'Satoshi', system-ui, sans-serif", // TypeScale/Label-md-Bold/Font
    fontSize:      14,                                 // TypeScale/Label-md-Bold/Size
    fontWeight:    700,                                // Label/Medium SemiBold
    lineHeight:    1.4,                                // Figma leading[1.4]
    letterSpacing: '-0.21px',                          // Figma tracking[-0.21px]
  },
  footer: {
    color:      '#6d6d6d', // Neutrals/Content/Secondary
    errorColor: '#ec0d33', // Error/Content/Default
    fontSize:   12,        // TypeScale/Footnote/Size
    fontWeight: 500,       // TypeScale/Footnote/Weight (Medium)
    lineHeight: 1.5,       // Help Text/Footnote line height
  },
} as const;

// ─── Combobox ────────────────────────────────────────────────────────────────
// Sourced from Figma "Combobox [v1]" (node 7178:26537). A labelled Text Input [1.0]
// trigger (48px field) that opens a floating menu of options — each a flag + label +
// selection checkbox (Dropdown Items [1.0]) — with a decorative scrollbar (Scroll
// [1.0]). The Figma "State" axis (Default / Active / Typing / Selected / Item Selected)
// is RUNTIME: it emerges from open + query + selection + active-option, not props.
// Real prop axes: options, label, placeholder, value/defaultValue, defaultOpen,
// scroll, disabled. Composes the existing Checkbox + Scrollbar components.
export const comboboxTokens = {
  geometry: {
    rootGap:        12, // --sm — input block → menu block gap
    headerGap:      4,  // TextField/Space Between Containers
    fieldHeight:    48, // TextField/FixedHeight-Field
    fieldRadius:    12, // TextField/Radius Default
    fieldBorder:    1,  // TextField/Border
    fieldPadLeft:   14, // TextField/Left Padding-Field
    fieldPadRight:  8,  // TextField/Right Padding-Field
    fieldGap:       8,  // TextField/Content Spacing-Field
    iconSize:       18, // TextField/Icon Scale — Flat Arrow Set chevron
    flagSize:       20, // Leading flag glyph size
    menuPadding:    12, // --sm
    menuRadius:     24, // --lg
    menuGap:        4,  // --xxs — gap between items
    itemHeight:     48, // Dropdown Items [1.0] fixed height
    itemRadius:     12, // --sm
    itemPadX:       12, // --sm
    itemGap:        8,  // flag → text → checkbox gap
    checkboxSize:   20, // Checkbox [1.0] outer slot
    maxVisibleRows: 6,  // Figma 332px menu (6 rows)
  },
  color: {
    label:            '#2a2a2a',             // Neutrals/Content/Primary
    placeholder:      '#8f8f8f',             // Neutrals/Content/Muted
    fieldBg:          '#ffffff',             // Neutrals/Surface/Clear
    fieldBorder:      '#e1e1e1',             // Neutrals/Border/Default
    fieldBgActive:    'rgba(7,7,7,0.02)',    // Neutrals/Overlays/Light x3
    fieldBorderActive:'#070707',             // Neutrals/Border/Strong
    menuBg:           '#ffffff',             // Neutrals/Surface/Clear
    menuShadow:       '0 1px 2px rgba(7,7,7,0.06), 0 12px 32px rgba(7,7,7,0.10)', // role-implied popover elevation
    itemBg:           '#ffffff',             // Neutrals/Surface/Clear
    itemHoverBg:      'rgba(7,7,7,0.04)',    // Neutrals/Overlays/Light x2
    itemActiveBg:     'rgba(0,92,248,0.04)', // Brand/Surface/Base @4%
    itemActiveBorder: '#f2f2f2',             // Neutrals/Border/Subtle
    itemActiveLabel:  '#005cf8',             // Brand/Content/Default
    chevron:          '#2a2a2a',             // Neutrals/Content/Primary
    disabledBg:       '#f2f2f2',             // Neutrals/Surface/Disabled
    disabledText:     '#cbcbcb',             // Neutrals/Content/Disabled
  },
  typography: {
    labelSize:      14,        // TypeScale/Label-md-Medium/Size
    labelWeight:    500,       // Label/Medium Medium
    labelTracking:  '-0.21px', // Figma tracking[-0.21px]
    valueSize:      14,        // TypeScale/Label-md-Regular/Size
    valueWeight:    400,       // Label/Medium Regular
    valueTracking:  '-0.154px',// Figma tracking[-0.154px]
    lineHeight:     1.4,       // Figma leading[1.4]
    fontFamily:     "'Satoshi', system-ui, sans-serif",
  },
} as const;

// ─── Combobox V2 ─────────────────────────────────────────────────────────────
// Sourced from Figma "Combobox [v2]" (node 7179:49721). A MULTI-select combobox:
// a labelled trigger field renders selected options as removable Tag chips (flat
// Tag [1.0] when Shadow=No, raised Skeuomorphic Tag when Shadow=Yes) plus an
// overflow "…" + dark count badge + clear-all ×. Opening reveals one unified
// bordered panel: a Search field (focused = Border/Strong + Light-x3 wash + caret)
// over a checkbox listbox (Checkbox Label [1.0]) split by a Section Divider.
// State (Empty/Filled) + Interaction (Default/Opened/Search) are RUNTIME (selection
// + open + search-focus); only Shadow is a real prop. Mirrors combobox-v2.json.
export const comboboxV2Tokens = {
  geometry: {
    fieldHeight:        48,  // TextField/FixedHeight-Field
    fieldRadius:        12,  // --sm
    rootBorder:         1,   // TextField/Border
    rootPad:            0.5, // Figma p-[0.5px] hairline inset
    fieldPadLeft:       14,  // TextField/Left Padding-Field
    fieldPadInnerRight: 12,  // TextField/Inner Padding for Drop downs
    leftPadRight:       15,  // left container pr (14 + .5 border absorb)
    separatorBorder:    1,   // Neutrals/Border/Default right divider before chevron
    chevronWidth:       28,
    chevronIcon:        20,  // 🔽 Down / 🔼 Up glyph
    fieldTagGapFlat:    8,   // --xs (flat tags row gap)
    fieldTagGapSkeuo:   6,   // skeuo tags row gap
    tagRadiusFlat:      6,
    tagRadiusSkeuo:     8,   // --xs-8
    tagPadXFlat:        8,   // --xs
    tagPadXSkeuo:       6,
    tagPadY:            4,
    tagInnerGapFlat:    2,   // label → × gap (flat)
    tagInnerGapSkeuo:   8,   // label → × gap (skeuo, content-spacing)
    tagDismissFlat:     12,  // Cancel/X size (flat)
    tagDismissSkeuo:    14,  // cancel-01 size (skeuo)
    countSize:          26,
    countRadius:        6,
    clearSize:          24,
    clearIcon:          16,  // cancel-01 clear-all glyph
    searchHeight:       48,
    searchPadLeft:      14,  // TextField/Left Padding-Field
    searchPadRight:     8,   // TextField/Right Padding-Field
    searchIcon:         18,  // search magnifier
    searchRadiusFocused:10,  // focused Search box radius (rounded inherit)
    menuPad:            12,  // --sm
    menuGap:            16,  // --md (between rows + divider)
    optionGap:          8,   // --xs (checkbox → label)
    checkboxSize:       20,  // Checkbox [1.0] slot
    checkboxRadius:     4,   // --xs
  },
  color: {
    rootBorder:              '#f2f2f2',          // Neutrals/Border/Subtle
    fieldBg:                 '#ffffff',          // Neutrals/Surface/Clear
    separator:               '#e1e1e1',          // Neutrals/Border/Default
    placeholder:             '#8f8f8f',          // Neutrals/Content/Muted
    chevron:                 '#2a2a2a',          // Neutrals/Content/Primary
    tagBgFlat:               '#ffffff',          // Neutrals/Surface/Clear
    tagBorderFlat:           '#f2f2f2',          // Neutrals/Border/Subtle
    tagLabel:                '#6d6d6d',          // Neutrals/Content/Secondary
    tagDismiss:              '#6d6d6d',          // Neutrals/Content/Secondary
    clearIcon:               '#2a2a2a',          // Neutrals/Content/Primary
    countBg:                 '#2a2a2a',          // Neutrals/Surface/Dark
    countText:               '#ffffff',          // Neutrals/Content/On-solid
    countBorderSkeuo:        '#070707',          // Neutrals/Border/Strong
    searchText:              '#8f8f8f',          // Neutrals/Content/Muted
    searchIcon:              '#8f8f8f',          // Neutrals/Content/Muted
    searchIconFocused:       '#2a2a2a',          // Neutrals/Content/Primary
    searchBgFocused:         'rgba(7,7,7,0.02)', // Neutrals/Overlays/Light x3
    searchBorderFocused:     '#070707',          // Neutrals/Border/Strong
    optionLabel:             '#2a2a2a',          // Neutrals/Content/Primary
    checkboxCheckedBg:       '#005cf8',          // Brand/Primary/Default
    checkboxUncheckedBg:     '#ffffff',          // Neutrals/Surface/Clear
    checkboxUncheckedBorder: '#e1e1e1',          // Neutrals/Border/Default
    checkboxTick:            '#ffffff',          // Neutrals/Content/On-solid
    divider:                 '#f2f2f2',          // Neutrals/Border/Subtle (Section Divider)
    disabledBg:              '#f2f2f2',          // Neutrals/Surface/Disabled
    disabledText:            '#cbcbcb',          // Neutrals/Content/Disabled
  },
  shadow: {
    field:              '0 1px 2px rgba(0,0,0,0.04)', // TextField Effects/xs
    tagSkeuoDrops:      '0 -4px 12px rgba(7,7,7,0.02), 0 -2px 6px rgba(7,7,7,0.02), 0 1px 1px rgba(7,7,7,0.03), 0 1.5px 3px rgba(7,7,7,0.04), 0 0 0 1px #f2f2f2', // Skeuomorphic Tag
    tagSkeuoHighlight:  'inset -2px 2px 4px rgba(255,255,255,0.32), inset -1px 1px 2px rgba(255,255,255,0.12), inset 2px -2px 4px rgba(255,255,255,0.24), inset 1px -1px 2px rgba(255,255,255,0.12)',
    countSkeuoDrops:    '0 16px 8px rgba(7,7,7,0.02), 0 12px 6px rgba(7,7,7,0.04), 0 4px 4px rgba(7,7,7,0.06), 0 1.5px 3px rgba(7,7,7,0.08), 0 0 0 1.5px #070707', // Skeuomorphic Button Effects/Neutral
    countSkeuoHighlight:'inset 0 1px 2px rgba(255,255,255,0.12)',
  },
  typography: {
    tagLabelSize:        12,        // TypeScale/Label-sm-Medium/Size
    tagLabelWeight:      500,       // Label/Small Medium
    tagLineHeight:       1.5,
    countSize:           12,
    optionLabelSize:     14,        // TypeScale/Label-md-Medium/Size
    optionLabelWeight:   500,       // Label/Medium Medium
    optionTracking:      '-0.21px',
    placeholderSize:     14,        // TypeScale/Label-md-Regular/Size
    placeholderTracking: '-0.154px',
    lineHeight:          1.4,
    fontFamily:          "'Satoshi', system-ui, sans-serif",
  },
} as const;

// ── Combobox [v3] — Figma node 7184:19805 ───────────────────────────────────
// A multi-select combobox: a Field Header Label, a subtle-grey rounded container
// (radius 16) holding the trigger field (selected options as brand-blue Tag chips,
// flat OR skeuomorphic per Shadow, + overflow "…" + brand count badge + a Flat
// Arrow chevron), a white pill Search field (radius 256), and a two-column
// Checkbox Label [1.0] listbox; with an optional Footer Hint row. State
// (Empty/Filled) + Interaction (Default/Opened/Search) are RUNTIME (selection +
// open + search-focus); Shadow + footerContent are props. Mirrors combobox-v3.json.
export const comboboxV3Tokens = {
  geometry: {
    rootGap:         8,   // --xs (header ↔ container ↔ footer)
    headerGap:       4,   // TextField/Content Spacing-Header
    containerRadius: 16,  // --md
    containerBorder: 1,   // TextField/Border
    containerPad:    16,  // --md
    sectionGap:      16,  // --md (contents ↔ search ↔ menu)
    fieldsGap:       8,   // --xs (tags row gap)
    chevronIcon:     18,  // Flat Arrow Set
    tagRadius:       8,   // --xs-8
    tagBorder:       1,   // Brand/Border/Default
    tagPadXFlat:     8,   // --xs
    tagPadXSkeuo:    6,
    tagPadY:         4,
    tagGapFlat:      2,   // label → × gap (flat)
    tagGapSkeuo:     4,   // icon → label → × gap (skeuo, content-spacing)
    tagIcon:         14,  // skeuo leading glyph
    tagDismissFlat:  12,  // Cancel/X size (flat)
    tagDismissSkeuo: 14,  // cancel-01 size (skeuo)
    countSize:       26,
    countRadius:     8,   // --xs-8
    searchHeight:    48,  // TextField/FixedHeight-Field
    searchRadius:    256, // TextField/Radius Pill
    searchBorder:    1,
    searchPadX:      18,  // TextField/Pill Padding
    searchPadY:      8,   // TextField/Right Padding-Field
    searchGap:       8,   // TextField/Content Spacing-Field
    searchIcon:      18,  // TextField/Icon Scale
    menuPadX:        12,  // --sm
    menuGap:         16,  // --md (between options)
    optionWidth:     159, // Checkbox Label column width (→ 2 columns)
    optionGap:       8,   // --xs (checkbox → label)
    checkboxSize:    20,  // Checkbox [1.0] slot
    checkboxRadius:  4,   // --xs
    footerGap:       6,   // TextField/Content Spacing-Footer
    footerIcon:      16,
  },
  color: {
    headerLabel:             '#2a2a2a', // Neutrals/Content/Primary
    containerBg:             '#f2f2f2', // Neutrals/Surface/Subtle
    containerBorder:         '#e1e1e1', // Neutrals/Border/Default
    placeholder:             '#8f8f8f', // Neutrals/Content/Muted
    chevron:                 '#2a2a2a', // Neutrals/Content/Primary
    tagBg:                   '#005cf8', // Brand/Surface/Base
    tagBorder:               '#005cf8', // Brand/Border/Default
    tagLabel:                '#ffffff', // Brand/Content/On-solid
    tagDismiss:              '#ffffff', // Brand/Content/On-solid
    tagIcon:                 '#ffffff', // Brand/Content/On-solid
    countBg:                 '#005cf8', // Brand/Surface/Base
    countText:               '#ffffff', // Brand/Content/On-solid
    ellipsis:                '#6d6d6d', // Neutrals/Content/Secondary
    searchBg:                '#ffffff', // Neutrals/Surface/Clear
    searchBorder:            '#e1e1e1', // Neutrals/Border/Default
    searchText:              '#2a2a2a', // Neutrals/Content/Primary (typed)
    searchPlaceholder:       '#8f8f8f', // Neutrals/Content/Muted
    searchIcon:              '#2a2a2a', // Neutrals/Content/Primary
    optionLabel:             '#2a2a2a', // Neutrals/Content/Primary
    checkboxCheckedBg:       '#005cf8', // Brand/Primary/Default
    checkboxUncheckedBg:     '#ffffff', // Neutrals/Surface/Clear
    checkboxUncheckedBorder: '#e1e1e1', // Neutrals/Border/Default
    checkboxTick:            '#ffffff', // Neutrals/Content/On-solid
    footerText:              '#6d6d6d', // Neutrals/Content/Secondary
    footerIcon:              '#6d6d6d', // Neutrals/Content/Secondary
    disabledText:            '#cbcbcb', // Neutrals/Content/Disabled (role-implied)
    focusRing:               '#87b3ff', // Brand/Secondary/Focused (role-implied)
  },
  shadow: {
    container: '0 2px 4px rgba(7,7,7,0.06)',   // Normal Shadows/Subtle
    search:    '0 1px 2px rgba(0,0,0,0.04)',   // TextField Effects/xs
    // Skeuomorphic Button Effects/Brand - Default (drops + brand ring + inner highlight)
    tagSkeuo:
      '0 16px 8px rgba(7,7,7,0.02), 0 12px 6px rgba(7,7,7,0.04), 0 4px 4px rgba(7,7,7,0.06), 0 1.5px 3px rgba(7,7,7,0.08), 0 0 0 0.8px #005cf8, inset 0 1px 2px rgba(255,255,255,0.12)',
  },
  typography: {
    headerSize:          14,        // TypeScale/Label-md-Medium/Size
    headerWeight:        500,       // Label/Medium Medium
    headerTracking:      '-0.21px',
    placeholderSize:     14,        // TypeScale/Label-md-Regular/Size
    placeholderWeight:   400,       // Label/Medium Regular
    placeholderTracking: '-0.154px',
    tagLabelSize:        12,        // TypeScale/Label-sm-Medium/Size
    tagLabelWeight:      500,       // Label/Small Medium
    tagLineHeight:       1.5,
    countSize:           12,
    ellipsisSize:        12,        // TypeScale/Label-sm-Semi-Bold/Size
    ellipsisWeight:      700,       // Label/Small SemiBold
    searchSize:          14,        // TypeScale/Label-md-Medium/Size
    searchWeight:        500,
    searchTracking:      '-0.21px',
    optionLabelSize:     14,        // TypeScale/Label-md-Medium/Size
    optionLabelWeight:   500,       // Label/Medium Medium
    optionTracking:      '-0.21px',
    footerSize:          12,        // TypeScale/Footnote/Size
    footerWeight:        500,
    lineHeight:          1.4,
    fontFamily:          "'Satoshi', system-ui, sans-serif",
  },
} as const;

// ─── Auto Complete Item ───────────────────────────────────────────────────────
// Figma "Auto Complete Items [1.0]" (node 7184:31365) — a typeahead suggestion
// row: a leading map-pin glyph + an inline label whose matched (priority)
// segment is brand-highlighted while the rest is muted.

export const autoCompleteItemTokens = {
  geometry: {
    /** Figma — reference suggestion width; the item stretches to 100% of its listbox. */
    width:             326,
    /** Figma — fixed outer height when Pill=No (content centred, overflow clipped). */
    height:            44,
    /** Figma --sm — corner radius (Pill=No). */
    radius:            12,
    /** Figma --full — full radius when Pill=Yes. */
    radiusPill:        999,
    /** Figma --sm — block padding (Pill=No). */
    paddingBlock:      12,
    /** Figma --sm — inline padding (Pill=No). */
    paddingInline:     12,
    /** Figma --md — block padding (Pill=Yes; height grows to 56px). */
    paddingBlockPill:  16,
    /** Figma --md-20 — inline padding (Pill=Yes). */
    paddingInlinePill: 20,
    /** Figma --sm — gap between the leading icon and the text. */
    gap:               12,
    /** Figma --xxs — gap between the inline label segments. */
    gapText:           4,
    /** Figma — 1px stroke (always on for Grey Outline; added on Focused for Grey Fill). */
    borderWidth:       1,
    /** Figma Button/Icon/Icon Size — leading glyph slot. */
    iconSize:          24,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — Default / Focused surface. */
    surfaceDefault: '#ffffff',
    /** Figma Neutrals/Overlays/Light x2 — Hover surface overlay. */
    surfaceHover:   'rgba(7, 7, 7, 0.04)',
    /** Figma Neutrals/Overlays/Soft — Clicked/Pressed surface overlay. */
    surfacePressed: 'rgba(7, 7, 7, 0.08)',
    /** Figma Neutrals/Border/Subtle — Grey Outline stroke (Default / Hover / Pressed). */
    borderOutline:  '#f2f2f2',
    /** Figma Brand/Border/Focused — Focused stroke + focus-visible ring colour. */
    borderFocused:  '#87b3ff',
    /** Figma Brand/Content/Default — the highlighted (priority) label segment. */
    labelActive:    '#005cf8',
    /** Figma Neutrals/Content/Muted — the non-priority label segments. */
    labelMuted:     '#8f8f8f',
    /** Figma Neutrals/Content/Muted — leading icon glyph. */
    icon:           '#8f8f8f',
  },
  typography: {
    fontFamily:    "'Satoshi', system-ui, sans-serif", // TypeScale/Label-md-Medium/Font
    labelSize:     14,        // TypeScale/Label-md-Medium/Size
    labelWeight:   500,       // Label/Medium Medium
    labelTracking: '-0.21px', // -1.5%
    lineHeight:    1.4,       // Label/Medium Medium lineHeight
  },
} as const;

/**
 * Combobox Blocks — Figma 'Combobox Blocks' (node 8576:13893). Two showcase blocks
 * (Audience Builder / Share & Permissions) that frame the Combobox [v1/v2/v3] fields
 * inside card chrome: List Item header, badges, a segmented stats/progress bar, a
 * grouped toggle, a people-with-access list, role dropdowns and a drawer footer.
 * Block-specific chrome only — the embedded fields/buttons carry their own tokens.
 */
export const comboboxBlocksTokens = {
  geometry: {
    cardRadius:        24,  // --lg — outer card corner radius
    headerPadX:        24,  // --lg — List Item header inline padding
    headerPadY:        16,  // --md — List Item header block padding
    headerGap:         16,  // header gap (icon → text)
    headerIconSize:    52,  // header circular icon container
    headerIconInset:   11,  // header icon container padding
    headerGlyphSize:   24,  // header bell / link glyph
    bodyPad:           24,  // --lg — content area padding
    bodyGap:           16,  // --md — content gap (Audience Builder)
    bodyGapLg:         24,  // --lg — content gap (Share & Permissions)
    bodyWidth:         736, // content area fixed width
    statsRadius:       24,  // --lg — stats card radius
    statsPad:          24,  // --lg — stats card padding
    statsGap:          16,  // stats card vertical gap
    segmentWidth:      12,  // progress segment width
    segmentHeight:     36,  // progress segment height
    segmentGap:        4,   // progress segment gap (→ 16px pitch)
    segmentRadius:     4,   // --xs — progress segment radius
    badgeHeight:       32,  // LIVE / percent badge height
    badgePadWithIcon:  6,   // badge left padding with leading dot
    badgePad:          12,  // badge inline padding
    ownerBadgeHeight:  24,  // Owner badge height
    ownerBadgePadX:    10,  // Owner badge inline padding
    footerHeight:      68,  // Drawer Footer height
    footerPad:         20,  // Drawer Footer padding
    footerGapLg:       48,  // --xxl — Share footer gap
    actionsGap:        12,  // footer action gap
    personGap:         16,  // people row gap
    personAvatarSize:  48,  // people row avatar size
    rolePillWidth:     131, // role dropdown pill width
    rolePillHeight:    44,  // role dropdown pill height
    rolePillRadius:    256, // --pill — role pill radius
    rolePillPadX:      17,  // --md — role pill inline padding
    rolePillPadY:      7,   // role pill block padding
    rolePillIcon:      18,  // role pill chevron size
    coworkerRadius:    16,  // --md — coworker (v3) field radius
    coworkerPad:       9,   // --xs — coworker field padding
    coworkerTagRadius: 8,   // --xs — coworker tag radius
    coworkerTagAvatar: 14,  // coworker tag avatar size
    coworkerTagGap:    6,   // coworker tag content gap
    coworkerTagPadX:   6,   // coworker tag inline padding
    coworkerTagPadY:   4,   // coworker tag block padding
    linkPanelRadius:   24,  // --lg — Anyone-with-link panel radius
  },
  color: {
    cardBg:        '#ffffff',          // Neutrals/Surface/Clear
    cardBorder:    '#f2f2f2',          // Neutrals/Border/Subtle — card + dividers
    headerBg:      '#fcfcfc',          // Neutrals/Surface/Default — Audience header
    headerBgDark:  '#2a2a2a',          // Neutrals/Surface/Dark — Share header
    title:         '#2a2a2a',          // Neutrals/Content/Primary
    titleOnDark:   '#ffffff',          // Neutrals/Content/On-Solid
    subtitle:      '#6d6d6d',          // Neutrals/Content/Secondary
    muted:         '#8f8f8f',          // Neutrals/Content/Muted
    iconCircleBg:  '#ffffff',          // Neutrals/Surface/Clear — icon circle
    glyph:         '#2a2a2a',          // Neutrals/Content/Primary — header glyph
    liveBg:        '#cbfac2',          // Success/Surface/Subtle
    liveBorder:    '#56ee3d',          // Success/Border/Subtle
    liveContent:   '#229a14',          // Success/Content/Default
    percentBg:     '#f2f2f2',          // Neutrals/Surface/Subtle
    segmentFill:   '#005cf8',          // Brand/Surface/Base
    segmentEmpty:  'rgba(7, 7, 7, 0.08)', // Neutrals/Overlays/Soft
    toggleTrackBg: 'rgba(7, 7, 7, 0.04)', // Neutrals/Overlays/Light x2
    ownerBg:       'rgba(7, 7, 7, 0.08)', // Neutrals/Overlays/Soft
    ownerBorder:   '#cbcbcb',          // Neutrals/Border/Soft
    panelBg:       '#f2f2f2',          // Neutrals/Surface/Subtle
    fieldBorder:   '#e1e1e1',          // Neutrals/Border/Default
    tagBg:         '#ffffff',          // Neutrals/Surface/Clear — coworker tag
    tagBorder:     '#f2f2f2',          // Neutrals/Border/Subtle — coworker tag ring
    tagInk:        '#6d6d6d',          // Neutrals/Content/Secondary — coworker tag name
  },
  shadow: {
    card:        '0 1px 2px rgba(0, 0, 0, 0.03)', // grouped toggle / soft chrome
    coworkerTag: '0px -4px 12px 0px rgba(7,7,7,0.02), 0px -2px 6px 0px rgba(7,7,7,0.02), 0px 1px 1px 0px rgba(7,7,7,0.03), 0px 1.5px 3px 0px rgba(7,7,7,0.04), 0px 0px 0px 1px #f2f2f2', // Skeuomorphic Tag
  },
  typography: {
    titleSize:       18,        // TypeScale/H5/Size
    titleWeight:     500,       // Heading/H5 weight
    subtitleSize:    14,        // TypeScale/Body-sm/Size
    bigNumberSize:   42,        // TypeScale/Label-l-Medium/Size
    bigNumberWeight: 900,       // Satoshi Black
    bigNumberTrack:  '-0.42px', // big number tracking
    descSize:        16,        // TypeScale/Label-l-Medium/Size — description row
    badgeSize:       14,        // badge font size
    badgeTrack:      '0.28px',  // badge tracking
    nameSize:        14,        // TypeScale/Label-md-Medium/Size — person name
    smallSize:       12,        // TypeScale/Label-sm/Size — (You) / role / tag / percent
    fontFamily:      "'Satoshi', system-ui, sans-serif",
    lineHeight:      1.4,
  },
} as const;

/**
 * Activity Feed Item — Figma 'Basic Activity Feed Items [1.0]' (node 5064:28470).
 * A feed row: avatar + (title + meta row) + an optional more-action kebab. Four
 * Type variants extend the body — Basic (no extension), Button (two action
 * buttons), File (a bordered file chip), Message (a chat bubble). Two states
 * (Default / Hover surface). Composes Avatar + Icon.
 */
export const activityFeedItemTokens = {
  geometry: {
    width:               524,   // reference width; item stretches to 100%
    radius:              12,    // --sm — outer corner radius
    padding:             12,    // --sm — outer padding
    gap:                 16,    // avatar / content / actions gap
    avatarSize:          40,    // Avatar [1.0] size 40 (md)
    contentGapButton:    16,    // text → buttons (Type=Button)
    contentGapMedia:     12,    // --sm — text → file/message
    textGap:             4,     // --xs — title → meta row
    metaGap:             4,     // --xs — time / separator / description group
    metaIconGap:         6,     // meta icon → description text
    metaIconSize:        16,    // optional meta (logo) icon slot
    separatorWidth:      8,     // centred bullet separator width
    kebabSize:           28,    // Button/Scale-Tetiary/Fixed Height Icon Only
    kebabRadius:         12,    // Button/Radius/Radius-Box
    kebabIconSize:       20,    // Button/Icon/Icon Size — dots glyph
    actionsPadding:      8,     // padding around more-action button
    buttonGap:           10,    // gap between the two action buttons
    buttonHeight:        40,    // Button/Scale-Primary+Secondary/Fixed Height
    buttonRadius:        8,     // --radius-8 — action button radius
    buttonPaddingInline: 16,    // Button/Scale-Primary+Secondary/H-Padding
    buttonContentGap:    4,     // Button/Scale-Primary+Secondary/Content Spacing
    chipRadius:          8,     // --radius-8 — file chip radius
    chipPadding:         8,     // file chip padding
    chipGap:             4,     // --xs — file chip icon → text
    chipIconSize:        20,    // file chip attachment icon
    chipTextGap:         2,     // file name → file size
    bubblePaddingInline: 12,    // --sm — message bubble inline padding
    bubblePaddingBlock:  8,     // message bubble block padding
    bubbleRadiusLarge:   12,    // --sm — bubble bottom-left + top-right corners
    bubbleRadiusSmall:   4,     // --xs — bubble top-left + bottom-right corners
    borderWidth:         1,     // 1px stroke (chip / bubble / secondary button)
  },
  color: {
    surface:             '#ffffff',            // Neutrals/Surface/Clear — Default surface
    surfaceHover:        'rgba(7, 7, 7, 0.04)', // Neutrals/Overlays/Light x2 — Hover surface
    border:              '#e1e1e1',            // Neutrals/Border/Default — chip/bubble/secondary stroke
    title:               '#2a2a2a',            // Neutrals/Content/Primary — title/file name/message
    meta:                '#8f8f8f',            // Neutrals/Content/Muted — time/separator/file size
    description:         '#6d6d6d',            // Neutrals/Content/Secondary — description / kebab glyph
    fileIcon:            '#2a2a2a',            // Neutrals/Content/Primary — file chip icon
    buttonSecondaryBg:   '#ffffff',            // Neutrals/Surface/Clear — secondary button surface
    buttonSecondaryText: '#6d6d6d',            // Neutrals/Content/Secondary — secondary button label
    buttonPrimaryBg:     '#005cf8',            // Brand/Primary/Default — primary button surface + ring
    buttonPrimaryText:   '#ffffff',            // Brand/Primary/Content — primary button label
    kebabHover:          'rgba(7, 7, 7, 0.06)', // tertiary neutral hover — kebab hover surface
  },
  shadow: {
    soft:            '0 8px 10px rgba(7, 7, 7, 0.12)', // Normal Shadows/Soft — file chip + message bubble
    buttonSecondary: '0 0 0 1px #e1e1e1',              // Skeuomorphic Button Effects/Neutral - Secondary - Default
    buttonPrimary:
      'inset 0 1px 2px rgba(255, 255, 255, 0.12), 0 0 0 1px #005cf8, 0 1.5px 3px rgba(7, 7, 7, 0.08), 0 4px 4px rgba(7, 7, 7, 0.06), 0 12px 6px rgba(7, 7, 7, 0.04), 0 16px 8px rgba(7, 7, 7, 0.02)', // Skeuomorphic Button Effects/Brand - Default
  },
  typography: {
    fontFamily:        "'Satoshi', system-ui, sans-serif", // Font Family/Primary
    titleSize:         14,        // TypeScale/Label-md-Medium/Size — title / file name
    titleWeight:       500,       // Label/Medium Medium
    titleTracking:     '-0.21px', // -1.5%
    timeSize:          12,        // TypeScale/Label-sm-Regular/Size — timestamp
    timeWeight:        400,       // Label/Small Regular
    separatorWeight:   700,       // Label/Medium SemiBold — bullet separator
    descriptionSize:   12,        // TypeScale/Label-sm-Medium/Size — description / file size
    descriptionWeight: 500,       // Label/Small Medium
    messageSize:       14,        // TypeScale/Body-sm/Size — message bubble
    messageWeight:     400,       // Body/Small
    messageTracking:   '-0.084px', // -0.6%
    buttonSize:        12,        // Button/Typography/Font Size — action button label
    buttonWeight:      600,       // Font Weight/SemiBold
    lineHeightTight:   1.4,       // Label/Medium lineHeight — title / file name / message
    lineHeightLoose:   1.5,       // Label/Small lineHeight — timestamp / description / button
  },
} as const;

/**
 * Thread Activity Feed Item — Figma 'Thread Based Activity Feed [1.0]'
 * (node 5064:29831). A threaded feed row: avatar + heading + a Type-driven body
 * + optional Reply / Action 2 link buttons. Six Type variants — Notification
 * (icon avatar + rich label, no footer), Link Notification (name + detail +
 * channel + external-link button), Tagging (message + @mention chip), Message
 * (description), Message Reactions (description + Tag2 reaction chips), File
 * Attached (description + UploadedFile cards). Two states (Default / Hover).
 * Composes Avatar + Icon + Tag2 + LinkButton + UploadedFile.
 */
export const threadActivityFeedItemTokens = {
  geometry: {
    width:                659,     // reference width; item stretches to 100%
    radius:               12,      // --sm — outer corner radius
    padding:              8,       // --xs — outer padding
    gap:                  16,      // --md — avatar / content gap
    avatarSize:           32,      // Avatar [1.0] size 32 (sm)
    notificationIconSize: 20,      // user-activities glyph in notification disc
    contentGap:           4,       // --xxs — heading / body / footer rows
    headingGap:           4,       // --xxs — name / dot / time (or detail / channel)
    bodyGap:              12,      // --sm — description → reactions / files
    messageGap:           6,       // tagging message → @mention chip
    separatorWidth:       8,       // centred bullet separator width
    footerGap:            4,       // --xxs — Reply → Action 2
    reactionsGap:         8,       // --xs — between reaction chips
    filesGap:             12,      // --sm — between file cards
    fileMinWidth:         291.5,   // min width of each file card before wrapping
    mentionRadius:        4,       // --xs — @mention chip radius
    mentionPaddingInline: 4,       // --xxs — @mention chip inline padding
    mentionPaddingBlock:  2,       // @mention chip block padding
    linkButtonSize:       28,      // Button/Scale-Tetiary/Fixed Height Icon Only
    linkButtonRadius:     4,       // --xs — external-link button radius
    linkButtonIconSize:   16,      // arrow-up-right glyph
    borderWidth:          1,       // --border-md — avatar / external-link stroke
  },
  color: {
    surface:          'transparent',          // Default surface (feed bg shows through)
    surfaceHover:     'rgba(7, 7, 7, 0.04)',  // Neutrals/Overlays/Light x2 — Hover surface
    avatarDisc:       '#cedfff',              // Brand/Surface/Clear — notification avatar disc
    notificationIcon: '#005cf8',              // Brand/Content/Default — notification glyph
    name:             '#2a2a2a',              // Neutrals/Content/Primary — user name + channel
    detail:           '#6d6d6d',              // Neutrals/Content/Secondary — detail / message / description
    meta:             '#8f8f8f',              // Neutrals/Content/Muted — separator dot + timestamp
    border:           '#e1e1e1',              // Neutrals/Border/Default — external-link button stroke
    borderSubtle:     '#f2f2f2',              // Neutrals/Border/Subtle — external-link inner stroke
    mentionBg:        '#cedfff',              // Brand/Surface/Clear — @mention chip background
    mentionText:      '#005cf8',              // Brand/Content/Default — @mention chip text
    linkButtonIcon:   '#2a2a2a',              // Neutrals/Content/Primary — external-link arrow glyph
  },
  typography: {
    fontFamily:       "'Satoshi', system-ui, sans-serif", // Font Family/Primary
    nameSize:         14,        // TypeScale/Label-md/Size — name / detail / channel / notification
    nameWeightMedium: 500,       // Label/Medium Medium — name (media) / detail / channel
    nameWeightBold:   700,       // Label/Medium SemiBold — link-notification name / notification bold
    nameTracking:     '-0.21px', // -1.5%
    timeSize:         12,        // TypeScale/Label-sm-Regular/Size — timestamp
    timeWeight:       400,       // Label/Small Regular
    bodySize:         12,        // TypeScale/Label-sm-Medium/Size — description / message / mention
    bodyWeight:       500,       // Label/Small Medium
    mentionWeight:    700,       // Label/Small Semi-Bold — the @handle
    lineHeightTight:  1.4,       // Label/Medium lineHeight — heading row
    lineHeightLoose:  1.5,       // Label/Small lineHeight — timestamp / description / mention
  },
} as const;

/**
 * Thread Activity Feed Item V2 — Figma 'Thread Based Activity Feed [2.0]'
 * (node 5113:11704). A threaded feed entry whose body is driven by a Type axis
 * with an Active (expanded) state:
 *  • Slack Ui     → Slack brand-logo + time rail, a header (name + detail +
 *                   channel + external-link button), a forwarded-message box and
 *                   an "Add to Library" button.
 *  • Upload       → item card + uploaded-file cards + a "N Replies · M Unread
 *                   Replies" expander (avatar group + chevron).
 *  • Code Preview → item card + a syntax-highlighted code snippet + the expander.
 * Active=Yes flips the chevron up and appends an indented nested reply joined by
 * a curved thread connector. Composes Avatar + UploadedFile + inlined Slack-logo
 * / chat SVGs (multicolour brand marks that cannot live in the Icon registry).
 */
export const threadActivityFeedItemV2Tokens = {
  geometry: {
    width:                  749,   // reference width; feed stretches to 100%
    rootGap:                12,    // --sm — item / message field / nested reply
    rootPaddingBottom:      16,    // --md — column-layout bottom padding
    itemRadius:             12,    // --sm — item-card radius
    itemPadding:            8,     // --xs — item-card padding
    itemGap:                16,    // --md — avatar → text
    avatarSize:             32,    // Avatar [1.0] size 32 (sm)
    contentGap:             4,     // --xxs — heading / body / footer rows
    infoGap:                8,     // --xs — Slack logo → time
    logoSize:               32,    // Slack logo disc
    logoGlyphSize:          24,    // Slack logo glyph
    slackTime:              16,    // Label-l-Medium — Slack rail time
    messageFieldPadLeft:    20,    // connector gutter
    connectorWidth:         2,     // --lg — Slack connector stroke (1 for Upload / Code)
    connectorRadius:        16,    // --md — connector corner radius
    forwardedRadius:        16,    // TextField/Radius Default
    forwardedHeight:        120,   // forwarded-message box height
    forwardedPadInlineStart: 19,   // TextField/Left Padding-Field
    forwardedPadInlineEnd:  13,    // TextField/Right Padding-Field
    externalLinkSize:       28,    // external-link button box
    externalLinkRadius:     4,     // --xs
    skeuoRadius:            8,      // Button/Radius/Radius-Box
    skeuoHeight:            40,     // Button fixed height — Add to Library
    filesGap:               12,    // --sm — between / below file cards
    repliesGap:             12,    // --sm — replies group / labels / chevron
    repliesPadY:            8,     // --xs — replies expander padding
    avatarOverlap:          12,    // replies-group avatar overlap
    chevronButtonSize:      28,    // replies chevron button box
    codeRadius:             10,    // code snippet radius
    codeHeaderHeight:       48,    // code header height
    codeBodyPad:            20,    // --md-20 — code body padding
    codeLineNumWidth:       14,    // code gutter width
    nestedPadLeft:          65,    // nested-reply indent
  },
  color: {
    surface:        'transparent',         // Default item surface
    surfaceHover:   'rgba(7, 7, 7, 0.04)', // Neutrals/Overlays/Light x2
    surfaceClear:   '#ffffff',             // Neutrals/Surface/Clear
    surfaceDefault: '#fcfcfc',             // Neutrals/Surface/Default — code bg
    name:           '#2a2a2a',             // Neutrals/Content/Primary
    detail:         '#6d6d6d',             // Neutrals/Content/Secondary
    meta:           '#8f8f8f',             // Neutrals/Content/Muted
    border:         '#e1e1e1',             // Neutrals/Border/Default
    borderSubtle:   '#f2f2f2',             // Neutrals/Border/Subtle
    brand:          '#005cf8',             // Brand/Content/Default — Reply / connector / keywords
    slackBlue:      '#36c5f0',             // Slack logo — top-left petal
    slackGreen:     '#2eb67d',             // Slack logo — top-right petal
    slackRed:       '#e01e5a',             // Slack logo — bottom-left petal
    slackYellow:    '#ecb22e',             // Slack logo — bottom-right petal
    successContent: '#229a14',             // Success/Content/Default — badge / numbers / line nums
    codeString:     '#ff9000',             // Warning/Content/Subtle — code strings
    codeType:       '#4ec9b0',             // code type identifiers
    codeFunc:       '#dcdcaa',             // code function names
    codeVariable:   '#9cdcfe',             // code variable identifiers / whitespace
  },
  typography: {
    fontFamily:       "'Satoshi', system-ui, sans-serif", // Font Family/Primary
    nameSize:         14,        // Label-md — name / detail / channel / file name
    nameWeightMedium: 500,       // Label/Medium Medium
    nameWeightBold:   700,       // Label/Medium SemiBold — Slack name + dot
    nameTracking:     '-0.21px', // -1.5%
    timeSize:         12,        // Label-sm-Regular — timestamp
    bodySize:         12,        // Label-sm-Medium — description / file footer
    repliesSize:      16,        // Label-l-Medium — replies counts + Slack rail time
    repliesTracking:  '-0.24px', // -1.5%
    codeSize:         14,        // code source text
    codeLineNumSize:  12,        // code gutter line numbers
    lineHeightTight:  1.4,       // Label/Medium lineHeight — headings / code
    lineHeightLoose:  1.5,       // Label/Small lineHeight — timestamp / description / line nums
  },
} as const;

/**
 * Comment Base — Figma "Message Field/Comment Base [1.0]" (node 5086:10107).
 * A nested comment thread: a parent comment (ThreadActivityFeedItem) with an
 * optional, expandable list of reply comments joined by curved thread
 * connectors. Collapsed (Comments?=No) shows a skeuomorphic chat toggle;
 * expanded (Comments?=Yes) reveals the indented reply thread.
 */
export const commentBaseTokens = {
  geometry: {
    width:            683,  // reference content width; thread stretches to 100%
    rootIndent:       65,   // pl-65 — parent connector gutter
    threadGap:        12,   // --sm — parent comment → reply thread
    replyIndent:      50,   // pl-14 + 36px Lists column — reply row indent
    replyGap:         12,   // --sm — between reply rows
    itemGap:          16,   // --md — comment body → trailing toggle
    itemPadding:      8,    // --xs — feed-item / toggle inset
    connectorStroke:  1,    // thread-connector border width
    connectorRadius:  16,   // --md — connector bottom-left corner radius
    connectorLeft:    4,    // left-4 — connector spine offset
    toggleSize:       40,   // chat toggle button box
    toggleRadius:     8,    // Button/Radius/Radius-Box — toggle radius
    toggleRing:       1,    // Effect-Spread — skeuomorphic ring spread
    chatGlyphWidth:   20,   // Button/Icon/Icon Size — chat glyph width
    chatGlyphHeight:  19,   // chat glyph height (viewBox ratio)
  },
  color: {
    connectorStroke:    '#f2f2f2', // Border/Subtle — connector stroke
    toggleSurface:      '#ffffff', // Surface/Clear — toggle face
    toggleSurfaceHover: '#fcfcfc', // Surface/Default — toggle hover face
    toggleRing:         '#e1e1e1', // Border/Default — toggle skeuomorphic ring
    toggleIcon:         '#6d6d6d', // Content/Secondary — toggle glyph
    focusRing:          '#87b3ff', // Brand/Border/Focused — toggle focus ring
  },
} as const;

/**
 * Notification Feed Header Sorting — Figma "Notification Feed Header Sorting [1.0]"
 * (node 5274:1198). A selectable sort tab in a notification feed header:
 * leading home glyph + label + optional red count badge, with a bottom
 * underline that turns brand-blue when Active. Hover/Focused are runtime
 * states; Active and Disabled are persistent. The count badge is hidden
 * while disabled (Figma keeps the disabled+notification width at 60px).
 */
export const notificationFeedHeaderSortingTokens = {
  geometry: {
    height:        32,    // Button/Scale-Tetiary/Fixed Height — fixed row height
    gap:           8,     // --xs — gap between icon, label, badge
    paddingInline: 4,     // --xxs — horizontal inset
    borderWidth:   1.5,   // --md — bottom underline stroke
    iconSize:      14,    // Button/Icon/Icon Size — leading home glyph
    fontSize:      12,    // Button/Typography/Font Size — label
    focusRing:     1,     // focused box-shadow ring spread
    badgeHeight:   20,    // 01/Height — count badge box
    badgePadding:  4,     // 01/Equal Padding — badge horizontal inset
    badgeRadius:   256,   // Pill — full-radius count badge
    badgeFontSize: 10,    // 01/Font Size — badge count
  },
  color: {
    surface:      '#ffffff',     // Surface/Clear — default/focused/active face
    surfaceHover: 'rgba(7,7,7,0.04)', // Overlays/Light x2 — hover face
    textDefault:  '#8f8f8f',     // Content/Muted — default + focused
    textActive:   '#2a2a2a',     // Content/Primary — hover + active
    textDisabled: '#cbcbcb',     // Content/Disabled — disabled
    borderDefault:'#f2f2f2',     // Border/Subtle — default/hover/focused underline
    borderActive: '#005cf8',     // Brand/Border/Default — active underline
    focusRing:    '#87b3ff',     // Brand/Border/Focused — focused ring
    badgeSurface: '#ec0d33',     // Error/Surface/Base — badge fill
    badgeText:    '#ffffff',     // Error/Content/On-solid — badge count
  },
} as const;

/**
 * Notification Feed Item — Figma 'Notifications Feed [1.0]' (node 5274:3685).
 * A notification row with a 6-value Type axis across two layout families:
 *  • Card (basic / button / file / message): rounded 12px surface, a red unread
 *    dot ON the avatar, body extensions (action buttons / file chip / message
 *    bubble), hover flips white → overlay. Mirrors activityFeedItemTokens.
 *  • List (contextBased / social): bottom-divider row with a LEADING red unread
 *    dot; hover turns it into a full-bordered rounded overlay card. `social`
 *    uses a 48px avatar with a chat badge and a trailing 48px thumbnail.
 * Two states (Default / Hover). Composes Avatar + Icon.
 */
export const notificationFeedItemTokens = {
  geometry: {
    width:               524,   // reference width; item stretches to 100%
    radius:              12,    // --sm — card / hovered-list corner radius
    padding:             12,    // --sm — outer padding
    paddingBlockSocial:  16,    // --md — social row block padding (px stays 12)
    gap:                 16,    // leading-group / content / trailing gap
    leadGap:             8,     // --xs-8 — unread dot → avatar (list family)
    leadDotBox:          20,    // Chart Legend Dots Medium box
    leadDotSize:         12,    // leading red unread dot
    statusDotSize:       8,     // card avatar unread badge (white 8 + red 6)
    avatarSize:          40,    // Avatar [1.0] size 40 (md) — card + contextBased
    avatarSizeSocial:    48,    // Avatar [1.0] size 48 (lg) — social
    chatBadgeSize:       16.8,  // social avatar chat-badge disc (white ring + #f2f2f2)
    contentGapButton:    16,    // text → buttons (Type=Button)
    contentGapMedia:     12,    // --sm — text → file/message
    textGap:             4,     // --xs — heading → meta row
    headingGap:          8,     // title → inline description (contextBased)
    metaGap:             4,     // --xs — meta-row item gap
    metaIconGap:         6,     // description wrapper inner gap (card family)
    separatorWidth:      8,     // centred bullet separator width
    kebabSize:           28,    // Button/Scale-Tetiary/Fixed Height Icon Only
    kebabRadius:         12,    // Button/Radius/Radius-Box
    kebabIconSize:       20,    // Button/Icon/Icon Size — dots glyph
    actionsPadding:      8,     // padding around more-action button
    thumbSize:           48,    // social trailing thumbnail
    thumbRadius:         8,     // --xs-8 — thumbnail radius
    buttonGap:           10,    // gap between the two action buttons
    buttonHeight:        40,    // Button/Scale-Primary+Secondary/Fixed Height
    buttonRadius:        8,     // --radius-8 — action button radius
    buttonPaddingInline: 16,    // Button/Scale-Primary+Secondary/H-Padding
    buttonContentGap:    4,     // Button/Scale-Primary+Secondary/Content Spacing
    chipRadius:          8,     // --radius-8 — file chip radius
    chipPadding:         8,     // file chip padding
    chipGap:             4,     // --xs — file chip icon → text
    chipIconSize:        20,    // file chip attachment icon
    chipTextGap:         2,     // file name → file size
    bubblePaddingInline: 12,    // --sm — message bubble inline padding
    bubblePaddingBlock:  8,     // message bubble block padding
    bubbleRadiusLarge:   12,    // --sm — bubble bottom-left + top-right corners
    bubbleRadiusSmall:   4,     // --xs — bubble top-left + bottom-right corners
    borderWidth:         1,     // 1px stroke (divider / chip / bubble / secondary button)
  },
  color: {
    surface:             '#ffffff',            // Neutrals/Surface/Clear — default surface
    surfaceHover:        'rgba(7, 7, 7, 0.04)', // Neutrals/Overlays/Light x2 — hover surface
    borderSubtle:        '#f2f2f2',            // Neutrals/Border/Subtle — list divider / thumbnail / chat disc
    border:              '#e1e1e1',            // Neutrals/Border/Default — chip/bubble/secondary stroke
    unread:              '#ec0d33',            // Error/Surface/Base — unread dot
    title:               '#2a2a2a',            // Neutrals/Content/Primary — title / file name / message
    meta:                '#8f8f8f',            // Neutrals/Content/Muted — time / separator / file size
    description:         '#6d6d6d',            // Neutrals/Content/Secondary — description / kebab / chat glyph
    fileIcon:            '#2a2a2a',            // Neutrals/Content/Primary — file chip icon
    buttonSecondaryBg:   '#ffffff',            // Neutrals/Surface/Clear — secondary button surface
    buttonSecondaryText: '#6d6d6d',            // Neutrals/Content/Secondary — secondary button label
    buttonPrimaryBg:     '#005cf8',            // Brand/Primary/Default — primary button surface + ring
    buttonPrimaryText:   '#ffffff',            // Brand/Primary/Content — primary button label
    kebabHover:          'rgba(7, 7, 7, 0.06)', // tertiary neutral hover — kebab hover surface
  },
  shadow: {
    soft:            '0 8px 10px rgba(7, 7, 7, 0.12)', // Normal Shadows/Soft — file chip + message bubble
    buttonSecondary: '0 0 0 1px #e1e1e1',              // Skeuomorphic Button Effects/Neutral - Secondary - Default
    buttonPrimary:
      'inset 0 1px 2px rgba(255, 255, 255, 0.12), 0 0 0 1px #005cf8, 0 1.5px 3px rgba(7, 7, 7, 0.08), 0 4px 4px rgba(7, 7, 7, 0.06), 0 12px 6px rgba(7, 7, 7, 0.04), 0 16px 8px rgba(7, 7, 7, 0.02)', // Skeuomorphic Button Effects/Brand - Default
  },
  typography: {
    fontFamily:        "'Satoshi', system-ui, sans-serif", // Font Family/Primary
    titleSize:         14,        // TypeScale/Label-md-Medium/Size — title / file name
    titleWeight:       500,       // Label/Medium Medium
    titleTracking:     '-0.21px', // -1.5%
    timeSize:          12,        // TypeScale/Label-sm-Medium/Size — timestamp
    timeWeight:        500,       // Label/Small Medium
    separatorWeight:   700,       // Label/Medium SemiBold — bullet separator
    descriptionSize:   12,        // TypeScale/Label-sm-Medium/Size — description / file size
    descriptionWeight: 500,       // Label/Small Medium
    messageSize:       14,        // TypeScale/Body-sm/Size — message bubble
    messageWeight:     400,       // Body/Small
    messageTracking:   '-0.084px', // -0.6%
    buttonSize:        12,        // Button/Typography/Font Size — action button label
    buttonWeight:      600,       // Font Weight/SemiBold
    lineHeightTight:   1.4,       // Label/Medium lineHeight — title / file name / message
    lineHeightLoose:   1.5,       // Label/Small lineHeight — timestamp / description / button
  },
} as const;

/**
 * Tab Menu Item — Figma 'Tab Menu Horizontal Items [1.0]' (node 5289:9994).
 * A horizontal tab: [dashboard icon 20] + [label + optional count badge] +
 * [flat chevron 16], with an active brand indicator that sits BELOW the row.
 * Figma "State" axis (Default/Hover/Active): Hover is runtime (:hover) on a
 * non-active tab (text Secondary -> Primary); Active is the persistent `active`
 * prop (text -> brand + indicator shown). "Weight" axis (Default/Thick) drives
 * only the indicator: a 2px line (offset 14) vs an 8px top-rounded bar
 * (offset 20, radius 16). The trailing chevron stays Content/Muted across all
 * states; the leading icon tracks the label colour.
 */
export const tabMenuItemTokens = {
  geometry: {
    gap:                  6,    // gap-[6px] — icon / text / arrow gap
    textGap:              4,    // gap-[4px] — label -> count badge
    paddingInline:        8,    // --xs — horizontal inset
    leadingIconSize:      20,   // Button/Icon/Icon Size — dashboard glyph
    iconWeight:           1.5,  // Button/Icon/Icon Weight — leading glyph stroke
    trailingIconSize:     16,   // Flat Arrow Set — trailing chevron box
    fontSize:             14,   // TypeScale/Label-md-Medium/Size — label
    indicatorHeight:      2,    // Weight=Default — thin underline height
    indicatorOffset:      14,   // bottom-[-14px] — thin underline drop
    indicatorThickHeight: 8,    // Weight=Thick — thick bar height
    indicatorThickOffset: 20,   // bottom-[-20px] — thick bar drop
    indicatorThickRadius: 16,   // --md — thick bar top corner radius
    badgeHeight:          20,   // 01/Height — count badge box
    badgePadding:         4,    // 01/Equal Padding — badge horizontal inset
    badgeRadius:          256,  // Pill — full-radius count badge
    badgeFontSize:        10,   // 01/Font Size — badge count
  },
  color: {
    textDefault:  '#6d6d6d',  // Neutrals/Content/Secondary — default label + leading icon
    textHover:    '#2a2a2a',  // Neutrals/Content/Primary — hover label + leading icon
    textActive:   '#005cf8',  // Brand/Content/Default — active label + leading icon
    arrow:        '#8f8f8f',  // Neutrals/Content/Muted — trailing chevron (fixed)
    arrowSurface: '#ffffff',  // Neutrals/Surface/Clear — chevron circle backing
    indicator:    '#005cf8',  // Brand/Surface/Base — active underline / bar
    focusRing:    '#87b3ff',  // Brand/Border/Focused — keyboard focus ring (a11y)
    badgeSurface: '#ec0d33',  // Error/Surface/Base — count badge fill
    badgeText:    '#ffffff',  // Error/Content/On-solid — count badge text
  },
} as const;

/**
 * Icon + Hover Style — Figma "Icon + Hover Style [1.0]" (node 5133:6993).
 * A 20×20 icon button (default glyph = the rounded "home-smile" house) whose colour
 * tracks its state, plus an optional name tooltip on hover. Two axes: Style
 * (Basic/Attribute) and State (Default/Hover/Active/Active+Hover). State drives ONLY
 * the glyph colour — Default = Content/Secondary, Hover = Content/Primary, Active =
 * Content/Inverse, and Active+Hover reverts to Content/Primary (hover wins over active).
 * The "Attribute" style adds a 2X-Small dark Tooltip [1.0] (bottom-center, tail down)
 * floating 4px above the icon; "Basic" has no tooltip. Hover/Active are runtime here
 * (`:hover` + `active` prop), so only Default/Hover are forced via the `state` prop.
 */
export const iconHoverStyleTokens = {
  geometry: {
    size:       20,   // Button/Icon/Icon Size — glyph box (= hit area)
    iconWeight: 1.5,  // Button/Icon/Icon Weight — glyph stroke width
    tooltipGap: 4,    // gap-[4px] — tooltip tail tip -> icon (Attribute)
  },
  color: {
    iconDefault: '#6d6d6d',  // Neutrals/Content/Secondary — Default glyph
    iconHover:   '#2a2a2a',  // Neutrals/Content/Primary — Hover + Active+Hover glyph
    iconActive:  '#070707',  // Neutrals/Content/Inverse — Active glyph
    focusRing:   '#87b3ff',  // Brand/Border/Focused — keyboard focus ring (a11y)
  },
} as const;

/**
 * Tab Menu Vertical Item — Figma "Tab Menu Vertical Items [1.0]" (node 5289:10116).
 * A vertical sidebar/nav item: [dashboard icon 20] + [label (+ optional red count
 * badge)] + [optional trailing arrow in a 20px white circle]. Seven variant axes:
 * Type (Fill/Outline), State (Default/Hover — runtime), Active (Off/On), Fancy Style
 * (No/Yes), Appearance (Grey/Light/Brand), Alignment (Left/Centered), Pill (No/Yes).
 * Fill = rounded-8 card, no border. Outline = square box with a 1.5px left accent rail
 * (pl 16), no radius. The skeuomorphic drop shadow appears when (Active && Brand) OR
 * (Fancy && (Active || Hover)); ring spread is 0.8px (Button/Scale Effect-Spread).
 */
export const tabMenuVerticalItemTokens = {
  geometry: {
    width:                      180,   // w-[180px] — Left fixed width (Centered hugs)
    gap:                        8,     // gap-[8px] — icon / label / badge / arrow
    paddingBlock:               8,     // py-[8px] — vertical inset
    paddingInline:              8,     // p-[8px] — Fill inset (+ Outline right inset)
    paddingInlineStartOutline:  16,    // pl-[16px] — Outline left inset (clears rail)
    radius:                     8,     // --xs-8 — Fill card radius (Outline = 0)
    radiusPill:                 999,   // --full — Pill=Yes radius
    borderWidth:                1.5,   // --md — Outline left accent rail width
    leadingIconSize:            20,    // Button/Icon/Icon Size — dashboard glyph
    iconWeight:                 1.5,   // Button/Icon/Icon Weight — leading stroke
    trailingIconSize:           14,    // Flat Arrow Set — trailing arrow glyph
    arrowCircleSize:            20,    // Arrow — white circle backing the arrow
    fontSize:                   14,    // TypeScale/Label-md-Medium/Size — label
    lineHeight:                 1.4,   // Label/Medium Medium lineHeight
    letterSpacing:              -0.21, // Label/Medium Medium — -1.5% of 14px
    badgeHeight:                20,    // 01/Height — count badge box
    badgePadding:               4,     // 01/Equal Padding — badge horizontal inset
    badgeRadius:                256,   // Pill — full-radius count badge
    badgeFontSize:              10,    // 01/Font Size — badge count
  },
  color: {
    textDefault:          '#6d6d6d',            // Neutrals/Content/Secondary — Off label + icon
    textStrong:           '#2a2a2a',            // Neutrals/Content/Primary — hover + Grey/Light active
    textOnSolid:          '#ffffff',            // Brand/Content/On-solid — on Brand active fill
    surfaceClear:         '#ffffff',            // Neutrals/Surface/Clear — Off + Light active + arrow circle
    surfaceHoverNeutral:  'rgba(7,7,7,0.02)',   // Neutrals/Overlays/Light x3 — Grey/Light hover
    surfaceHoverBrand:    '#cedfff',            // Brand/Surface/Clear — Brand hover
    surfaceActiveNeutral: 'rgba(7,7,7,0.06)',   // Neutrals/Overlays/Light — Grey active
    surfaceActiveBrand:   '#005cf8',            // Brand/Surface/Base — Brand active fill
    railOff:              '#f2f2f2',            // Neutrals/Border/Subtle — Outline rail (Off)
    railHover:            '#e1e1e1',            // Neutrals/Border/Default — Outline rail (Hover)
    railActiveNeutral:    '#070707',            // border-black — Outline rail (Grey/Light active)
    railActiveBrand:      '#87b3ff',            // Brand/Border/Focused — Outline rail (Brand active)
    ringNeutral:          '#f2f2f2',            // Neutrals/Border/Subtle — skeuo ring (Grey/Light raised)
    ringBrand:            '#005cf8',            // Brand/Primary/Default — skeuo ring (Brand raised)
    innerHighlight:       'rgba(255,255,255,0.12)', // INNER_SHADOW #FFFFFF1F — raised top highlight
    focusRing:            '#87b3ff',            // Brand/Border/Focused — keyboard focus ring (a11y)
    arrow:                '#8f8f8f',            // Neutrals/Content/Muted — trailing arrow (fixed)
    badgeSurface:         '#ec0d33',            // Error/Surface/Base — count badge fill
    badgeText:            '#ffffff',            // Error/Content/On-solid — count badge text
  },
  shadow: {
    // Skeuomorphic Button Effects/Clear - Default (ring spread 0.8) — Grey/Light raised.
    skeuoNeutral:
      'inset 0 1px 2px rgba(255,255,255,0.12), 0 0 0 0.8px #f2f2f2, 0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
    // Skeuomorphic Button Effects/Brand - Default (ring spread 0.8) — Brand raised.
    skeuoBrand:
      'inset 0 1px 2px rgba(255,255,255,0.12), 0 0 0 0.8px #005cf8, 0 1.5px 3px rgba(7,7,7,0.08), 0 4px 4px rgba(7,7,7,0.06), 0 12px 6px rgba(7,7,7,0.04), 0 16px 8px rgba(7,7,7,0.02)',
  },
} as const;

/**
 * Tab Menu Vertical — Figma "Tab Menu Vertical [1.0]" (node 5289:10017).
 * A vertical tab-menu container that stacks N "Tab Menu Vertical Items [1.0]" rows
 * with an optional "OR" overline label header. Two axes: Type (Card/List) and Quantity
 * (02-08 = number of items). Card = white surface, 1px subtle border, 16px padding,
 * 16px radius and the regular-shadow/x-small drop shadow. List = bare stack (no border /
 * padding / radius / shadow). The header reproduces the "Left Label Divider" reduced to
 * its overline label only (showDash=false → no separator line).
 */
export const tabMenuVerticalTokens = {
  geometry: {
    gap:                 8,    // gap-[8px] — header→items and item→item gap
    padding:             16,   // p-[--md,16px] — Card inner padding (List = 0)
    radius:              16,   // --radius-16 — Card corner radius (List = 0)
    borderWidth:         1,    // border — Card subtle border width (List = 0)
    headerPaddingBlock:  2,    // py-[2px] — header overline vertical inset
    headerPaddingInline: 8,    // px-[--xs,8px] — header overline horizontal inset
    headerFontSize:      14,   // TypeScale/Overline-md/Size — header label
    headerLineHeight:    1.5,  // Help Text/Overline-md lineHeight
    headerLetterSpacing: 0.21, // Overline-md tracking — 1.5% of 14px
  },
  color: {
    surface:    '#ffffff', // Neutrals/Surface/Clear — container surface (Card + List)
    border:     '#f2f2f2', // Neutrals/Border/Subtle — Card 1px border
    headerText: '#8f8f8f', // Neutrals/Content/Muted — "OR" overline header label
  },
  shadow: {
    // regular-shadow/x-small (#0A0D1408, offset 0/1, radius 2, spread 0) — Card drop shadow.
    card: '0 1px 2px 0 rgba(10,13,20,0.03)',
  },
} as const;

/**
 * Breadcrumb Item — Figma "Breadcrumb Items [1.0]" (node 5125:1240).
 * A navigation breadcrumb segment: [optional leading home-smile icon 20] + [optional
 * label] + [optional trailing dropdown chevron 14]. Axes: State (Default / Hover /
 * Active / Active+Hover), Text (On/Off), Icon (On/Off), Fill (No/Yes). State drives
 * label + icon colour and the hover underline: Default = Content/Secondary (no
 * underline); Hover = Content/Primary + underline; Active = Content/Primary (no
 * underline) with the icon at Content/Inverse; Active+Hover = Content/Primary + underline
 * with the icon reverting to Content/Primary (hover wins over active). Fill=Yes pads the
 * row 4px / rounds it 8px and reveals a Neutrals/Overlays/Light pill ONLY on hover. The
 * leading icon carries the reused "Icon + Hover Style" name tooltip (2X-Small dark
 * Tooltip [1.0], bottom-center, 4px above), revealed on hover/focus. The trailing chevron
 * colour is fixed at Content/Primary. Hover/Active are runtime (`:hover` + `active` prop);
 * only Default/Hover are forced via the `state` prop.
 */
export const breadcrumbItemTokens = {
  geometry: {
    gap:             6,     // gap-[6px] — icon / label / chevron
    fillPadding:     4,     // p-[4px] (xs) — Fill=Yes inset
    fillRadius:      8,     // rounded-[8px] (xs-8) — Fill=Yes pill radius
    leadingIconSize: 20,    // Button/Icon/Icon Size — leading home-smile glyph
    iconWeight:      1.5,   // Button/Icon/Icon Weight — leading glyph stroke
    chevronSize:     14,    // Flat Chevrons — trailing dropdown chevron
    fontSize:        14,    // TypeScale/Label-md-Medium/Size — label
    lineHeight:      1.4,   // Label/Medium Medium lineHeight
    letterSpacing:   -0.21, // Label/Medium Medium — -1.5% of 14px
    tooltipGap:      4,     // gap-[4px] — tooltip tail tip -> icon
  },
  color: {
    textDefault: '#6d6d6d',         // Neutrals/Content/Secondary — Default label
    textStrong:  '#2a2a2a',         // Neutrals/Content/Primary — Hover / Active label
    iconDefault: '#6d6d6d',         // Neutrals/Content/Secondary — Default glyph
    iconHover:   '#2a2a2a',         // Neutrals/Content/Primary — Hover / Active+Hover glyph
    iconActive:  '#070707',         // Neutrals/Content/Inverse — Active glyph
    chevron:     '#2a2a2a',         // Neutrals/Content/Primary — trailing chevron (fixed)
    fillHover:   'rgba(7,7,7,0.06)', // Neutrals/Overlays/Light #0707070f — Fill=Yes hover pill
    focusRing:   '#87b3ff',         // Brand/Border/Focused — keyboard focus ring (a11y)
  },
} as const;

/**
 * Breadcrumb Item V2 — Figma "Breadcrumb Items [1.0]" (node 5138:7153).
 * A second breadcrumb-segment variant, visually identical to {@link breadcrumbItemTokens}
 * (same home-smile glyph 5125:1394, same colour map, same geometry, same hover-only
 * underline on Fill=No and hover-only Neutrals/Overlays/Light pill on Fill=Yes) but with
 * NO name tooltip — the Figma frame is 212px tall (vs V1's 258px) because nothing overflows
 * above the icon. Axes: State (Default / Hover / Active), Text (On/Off), Icon (On/Off),
 * Fill (No/Yes). State drives label + icon colour and the hover underline: Default =
 * Content/Secondary (no underline); Hover = Content/Primary + underline; Active =
 * Content/Primary (no underline) with the icon at Content/Inverse; Active+Hover (runtime) =
 * Content/Primary + underline with the icon reverting to Content/Primary (hover wins over
 * active). The trailing chevron colour is fixed at Content/Primary. Hover/Active are runtime
 * (`:hover` + `active` prop); only Default/Hover are forced via the `state` prop. No
 * tooltipGap token — there is no tooltip.
 */
export const breadcrumbItemV2Tokens = {
  geometry: {
    gap:             6,     // gap-[6px] — icon / label / chevron
    fillPadding:     4,     // p-[4px] (xs) — Fill=Yes inset
    fillRadius:      8,     // rounded-[8px] (xs-8) — Fill=Yes pill radius
    leadingIconSize: 20,    // Button/Icon/Icon Size — leading home-smile glyph
    iconWeight:      1.5,   // Button/Icon/Icon Weight — leading glyph stroke
    chevronSize:     14,    // Flat Chevrons — trailing dropdown chevron
    fontSize:        14,    // TypeScale/Label-md-Medium/Size — label
    lineHeight:      1.4,   // Label/Medium Medium lineHeight
    letterSpacing:   -0.21, // Label/Medium Medium — -1.5% of 14px
  },
  color: {
    textDefault: '#6d6d6d',         // Neutrals/Content/Secondary — Default label
    textStrong:  '#2a2a2a',         // Neutrals/Content/Primary — Hover / Active label
    iconDefault: '#6d6d6d',         // Neutrals/Content/Secondary — Default glyph
    iconHover:   '#2a2a2a',         // Neutrals/Content/Primary — Hover / Active+Hover glyph
    iconActive:  '#070707',         // Neutrals/Content/Inverse — Active glyph
    chevron:     '#2a2a2a',         // Neutrals/Content/Primary — trailing chevron (fixed)
    fillHover:   'rgba(7,7,7,0.06)', // Neutrals/Overlays/Light #0707070f — Fill=Yes hover pill
    focusRing:   '#87b3ff',         // Brand/Border/Focused — keyboard focus ring (a11y)
  },
} as const;

// ─── Page Separator (Figma "Page Separator Icons" 5133:7062) ─────────────────
// Breadcrumb-segment separators — one `type` axis (8 glyph variants), single
// resting colour (Neutrals/Content/Faint). Each glyph keeps its Figma frame size.
export const pageSeparatorTokens = {
  geometry: {
    chevronBox:      14,     // Chevron 01 frame (16px glyph overflows, centred)
    iconBox:         16,     // Right Arrow Head / Arrow Head / more-* frame
    textBox:         20,     // Forward Slash / • frame
    doubleDotWidth:  8,      // Double Dot frame width
    doubleDotHeight: 18,     // Double Dot frame height
    doubleDotOffset: 4,      // Double Dot — bullet centre ±4px from midline
    glyphSize:       16,     // Button/Icon/Icon Size — rendered Icon size
    chevronStroke:   2,      // Right Arrow Head stroke (Flat Arrow Set)
    arrowStroke:     1,      // Arrow Head stroke (Button/Icon/Icon Weight)
    fontSize:        14,     // Label/Small — Inter Medium 14px (/ • :)
    lineHeight:      20,     // Label/Small lineHeight
    letterSpacing:   -0.084, // Label/Small tracking — -0.6% of 14px
  },
  color: {
    glyph: '#cbcbcb', // Neutrals/Content/Faint — every separator glyph
  },
} as const;

/**
 * Breadcrumbs — Figma "Breadcrumbs Group [1.0]" (node 5125:1167).
 *
 * The container that composes BreadcrumbItem crumbs with PageSeparator dividers.
 * Its only intrinsic value is the autolayout gap, which Figma tunes per divider
 * glyph so optical spacing stays even (the wider the glyph, the smaller the gap).
 */
export const breadcrumbsTokens = {
  geometry: {
    gapDefault:   '6px',  // Right Arrow Head / Forward Slash / Dot / more-vertical
    gapChevron:   '8px',  // Chevron 01
    gapArrowHead: '8px',  // Arrow Head
    gapDoubleDot: '12px', // Double Dot
  },
} as const;

/**
 * PaginationItem — Figma "Pagination Items [1.0]" (node 5279:11278).
 *
 * A single pagination item across axes Type (label / number / constant label /
 * collapsed) × Appearance (fill white / outline / fill black, chrome types only)
 * × Size (36 / 32 / 28) × Pill × State (default / hover / active / disabled).
 * The 1px border is rendered as an inset box-shadow so it never grows the
 * 36/32/28 height (matching Figma strokes, which don't grow auto-layout).
 */
export const paginationItemTokens = {
  geometry: {
    /** Label H-padding @ Size=36. */
    paddingInlineLabelSm:   16,
    /** Label H-padding @ Size=32 / 28. */
    paddingInlineLabel:     14,
    /** Numbers H-padding (all sizes) — keeps a single digit square. */
    paddingInlineNumber:    15,
    /** Collapsed (ellipsis) H-padding (all sizes). */
    paddingInlineCollapsed: 15,
    /** xxs — Constant label H-padding (all sizes). */
    paddingInlineConstant:  4,
    /** xs-8 — padding-block @ Size=36 (height 36). */
    paddingBlockSm:         8,
    /** padding-block @ Size=32 (height 32). */
    paddingBlockXs:         6,
    /** xxs — padding-block @ Size=28 (height 28). */
    paddingBlockXxs:        4,
    /** xs-8 — item radius (Pill=No). */
    radius:                 8,
    /** Pill — item radius (Pill=Yes). */
    radiusPill:             256,
    /** Figma stroke — rendered as inset box-shadow. */
    borderWidth:            1,
  },
  typography: {
    /** Figma Font Family/Primary. */
    fontFamily:    'Satoshi',
    /** Figma Font Weight/Medium. */
    fontWeight:    500,
    /** Content font size (all sizes). */
    fontSize:      14,
    /** Content line height. */
    lineHeight:    20,
    /** Content tracking (px). */
    letterSpacing: -0.084,
  },
  color: {
    /** Neutrals/Content/Secondary — chrome default text. */
    textDefault:   '#6d6d6d',
    /** Neutrals/Content/Primary — hover / active text. */
    textActive:    '#2a2a2a',
    /** Neutrals/Content/On-solid — Fill Black active text. */
    textOnSolid:   '#ffffff',
    /** Neutrals/Content/Muted — Constant label / Collapsed default text. */
    textMuted:     '#8f8f8f',
    /** Neutrals/Content/Disabled — disabled text. */
    textDisabled:  '#cbcbcb',

    /** Neutrals/Border/Subtle — Outline / Fill Black default border, Fill White hover border, Outline disabled border. */
    borderSubtle:  '#f2f2f2',
    /** Neutrals/Border/Default — Outline / Fill Black hover border. */
    borderDefault: '#e1e1e1',
    /** Neutrals/Border/Strong — Outline active border. */
    borderStrong:  '#070707',

    /** Neutrals/Overlays/Light x2 — Outline hover background. */
    bgHoverLight:  'rgba(7, 7, 7, 0.04)',
    /** Neutrals/Overlays/Soft — Fill Black hover background. */
    bgHoverSoft:   'rgba(7, 7, 7, 0.08)',
    /** Neutrals/Surface/Disabled — Fill White default bg, all disabled / constant-label-disabled bg. */
    surfaceFill:   '#f2f2f2',
    /** Neutrals/Surface/Default — Fill White hover background. */
    surfaceHover:  '#fcfcfc',
    /** Neutrals/Surface/Clear — Outline / Fill White active background. */
    surfaceClear:  '#ffffff',
    /** Neutrals/Surface/Dark — Fill Black active background. */
    surfaceDark:   '#2a2a2a',

    /** Brand/Border/Focused — keyboard focus outline. */
    focusRing:     '#87b3ff',
  },
} as const;

/* ============================================================
   PaginationGroup — Figma "Pagination Group v1 [1.0]" (node 5284:1519).
   The composed pagination bar. Page-number cells reuse paginationItem
   tokens; these cover the bespoke chrome (group frame, nav boxes,
   Previous/Next text, skeuomorphic nav + Go, the page-jump field).
   ============================================================ */
export const paginationGroupTokens = {
  geometry: {
    /** lg — group frame radius. */
    radius:          24,
    /** md-20 — group padding-block. */
    paddingBlock:    20,
    /** xl — group padding-inline. */
    paddingInline:   32,
    /** md — inter-cell gap (Type 01–04). */
    gap:             16,
    /** sm — inter-cell gap (Type 05). */
    gapType05:       12,
    /** Button/Scale Fixed Height — nav box / skeuo nav / Go height. */
    controlHeight:   48,
    /** Button/Radius/Radius-Box — flat nav box radius. */
    navRadius:       12,
    /** Button/Radius/Radius-Pill — skeuo nav / Go / pill field radius. */
    pillRadius:      256,
    /** Button/Scale H-Padding (Pill) — text-nav / Go inline padding. */
    controlPadInline: 24,
    /** Nav glyph size (chevron / double-chevron). */
    navIconSize:     28,
    /** Page-jump dropdown glyph size. */
    jumpIconSize:    18,
    /** Button/Scale Effect-Spread — skeuomorphic ring width. */
    ringSpread:      1.5,
    /** xs — Type-05 pill container padding. */
    pillPadding:     8,
    /** xxs — Type-05 pill container gap. */
    pillGap:         4,
    /** TextField/Radius Default — page-jump (box) radius. */
    fieldRadius:     8,
    /** TextField/Left Padding-Field — page-jump left padding. */
    fieldPadLeft:    10,
    /** TextField/Right Padding-Field — page-jump right + block padding. */
    fieldPadRight:   6,
    /** md-20 — Type-05 pill jump field inline padding. */
    fieldPadPill:    21,
    /** TextField/Border. */
    fieldBorder:     1,
  },
  typography: {
    /** Font Family/Primary. */
    fontFamily:      'Satoshi',
    /** Button/Typography Font Size — text-nav / Go label. */
    buttonFontSize:  16,
    /** Font Weight/SemiBold — text-nav / Go label. */
    buttonFontWeight: 600,
    /** Label-md size — static labels / jump value. */
    labelFontSize:   14,
    /** Font Weight/Medium — static labels / jump value. */
    labelFontWeight: 500,
  },
  color: {
    /** Neutrals/Surface/Clear — group background. */
    surfaceClear:      '#ffffff',
    /** Neutrals/Surface/Disabled — flat nav box / pill container / disabled skeuo bg. */
    navSurface:        '#f2f2f2',
    /** Neutrals/Content/Primary — enabled nav icon / text-nav label. */
    iconEnabled:       '#2a2a2a',
    /** Neutrals/Content/Disabled — disabled nav icon / text-nav label. */
    iconDisabled:      '#cbcbcb',
    /** Neutrals/Content/Muted — static label default / jump chevron / placeholder. */
    labelMuted:        '#8f8f8f',
    /** Neutrals/Content/Primary — active static label. */
    labelActive:       '#2a2a2a',
    /** Neutrals/Surface/Dark — Type-05 enabled skeuo nav surface. */
    skeuoSurface:      '#2a2a2a',
    /** Neutrals/Content/On-solid — Type-05 skeuo nav icon. */
    skeuoIcon:         '#ffffff',
    /** Neutrals/Border/Strong — skeuo neutral ring. */
    ringNeutral:       '#070707',
    /** Brand/Primary/Default — Go surface + skeuo brand ring. */
    goSurface:         '#005cf8',
    /** Brand/Primary/Content — Go label. */
    goText:            '#ffffff',
    /** Brand/Primary/Surface-Disabled — disabled Go bg. */
    goDisabledSurface: '#f2f2f2',
    /** Brand/Primary/Content-Disabled — disabled Go label. */
    goDisabledText:    '#cbcbcb',
    /** Neutrals/Surface/Default — page-jump / placeholder field bg. */
    fieldSurface:      '#fcfcfc',
    /** Neutrals/Border/Default — page-jump / placeholder field border. */
    fieldBorder:       '#e1e1e1',
    /** Neutrals/Content/Primary — page-jump value / typed text. */
    fieldText:         '#2a2a2a',
    /** Brand/Border/Focused — keyboard focus outline. */
    focusRing:         '#87b3ff',
  },
  shadow: {
    /** Skeuomorphic Button Effects — neutral default (ring #070707). */
    skeuoNeutral:
      '0 16px 8px 0 rgba(7, 7, 7, 0.02), 0 12px 6px 0 rgba(7, 7, 7, 0.04), 0 4px 4px 0 rgba(7, 7, 7, 0.06), 0 1.5px 3px 0 rgba(7, 7, 7, 0.08), 0 0 0 1.5px #070707, inset 0 1px 2px 0 rgba(255, 255, 255, 0.12)',
    /** Skeuomorphic Button Effects — brand default (ring #005cf8). */
    skeuoBrand:
      '0 16px 8px 0 rgba(7, 7, 7, 0.02), 0 12px 6px 0 rgba(7, 7, 7, 0.04), 0 4px 4px 0 rgba(7, 7, 7, 0.06), 0 1.5px 3px 0 rgba(7, 7, 7, 0.08), 0 0 0 1.5px #005cf8, inset 0 1px 2px 0 rgba(255, 255, 255, 0.12)',
    /** TextField Effects/xs — Type-05 pill jump field. */
    field: '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
  },
} as const;

// ─── Checkbox Blocks ────────────────────────────────────────────────────────
// Figma "Chekbox Block" (node 8512:10720) — the five composed checkbox
// layouts: Checkbox Label · list, Checkbox Card · Basic, Checkbox Card ·
// Avatars & Logos, selectable table, and the nested permission group.
// Mirrors packages/tokens/src/checkbox-blocks.json.

export const checkboxBlocksTokens = {
  /** Shared card shell wrapping every block. */
  shell: {
    /** Radius/24 — outer card corner. */
    radius:      24,
    /** Border/1. */
    borderWidth: 1,
    /** Neutrals/Border/Subtle. */
    borderColor: '#f2f2f2',
    /** Neutrals/Surface/Clear. */
    background:  '#ffffff',
  },
  /** Shared "List Item [1.0]" header (icon disc + title + description). */
  header: {
    /** --md. */
    paddingBlock:  16,
    /** --lg. */
    paddingInline: 24,
    /** Sizing/16 — icon disc ↔ text column. */
    gap:           16,
    /** gap-[4px] — title ↔ description. */
    textGap:       4,
    /** Icon frame 52×52. */
    discSize:      52,
    /** p-[11px] inside the disc. */
    discPadding:   11,
    /** Full — pill disc. */
    discRadius:    999,
    /** Neutrals/Surface/Clear. */
    discBackground:  '#ffffff',
    /** Neutrals/Border/Subtle. */
    discBorderColor: '#f2f2f2',
    /** Icons/bell renders at 24×24 — NOT the 16px default. */
    iconSize:      24,
    title: {
      fontFamily:    'Satoshi', // TypeScale/H5/Font
      size:          18,        // TypeScale/H5/Size
      weight:        500,       // TypeScale/H5/Weight = Medium
      lineHeight:    1.3,
      letterSpacing: 0,
    },
    description: {
      fontFamily:    'Satoshi', // TypeScale/Body-sm/Font
      size:          14,        // TypeScale/Body-sm/Size
      weight:        400,
      lineHeight:    1.4,
      letterSpacing: -0.084,    // -0.6% of 14
    },
    surface: {
      /** Neutrals/Surface/Dark — Checkbox Label · list header. */
      dark:   '#2a2a2a',
      /** Neutrals/Surface/Subtle — Checkbox Card headers + table toolbar. */
      subtle: '#f2f2f2',
      /** No fill — nested permission group header. */
      clear:  'transparent',
    },
    content: {
      /** Neutrals/Content/On-solid. */
      onDark:    '#ffffff',
      /** Neutrals/Content/Primary. */
      primary:   '#2a2a2a',
      /** Neutrals/Content/Secondary. */
      secondary: '#6d6d6d',
    },
  },
  /** Version=Checkbox Label · list. */
  labelList: {
    /** --md. */
    rowPaddingBlock:  16,
    /** --lg. */
    rowPaddingInline: 24,
    /** Neutrals/Surface/Subtle — this block's "New" pill is neutral, not brand. */
    badgeBackground:  '#f2f2f2',
    /** Neutrals/Content/Primary. */
    badgeText:        '#2a2a2a',
  },
  /** Version=Checkbox Card · Basic / · Avatars & Logos. */
  cardGroup: {
    /** --lg — grid padding. */
    padding:    24,
    /** --sm — column + row gap. */
    gap:        12,
    /** Checkbox Card fixed width. */
    cardWidth:  360,
    /** Logos slot 40×40. */
    mediaSize:  40,
    /** opacity-40 on the disabled card's logo. */
    mediaDisabledOpacity: 0.4,
  },
  /** Version=🧩 Version4 — selectable transaction table. */
  table: {
    /** --lg — toolbar padding on all sides. */
    toolbarPadding:      24,
    /** Neutrals/Surface/Subtle. */
    toolbarSurface:      '#f2f2f2',
    /** --xs. */
    toolbarActionsGap:   8,
    /** Spacing/4. */
    toolbarTextGap:      4,
    /** Button/Scale-Primary+Secondary/Fixed Height. */
    actionHeight:        44,
    /** Button/Scale-Primary+Secondary/H-Padding. */
    actionPaddingInline: 14,
    /** Button/Radius/Radius-Box. */
    actionRadius:        12,
    /** Skeuomorphic Buttons w-[100px]. */
    actionMinWidth:      100,
    /** Button/Typography/Font Size. */
    actionFontSize:      13,
    /** --md. */
    cellPaddingBlock:    16,
    /** --lg. */
    cellPaddingInline:   24,
    /** Neutrals/Content/Secondary — column header labels. */
    headerText:          '#6d6d6d',
  },
  /** Version=Nested permission group. */
  permissions: {
    /** --xxs. */
    groupPaddingBlock:     4,
    /** --sm. */
    groupPaddingInline:    12,
    /** --sm. */
    rowPaddingBlock:       12,
    /** --lg — parent (group) row indent. */
    groupRowPaddingInline: 24,
    /** --xxl — child (item) row indent. */
    itemRowPaddingInline:  48,
    /** --xs — checkbox ↔ label. */
    checkboxGap:           8,
  },
  typography: {
    /** Label/Medium Medium. */
    labelMedium:  { size: 14, weight: 500, lineHeight: 1.4, letterSpacing: -0.21 },
    /** Label/Medium Regular. */
    labelRegular: { size: 14, weight: 400, lineHeight: 1.4, letterSpacing: -0.154 },
  },
  color: {
    /** Neutrals/Content/Primary. */
    contentPrimary:   '#2a2a2a',
    /** Neutrals/Content/Secondary. */
    contentSecondary: '#6d6d6d',
  },
} as const;

// ─── Radio Blocks ───────────────────────────────────────────────────────────
// Figma "Radio Block" (node 8517:19271) — the four composed radio layouts:
// Settings · email frequency, Plan selector, Workspace defaults, and the
// payment-method selector. Mirrors packages/tokens/src/radio-blocks.json.

export const radioBlocksTokens = {
  /** Shared card shell wrapping every block. */
  shell: {
    /** Radius/24 — outer card corner. */
    radius:      24,
    /** Border/1. */
    borderWidth: 1,
    /** Neutrals/Border/Subtle. */
    borderColor: '#f2f2f2',
    /** Neutrals/Surface/Clear. */
    background:  '#ffffff',
  },
  /** Shared "List Item [1.0]" header (icon disc + title + description). */
  header: {
    /** --md. */
    paddingBlock:  16,
    /** --lg. */
    paddingInline: 24,
    /** Sizing/16 — icon disc ↔ text column. */
    gap:           16,
    /** Spacing/4 — title ↔ description. */
    textGap:       4,
    /** Settings · email frequency — 40px disc on Neutrals/Surface/Strong. */
    sm: {
      discSize:                 40,
      discPadding:              10,
      /** Neutrals/Surface/Strong. */
      discBackground:           '#4c4c4c',
      /** No stroke at this scale. */
      discBorderColor:          'transparent',
      /** Icons/bell renders at 20×20. */
      iconSize:                 20,
      /** TypeScale/H6/Size. */
      titleSize:                16,
      titleLineHeight:          1.3,
      /** TypeScale/Body-xs/Size. */
      descriptionSize:          12,
      descriptionLetterSpacing: 0,
    },
    /** Workspace defaults + payment selector — 52px disc on Surface/Clear. */
    md: {
      discSize:                 52,
      discPadding:              11,
      /** Neutrals/Surface/Clear. */
      discBackground:           '#ffffff',
      /** Neutrals/Border/Subtle. */
      discBorderColor:          '#f2f2f2',
      /** Icons/bell renders at 24×24. */
      iconSize:                 24,
      /** TypeScale/H5/Size. */
      titleSize:                18,
      titleLineHeight:          1.3,
      /** TypeScale/Body-sm/Size. */
      descriptionSize:          14,
      /** -0.6% of 14. */
      descriptionLetterSpacing: -0.084,
    },
    surface: {
      /** Neutrals/Surface/Dark. */
      dark:   '#2a2a2a',
      /** Neutrals/Surface/Subtle. */
      subtle: '#f2f2f2',
    },
    content: {
      /** Neutrals/Content/On-solid. */
      onDark:    '#ffffff',
      /** Neutrals/Content/Primary. */
      primary:   '#2a2a2a',
      /** Neutrals/Content/Secondary — description stays secondary on dark too. */
      secondary: '#6d6d6d',
    },
  },
  /** Shared "Content Label [1.0]" — section title + description + trailing slot. */
  sectionLabel: {
    /** Figma gap-[14px] between the text column and the trailing slot. */
    gap:                      14,
    /** Spacing/4. */
    textGap:                  4,
    /** TypeScale/Label-md-Medium/Size. */
    titleSize:                14,
    /** -1.5% of 14. */
    titleLetterSpacing:       -0.21,
    /** TypeScale/Body-sm/Size. */
    descriptionSize:          14,
    /** -0.6% of 14. */
    descriptionLetterSpacing: -0.084,
  },
  /** "Radio Button Card Label [1.0]" row inside the shell. */
  row: {
    /** --md. */
    paddingBlock:  16,
    /** --lg. */
    paddingInline: 24,
    /** --xs — radio ↔ content. */
    gap:           8,
  },
  /** Workspace-defaults section: label + a row of Radio Button Cards. */
  section: {
    /** --lg. */
    padding:   24,
    /** --md — label ↔ card row. */
    gap:       16,
    /** Spacing/8 — card ↔ card. */
    cardGap:   8,
    /** Radio Button Card fixed width. */
    cardWidth: 360,
  },
  /** Shared "Drawer Footer [1.0]". */
  footer: {
    /** Fixed frame height; buttons stay 40px and centre inside it. */
    height:        68,
    /** Version4 stretches its actions and grows to 72px. */
    heightStretch: 72,
    paddingInline: 20,
    gap:           12,
    /** Note icon ↔ note text. */
    noteGap:       6,
    noteIconSize:  16,
    actionsGap:    12,
    stepperGap:    10,
    stepSize:      8,
    /** Brand/Surface/Base. */
    stepActive:    '#005cf8',
    /** Neutrals/Surface/Disabled. */
    stepInactive:  '#f2f2f2',
  },
  /** Plan selector — toolbar + plan option cards. */
  plan: {
    /** --md — plan list padding. */
    listPadding:          16,
    /** --md — card ↔ card. */
    listGap:              16,
    /** --md. */
    cardPadding:          16,
    /** Radius/24. */
    cardRadius:           24,
    /** Border/1. */
    cardBorderWidth:      1,
    /** Neutrals/Border/Subtle. */
    cardBorderColor:      '#f2f2f2',
    /** Neutrals/Surface/Clear. */
    cardBackground:       '#ffffff',
    /** Brand/Surface/Clear. */
    selectedBackground:   '#ebf2ff',
    /** Brand/Content/Default. */
    selectedBorderColor:  '#005cf8',
    /** Brand/Content/Default. */
    selectedLabel:        '#005cf8',
    /** Neutrals/Content/Primary — description darkens when selected. */
    selectedDescription:  '#2a2a2a',
    /** --md — radio row ↔ feature list. */
    bodyGap:              16,
    /** TypeScale/Label-md-Medium at the 16px mode. */
    titleSize:            16,
    /** -1.5% of 16. */
    titleLetterSpacing:   -0.24,
    /** TypeScale/Label-l-Medium/Size. */
    priceSize:            16,
    priceLetterSpacing:   -0.24,
    /** TypeScale/Label-sm-Regular/Size. */
    priceUnitSize:        12,
    /** Neutrals/Content/Muted. */
    priceUnitColor:       '#8f8f8f',
    priceUnitLineHeight:  1.5,
    /** --xs. */
    featureGap:           8,
    /** Figma px-[28px] — aligns bullets under the label, not the radio. */
    featureIndent:        28,
    featureIconSize:      16,
    /** TypeScale/Body-xs/Size. */
    featureSize:          12,
    /** --lg. */
    toolbarPadding:       24,
    /** Neutrals/Surface/Subtle. */
    toolbarSurface:       '#f2f2f2',
    /** Grouped Toggle Button fixed width. */
    toggleWidth:          191,
    /** Grouped Toggle Button track padding (Figma 8518:19512). */
    togglePadding:        5,
    /** Grouped Toggle Button label size — 12px over Xs 40px faces. */
    toggleFontSize:       12,
    /** Brand/Surface/Clear — "Popular" pill. */
    badgeBackground:      '#ebf2ff',
    /** Brand/Border/Focused. */
    badgeBorderColor:     '#87b3ff',
    /** Brand/Content/Default. */
    badgeText:            '#005cf8',
  },
  /** Trailing "Card Providers" chip in the payment-method rows. */
  paymentMark: {
    width:       26.667,
    height:      20,
    radius:      4,
    /** stroke/soft-200 — only the light (PayPal) chip carries a stroke. */
    borderColor: '#e1e4ea',
  },
  badge: {
    /** Neutrals/Surface/Subtle — the email-frequency "New" pill is neutral. */
    neutralBackground: '#f2f2f2',
    /** Neutrals/Content/Primary. */
    neutralText:       '#2a2a2a',
    /** Brand/Surface/Clear — "Current" / "Popular" pills. */
    brandBackground:   '#ebf2ff',
    /** Brand/Content/Default. */
    brandText:         '#005cf8',
  },
} as const;

/* ============================================================================
   Switch Blocks — Figma "Switch Blocks" (node 8544:39818)
   Mirrors packages/tokens/src/switch-blocks.json. Hand-maintained: keep both
   files in sync.
   ========================================================================= */
export const switchBlocksTokens = {
  /** Shared card shell wrapping every block variant. */
  shell: {
    /** Radius/24. */
    radius:      24,
    /** Border/1. */
    borderWidth: 1,
    /** Neutrals/Border/Subtle. */
    borderColor: '#f2f2f2',
    /** Neutrals/Surface/Clear. */
    background:  '#ffffff',
  },
  /** "List Item [1.0]" header bar — icon disc + title/description + trailing action. */
  header: {
    /** --md. */
    paddingBlock:    16,
    /** --lg. */
    paddingInline:   24,
    /** Figma gap-[16px] — icon disc ↔ text. */
    gap:             16,
    /** Figma gap-[4px] — title ↔ description. */
    textGap:         4,
    /** --lg — right padding on the bar when a trailing action is present. */
    actionGap:       24,
    /** Icon frame 52×52. */
    discSize:        52,
    /** Figma p-[11px]. */
    discPadding:     11,
    /** Full. */
    discRadius:      999,
    /** Neutrals/Surface/Clear. */
    discBackground:  '#ffffff',
    /** Neutrals/Border/Subtle. */
    discBorderColor: '#f2f2f2',
    /** Icons/bell renders at 24x24 — NOT the 16px default. */
    iconSize:        24,
    surface: {
      /** Neutrals/Surface/Dark. */
      dark:   '#2a2a2a',
      /** Neutrals/Surface/Subtle. */
      subtle: '#f2f2f2',
      /** List Item with no fill. */
      clear:  'transparent',
    },
    content: {
      /** Neutrals/Content/On-solid. */
      onDark:    '#ffffff',
      /** Neutrals/Content/Primary. */
      primary:   '#2a2a2a',
      /** Neutrals/Content/Secondary. */
      secondary: '#6d6d6d',
    },
  },
  /** "Drawer Footer [1.0]" — stepper dots or an info note, plus the action buttons. */
  footer: {
    /** Figma h-[68px]. */
    height:       68,
    /** Figma p-[20px]. */
    padding:      20,
    /** Neutrals/Surface/Clear. */
    background:   '#ffffff',
    /** Figma Actions gap-[12px]. */
    actionsGap:   12,
    /** Stepper Dot Ellipse 8x8. */
    dotSize:      8,
    /** Figma gap-[10px]. */
    dotGap:       10,
    /** Figma rounded-[96px]. */
    dotRadius:    96,
    /** Brand/Surface/Base — active dot on brand footers. */
    dotBrand:     '#005cf8',
    /** Neutrals/Surface/Inverse — active dot on neutral footers. */
    dotInverse:   '#070707',
    /** Neutrals/Surface/Disabled. */
    dotInactive:  '#f2f2f2',
    /** Figma gap-[6px] — info glyph ↔ note text. */
    noteGap:      6,
    /** Icons/info-circle 16x16. */
    noteIconSize: 16,
    /** TypeScale/Label-md-Medium/Size. */
    noteFontSize: 14,
    /** Neutrals/Content/Primary. */
    noteColor:    '#2a2a2a',
  },
  /** NotificationChannelMatrix — the notification x channel switch grid. */
  matrix: {
    /** Table Header Cell [1.0] h-[38px]. */
    columnHeaderHeight:        38,
    /** Spacing/8. */
    columnHeaderPaddingBlock:  8,
    /** Spacing/12. */
    columnHeaderPaddingInline: 12,
    /** Neutrals/Overlays/Light x3 (#07070705). */
    columnHeaderSurface:       'rgba(7, 7, 7, 0.02)',
    /** Neutrals/Content/Secondary. */
    columnHeaderText:          '#6d6d6d',
    /** TypeScale/Label-md-Regular/Size. */
    columnHeaderFontSize:      16,
    /** -1.5% of 16. */
    columnHeaderLetterSpacing: -0.24,
    /** Sizing/256 — each of the four columns at the 1024px design width. */
    columnWidth:               256,
    /** --md. */
    rowPaddingBlock:           16,
    /** --md — Content Label px-[16px]. */
    rowPaddingInline:          16,
    /** --xxs. */
    groupLabelPaddingBlock:    4,
    /** --md. */
    groupLabelPaddingInline:   16,
    /** --sm — label ↔ rule. */
    groupLabelGap:             12,
    /** Neutrals/Overlays/Light x3. */
    groupLabelSurface:         'rgba(7, 7, 7, 0.02)',
    /** Neutrals/Content/Muted. */
    groupLabelText:            '#8f8f8f',
    /** TypeScale/Overline-md/Size. */
    groupLabelFontSize:        12,
    /** Figma leading-[1.5]. */
    groupLabelLineHeight:      1.5,
  },
  /** IntegrationsDirectory — the two-up card grid. */
  directory: {
    /** --lg. */
    bodyPadding: 24,
    /** --md. */
    bodyGap:     16,
    /** --md. */
    cardGap:     16,
    /** Figma lays the directory out two cards per row. */
    columns:     2,
    /** Text Input [1.0] w-[201px]. */
    searchWidth: 201,
  },
  /** GroupedToggleSettings — labelled groups of switch rows. */
  grouped: {
    /** Spacing/24 — gap between groups. */
    sectionGap:               24,
    /** Table Header Cell [1.0] h-[38px]. */
    groupHeaderHeight:        38,
    /** Figma py-[9px]. */
    groupHeaderPaddingBlock:  9,
    /** Figma px-[13px]. */
    groupHeaderPaddingInline: 13,
    /** Neutrals/Border/Subtle — full 1px box. */
    groupHeaderBorderColor:   '#f2f2f2',
    /** Neutrals/Content/Secondary. */
    groupHeaderText:          '#6d6d6d',
    /** TypeScale/Label-md-Regular/Size. */
    groupHeaderFontSize:      16,
    /** -1.5% of 16. */
    groupHeaderLetterSpacing: -0.24,
    /** --md. */
    rowPaddingBlock:          16,
    /** --lg. */
    rowPaddingInline:         24,
    /** Figma gap-[16px]. */
    rowGap:                   16,
    /** Text Input [1.0] w-[121px] frequency select. */
    controlWidth:             121,
  },
  /** ConnectedAccountsPanel — stat strip + provider rows. */
  accounts: {
    /** --sm. */
    statPaddingBlock:       12,
    /** --lg. */
    statPaddingInline:      24,
    /** Neutrals/Surface/Default. */
    statSurface:            '#fcfcfc',
    /** Figma vertical separator h-[91px]. */
    statHeight:             91,
    /** TypeScale/H3/Size. */
    statValueFontSize:      28,
    /** TypeScale/H3/Weight = Bold. */
    statValueFontWeight:    700,
    /** Figma tracking -0.28px. */
    statValueLetterSpacing: -0.28,
    /** TypeScale/Body-md/Size. */
    statLabelFontSize:      14,
    /** --sm. */
    rowPaddingBlock:        12,
    /** --md. */
    rowPaddingInline:       16,
    /** Figma gap-[16px]. */
    rowGap:                 16,
    /** Icon frame 52x52. */
    discSize:               52,
    /** Figma p-[11px]. */
    discPadding:            11,
    /** Figma brand mark w-[24px]. */
    logoWidth:              24,
    /** Figma brand mark h-[28px]. */
    logoHeight:             28,
    /** TypeScale/H5/Size. */
    nameFontSize:           18,
    /** TypeScale/Caption-sm/Size. */
    metaFontSize:           12,
    /** -1.5% of 12. */
    metaLetterSpacing:      -0.18,
    /** Neutrals/Content/Muted. */
    metaColor:              '#8f8f8f',
  },
  /** PrivacyPreferencesPanel — consent rows built on SwitchToggleLabel. */
  privacy: {
    /** --sm. */
    rowPaddingBlock:  12,
    /** --lg. */
    rowPaddingInline: 24,
    /** --xs — content ↔ switch. */
    rowGap:           8,
  },
  typography: {
    h5: {
      /** TypeScale/H5/Font. */
      fontFamily:    'Satoshi',
      fontSize:      18,
      /** Medium. */
      fontWeight:    500,
      lineHeight:    1.3,
      letterSpacing: 0,
    },
    labelMedium: {
      /** TypeScale/Label-md-Medium/Size. */
      fontSize:      14,
      fontWeight:    500,
      lineHeight:    1.4,
      /** -1.5% of 14. */
      letterSpacing: -0.21,
    },
    bodySmall: {
      /** TypeScale/Body-sm/Size. */
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** -0.6% of 14. */
      letterSpacing: -0.084,
    },
  },
  color: {
    /** Neutrals/Content/Primary. */
    contentPrimary:   '#2a2a2a',
    /** Neutrals/Content/Secondary. */
    contentSecondary: '#6d6d6d',
    /** Neutrals/Content/Muted. */
    contentMuted:     '#8f8f8f',
    /** Neutrals/Border/Subtle. */
    borderSubtle:     '#f2f2f2',
    /** Neutrals/Border/Default. */
    borderDefault:    '#e1e1e1',
    /** Neutrals/Surface/Default. */
    surfaceDefault:   '#fcfcfc',
  },
} as const;

/* ============================================================================
   Slider Blocks — Figma "Slider Blocks" (node 8572:21788)
   Mirrors packages/tokens/src/slider-blocks.json. Hand-maintained: keep both
   files in sync.
   ========================================================================= */
export const sliderBlocksTokens = {
  /** Shared card shell — identical to the Switch Blocks shell. */
  shell: {
    /** Radius/24. */
    radius:      24,
    /** Border/1. */
    borderWidth: 1,
    /** Neutrals/Border/Subtle. */
    borderColor: '#f2f2f2',
    /** Neutrals/Surface/Clear. */
    background:  '#ffffff',
  },
  /** PriceRangePanel — "Version=Range Slider - price". */
  priceRange: {
    /** --lg — Range Slider [1.0] padding. */
    sliderPadding: 24,
    /** --lg — inline/bottom padding on the amount row. */
    fieldsPadding: 24,
    /** --lg — field to dash to field. */
    fieldsGap:     24,
    /** Figma separator w-[15px] between the two amounts. */
    dashWidth:     15,
    /** Neutrals/Border/Default. */
    dashColor:     '#e1e1e1',
  },
  /** The dollar amount input used twice inside PriceRangePanel. */
  amountField: {
    /** Figma InputField Container h-[44px]. */
    height:        44,
    /** TextField/Radius-Default. */
    radius:        12,
    /** TextField/Border. */
    borderWidth:   1,
    /** Neutrals/Border/Default. */
    borderColor:   '#e1e1e1',
    /** Neutrals/Surface/Clear. */
    background:    '#ffffff',
    /** TextField Effects/xs. */
    shadow:        '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
    /** TextField/Left-Padding-Field. */
    paddingInlineStart: 13,
    /** TextField/Right-Padding-Field. */
    paddingInlineEnd:   7,
    /** TextField/Right-Padding-Field reused vertically. */
    paddingBlock:  7,
    /** TextField/Content-Spacing-Field. */
    gap:           8,
    /** Figma dollar-01 renders 18x18 — NOT the 16px default. */
    iconSize:      18,
    /** TypeScale/Label-md-Medium/Size. */
    fontSize:      14,
    fontWeight:    500,
    lineHeight:    1.4,
    /** -1.5% of 14. */
    letterSpacing: -0.21,
    /** Neutrals/Content/Primary — typed value. */
    textColor:        '#2a2a2a',
    /** Neutrals/Content/Muted. */
    placeholderColor: '#8f8f8f',
    /** Neutrals/Content/Muted. */
    iconColor:        '#8f8f8f',
    /** Brand/Content/Default tinted 32% — matches TextInput. */
    focusRing:     '0 0 0 3px rgba(0, 92, 248, 0.32)',
  },
  /** SkillLevelPanel — "Version=Option Slider". */
  skillLevel: {
    /** --lg — card list padding. */
    bodyPadding:  24,
    /** --md — gap between cards. */
    bodyGap:      16,
    /** --md-20 — Drop Down Slider [1.0] padding. */
    cardPadding:  21.5,
    /** Radius/24. */
    cardRadius:   24,
    /** Border/1-&-half. */
    cardBorderWidth:     1.5,
    /** Neutrals/Border/Default — collapsed. */
    cardBorderColor:     '#e1e1e1',
    /** Neutrals/Border/Strong — expanded. */
    cardBorderColorOpen: '#070707',
    /** Neutrals/Surface/Clear. */
    cardBackground:      '#ffffff',
    /** Spacing/12 — content to slider. */
    cardGap:      12,
    /** Spacing/16 — text to toggle. */
    headerGap:    16,
    /** Figma gap-[4px] — title to subtitle. */
    textGap:      4,
    /** Figma Flat Buttons 24x24. */
    toggleSize:     24,
    /** Figma Icons/arrow-down 16x16. */
    toggleIconSize: 16,
    /** Neutrals/Content/Secondary. */
    toggleColor:    '#6d6d6d',
    title: {
      /** TypeScale/H6/Size. */
      fontSize:   16,
      /** Medium. */
      fontWeight: 500,
      lineHeight: 1.3,
      /** Neutrals/Content/Primary. */
      color:      '#2a2a2a',
    },
    subtitle: {
      /** TypeScale/Body-sm/Size. */
      fontSize:      14,
      fontWeight:    400,
      lineHeight:    1.4,
      /** -0.6% of 14. */
      letterSpacing: -0.084,
      /** Neutrals/Content/Secondary. */
      color:         '#6d6d6d',
    },
    /** Neutrals/Surface/Disabled — overrides SteppedSlider's standalone rgba(7,7,7,0.08). */
    sliderTrackBackground: '#f2f2f2',
    /** Neutrals/Surface/Dark — overrides SteppedSlider's standalone brand #3582ff. */
    sliderTrackFill:       '#2a2a2a',
    /** Neutral ring to match the dark fill. */
    sliderFocusRing:       '0 0 0 3px rgba(7, 7, 7, 0.2)',
    /** Figma draws 5 Cuts on the track. */
    sliderSteps:           5,
  },
  footer: {
    /** Neutrals/Surface/Dark — active stepper dot on the Option Slider footer. */
    stepDark: '#2a2a2a',
  },
} as const;

// ─── Command Menu Block tokens ──────────────────────────────────────────────
// Sourced from Figma "Comand Menu Block" (node 8805:3325). A searchable
// command palette with 3 visual variants: Default (empty), Variant2 (results),
// Variant3 (categorised results). Decomposes into SearchInput, TabBar,
// TagFilter, Item, SectionHeader, Footer, EmptyState sub-components.
export const commandMenuBlockTokens = {
  /** Container width — Figma Comand Menu Block frame. */
  width: 451,
  /** Figma Radius/16. */
  radius: 16,
  /** Figma Spacing/8 — gap between sections. */
  gap: 8,
  /** Figma xs/8 — container padding (Default variant). */
  padding: 8,
  color: {
    /** Neutrals/Surface/Clear. */
    bg: '#ffffff',
    /** Neutrals/Border/Subtle. */
    borderSubtle: '#f2f2f2',
    /** Neutrals/Border/Default. */
    borderDefault: '#e1e1e1',
    /** Neutrals/Border/Soft. */
    borderSoft: '#cbcbcb',
    /** Neutrals/Surface/Dark. */
    surfaceDark: '#2a2a2a',
    /** Neutrals/Surface/Subtle. */
    surfaceSubtle: '#f2f2f2',
    /** Neutrals/Surface/Default. */
    surfaceDefault: '#fcfcfc',
    /** Neutrals/Overlays/Light-x2. */
    overlayLight: 'rgba(7,7,7,0.04)',
    /** Neutrals/Content/Primary. */
    contentPrimary: '#2a2a2a',
    /** Neutrals/Content/Secondary. */
    contentSecondary: '#6d6d6d',
    /** Neutrals/Content/Muted. */
    contentMuted: '#8f8f8f',
    /** Brand/Content/On-Solid. */
    contentOnSolid: '#ffffff',
    /** Success/Surface/Clear. */
    successBg: '#f4fef2',
    /** Success/Content/Default. */
    successContent: '#229a14',
  },
  searchInput: {
    /** Figma search input row height. */
    height: 48,
    /** Figma Radius/12. */
    radius: 12,
    /** Figma TextField/Left-Padding-Field. */
    paddingLeft: 15,
    /** Figma right padding. */
    paddingRight: 9,
    /** Figma search icon 18px. */
    iconSize: 18,
    /** Figma TextField/Pill-Padding (Variant3). */
    pillPadding: 18,
  },
  tagFilter: {
    /** Figma tag filter border-radius. */
    radius: 6,
    /** Figma xs/8. */
    paddingH: 8,
    /** Figma vertical padding. */
    paddingV: 4,
    /** Figma gap inside tag. */
    gap: 4,
    /** Figma tag icon size. */
    iconSize: 14,
    /** Figma filter/settings button size. */
    filterBtnSize: 32,
  },
  item: {
    /** Figma Variant2 item height. */
    heightCompact: 48,
    /** Figma Variant3 item height. */
    heightDetailed: 64,
    /** Figma Variant2 item gap. */
    gapCompact: 12,
    /** Figma Variant3 item gap. */
    gapDetailed: 16,
    /** Figma Radius/16. */
    radius: 16,
    /** Figma item leading icon. */
    iconSize: 24,
    /** Figma Modal Icons container. */
    modalIconSize: 40,
    /** Figma sm/12 modal icon radius. */
    modalIconRadius: 12,
  },
  footer: {
    /** Figma footer arrow button size. */
    arrowBtnSize: 28,
    /** Figma footer arrow button radius. */
    arrowBtnRadius: 8,
  },
  font: {
    labelMd: {
      family: 'Satoshi',
      size: 14,
      weight: 500,
      lineHeight: 1.4,
      letterSpacing: -0.21,
    },
    labelSm: {
      size: 12,
      weight: 500,
      lineHeight: 1.5,
    },
    bodySm: {
      size: 14,
      weight: 400,
      lineHeight: 1.4,
      letterSpacing: -0.084,
    },
  },
} as const;

export const notificationBlocksTokens = {
  geometry: {
    radius: 16,
    gap: 16,
    paddingBlockDefault: 0,
    paddingBlockExpanded: 16,
    headerPaddingBlock: 24,
    headerPaddingBlockExpanded: 8,
    headerPaddingInline: 24,
    headerContentGap: 14,
    headerTextGap: 4,
    iconPadding: 12,
    iconRadius: 999,
    iconSize: 24,
    sectionGap: 8,
    sectionItemGapDefault: 4,
    contentPaddingDefault: 16,
    contentPaddingExpanded: 24,
    labelPaddingExpanded: 16,
    actionPadding: 4,
    actionRadius: 8,
  },
  color: {
    surface: '#ffffff',
    headerSurfaceDefault: '#fcfcfc',
    title: '#2a2a2a',
    description: '#6d6d6d',
    sectionLabel: '#8f8f8f',
    action: '#005cf8',
    iconBorder: '#f2f2f2',
    iconSurface: '#ffffff',
  },
  shadow: {
    icon: '0px 1px 2px 0px rgba(10, 13, 20, 0.03)',
  },
  typography: {
    title: { size: 16, weight: 500, lineHeight: 1.4, letterSpacing: -0.24 },
    description: { size: 12, weight: 400, lineHeight: 1.4 },
    action: { size: 16, weight: 700, lineHeight: 1.5 },
    label: { size: 12, weight: 400, lineHeight: 1.5 },
  },
} as const;

// ─── StepIndicator ──────────────────────────────────────────────────────────
// Unified step indicator — consolidates FormStepsIndicator / StepProgress /
// StepNav's marker-and-connector visuals into one component.
// Variant axes: state (default/active/completed/error) × style (default/
// numbered/icon/dot/line) × shape (circle/square) × orientation
// (horizontal/vertical) × size (sm/md/lg/xl) × fancy (false/true) × steps (2-6).

export const stepIndicatorTokens = {
  geometry: {
    markerSize: {
      sm: 24,
      md: 32,
      lg: 40,
      xl: 48,
    },
    dotSize: {
      sm: 8,
      md: 10,
      lg: 12,
      xl: 14,
    },
    connectorThickness: 2,
    lineThickness: 4,
    radiusCircle: 999,
    radiusSquare: 8,
    gap: {
      sm: 6,
      md: 8,
      lg: 10,
      xl: 12,
    },
  },
  color: {
    markerBgDefault: '#f2f2f2', // Neutrals/Surface/Disabled
    markerTextDefault: '#8f8f8f', // Neutrals/Content/Muted
    markerBorderDefault: '#e1e1e1', // Neutrals/Border/Default
    markerBgActive: '#005cf8', // Brand/Primary/Default
    markerTextActive: '#ffffff', // Brand/Content/On-solid
    markerBgCompleted: '#005cf8', // Brand/Primary/Default
    markerTextCompleted: '#ffffff', // Brand/Content/On-solid
    markerBgError: '#ec0d33', // Error/Surface/Base
    markerTextError: '#ffffff', // Error/Content/On-solid
    connectorDefault: '#f2f2f2', // Neutrals/Surface/Disabled
    connectorFilled: '#005cf8', // Brand/Primary/Default
    connectorError: '#ec0d33', // Error/Surface/Base
    labelDefault: '#8f8f8f', // Neutrals/Content/Muted
    labelActive: '#2a2a2a', // Neutrals/Content/Primary
    labelCompleted: '#2a2a2a', // Neutrals/Content/Primary
    labelError: '#ec0d33', // Error/Surface/Base
    descriptionDefault: '#8f8f8f', // Neutrals/Content/Muted
    fancyRing: '#87b3ff', // Brand/Secondary/Focused — glow ring on the active marker
  },
  typography: {
    label: { size: 14, weight: 500, lineHeight: 1.4, letterSpacing: -0.21 },
    description: { size: 12, weight: 400, lineHeight: 1.4 },
  },
} as const;

// ─── Select tokens ──────────────────────────────────────────────────────────
// Sourced from Figma "Select [1.0]" (node 4621:25) — a "Text Input [1.0]"-style
// trigger (State/Pill/Shadow axes 1:1 with TextInput, Input Type shared) that
// opens a floating listbox of "Dropdown Items [1.0]" rows. Figma has no size
// axis; `field.md` reproduces Text Input [1.0] exactly (60px / 16px radius),
// `field.sm` / `field.lg` are documented, proportionally-scaled extensions.
// The option-row geometry/colour reuses `dropdownItemTokens` (Basic/Icon style)
// scoped to the axes `<SelectOption>` actually drives.

export const selectTokens = {
  field: {
    sm: { height: 48, radius: 12, padLeft: 15, padLeftPill: 19, padRight: 11 },
    /** Text Input [1.0] 1:1 — TextField/FixedHeight-Field + Radius Default. */
    md: { height: 60, radius: 16, padLeft: 19, padLeftPill: 23, padRight: 13 },
    lg: { height: 68, radius: 20, padLeft: 21, padLeftPill: 25, padRight: 15 },
    /** Figma TextField/Left & Right Padding when disabled/read-only (border collapses). */
    padBorderless: 18,
    /** Figma --pill — Pill=Yes radius. */
    radiusPill: 9999,
    /** TextField/Content Spacing-Field — gap between value + chevron/spinner. */
    gap: 8,
    /** TextField/Space Between Containers — header / field / footer stack gap. */
    stackGap: 4,
    /** TextField/Icon Scale — chevron + spinner slot. */
    iconSize: 20,
  },
  color: {
    bg: '#ffffff', // Neutrals/Surface/Clear
    bgHover: 'rgba(7, 7, 7, 0.04)', // Neutrals/Overlays/Light x2
    bgActive: 'rgba(7, 7, 7, 0.02)', // Neutrals/Overlays/Light x3 — open / typing
    bgDisabled: '#f2f2f2', // Neutrals/Surface/Disabled
    border: '#e1e1e1', // Neutrals/Border/Default
    borderActive: '#070707', // Neutrals/Border/Strong
    label: '#2a2a2a', // Neutrals/Content/Primary
    labelSecondary: '#6d6d6d', // Neutrals/Content/Secondary
    labelMuted: '#8f8f8f', // Neutrals/Content/Muted — placeholder
    labelDisabled: '#cbcbcb', // Neutrals/Content/Disabled
    error: '#ec0d33', // Error/Content/Default
    success: '#229a14', // Success/Content/Default
    warning: '#be6a00', // Warning/Content/Default
    /** TextField Effects/xs — field shadow when shadow=Yes. */
    fieldShadowXs: '0 1px 2px rgba(0, 0, 0, 0.04)',
    /** TextField Effects/Focused Rings — 2px white gap + 4px focus halo. */
    fieldShadowFocused: '0 0 0 2px #ffffff, 0 0 0 4px rgba(7, 7, 7, 0.2)',
    /** Spinner ring track + active arc (loading=Yes). */
    spinnerTrack: 'rgba(7, 7, 7, 0.12)',
    spinnerActive: '#005cf8', // Brand/Surface/Base
  },
  menu: {
    /** Popover offset below the field. */
    offsetTop: 8,
    /** --sm — menu inner padding. */
    padding: 12,
    /** --lg — menu corner radius. */
    radius: 24,
    /** Popover elevation (role-implied, matches Combobox). */
    shadow: '0 1px 2px rgba(7, 7, 7, 0.06), 0 12px 32px rgba(7, 7, 7, 0.1)',
    /** --xxs — gap between rows / group blocks. */
    listGap: 4,
    maxHeight: 332,
  },
  /** Option row — reuses `dropdownItemTokens` (Basic / Icon style) scoped to
   *  the value/label/disabled/icon/description/selected/active axes that
   *  `<SelectOption>` actually exposes. */
  option: {
    geometry: {
      minHeight: dropdownItemTokens.geometry.heightBasic,
      radius: dropdownItemTokens.geometry.radius,
      paddingInline: dropdownItemTokens.geometry.paddingInlineIcons,
      gap: dropdownItemTokens.geometry.gapMainBasic,
      iconSize: dropdownItemTokens.geometry.leadingIconSize,
      checkboxSize: dropdownItemTokens.geometry.checkboxSize,
      checkboxBox: dropdownItemTokens.geometry.checkboxBox,
      checkboxRadius: dropdownItemTokens.geometry.checkboxRadius,
      borderWidth: dropdownItemTokens.geometry.borderWidth,
    },
    color: {
      bg: dropdownItemTokens.color.surfaceDefault,
      bgHover: dropdownItemTokens.color.surfaceHover,
      bgSelected: dropdownItemTokens.color.surfaceActiveBrand,
      bgDisabled: dropdownItemTokens.color.surfaceDisabled,
      borderHover: dropdownItemTokens.color.borderHover,
      borderSelected: dropdownItemTokens.color.borderActiveBrand,
      label: dropdownItemTokens.color.label,
      labelSelected: dropdownItemTokens.color.labelActiveBrand,
      labelDisabled: dropdownItemTokens.color.labelDisabled,
      sublabel: dropdownItemTokens.color.subLabel,
      checkboxBg: dropdownItemTokens.color.checkboxBg,
      checkboxBorder: dropdownItemTokens.color.checkboxBorder,
    },
    typography: dropdownItemTokens.typography,
  },
} as const;

// ─── Text Input tokens ──────────────────────────────────────────────────────
// Sourced from Figma "Text Input [1.0]" (node 4818:7159 / 4828:4393).
// Variant axes: Shadow (false|true) × Disabled × Pill (false|true) ×
// State (default|error|success). Interaction states: hover / focus-within /
// focus-visible, readonly.

export const textInputTokens = {
  geometry: {
    /** Figma TextField/FixedHeight-Field — single-line field height. */
    fieldHeight:    60,
    /** Figma TextField/Radius Default. */
    fieldRadius:    16,
    /** Figma --pill (9999) — Pill=Yes radius. */
    fieldRadiusPill: 9999,
    /** Figma TextField/Left Padding-Field (18) + 1px border = 19. */
    padLeft:        19,
    /** Figma TextField/Right Padding-Field (12) + 1px border = 13. */
    padRight:       13,
    /** Figma TextField/Pill Padding (22) + 1px border = 23. */
    padLeftPill:    23,
    /** Figma Read Only / Disabled padding (no border) = 18. */
    padBorderless:  18,
    /** Figma TextField/Border — field border width. */
    borderWidth:    1,
    /** Figma TextField/Space Between Containers — header / field / footer gap. */
    stackGap:       4,
    /** Figma --xxs — gap between header items (title, asterisk, optional). */
    headerItemGap:  4,
  },
  typography: {
    /** TypeScale/Label-md-Medium — title + input text. */
    label:    { size: 14, weight: 500, lineHeight: 1.4, letterSpacing: -0.21 },
    /** TypeScale/Label-md-Bold — required asterisk. */
    required: { size: 14, weight: 700, lineHeight: 1.4, letterSpacing: -0.21 },
    /** TypeScale/Label-md-Regular — "(Optional)" suffix. */
    optional: { size: 14, weight: 400, lineHeight: 1.4, letterSpacing: -0.154 },
    /** TypeScale/Label-sm-Regular — helper/error/success footer text. */
    helper:   { size: 12, weight: 400, lineHeight: 1.5 },
  },
  color: {
    fieldBg:            '#ffffff', // Neutrals/Surface/Clear
    fieldBorder:        '#e1e1e1', // Neutrals/Border/Default
    fieldBgHover:       'rgba(7, 7, 7, 0.04)', // Neutrals/Overlays/Light x2
    fieldBgFocusWithin: 'rgba(7, 7, 7, 0.02)', // Neutrals/Overlays/Light x3
    fieldBorderFocus:   '#070707', // Neutrals/Border/Strong
    fieldBgDisabled:    '#f2f2f2', // Neutrals/Surface/Disabled
    textPrimary:        '#2a2a2a', // Neutrals/Content/Primary
    textSecondary:      '#6d6d6d', // Neutrals/Content/Secondary
    textMuted:          '#8f8f8f', // Neutrals/Content/Muted (placeholder)
    textDisabled:       '#cbcbcb', // Neutrals/Content/Disabled
    error:              '#ec0d33', // Error/Content/Default
    success:            '#229a14', // Success/Content/Default
  },
  shadow: {
    /** Figma TextField Effects/xs — field shadow when Shadow=Yes. */
    fieldXs: '0 1px 2px rgba(0, 0, 0, 0.04)',
    /** Figma TextField Effects/Focused Rings — 2px white gap + 4px halo. */
    focusRing: '0 0 0 2px #ffffff, 0 0 0 4px rgba(7, 7, 7, 0.2)',
  },
} as const;

// ─── Text Area tokens ───────────────────────────────────────────────────────
// Sourced from Figma "Text Area [1.0]" (node 4865:11865).
// Variant axes: State (default|error|readonly) × Pill (false|true) ×
// Shadow (false|true) × Disabled. Plus v4 auto-resize variant.

export const textAreaTokens = {
  geometry: {
    /** Figma InputField Container fixed height. */
    fieldHeight:      120,
    /** Figma TextField/Radius Default. */
    fieldRadius:      16,
    /** Figma --lg (24) — Pill=Yes radius. */
    fieldRadiusPill:  24,
    /** Figma TextField/Left Padding-Field (18) + 1px border = 19. */
    padLeft:          19,
    /** Figma TextField/Right Padding-Field (12) + 1px border = 13. */
    padRight:         13,
    /** Figma py — vertical padding inside the field. */
    padY:             19,
    /** Figma TextField/Pill Padding (22) + 1px border = 23. */
    padLeftPill:      23,
    /** Figma Read Only / Disabled padding (no border) = 18. */
    padBorderless:    18,
    /** Figma TextField/Border — field border width. */
    borderWidth:      1,
    /** Figma TextField/Content Spacing-Field — textarea -> count row gap. */
    innerGap:         8,
    /** Figma TextField/Space Between Containers — header / field / footer gap. */
    stackGap:         4,
    /** Figma TextField/Content Spacing-Header — title row / hint gap. */
    headerGap:        4,
    /** Figma --xxs — gap between header items. */
    headerItemGap:    4,
    /** Figma header info icon size. */
    headerIconSize:   16,
    /** Figma Footer icon + alert glyph size. */
    footerIconSize:   16,
    /** Figma TextField/Content Spacing-Footer. */
    footerGap:        6,
    /** Figma 376 fixed width on the captured variant. */
    defaultWidth:     376,
  },
  counter: {
    /** Figma TypeScale/Overline-sm — counter text. */
    fontSize:      10,
    lineHeight:    1.5,
    letterSpacing: 0.15,
    /** Figma Resize glyph size. */
    resizeIconSize: 12,
    /** Figma gap between counter and resize glyph. */
    gap:           6,
  },
  typography: {
    /** TypeScale/Label-md-Medium — title + textarea text. */
    label:    { size: 14, weight: 500, lineHeight: 1.4, letterSpacing: -0.21 },
    /** TypeScale/Label-md-Bold — required asterisk. */
    required: { size: 14, weight: 700, lineHeight: 1.4, letterSpacing: -0.21 },
    /** TypeScale/Label-md-Regular — "(Optional)" suffix. */
    optional: { size: 14, weight: 400, lineHeight: 1.4, letterSpacing: -0.154 },
    /** TypeScale/Label-sm-Regular — hint + footer text. */
    helper:   { size: 12, weight: 400, lineHeight: 1.5 },
    /** Footer help/info text. */
    footer:   { size: 12, weight: 500, lineHeight: 1.5 },
  },
  color: {
    fieldBg:            '#ffffff', // Neutrals/Surface/Clear
    fieldBorder:        '#e1e1e1', // Neutrals/Border/Default
    fieldBgHover:       'rgba(7, 7, 7, 0.04)', // Neutrals/Overlays/Light x2
    fieldBgFocusWithin: 'rgba(7, 7, 7, 0.02)', // Neutrals/Overlays/Light x3
    fieldBorderFocus:   '#070707', // Neutrals/Border/Strong
    fieldBgReadOnly:    '#fcfcfc', // Neutrals/Surface/Default
    fieldBgDisabled:    '#f2f2f2', // Neutrals/Surface/Disabled
    textPrimary:        '#2a2a2a', // Neutrals/Content/Primary
    textSecondary:      '#6d6d6d', // Neutrals/Content/Secondary
    textMuted:          '#8f8f8f', // Neutrals/Content/Muted (placeholder, counter)
    textDisabled:       '#cbcbcb', // Neutrals/Content/Disabled
    error:              '#ec0d33', // Error/Content/Default
    toolbarBorder:      '#e1e1e1', // Neutrals/Border/Default — v4 toolbar separator
  },
  shadow: {
    /** Figma TextField Effects/xs — field shadow when Shadow=Yes. */
    fieldXs: '0 1px 2px rgba(0, 0, 0, 0.04)',
    /** Figma TextField Effects/Focused Rings — 2px white gap + 4px halo. */
    focusRing: '0 0 0 2px #ffffff, 0 0 0 4px rgba(7, 7, 7, 0.2)',
  },
} as const;

// ─── Tab Menu tokens ────────────────────────────────────────────────────────
// Sourced from Figma "Tab Menu Horizontal [1.0]" (node 5289:9963) and
// "Tab Menu Styles [1.0]" (node 5334:73390).
// Composes tabMenuItemTokens (horizontal items), tabMenuVerticalItemTokens
// (vertical sidebar items), and tabMenuVerticalTokens (vertical container).

export const tabMenuTokens = {
  horizontal: {
    /** Figma py-[14px] — vertical padding. */
    paddingBlock:   14,
    /** Figma gap-[12px] — gap between tabs. */
    gap:            12,
    /** Neutrals/Surface/Clear. */
    bg:             '#ffffff',
    /** Neutrals/Border/Subtle — top + bottom hairlines. */
    borderColor:    '#f2f2f2',
    borderWidth:    1,
  },
  styles: {
    /** Figma "Tab Menu Styles [1.0]" — card chrome dimensions. */
    gap:            12,
    padding:        20,
    radius:         8,
    /** Neutrals/Surface/Clear. */
    bg:             '#ffffff',
    /** Neutrals/Border/Subtle — top + bottom hairlines. */
    borderColor:    '#f2f2f2',
    borderWidth:    1,
    /** Web Dashboard sidebar fixed width. */
    sidebarWidth:   240,
  },
  compact: {
    /** Figma compact "more" button — pinned to the right edge. */
    offset:         12,
    padding:        2,
    radius:         999,
    /** Neutrals/Surface/Clear. */
    bg:             '#ffffff',
    /** stroke/soft-200. */
    borderColor:    '#e1e4ea',
    borderWidth:    1,
    /** Figma compact button drop shadow. */
    shadow:         '0 1px 2px 0 rgba(10, 13, 20, 0.03)',
    /** Neutrals/Content/Muted — chevron glyph. */
    iconColor:      '#8f8f8f',
    /** Brand/Border/Focused — keyboard focus ring. */
    focusRing:      '#87b3ff',
  },
} as const;

// ─── Rich Editor tokens ─────────────────────────────────────────────────────
// Sourced from Figma "Rich Editor" (node 4931:24669) — EditorIconButton
// toolbar over a contenteditable Text Input [1.0]-style field.

export const richEditorTokens = {
  geometry: {
    /** Figma TextField/Radius Default. */
    radius:         16,
    /** Figma --lg — pill variant radius. */
    radiusPill:     24,
    /** Figma min content area height. */
    minHeight:      120,
    /** Figma toolbar gap between icon buttons. */
    toolbarGap:     4,
    /** Figma toolbar padding. */
    toolbarPadding: 8,
    /** Figma content padding. */
    contentPadding: 16,
    /** Figma toolbar border width. */
    borderWidth:    1,
    /** Figma blockquote left border width. */
    blockquoteBorderWidth: 3,
    /** Figma code block radius. */
    codeBlockRadius: 8,
  },
  typography: {
    /** Content area body text. */
    content: { size: 14, weight: 400, lineHeight: 1.6, letterSpacing: -0.154 },
    /** Code block monospace text. */
    code:    { size: 13 },
  },
  color: {
    bg:               '#ffffff', // Neutrals/Surface/Clear
    border:           '#e1e1e1', // Neutrals/Border/Default
    text:             '#2a2a2a', // Neutrals/Content/Primary
    muted:            '#8f8f8f', // Neutrals/Content/Muted — placeholder
    toolbarBg:        'rgba(7, 7, 7, 0.02)', // Neutrals/Overlays/Light x3
    codeBlockBg:      '#f2f2f2', // Neutrals/Surface/Disabled
    blockquoteBorder: '#e1e1e1', // Neutrals/Border/Default
    /** Neutrals/Border/Strong — focus-within border. */
    focusBorder:      '#070707',
    /** Error/Content/Default — error state border. */
    errorBorder:      '#ec0d33',
    /** Disabled state. */
    disabledBg:       '#f2f2f2', // Neutrals/Surface/Disabled
    disabledText:     '#cbcbcb', // Neutrals/Content/Disabled
  },
  shadow: {
    /** Keyboard focus ring — the neutral field-box ring (white gap + Neutrals/Border/Focused). */
    focusRing: '0 0 0 2px #ffffff, 0 0 0 4px rgba(7, 7, 7, 0.2)',
  },
} as const;

// ─── Form Layout tokens ─────────────────────────────────────────────────────
// Sourced from FormLayout component — a unified wrapper for form blocks with
// layout variants: vertical | horizontal | grid | inline.
// Also references StepsIndicatorFormLayout (node 7347:57714).

export const formLayoutTokens = {
  gap: {
    /** Default gap for vertical column layout. */
    vertical:   16,
    /** Default gap for horizontal row layout. */
    horizontal: 24,
    /** Default gap for grid layout. */
    grid:       16,
    /** Default gap for inline layout. */
    inline:     12,
    /** Gap between fields inside lists column (matches Figma --sm). */
    fields:     12,
  },
  /** Default column count for grid layout. */
  gridColumns:   2,
  stepsIndicator: {
    /** Figma fixed container width. */
    width:        832,
    /** Figma --xxl — container inner padding. */
    padding:      48,
    /** Figma container corner radius. */
    radius:       64,
    /** Figma --xl — gap between sections. */
    gap:          32,
    /** Figma --md border — container border width. */
    borderWidth:  1.5,
    /** Figma --sm — gap between form fields. */
    fieldsGap:    12,
    /** Figma content row gap. */
    contentGap:   10,
    /** Figma --sm — heading -> description gap. */
    headingGap:   12,
    /** Figma upload field gap (Spacing/xs). */
    uploadGap:    8,
  },
  stepsIndicatorColor: {
    surface:      '#ffffff', // Neutrals/Surface/Clear
    border:       '#e1e1e1', // Neutrals/Border/Default
    heading:      '#2a2a2a', // Neutrals/Content/Primary
    description:  '#6d6d6d', // Neutrals/Content/Secondary
    required:     '#ec0d33', // Error/Content/Default
  },
  stepsIndicatorTypography: {
    heading:     { size: 28, weight: 700, lineHeight: 1.3, letterSpacing: -0.28 },
    description: { size: 16, weight: 400, lineHeight: 1.5, letterSpacing: -0.176 },
    label:       { size: 14, weight: 500, lineHeight: 1.4, letterSpacing: -0.21 },
    required:    { size: 14, weight: 700 },
  },
  stepsIndicatorShadow: {
    /** Overlay - Floating Actions/Overlay — Shadow=No. */
    floatingOverlay:
      '0 619px 173px 0 rgba(0,0,0,0), 0 396px 158px 0 rgba(0,0,0,0.01), 0 223px 134px 0 rgba(0,0,0,0.02), 0 99px 99px 0 rgba(0,0,0,0.03), 0 25px 54px 0 rgba(0,0,0,0.04)',
    /** Skeuomorphic raised shadow — Shadow=Yes. */
    skeuomorphic:
      'inset 0 1px 2px 0 rgba(255,255,255,0.12), 0 0 0 0.8px #f2f2f2, 0 1.5px 3px 0 rgba(7,7,7,0.08), 0 4px 4px 0 rgba(7,7,7,0.06), 0 12px 6px 0 rgba(7,7,7,0.04), 0 16px 8px 0 rgba(7,7,7,0.02)',
  },
} as const;
// ─── ProgressBar tokens ──────────────────────────────────────────────────────
// Sourced from Figma "ProgressBar" (node 4931:52400).
// Variant axis: Percentage (0/10/20/30/40/50/60/70/80/90/100) — purely visual
// demos of fill progression; the production component is generic over value/max.
// Structure: BG rail 320×6 + Fill rail scaled horizontally by value/max.

export const progressBarTokens = {
  geometry: {
    /** Figma ProgressBar frame width — reference size at 100% zoom. */
    width:        320,
    /** Figma BG / Fill height = 6 (matches Slider track). */
    trackHeight:  6,
    /** Figma corner radius = Full (999) on BG and Fill. */
    trackRadius:  999,
  },
  track: {
    /** Figma Neutrals/Surface/Disabled — unfilled portion. */
    bg:   '#f2f2f2',
    /** Figma Brand/Surface/Base — filled portion. */
    fill: '#005cf8',
  },
  motion: {
    /** Fill transition — matches DS Skeleton/Loader easing. */
    fillTransition: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
  },
} as const;

// ────────────────────────────────────────────────────────────────
// PROGRESS BAR SEGMENTS
// Figma: Progress Bar Items [2.0] — node 7267:19471.
// Continuous horizontal fill inside a bordered 299×32 track, with an
// optional pill radius and a centered label. 22 Figma variants =
// 11 percentages × 2 pill states (all render from a single continuous
// Progress rect scaled to `value`, plus a full-width 20%-opacity Base
// overlay). No true segment gaps in the source design.
// baseBg uses the Figma Brand/Surface/Clear hex (#ebf2ff @ 0.2) rather
// than the repo's shared color.brand.surface.clear token, which has
// drifted to #cedfff; component-scoped to preserve Figma fidelity.
// ────────────────────────────────────────────────────────────────

export const progressBarSegmentsTokens = {
  geometry: {
    /** Figma Progress Bar Items [2.0] — component frame width (7267:19461..19467). */
    width:       299,
    /** Figma Sizing/32 — component frame height. */
    height:      32,
    /** Figma Border/1 — 1px solid border on track. */
    borderWidth: 1,
    /** Figma Radius/8 — track corner radius when Pill=No. */
    radius:      8,
    /** Figma Full/Radius/999 — track corner radius when Pill=Yes. */
    radiusPill:  999,
  },
  color: {
    /** Figma Neutrals/Surface/Clear — track background. */
    trackBg:     '#ffffff',
    /** Figma Neutrals/Border/Light — track 1px border. */
    trackBorder: '#fcfcfc',
    /** Figma Brand/Surface/Clear @ 20% opacity — full-width faint base overlay. */
    baseBg:      'rgba(235, 242, 255, 0.2)',
    /** Figma Brand/Surface/Clear — progress fill. */
    fillBg:      '#ebf2ff',
    /** Figma Neutrals/Content/Primary — centered label text. */
    label:       '#2a2a2a',
  },
  typography: {
    label: {
      /** Figma TypeScale/Label-sm-Medium/Font. */
      fontFamily:    'Satoshi',
      /** Figma label font-size — 10px. */
      fontSize:      10,
      /** Figma Font Weight/SemiBold. */
      fontWeight:    600,
      /** Figma leading[1.5]. */
      lineHeight:    1.5,
      /** Figma tracking[0]. */
      letterSpacing: 0,
    },
  },
  motion: {
    /** Fill width transition; suppressed under prefers-reduced-motion. */
    fillTransition: 'width 200ms ease-out',
  },
} as const;


// ─── IntensityProgressBar ────────────────────────────────────────────────────
// Figma "Intensity Progress Bar [1.0]" (5308:16742). 3 variants: Intensity={Low, Medium, High}.

export const intensityProgressBarTokens = {
  geometry: {
    cardPadding:  20, // Figma md-20
    cardRadius:   24, // Figma Radius/24
    cardGap:      12, // Figma Spacing/12
    cardBorder:   1,  // Figma Border/1
    trackHeight:  32, // Figma Progress Bar Items track height
    trackRadius:  8,  // Figma xs-8
    fillPadding:  4,  // Figma xxs
    cursorWidth:  8,  // Figma Progress Line width (Blue)
    cursorHeight: 24, // Figma trackHeight - 2 * fillPadding
    cursorRadius: 4,  // Figma Radius/4
    tickCount:    24, // Figma repeated ProgressBarItems (empty) count in Description row
    tickWidth:    4,    // Figma tick (Flat Horizontal item resized to 4×20)
    tickHeight:   20,   // Figma tick height
    titleGap:     6,    // Figma Title & Detail row gap
  },
  color: {
    cardSurface:  '#ffffff',            // Neutrals/Surface/Clear
    cardBorder:   '#e1e1e1',            // Neutrals/Border/Default
    trackSurface: '#f2f2f2',            // Neutrals/Surface/Disabled
    /** Figma Brand/Surface/Clear (this component's node reports #ebf2ff — distinct from the shared colorBrandSurface.clear). */
    fillSurface:  '#ebf2ff',
    cursorFill:   '#005cf8',            // Brand/Surface/Base
    tickFill:     'rgba(7, 7, 7, 0.08)', // Neutrals/Overlays/Soft
    titleText:    '#2a2a2a',            // Neutrals/Content/Primary
    percentText:  '#8f8f8f',            // Neutrals/Content/Muted
    scaleText:    '#6d6d6d',            // Neutrals/Content/Secondary
  },
  typography: {
    /** Figma Label/Large SemiBold. */
    title:   { fontFamily: 'Satoshi', size: 16, weight: 700, lineHeight: 1.4, letterSpacing: -0.24 },
    /** Figma Body/X Small. */
    percent: { fontFamily: 'Satoshi', size: 12, weight: 400, lineHeight: 1.4, letterSpacing: 0 },
    /** Figma Label/Large Medium. */
    scale:   { fontFamily: 'Satoshi', size: 16, weight: 500, lineHeight: 1.4, letterSpacing: -0.24 },
  },
  shadow: {
    /** Figma Normal Shadows/Soft — Effect(DROP_SHADOW, #0707071F ≈ rgba(7,7,7,0.12), offset (0, 8), blur 10). */
    card: '0 8px 10px rgba(7, 7, 7, 0.12)',
  },
  /** Figma variant → track fill percentage (fill edge measured in Figma). */
  value: {
    low:    0,
    medium: 60,
    high:   100,
  },
} as const;
