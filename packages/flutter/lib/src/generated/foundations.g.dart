// GENERATED FILE. Do not edit by hand.
// Source: @orvain/tokens (Style Dictionary build). Regenerate with
// `node packages/flutter/tool/generate.mjs`.

import 'package:flutter/animation.dart';

/// Font families. Orvain does not ship font files: add Satoshi from Fontshare
/// (see the README). Without it, Flutter uses the platform font.
abstract final class OrvainFonts {
  /// `--orvain-typography-font-family-primary`
  static const String primary = 'Satoshi';

  /// `--orvain-typography-font-family-mono`
  static const String mono = 'JetBrains Mono';
}

/// Spacing scale in logical pixels (`space4` = 16).
abstract final class OrvainSpacing {
  /// `--orvain-global-spacing-px`
  static const double spacePx = 1;

  /// `--orvain-global-spacing-0-5`
  static const double space0p5 = 2;

  /// `--orvain-global-spacing-1`
  static const double space1 = 4;

  /// `--orvain-global-spacing-1-5`
  static const double space1p5 = 6;

  /// `--orvain-global-spacing-2`
  static const double space2 = 8;

  /// `--orvain-global-spacing-2-5`
  static const double space2p5 = 10;

  /// `--orvain-global-spacing-3`
  static const double space3 = 12;

  /// `--orvain-global-spacing-3-5`
  static const double space3p5 = 14;

  /// `--orvain-global-spacing-4`
  static const double space4 = 16;

  /// `--orvain-global-spacing-5`
  static const double space5 = 20;

  /// `--orvain-global-spacing-6`
  static const double space6 = 24;

  /// `--orvain-global-spacing-8`
  static const double space8 = 32;

  /// `--orvain-global-spacing-10`
  static const double space10 = 40;

  /// `--orvain-global-spacing-12`
  static const double space12 = 48;

  /// `--orvain-global-spacing-16`
  static const double space16 = 64;

  /// `--orvain-global-spacing-20`
  static const double space20 = 80;
}

/// Corner radii in logical pixels. `full` is the pill (a `StadiumBorder`).
abstract final class OrvainRadius {
  /// `--orvain-border-radius-none`
  static const double none = 0;

  /// `--orvain-border-radius-xs`
  static const double xs = 2;

  /// `--orvain-border-radius-sm`
  static const double sm = 4;

  /// `--orvain-border-radius-tag`
  static const double tag = 6;

  /// `--orvain-border-radius-md`
  static const double md = 8;

  /// `--orvain-border-radius-md-plus`
  static const double mdPlus = 10;

  /// `--orvain-border-radius-lg`
  static const double lg = 12;

  /// `--orvain-border-radius-lg-plus`
  static const double lgPlus = 14;

  /// `--orvain-border-radius-xl`
  static const double xl = 16;

  /// `--orvain-border-radius-xl-plus`
  static const double xlPlus = 20;

  /// `--orvain-border-radius-2xl`
  static const double xxl = 24;

  /// `--orvain-border-radius-full`
  static const double full = 9999;
}

/// Border widths in logical pixels. `sm` is the hairline stroke.
abstract final class OrvainBorderWidth {
  /// `--orvain-border-width-none`
  static const double none = 0;

  /// `--orvain-border-width-hair`
  static const double hair = 0.5;

  /// `--orvain-border-width-sm`
  static const double sm = 1;

  /// `--orvain-border-width-md`
  static const double md = 2;

  /// `--orvain-border-width-lg`
  static const double lg = 4;
}

/// Screen width breakpoints in logical pixels.
abstract final class OrvainBreakpoints {
  /// `--orvain-breakpoint-mobile-min`
  static const double mobileMin = 320;

  /// `--orvain-breakpoint-mobile-max`
  static const double mobileMax = 767;

  /// `--orvain-breakpoint-tablet-min`
  static const double tabletMin = 768;

  /// `--orvain-breakpoint-tablet-max`
  static const double tabletMax = 1023;

  /// `--orvain-breakpoint-desktop-min`
  static const double desktopMin = 1024;

  /// `--orvain-breakpoint-desktop-max`
  static const double desktopMax = 3200;
}

