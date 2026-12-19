// GENERATED FILE. Do not edit by hand.
// Source: @orvain/tokens (Style Dictionary build). Regenerate with
// `node packages/flutter/tool/generate.mjs`.

import 'package:flutter/widgets.dart';

import 'foundations.g.dart';

/// The Orvain type scale: one [TextStyle] per Figma text style. Styles carry
/// no colour; they take it from the surrounding text.
///
/// Read them with `context.orvain.text.h2`. Pick a size set with
/// [OrvainTextStyles.mobile], [OrvainTextStyles.tablet] or [OrvainTextStyles.desktop].
@immutable
class OrvainTextStyles {
  /// Creates a text style set.
  const OrvainTextStyles({
    required this.display,
    required this.h1,
    required this.h2,
    required this.h3,
    required this.h4,
    required this.h5,
    required this.h6,
    required this.bodyL,
    required this.bodyMd,
    required this.bodySm,
    required this.bodyXs,
    required this.captionMd,
    required this.captionSm,
    required this.captionXs,
    required this.labelLSemiBold,
    required this.labelLMedium,
    required this.labelLRegular,
    required this.labelMdBold,
    required this.labelMdMedium,
    required this.labelMdRegular,
    required this.labelSmSemiBold,
    required this.labelSmMedium,
    required this.labelSmRegular,
    required this.overlineMd,
    required this.overlineSm,
    required this.footnote,
  });

  /// `--orvain-type-scale-*-display-*`
  final TextStyle display;

  /// `--orvain-type-scale-*-h1-*`
  final TextStyle h1;

  /// `--orvain-type-scale-*-h2-*`
  final TextStyle h2;

  /// `--orvain-type-scale-*-h3-*`
  final TextStyle h3;

  /// `--orvain-type-scale-*-h4-*`
  final TextStyle h4;

  /// `--orvain-type-scale-*-h5-*`
  final TextStyle h5;

  /// `--orvain-type-scale-*-h6-*`
  final TextStyle h6;

  /// `--orvain-type-scale-*-body-l-*`
  final TextStyle bodyL;

  /// `--orvain-type-scale-*-body-md-*`
  final TextStyle bodyMd;

  /// `--orvain-type-scale-*-body-sm-*`
  final TextStyle bodySm;

  /// `--orvain-type-scale-*-body-xs-*`
  final TextStyle bodyXs;

  /// `--orvain-type-scale-*-caption-md-*`
  final TextStyle captionMd;

  /// `--orvain-type-scale-*-caption-sm-*`
  final TextStyle captionSm;

  /// `--orvain-type-scale-*-caption-xs-*`
  final TextStyle captionXs;

  /// `--orvain-type-scale-*-label-l-semi-bold-*`
  final TextStyle labelLSemiBold;

  /// `--orvain-type-scale-*-label-l-medium-*`
  final TextStyle labelLMedium;

  /// `--orvain-type-scale-*-label-l-regular-*`
  final TextStyle labelLRegular;

  /// `--orvain-type-scale-*-label-md-bold-*`
  final TextStyle labelMdBold;

  /// `--orvain-type-scale-*-label-md-medium-*`
  final TextStyle labelMdMedium;

  /// `--orvain-type-scale-*-label-md-regular-*`
  final TextStyle labelMdRegular;

  /// `--orvain-type-scale-*-label-sm-semi-bold-*`
  final TextStyle labelSmSemiBold;

  /// `--orvain-type-scale-*-label-sm-medium-*`
  final TextStyle labelSmMedium;

  /// `--orvain-type-scale-*-label-sm-regular-*`
  final TextStyle labelSmRegular;

  /// `--orvain-type-scale-*-overline-md-*`
  final TextStyle overlineMd;

  /// `--orvain-type-scale-*-overline-sm-*`
  final TextStyle overlineSm;

  /// `--orvain-type-scale-*-footnote-*`
  final TextStyle footnote;

  /// Sizes for phones (the default).
  static const OrvainTextStyles mobile = OrvainTextStyles(
    display: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 48,
        fontWeight: FontWeight.w700,
        height: 1,
        letterSpacing: -1.92,
        leadingDistribution: TextLeadingDistribution.even),
    h1: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 42,
        fontWeight: FontWeight.w900,
        height: 1.2,
        letterSpacing: -0.42,
        leadingDistribution: TextLeadingDistribution.even),
    h2: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: -0.32,
        leadingDistribution: TextLeadingDistribution.even),
    h3: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 28,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: -0.28,
        leadingDistribution: TextLeadingDistribution.even),
    h4: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 24,
        fontWeight: FontWeight.w600,
        height: 1.3,
        letterSpacing: -0.12,
        leadingDistribution: TextLeadingDistribution.even),
    h5: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w500,
        height: 1.3,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    h6: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.3,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    bodyL: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: -0.27,
        leadingDistribution: TextLeadingDistribution.even),
    bodyMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: -0.176,
        leadingDistribution: TextLeadingDistribution.even),
    bodySm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.084,
        leadingDistribution: TextLeadingDistribution.even),
    bodyXs: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    captionMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.21,
        leadingDistribution: TextLeadingDistribution.even),
    captionSm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.3,
        letterSpacing: -0.18,
        leadingDistribution: TextLeadingDistribution.even),
    captionXs: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 10,
        fontWeight: FontWeight.w400,
        height: 1.3,
        letterSpacing: -0.11,
        leadingDistribution: TextLeadingDistribution.even),
    labelLSemiBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w700,
        height: 1.4,
        letterSpacing: -0.24,
        leadingDistribution: TextLeadingDistribution.even),
    labelLMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: -0.24,
        leadingDistribution: TextLeadingDistribution.even),
    labelLRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.24,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w700,
        height: 1.4,
        letterSpacing: -0.154,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: -0.154,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmSemiBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w700,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    overlineMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0.21,
        leadingDistribution: TextLeadingDistribution.even),
    overlineSm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 10,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0.15,
        leadingDistribution: TextLeadingDistribution.even),
    footnote: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
  );

  /// Sizes for tablets.
  static const OrvainTextStyles tablet = OrvainTextStyles(
    display: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 64,
        fontWeight: FontWeight.w700,
        height: 1,
        letterSpacing: -2.56,
        leadingDistribution: TextLeadingDistribution.even),
    h1: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 52,
        fontWeight: FontWeight.w900,
        height: 1.2,
        letterSpacing: -0.52,
        leadingDistribution: TextLeadingDistribution.even),
    h2: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 40,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: -0.4,
        leadingDistribution: TextLeadingDistribution.even),
    h3: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 32,
        fontWeight: FontWeight.w700,
        height: 1.3,
        letterSpacing: -0.32,
        leadingDistribution: TextLeadingDistribution.even),
    h4: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 28,
        fontWeight: FontWeight.w600,
        height: 1.3,
        letterSpacing: -0.14,
        leadingDistribution: TextLeadingDistribution.even),
    h5: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 20,
        fontWeight: FontWeight.w500,
        height: 1.3,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    h6: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w500,
        height: 1.3,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    bodyL: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 22,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: -0.33,
        leadingDistribution: TextLeadingDistribution.even),
    bodyMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: -0.198,
        leadingDistribution: TextLeadingDistribution.even),
    bodySm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.084,
        leadingDistribution: TextLeadingDistribution.even),
    bodyXs: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    captionMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.21,
        leadingDistribution: TextLeadingDistribution.even),
    captionSm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.3,
        letterSpacing: -0.18,
        leadingDistribution: TextLeadingDistribution.even),
    captionXs: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 10,
        fontWeight: FontWeight.w400,
        height: 1.3,
        letterSpacing: -0.11,
        leadingDistribution: TextLeadingDistribution.even),
    labelLSemiBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w700,
        height: 1.4,
        letterSpacing: -0.24,
        leadingDistribution: TextLeadingDistribution.even),
    labelLMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: -0.24,
        leadingDistribution: TextLeadingDistribution.even),
    labelLRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.24,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w700,
        height: 1.4,
        letterSpacing: -0.154,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: -0.154,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.154,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmSemiBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w700,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    overlineMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0.24,
        leadingDistribution: TextLeadingDistribution.even),
    overlineSm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0.18,
        leadingDistribution: TextLeadingDistribution.even),
    footnote: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 13,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
  );

  /// Sizes for desktop and web.
  static const OrvainTextStyles desktop = OrvainTextStyles(
    display: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 80,
        fontWeight: FontWeight.w700,
        height: 1,
        letterSpacing: -3.2,
        leadingDistribution: TextLeadingDistribution.even),
    h1: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 62,
        fontWeight: FontWeight.w900,
        height: 1.2,
        letterSpacing: -0.62,
        leadingDistribution: TextLeadingDistribution.even),
    h2: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 48,
        fontWeight: FontWeight.w700,
        height: 1.2,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    h3: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 40,
        fontWeight: FontWeight.w700,
        height: 1.3,
        letterSpacing: -0.4,
        leadingDistribution: TextLeadingDistribution.even),
    h4: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 32,
        fontWeight: FontWeight.w600,
        height: 1.3,
        letterSpacing: -0.16,
        leadingDistribution: TextLeadingDistribution.even),
    h5: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 24,
        fontWeight: FontWeight.w500,
        height: 1.3,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    h6: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 20,
        fontWeight: FontWeight.w500,
        height: 1.3,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    bodyL: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 24,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: -0.36,
        leadingDistribution: TextLeadingDistribution.even),
    bodyMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 20,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: -0.22,
        leadingDistribution: TextLeadingDistribution.even),
    bodySm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: -0.096,
        leadingDistribution: TextLeadingDistribution.even),
    bodyXs: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    captionMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.24,
        leadingDistribution: TextLeadingDistribution.even),
    captionSm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.3,
        letterSpacing: -0.21,
        leadingDistribution: TextLeadingDistribution.even),
    captionXs: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 12,
        fontWeight: FontWeight.w400,
        height: 1.3,
        letterSpacing: -0.132,
        leadingDistribution: TextLeadingDistribution.even),
    labelLSemiBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w700,
        height: 1.4,
        letterSpacing: -0.27,
        leadingDistribution: TextLeadingDistribution.even),
    labelLMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: -0.27,
        leadingDistribution: TextLeadingDistribution.even),
    labelLRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.27,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w700,
        height: 1.4,
        letterSpacing: -0.176,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 16,
        fontWeight: FontWeight.w500,
        height: 1.4,
        letterSpacing: -0.176,
        leadingDistribution: TextLeadingDistribution.even),
    labelMdRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.4,
        letterSpacing: -0.154,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmSemiBold: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w700,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmMedium: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    labelSmRegular: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w400,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
    overlineMd: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 18,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0.27,
        leadingDistribution: TextLeadingDistribution.even),
    overlineSm: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0.21,
        leadingDistribution: TextLeadingDistribution.even),
    footnote: TextStyle(
        fontFamily: OrvainFonts.primary,
        fontSize: 14,
        fontWeight: FontWeight.w500,
        height: 1.5,
        letterSpacing: 0,
        leadingDistribution: TextLeadingDistribution.even),
  );

  /// A copy with the given styles replaced.
  OrvainTextStyles copyWith({
    TextStyle? display,
    TextStyle? h1,
    TextStyle? h2,
    TextStyle? h3,
    TextStyle? h4,
    TextStyle? h5,
    TextStyle? h6,
    TextStyle? bodyL,
    TextStyle? bodyMd,
    TextStyle? bodySm,
    TextStyle? bodyXs,
    TextStyle? captionMd,
    TextStyle? captionSm,
    TextStyle? captionXs,
    TextStyle? labelLSemiBold,
    TextStyle? labelLMedium,
    TextStyle? labelLRegular,
    TextStyle? labelMdBold,
    TextStyle? labelMdMedium,
    TextStyle? labelMdRegular,
    TextStyle? labelSmSemiBold,
    TextStyle? labelSmMedium,
    TextStyle? labelSmRegular,
    TextStyle? overlineMd,
    TextStyle? overlineSm,
    TextStyle? footnote,
  }) {
    return OrvainTextStyles(
      display: display ?? this.display,
      h1: h1 ?? this.h1,
      h2: h2 ?? this.h2,
      h3: h3 ?? this.h3,
      h4: h4 ?? this.h4,
      h5: h5 ?? this.h5,
      h6: h6 ?? this.h6,
      bodyL: bodyL ?? this.bodyL,
      bodyMd: bodyMd ?? this.bodyMd,
      bodySm: bodySm ?? this.bodySm,
      bodyXs: bodyXs ?? this.bodyXs,
      captionMd: captionMd ?? this.captionMd,
      captionSm: captionSm ?? this.captionSm,
      captionXs: captionXs ?? this.captionXs,
      labelLSemiBold: labelLSemiBold ?? this.labelLSemiBold,
      labelLMedium: labelLMedium ?? this.labelLMedium,
      labelLRegular: labelLRegular ?? this.labelLRegular,
      labelMdBold: labelMdBold ?? this.labelMdBold,
      labelMdMedium: labelMdMedium ?? this.labelMdMedium,
      labelMdRegular: labelMdRegular ?? this.labelMdRegular,
      labelSmSemiBold: labelSmSemiBold ?? this.labelSmSemiBold,
      labelSmMedium: labelSmMedium ?? this.labelSmMedium,
      labelSmRegular: labelSmRegular ?? this.labelSmRegular,
      overlineMd: overlineMd ?? this.overlineMd,
      overlineSm: overlineSm ?? this.overlineSm,
      footnote: footnote ?? this.footnote,
    );
  }

  /// Blends towards [other] by [t] (0 = this, 1 = other).
  OrvainTextStyles lerp(OrvainTextStyles? other, double t) {
    if (other == null) return this;
    return OrvainTextStyles(
      display: TextStyle.lerp(display, other.display, t)!,
      h1: TextStyle.lerp(h1, other.h1, t)!,
      h2: TextStyle.lerp(h2, other.h2, t)!,
      h3: TextStyle.lerp(h3, other.h3, t)!,
      h4: TextStyle.lerp(h4, other.h4, t)!,
      h5: TextStyle.lerp(h5, other.h5, t)!,
      h6: TextStyle.lerp(h6, other.h6, t)!,
      bodyL: TextStyle.lerp(bodyL, other.bodyL, t)!,
      bodyMd: TextStyle.lerp(bodyMd, other.bodyMd, t)!,
      bodySm: TextStyle.lerp(bodySm, other.bodySm, t)!,
      bodyXs: TextStyle.lerp(bodyXs, other.bodyXs, t)!,
      captionMd: TextStyle.lerp(captionMd, other.captionMd, t)!,
      captionSm: TextStyle.lerp(captionSm, other.captionSm, t)!,
      captionXs: TextStyle.lerp(captionXs, other.captionXs, t)!,
      labelLSemiBold: TextStyle.lerp(labelLSemiBold, other.labelLSemiBold, t)!,
      labelLMedium: TextStyle.lerp(labelLMedium, other.labelLMedium, t)!,
      labelLRegular: TextStyle.lerp(labelLRegular, other.labelLRegular, t)!,
      labelMdBold: TextStyle.lerp(labelMdBold, other.labelMdBold, t)!,
      labelMdMedium: TextStyle.lerp(labelMdMedium, other.labelMdMedium, t)!,
      labelMdRegular: TextStyle.lerp(labelMdRegular, other.labelMdRegular, t)!,
      labelSmSemiBold:
          TextStyle.lerp(labelSmSemiBold, other.labelSmSemiBold, t)!,
      labelSmMedium: TextStyle.lerp(labelSmMedium, other.labelSmMedium, t)!,
      labelSmRegular: TextStyle.lerp(labelSmRegular, other.labelSmRegular, t)!,
      overlineMd: TextStyle.lerp(overlineMd, other.overlineMd, t)!,
      overlineSm: TextStyle.lerp(overlineSm, other.overlineSm, t)!,
      footnote: TextStyle.lerp(footnote, other.footnote, t)!,
    );
  }
}