/// Calm motion: durations, easing curves and the small distances and scales
/// the components animate with.
abstract final class OrvainMotion {
  /// `--orvain-motion-duration-instant`
  static const Duration durationInstant = Duration(milliseconds: 80);

  /// `--orvain-motion-duration-fast`
  static const Duration durationFast = Duration(milliseconds: 150);

  /// `--orvain-motion-duration-base`
  static const Duration durationBase = Duration(milliseconds: 250);

  /// `--orvain-motion-duration-slow`
  static const Duration durationSlow = Duration(milliseconds: 350);

  /// `--orvain-motion-duration-slower`
  static const Duration durationSlower = Duration(milliseconds: 400);

  /// `--orvain-motion-duration-slowest`
  static const Duration durationSlowest = Duration(milliseconds: 500);

  /// `--orvain-motion-duration-exit`
  static const Duration durationExit = Duration(milliseconds: 150);

  /// `--orvain-motion-delay-tooltip`
  static const Duration delayTooltip = Duration(milliseconds: 80);

  /// `--orvain-motion-delay-tooltip-out`
  static const Duration delayTooltipOut = Duration(milliseconds: 50);

  /// `--orvain-motion-delay-tooltip-move`
  static const Duration delayTooltipMove = Duration(milliseconds: 160);

  /// `--orvain-motion-spin-duration`
  static const Duration spinDuration = Duration(milliseconds: 900);

  /// `--orvain-motion-shimmer-duration`
  static const Duration shimmerDuration = Duration(milliseconds: 2000);

  /// `--orvain-motion-stagger-tight`
  static const Duration staggerTight = Duration(milliseconds: 40);

  /// `--orvain-motion-stagger-base`
  static const Duration staggerBase = Duration(milliseconds: 80);

  /// `--orvain-motion-easing-standard`
  static const Curve standard = Cubic(0.22, 1, 0.36, 1);

  /// `--orvain-motion-easing-swap`
  static const Curve swap = Cubic(0.42, 0, 0.58, 1);

  /// `--orvain-motion-easing-in-out`
  static const Curve inOut = Cubic(0.65, 0, 0.35, 1);

  /// `--orvain-motion-easing-exit`
  static const Curve exit = Cubic(0.4, 0, 1, 1);

  /// `--orvain-motion-easing-spring`
  static const Curve spring = Cubic(0.34, 1.36, 0.64, 1);

  /// `--orvain-motion-blur-sm`
  static const double blurSm = 2;

  /// `--orvain-motion-blur-md`
  static const double blurMd = 3;

  /// `--orvain-motion-blur-lg`
  static const double blurLg = 8;

  /// `--orvain-motion-distance-xs`
  static const double distanceXs = 4;

  /// `--orvain-motion-distance-sm`
  static const double distanceSm = 6;

  /// `--orvain-motion-distance-md`
  static const double distanceMd = 8;

  /// `--orvain-motion-distance-lg`
  static const double distanceLg = 12;

  /// `--orvain-motion-distance-xl`
  static const double distanceXl = 16;

  /// `--orvain-motion-scale-modal`
  static const double scaleModal = 0.96;

  /// `--orvain-motion-scale-menu`
  static const double scaleMenu = 0.97;

  /// `--orvain-motion-scale-tooltip`
  static const double scaleTooltip = 0.98;

  /// `--orvain-motion-scale-closing`
  static const double scaleClosing = 0.99;

  /// `--orvain-motion-scale-icon`
  static const double scaleIcon = 0.25;

  /// `--orvain-motion-scale-pop`
  static const double scalePop = 0.4;

  /// `--orvain-motion-scale-grab`
  static const double scaleGrab = 1.06;

  /// `--orvain-motion-scale-lift`
  static const double scaleLift = 1.05;

  /// `--orvain-motion-press-scale`
  static const double pressScale = 0.97;

  /// `--orvain-motion-press-scale-small`
  static const double pressScaleSmall = 0.94;

  /// `--orvain-motion-enter-offset`
  static const double enterOffset = 6;

  /// `--orvain-motion-enter-scale`
  static const double enterScale = 0.98;

  /// `--orvain-motion-exit-scale`
  static const double exitScale = 0.8;
}
