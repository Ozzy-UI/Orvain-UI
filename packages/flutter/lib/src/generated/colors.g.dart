// GENERATED FILE. Do not edit by hand.
// Source: @orvain/tokens (Style Dictionary build). Regenerate with
// `node packages/flutter/tool/generate.mjs`.

import 'package:flutter/widgets.dart';

/// Orvain colour roles, light and dark.
///
/// Read them with `context.orvain.colors`.
@immutable
class OrvainColors {
  /// Creates a colour set. Use [OrvainColors.light] or [OrvainColors.dark],
  /// or [copyWith] on one of them to change a few roles.
  const OrvainColors({
    required this.borderControl,
    required this.borderCool,
    required this.borderDefault,
    required this.borderDisabled,
    required this.borderFaint,
    required this.borderFocused,
    required this.borderGlass,
    required this.borderLight,
    required this.borderMuted,
    required this.borderMutedStrong,
    required this.borderOnDark,
    required this.borderOnDarkLine,
    required this.borderPurpleSoft,
    required this.borderSoft,
    required this.borderStrong,
    required this.borderSubtle,
    required this.brandBorderDefault,
    required this.brandBorderFocused,
    required this.brandBorderSoft,
    required this.brandBorderSubtle,
    required this.brandBorderTint,
    required this.brandContentDefault,
    required this.brandContentEmphasis,
    required this.brandContentOnDark,
    required this.brandContentOnSolid,
    required this.brandContentOnTint,
    required this.brandContentPressed,
    required this.brandContentStrong,
    required this.brandContentSubtle,
    required this.brandSurfaceBase,
    required this.brandSurfaceClear,
    required this.brandSurfaceDeep,
    required this.brandSurfaceDefault,
    required this.brandSurfaceHover,
    required this.brandSurfacePressed,
    required this.brandSurfaceSoft,
    required this.brandSurfaceSolid,
    required this.brandSurfaceSubtle,
    required this.brandSurfaceTint,
    required this.brandSurfaceTintOpaque,
    required this.brandSurfaceTintStrong,
    required this.brandSurfaceTrack,
    required this.contentCool,
    required this.contentDisabled,
    required this.contentFaint,
    required this.contentInverse,
    required this.contentInverted,
    required this.contentMuted,
    required this.contentMutedOnFill,
    required this.contentMutedOnStrongFill,
    required this.contentOnBright,
    required this.contentOnDark,
    required this.contentOnDarkFaint,
    required this.contentOnDarkMuted,
    required this.contentOnDarkPressed,
    required this.contentOnDarkSecondary,
    required this.contentOnDarkSoft,
    required this.contentOnLight,
    required this.contentOnSolid,
    required this.contentOnSolidSecondary,
    required this.contentOnSolidSubtle,
    required this.contentOutsideMonth,
    required this.contentPrimary,
    required this.contentPurple,
    required this.contentSecondary,
    required this.contentSecondaryOnFill,
    required this.contentSubtle,
    required this.errorBorderFocused,
    required this.errorBorderLine,
    required this.errorBorderNotice,
    required this.errorBorderSoft,
    required this.errorBorderSubtle,
    required this.errorBorderZone,
    required this.errorContentDefault,
    required this.errorContentOnTint,
    required this.errorContentPressed,
    required this.errorContentStrong,
    required this.errorContentStrongAlt,
    required this.errorSurfaceBadge,
    required this.errorSurfaceBase,
    required this.errorSurfaceClear,
    required this.errorSurfaceMeter,
    required this.errorSurfaceNotice,
    required this.errorSurfacePressed,
    required this.errorSurfaceSoft,
    required this.errorSurfaceSolid,
    required this.errorSurfaceSubtle,
    required this.errorSurfaceTint,
    required this.errorSurfaceZone,
    required this.focusError,
    required this.focusGap,
    required this.focusOnColor,
    required this.focusOnColorGap,
    required this.focusRing,
    required this.focusSuccess,
    required this.focusWarning,
    required this.interactionHoverBrandSecondary,
    required this.interactionHoverBrandTertiary,
    required this.interactionHoverErrorPrimary,
    required this.interactionHoverNeutral,
    required this.interactionHoverSuccessSecondary,
    required this.interactionHoverWarningSecondary,
    required this.interactionPressedSuccessSecondary,
    required this.interactionPressedWarningSecondary,
    required this.overlayBold,
    required this.overlayGlass,
    required this.overlayHeavy,
    required this.overlayInk,
    required this.overlayLight,
    required this.overlayLightX2,
    required this.overlayLightX3,
    required this.overlayMedium,
    required this.overlayOnColorHover,
    required this.overlayOnColorPressed,
    required this.overlaySoft,
    required this.overlayStrong,
    required this.overlayWhite,
    required this.overlayWhiteMedium,
    required this.overlayWhiteSoft,
    required this.successBorderFocused,
    required this.successBorderLine,
    required this.successBorderSoft,
    required this.successBorderSubtle,
    required this.successContentCheck,
    required this.successContentDefault,
    required this.successContentOnPressed,
    required this.successContentOnTint,
    required this.successContentPressed,
    required this.successContentStrong,
    required this.successSurfaceBase,
    required this.successSurfaceClear,
    required this.successSurfaceHover,
    required this.successSurfaceMeter,
    required this.successSurfaceNotice,
    required this.successSurfacePressed,
    required this.successSurfaceSoft,
    required this.successSurfaceSolid,
    required this.successSurfaceSubtle,
    required this.successSurfaceTint,
    required this.surfaceChip,
    required this.surfaceDark,
    required this.surfaceDarkPressed,
    required this.surfaceDarkSection,
    required this.surfaceDefault,
    required this.surfaceDisabled,
    required this.surfaceGlyphEmpty,
    required this.surfaceInverse,
    required this.surfaceLight,
    required this.surfaceMuted,
    required this.surfaceMutedStrong,
    required this.surfaceOffline,
    required this.surfaceOnDark,
    required this.surfaceOnDarkHover,
    required this.surfaceOnDarkPressed,
    required this.surfacePage,
    required this.surfacePlaceholder,
    required this.surfacePurple,
    required this.surfacePurpleClear,
    required this.surfaceRaised,
    required this.surfaceSoft,
    required this.surfaceSofter,
    required this.surfaceStaticDark,
    required this.surfaceStaticDarkRaised,
    required this.surfaceStrong,
    required this.surfaceSubtle,
    required this.warningBorderFocused,
    required this.warningBorderLine,
    required this.warningBorderSoft,
    required this.warningBorderSubtle,
    required this.warningContentDefault,
    required this.warningContentOnPressed,
    required this.warningContentOnTint,
    required this.warningContentPressed,
    required this.warningContentStrong,
    required this.warningSurfaceBase,
    required this.warningSurfaceClear,
    required this.warningSurfaceHighlight,
    required this.warningSurfaceHover,
    required this.warningSurfaceMeter,
    required this.warningSurfaceNotice,
    required this.warningSurfacePressed,
    required this.warningSurfaceSoft,
    required this.warningSurfaceStar,
    required this.warningSurfaceSubtle,
    required this.warningSurfaceTint,
  });

  /// `--orvain-color-border-control`
  final Color borderControl;

  /// `--orvain-color-border-cool`
  final Color borderCool;

  /// `--orvain-color-border-default`
  final Color borderDefault;

  /// `--orvain-color-border-disabled`
  final Color borderDisabled;

  /// `--orvain-color-border-faint`
  final Color borderFaint;

  /// `--orvain-color-border-focused`
  final Color borderFocused;

  /// `--orvain-color-border-glass`
  final Color borderGlass;

  /// `--orvain-color-border-light`
  final Color borderLight;

  /// `--orvain-color-border-muted`
  final Color borderMuted;

  /// `--orvain-color-border-muted-strong`
  final Color borderMutedStrong;

  /// `--orvain-color-border-on-dark`
  final Color borderOnDark;

  /// `--orvain-color-border-on-dark-line`
  final Color borderOnDarkLine;

  /// `--orvain-color-border-purple-soft`
  final Color borderPurpleSoft;

  /// `--orvain-color-border-soft`
  final Color borderSoft;

  /// `--orvain-color-border-strong`
  final Color borderStrong;

  /// `--orvain-color-border-subtle`
  final Color borderSubtle;

  /// `--orvain-color-brand-border-default`
  final Color brandBorderDefault;

  /// `--orvain-color-brand-border-focused`
  final Color brandBorderFocused;

  /// `--orvain-color-brand-border-soft`
  final Color brandBorderSoft;

  /// `--orvain-color-brand-border-subtle`
  final Color brandBorderSubtle;

  /// `--orvain-color-brand-border-tint`
  final Color brandBorderTint;

  /// `--orvain-color-brand-content-default`
  final Color brandContentDefault;

  /// `--orvain-color-brand-content-emphasis`
  final Color brandContentEmphasis;

  /// `--orvain-color-brand-content-on-dark`
  final Color brandContentOnDark;

  /// `--orvain-color-brand-content-on-solid`
  final Color brandContentOnSolid;

  /// `--orvain-color-brand-content-on-tint`
  final Color brandContentOnTint;

  /// `--orvain-color-brand-content-pressed`
  final Color brandContentPressed;

  /// `--orvain-color-brand-content-strong`
  final Color brandContentStrong;

  /// `--orvain-color-brand-content-subtle`
  final Color brandContentSubtle;

  /// `--orvain-color-brand-surface-base`
  final Color brandSurfaceBase;

  /// `--orvain-color-brand-surface-clear`
  final Color brandSurfaceClear;

  /// `--orvain-color-brand-surface-deep`
  final Color brandSurfaceDeep;

  /// `--orvain-color-brand-surface-default`
  final Color brandSurfaceDefault;

  /// `--orvain-color-brand-surface-hover`
  final Color brandSurfaceHover;

  /// `--orvain-color-brand-surface-pressed`
  final Color brandSurfacePressed;

  /// `--orvain-color-brand-surface-soft`
  final Color brandSurfaceSoft;

  /// `--orvain-color-brand-surface-solid`
  final Color brandSurfaceSolid;

  /// `--orvain-color-brand-surface-subtle`
  final Color brandSurfaceSubtle;

  /// `--orvain-color-brand-surface-tint`
  final Color brandSurfaceTint;

  /// `--orvain-color-brand-surface-tint-opaque`
  final Color brandSurfaceTintOpaque;

  /// `--orvain-color-brand-surface-tint-strong`
  final Color brandSurfaceTintStrong;

  /// `--orvain-color-brand-surface-track`
  final Color brandSurfaceTrack;

  /// `--orvain-color-content-cool`
  final Color contentCool;

  /// `--orvain-color-content-disabled`
  final Color contentDisabled;

  /// `--orvain-color-content-faint`
  final Color contentFaint;

  /// `--orvain-color-content-inverse`
  final Color contentInverse;

  /// `--orvain-color-content-inverted`
  final Color contentInverted;

  /// `--orvain-color-content-muted`
  final Color contentMuted;

  /// `--orvain-color-content-muted-on-fill`
  final Color contentMutedOnFill;

  /// `--orvain-color-content-muted-on-strong-fill`
  final Color contentMutedOnStrongFill;

  /// `--orvain-color-content-on-bright`
  final Color contentOnBright;

  /// `--orvain-color-content-on-dark`
  final Color contentOnDark;

  /// `--orvain-color-content-on-dark-faint`
  final Color contentOnDarkFaint;

  /// `--orvain-color-content-on-dark-muted`
  final Color contentOnDarkMuted;

  /// `--orvain-color-content-on-dark-pressed`
  final Color contentOnDarkPressed;

  /// `--orvain-color-content-on-dark-secondary`
  final Color contentOnDarkSecondary;

  /// `--orvain-color-content-on-dark-soft`
  final Color contentOnDarkSoft;

  /// `--orvain-color-content-on-light`
  final Color contentOnLight;

  /// `--orvain-color-content-on-solid`
  final Color contentOnSolid;

  /// `--orvain-color-content-on-solid-secondary`
  final Color contentOnSolidSecondary;

  /// `--orvain-color-content-on-solid-subtle`
  final Color contentOnSolidSubtle;

  /// `--orvain-color-content-outside-month`
  final Color contentOutsideMonth;

  /// `--orvain-color-content-primary`
  final Color contentPrimary;

  /// `--orvain-color-content-purple`
  final Color contentPurple;

  /// `--orvain-color-content-secondary`
  final Color contentSecondary;

  /// `--orvain-color-content-secondary-on-fill`
  final Color contentSecondaryOnFill;

  /// `--orvain-color-content-subtle`
  final Color contentSubtle;

  /// `--orvain-color-error-border-focused`
  final Color errorBorderFocused;

  /// `--orvain-color-error-border-line`
  final Color errorBorderLine;

  /// `--orvain-color-error-border-notice`
  final Color errorBorderNotice;

  /// `--orvain-color-error-border-soft`
  final Color errorBorderSoft;

  /// `--orvain-color-error-border-subtle`
  final Color errorBorderSubtle;

  /// `--orvain-color-error-border-zone`
  final Color errorBorderZone;

  /// `--orvain-color-error-content-default`
  final Color errorContentDefault;

  /// `--orvain-color-error-content-on-tint`
  final Color errorContentOnTint;

  /// `--orvain-color-error-content-pressed`
  final Color errorContentPressed;

  /// `--orvain-color-error-content-strong`
  final Color errorContentStrong;

  /// `--orvain-color-error-content-strong-alt`
  final Color errorContentStrongAlt;

  /// `--orvain-color-error-surface-badge`
  final Color errorSurfaceBadge;

  /// `--orvain-color-error-surface-base`
  final Color errorSurfaceBase;

  /// `--orvain-color-error-surface-clear`
  final Color errorSurfaceClear;

  /// `--orvain-color-error-surface-meter`
  final Color errorSurfaceMeter;

  /// `--orvain-color-error-surface-notice`
  final Color errorSurfaceNotice;

  /// `--orvain-color-error-surface-pressed`
  final Color errorSurfacePressed;

  /// `--orvain-color-error-surface-soft`
  final Color errorSurfaceSoft;

  /// `--orvain-color-error-surface-solid`
  final Color errorSurfaceSolid;

  /// `--orvain-color-error-surface-subtle`
  final Color errorSurfaceSubtle;

  /// `--orvain-color-error-surface-tint`
  final Color errorSurfaceTint;

  /// `--orvain-color-error-surface-zone`
  final Color errorSurfaceZone;

  /// `--orvain-color-focus-error`
  final Color focusError;

  /// `--orvain-color-focus-gap`
  final Color focusGap;

  /// `--orvain-color-focus-on-color`
  final Color focusOnColor;

  /// `--orvain-color-focus-on-color-gap`
  final Color focusOnColorGap;

  /// `--orvain-color-focus-ring`
  final Color focusRing;

  /// `--orvain-color-focus-success`
  final Color focusSuccess;

  /// `--orvain-color-focus-warning`
  final Color focusWarning;

  /// `--orvain-color-interaction-hover-brand-secondary`
  final Color interactionHoverBrandSecondary;

  /// `--orvain-color-interaction-hover-brand-tertiary`
  final Color interactionHoverBrandTertiary;

  /// `--orvain-color-interaction-hover-error-primary`
  final Color interactionHoverErrorPrimary;

  /// `--orvain-color-interaction-hover-neutral`
  final Color interactionHoverNeutral;

  /// `--orvain-color-interaction-hover-success-secondary`
  final Color interactionHoverSuccessSecondary;

  /// `--orvain-color-interaction-hover-warning-secondary`
  final Color interactionHoverWarningSecondary;

  /// `--orvain-color-interaction-pressed-success-secondary`
  final Color interactionPressedSuccessSecondary;

  /// `--orvain-color-interaction-pressed-warning-secondary`
  final Color interactionPressedWarningSecondary;

  /// `--orvain-color-overlay-bold`
  final Color overlayBold;

  /// `--orvain-color-overlay-glass`
  final Color overlayGlass;

  /// `--orvain-color-overlay-heavy`
  final Color overlayHeavy;

  /// `--orvain-color-overlay-ink`
  final Color overlayInk;

  /// `--orvain-color-overlay-light`
  final Color overlayLight;

  /// `--orvain-color-overlay-light-x2`
  final Color overlayLightX2;

  /// `--orvain-color-overlay-light-x3`
  final Color overlayLightX3;

  /// `--orvain-color-overlay-medium`
  final Color overlayMedium;

  /// `--orvain-color-overlay-on-color-hover`
  final Color overlayOnColorHover;

  /// `--orvain-color-overlay-on-color-pressed`
  final Color overlayOnColorPressed;

  /// `--orvain-color-overlay-soft`
  final Color overlaySoft;

  /// `--orvain-color-overlay-strong`
  final Color overlayStrong;

  /// `--orvain-color-overlay-white`
  final Color overlayWhite;

  /// `--orvain-color-overlay-white-medium`
  final Color overlayWhiteMedium;

  /// `--orvain-color-overlay-white-soft`
  final Color overlayWhiteSoft;

  /// `--orvain-color-success-border-focused`
  final Color successBorderFocused;

  /// `--orvain-color-success-border-line`
  final Color successBorderLine;

  /// `--orvain-color-success-border-soft`
  final Color successBorderSoft;

  /// `--orvain-color-success-border-subtle`
  final Color successBorderSubtle;

  /// `--orvain-color-success-content-check`
  final Color successContentCheck;

  /// `--orvain-color-success-content-default`
  final Color successContentDefault;

  /// `--orvain-color-success-content-on-pressed`
  final Color successContentOnPressed;

  /// `--orvain-color-success-content-on-tint`
  final Color successContentOnTint;

  /// `--orvain-color-success-content-pressed`
  final Color successContentPressed;

  /// `--orvain-color-success-content-strong`
  final Color successContentStrong;

  /// `--orvain-color-success-surface-base`
  final Color successSurfaceBase;

  /// `--orvain-color-success-surface-clear`
  final Color successSurfaceClear;

  /// `--orvain-color-success-surface-hover`
  final Color successSurfaceHover;

  /// `--orvain-color-success-surface-meter`
  final Color successSurfaceMeter;

  /// `--orvain-color-success-surface-notice`
  final Color successSurfaceNotice;

  /// `--orvain-color-success-surface-pressed`
  final Color successSurfacePressed;

  /// `--orvain-color-success-surface-soft`
  final Color successSurfaceSoft;

  /// `--orvain-color-success-surface-solid`
  final Color successSurfaceSolid;

  /// `--orvain-color-success-surface-subtle`
  final Color successSurfaceSubtle;

  /// `--orvain-color-success-surface-tint`
  final Color successSurfaceTint;

  /// `--orvain-color-surface-chip`
  final Color surfaceChip;

  /// `--orvain-color-surface-dark`
  final Color surfaceDark;

  /// `--orvain-color-surface-dark-pressed`
  final Color surfaceDarkPressed;

  /// `--orvain-color-surface-dark-section`
  final Color surfaceDarkSection;

  /// `--orvain-color-surface-default`
  final Color surfaceDefault;

  /// `--orvain-color-surface-disabled`
  final Color surfaceDisabled;

  /// `--orvain-color-surface-glyph-empty`
  final Color surfaceGlyphEmpty;

  /// `--orvain-color-surface-inverse`
  final Color surfaceInverse;

  /// `--orvain-color-surface-light`
  final Color surfaceLight;

  /// `--orvain-color-surface-muted`
  final Color surfaceMuted;

  /// `--orvain-color-surface-muted-strong`
  final Color surfaceMutedStrong;

  /// `--orvain-color-surface-offline`
  final Color surfaceOffline;

  /// `--orvain-color-surface-on-dark`
  final Color surfaceOnDark;

  /// `--orvain-color-surface-on-dark-hover`
  final Color surfaceOnDarkHover;

  /// `--orvain-color-surface-on-dark-pressed`
  final Color surfaceOnDarkPressed;

  /// `--orvain-color-surface-page`
  final Color surfacePage;

  /// `--orvain-color-surface-placeholder`
  final Color surfacePlaceholder;

  /// `--orvain-color-surface-purple`
  final Color surfacePurple;

  /// `--orvain-color-surface-purple-clear`
  final Color surfacePurpleClear;

  /// `--orvain-color-surface-raised`
  final Color surfaceRaised;

  /// `--orvain-color-surface-soft`
  final Color surfaceSoft;

  /// `--orvain-color-surface-softer`
  final Color surfaceSofter;

  /// `--orvain-color-surface-static-dark`
  final Color surfaceStaticDark;

  /// `--orvain-color-surface-static-dark-raised`
  final Color surfaceStaticDarkRaised;

  /// `--orvain-color-surface-strong`
  final Color surfaceStrong;

  /// `--orvain-color-surface-subtle`
  final Color surfaceSubtle;

  /// `--orvain-color-warning-border-focused`
  final Color warningBorderFocused;

  /// `--orvain-color-warning-border-line`
  final Color warningBorderLine;

  /// `--orvain-color-warning-border-soft`
  final Color warningBorderSoft;

  /// `--orvain-color-warning-border-subtle`
  final Color warningBorderSubtle;

  /// `--orvain-color-warning-content-default`
  final Color warningContentDefault;

  /// `--orvain-color-warning-content-on-pressed`
  final Color warningContentOnPressed;

  /// `--orvain-color-warning-content-on-tint`
  final Color warningContentOnTint;

  /// `--orvain-color-warning-content-pressed`
  final Color warningContentPressed;

  /// `--orvain-color-warning-content-strong`
  final Color warningContentStrong;

  /// `--orvain-color-warning-surface-base`
  final Color warningSurfaceBase;

  /// `--orvain-color-warning-surface-clear`
  final Color warningSurfaceClear;

  /// `--orvain-color-warning-surface-highlight`
  final Color warningSurfaceHighlight;

  /// `--orvain-color-warning-surface-hover`
  final Color warningSurfaceHover;

  /// `--orvain-color-warning-surface-meter`
  final Color warningSurfaceMeter;

  /// `--orvain-color-warning-surface-notice`
  final Color warningSurfaceNotice;

  /// `--orvain-color-warning-surface-pressed`
  final Color warningSurfacePressed;

  /// `--orvain-color-warning-surface-soft`
  final Color warningSurfaceSoft;

  /// `--orvain-color-warning-surface-star`
  final Color warningSurfaceStar;

  /// `--orvain-color-warning-surface-subtle`
  final Color warningSurfaceSubtle;

  /// `--orvain-color-warning-surface-tint`
  final Color warningSurfaceTint;

  /// The light theme.
  static const OrvainColors light = OrvainColors(
    borderControl: Color(0xFF8E8E94),
    borderCool: Color(0xFFE1E4EA),
    borderDefault: Color(0xFFE6E6E9),
    borderDisabled: Color(0xFFF1F1F3),
    borderFaint: Color(0xFFF1F1F3),
    borderFocused: Color(0x33070707),
    borderGlass: Color(0x809C9C9C),
    borderLight: Color(0xFFFCFCFC),
    borderMuted: Color(0xFFECECEE),
    borderMutedStrong: Color(0xFFDCDCDF),
    borderOnDark: Color(0xFFE1E1E1),
    borderOnDarkLine: Color(0xFFFCFCFC),
    borderPurpleSoft: Color(0xFFC4A9DA),
    borderSoft: Color(0xFFDCDCDF),
    borderStrong: Color(0xFF070707),
    borderSubtle: Color(0xFFF1F1F3),
    brandBorderDefault: Color(0xFF005CF8),
    brandBorderFocused: Color(0xFF1A6EF8),
    brandBorderSoft: Color(0xFF87B3FF),
    brandBorderSubtle: Color(0xFF3582FF),
    brandBorderTint: Color(0xFFB3D0FF),
    brandContentDefault: Color(0xFF005CF8),
    brandContentEmphasis: Color(0xFF0042B7),
    brandContentOnDark: Color(0xFF87B3FF),
    brandContentOnSolid: Color(0xFFFFFFFF),
    brandContentOnTint: Color(0xFF0046C3),
    brandContentPressed: Color(0xFF000F2D),
    brandContentStrong: Color(0xFF003395),
    brandContentSubtle: Color(0xFF3582FF),
    brandSurfaceBase: Color(0xFF005CF8),
    brandSurfaceClear: Color(0xFFEBF2FF),
    brandSurfaceDeep: Color(0xFF003395),
    brandSurfaceDefault: Color(0xFF3582FF),
    brandSurfaceHover: Color(0xFF0042B7),
    brandSurfacePressed: Color(0xFF002873),
    brandSurfaceSoft: Color(0xFFC9DCFF),
    brandSurfaceSolid: Color(0xFF2371ED),
    brandSurfaceSubtle: Color(0xFFA6C5FF),
    brandSurfaceTint: Color(0xFFF0F6FF),
    brandSurfaceTintOpaque: Color(0xFFEBF2FF),
    brandSurfaceTintStrong: Color(0xFFDAE8FF),
    brandSurfaceTrack: Color(0xFFEBF2FF),
    contentCool: Color(0xFF525866),
    contentDisabled: Color(0xFFC4C4C8),
    contentFaint: Color(0xFFC4C4C8),
    contentInverse: Color(0xFF070707),
    contentInverted: Color(0xFFFFFFFF),
    contentMuted: Color(0xFF737373),
    contentMutedOnFill: Color(0xFF4A4A4E),
    contentMutedOnStrongFill: Color(0xFF686868),
    contentOnBright: Color(0xFF070707),
    contentOnDark: Color(0xFFFFFFFF),
    contentOnDarkFaint: Color(0x9EFFFFFF),
    contentOnDarkMuted: Color(0xFF6D6D6D),
    contentOnDarkPressed: Color(0xFFCBCBCB),
    contentOnDarkSecondary: Color(0xFF787878),
    contentOnDarkSoft: Color(0xB8FFFFFF),
    contentOnLight: Color(0xFF2A2A2A),
    contentOnSolid: Color(0xFFFFFFFF),
    contentOnSolidSecondary: Color(0xFF6D6D6D),
    contentOnSolidSubtle: Color(0xFF919191),
    contentOutsideMonth: Color(0xFF949494),
    contentPrimary: Color(0xFF2A2A2A),
    contentPurple: Color(0xFF913DD1),
    contentSecondary: Color(0xFF4A4A4E),
    contentSecondaryOnFill: Color(0xFF686868),
    contentSubtle: Color(0xFF737373),
    errorBorderFocused: Color(0xFFEC0D33),
    errorBorderLine: Color(0xFFF3D3D1),
    errorBorderNotice: Color(0xFFFCA5A5),
    errorBorderSoft: Color(0xFFF8A3B3),
    errorBorderSubtle: Color(0xFFF34261),
    errorBorderZone: Color(0xFFFEE2E2),
    errorContentDefault: Color(0xFFE10C31),
    errorContentOnTint: Color(0xFFC0352B),
    errorContentPressed: Color(0xFF760619),
    errorContentStrong: Color(0xFF7F1D1D),
    errorContentStrongAlt: Color(0xFF9B1C1C),
    errorSurfaceBadge: Color(0xFFD90B2E),
    errorSurfaceBase: Color(0xFFEC0D33),
    errorSurfaceClear: Color(0xFFFDF7F7),
    errorSurfaceMeter: Color(0xFFD92020),
    errorSurfaceNotice: Color(0xFFFEF2F2),
    errorSurfacePressed: Color(0xFF760619),
    errorSurfaceSoft: Color(0xFFFCDFE5),
    errorSurfaceSolid: Color(0xFFE10C31),
    errorSurfaceSubtle: Color(0xFFFBEFEE),
    errorSurfaceTint: Color(0xFFFFE3E3),
    errorSurfaceZone: Color(0xFFFFF5F5),
    focusError: Color(0xFFEC0D33),
    focusGap: Color(0xFFFFFFFF),
    focusOnColor: Color(0xFFFFFFFF),
    focusOnColorGap: Color(0xFF070707),
    focusRing: Color(0xFF3582FF),
    focusSuccess: Color(0xFF229A14),
    focusWarning: Color(0xFFBE6A00),
    interactionHoverBrandSecondary: Color(0xFFEBF2FF),
    interactionHoverBrandTertiary: Color(0xFFEBF2FF),
    interactionHoverErrorPrimary: Color(0xFFB30A26),
    interactionHoverNeutral: Color(0xFFF7F7F7),
    interactionHoverSuccessSecondary: Color(0xFFE2FCDC),
    interactionHoverWarningSecondary: Color(0xFFFFEFDF),
    interactionPressedSuccessSecondary: Color(0xFF85F371),
    interactionPressedWarningSecondary: Color(0xFFFFBE71),
    overlayBold: Color(0x3D070707),
    overlayGlass: Color(0x4DF0F0F0),
    overlayHeavy: Color(0x66070707),
    overlayInk: Color(0xFF070707),
    overlayLight: Color(0x0F070707),
    overlayLightX2: Color(0x0A070707),
    overlayLightX3: Color(0x05070707),
    overlayMedium: Color(0x1F070707),
    overlayOnColorHover: Color(0x29FFFFFF),
    overlayOnColorPressed: Color(0x3DFFFFFF),
    overlaySoft: Color(0x14070707),
    overlayStrong: Color(0x29070707),
    overlayWhite: Color(0x3DFCFCFC),
    overlayWhiteMedium: Color(0x1FFCFCFC),
    overlayWhiteSoft: Color(0x14FCFCFC),
    successBorderFocused: Color(0xFF229A14),
    successBorderLine: Color(0xFFCEE5D8),
    successBorderSoft: Color(0xFFACF79E),
    successBorderSubtle: Color(0xFF56EE3D),
    successContentCheck: Color(0xFF16A34A),
    successContentDefault: Color(0xFF1D8511),
    successContentOnPressed: Color(0xFF0E7000),
    successContentOnTint: Color(0xFF177A41),
    successContentPressed: Color(0xFF0C2C0B),
    successContentStrong: Color(0xFF14532D),
    successSurfaceBase: Color(0xFF2ED714),
    successSurfaceClear: Color(0xFFF5FAF7),
    successSurfaceHover: Color(0xFF229A14),
    successSurfaceMeter: Color(0xFF16A34A),
    successSurfaceNotice: Color(0xFFECFDF3),
    successSurfacePressed: Color(0xFF186112),
    successSurfaceSoft: Color(0xFFE2FCDC),
    successSurfaceSolid: Color(0xFF1D8511),
    successSurfaceSubtle: Color(0xFFEBF4EF),
    successSurfaceTint: Color(0xFFD3F9D8),
    surfaceChip: Color(0xFFEDEDEF),
    surfaceDark: Color(0xFF2A2A2A),
    surfaceDarkPressed: Color(0xFF070707),
    surfaceDarkSection: Color(0xFF212529),
    surfaceDefault: Color(0xFFFCFCFC),
    surfaceDisabled: Color(0xFFF2F2F3),
    surfaceGlyphEmpty: Color(0xFFF2F2F2),
    surfaceInverse: Color(0xFF070707),
    surfaceLight: Color(0xFFFFFFFF),
    surfaceMuted: Color(0xFFF3F3F5),
    surfaceMutedStrong: Color(0xFFEDEDEF),
    surfaceOffline: Color(0xFFCED4DA),
    surfaceOnDark: Color(0xFFFFFFFF),
    surfaceOnDarkHover: Color(0xFFF2F2F2),
    surfaceOnDarkPressed: Color(0xFFCBCBCB),
    surfacePage: Color(0xFFF6F6F7),
    surfacePlaceholder: Color(0xFFD9D9D9),
    surfacePurple: Color(0xFF9B49DD),
    surfacePurpleClear: Color(0xFFEAE7ED),
    surfaceRaised: Color(0xFFFFFFFF),
    surfaceSoft: Color(0xFFCBCBCB),
    surfaceSofter: Color(0xFFF8F8F9),
    surfaceStaticDark: Color(0xFF070707),
    surfaceStaticDarkRaised: Color(0xFF2A2A2A),
    surfaceStrong: Color(0xFF4C4C4C),
    surfaceSubtle: Color(0xFFF2F2F3),
    warningBorderFocused: Color(0xFFBE6A00),
    warningBorderLine: Color(0xFFF5D894),
    warningBorderSoft: Color(0xFFFFD19F),
    warningBorderSubtle: Color(0xFFFFA83C),
    warningContentDefault: Color(0xFFAD6000),
    warningContentOnPressed: Color(0xFF814700),
    warningContentOnTint: Color(0xFF8C5B00),
    warningContentPressed: Color(0xFF351D00),
    warningContentStrong: Color(0xFF7C3D00),
    warningSurfaceBase: Color(0xFFFF9000),
    warningSurfaceClear: Color(0xFFFEFBF4),
    warningSurfaceHighlight: Color(0xFFFDDA2A),
    warningSurfaceHover: Color(0xFFBE6A00),
    warningSurfaceMeter: Color(0xFFD97706),
    warningSurfaceNotice: Color(0xFFFEF6EC),
    warningSurfacePressed: Color(0xFF7A4400),
    warningSurfaceSoft: Color(0xFFFFEFDF),
    warningSurfaceStar: Color(0xFFF5B302),
    warningSurfaceSubtle: Color(0xFFFCF2DB),
    warningSurfaceTint: Color(0xFFFFF3BF),
  );

  /// The dark theme.
  static const OrvainColors dark = OrvainColors(
    borderControl: Color(0xFF6D6D72),
    borderCool: Color(0xFF262628),
    borderDefault: Color(0xFF262628),
    borderDisabled: Color(0xFF1F1F21),
    borderFaint: Color(0xFF1F1F21),
    borderFocused: Color(0x66FCFCFC),
    borderGlass: Color(0x809C9C9C),
    borderLight: Color(0xFF1F1F1F),
    borderMuted: Color(0xFF262628),
    borderMutedStrong: Color(0xFF343437),
    borderOnDark: Color(0xFFE1E1E1),
    borderOnDarkLine: Color(0xFFFCFCFC),
    borderPurpleSoft: Color(0xFFC4A9DA),
    borderSoft: Color(0xFF343437),
    borderStrong: Color(0xFFFFFFFF),
    borderSubtle: Color(0xFF1F1F21),
    brandBorderDefault: Color(0xFF629DFF),
    brandBorderFocused: Color(0xFF629DFF),
    brandBorderSoft: Color(0xFF87B3FF),
    brandBorderSubtle: Color(0xFF3582FF),
    brandBorderTint: Color(0x663582FF),
    brandContentDefault: Color(0xFF629DFF),
    brandContentEmphasis: Color(0xFF87B3FF),
    brandContentOnDark: Color(0xFF87B3FF),
    brandContentOnSolid: Color(0xFFFFFFFF),
    brandContentOnTint: Color(0xFFA6C5FF),
    brandContentPressed: Color(0xFFA6C5FF),
    brandContentStrong: Color(0xFFA6C5FF),
    brandContentSubtle: Color(0xFF3582FF),
    brandSurfaceBase: Color(0xFF005CF8),
    brandSurfaceClear: Color(0x293582FF),
    brandSurfaceDeep: Color(0xFF003395),
    brandSurfaceDefault: Color(0xFF3582FF),
    brandSurfaceHover: Color(0xFF0042B7),
    brandSurfacePressed: Color(0xFF002873),
    brandSurfaceSoft: Color(0x3D3582FF),
    brandSurfaceSolid: Color(0xFF2371ED),
    brandSurfaceSubtle: Color(0x523582FF),
    brandSurfaceTint: Color(0x293582FF),
    brandSurfaceTintOpaque: Color(0xFF0E1B2F),
    brandSurfaceTintStrong: Color(0x3D3582FF),
    brandSurfaceTrack: Color(0xFFC9DCFF),
    contentCool: Color(0xFFCFCFD3),
    contentDisabled: Color(0xFF5C5C61),
    contentFaint: Color(0xFF8F8F8F),
    contentInverse: Color(0xFFFCFCFC),
    contentInverted: Color(0xFF070707),
    contentMuted: Color(0xFF9A9AA0),
    contentMutedOnFill: Color(0xFF9A9AA0),
    contentMutedOnStrongFill: Color(0xFF9A9AA0),
    contentOnBright: Color(0xFF070707),
    contentOnDark: Color(0xFFFFFFFF),
    contentOnDarkFaint: Color(0x9EFFFFFF),
    contentOnDarkMuted: Color(0xFF6D6D6D),
    contentOnDarkPressed: Color(0xFFCBCBCB),
    contentOnDarkSecondary: Color(0xFF787878),
    contentOnDarkSoft: Color(0xB8FFFFFF),
    contentOnLight: Color(0xFF2A2A2A),
    contentOnSolid: Color(0xFF070707),
    contentOnSolidSecondary: Color(0xFF6D6D6D),
    contentOnSolidSubtle: Color(0xFF6D6D6D),
    contentOutsideMonth: Color(0xFF6D6D72),
    contentPrimary: Color(0xFFFCFCFC),
    contentPurple: Color(0xFFC4A9DA),
    contentSecondary: Color(0xFFCFCFD3),
    contentSecondaryOnFill: Color(0xFFCFCFD3),
    contentSubtle: Color(0xFF9A9AA0),
    errorBorderFocused: Color(0xFFF34261),
    errorBorderLine: Color(0x42FF7A70),
    errorBorderNotice: Color(0x99F34261),
    errorBorderSoft: Color(0xFFF8A3B3),
    errorBorderSubtle: Color(0xFFF34261),
    errorBorderZone: Color(0x47F34261),
    errorContentDefault: Color(0xFFF8A3B3),
    errorContentOnTint: Color(0xFFFF7A70),
    errorContentPressed: Color(0xFFFAC6D0),
    errorContentStrong: Color(0xFFFAC6D0),
    errorContentStrongAlt: Color(0xFFF8A3B3),
    errorSurfaceBadge: Color(0xFFD90B2E),
    errorSurfaceBase: Color(0xFFEC0D33),
    errorSurfaceClear: Color(0x14FF7A70),
    errorSurfaceMeter: Color(0xFFD92020),
    errorSurfaceNotice: Color(0x24EC0D33),
    errorSurfacePressed: Color(0xFF760619),
    errorSurfaceSoft: Color(0x33EC0D33),
    errorSurfaceSolid: Color(0xFFE10C31),
    errorSurfaceSubtle: Color(0x24FF7A70),
    errorSurfaceTint: Color(0x47EC0D33),
    errorSurfaceZone: Color(0x1AEC0D33),
    focusError: Color(0xFFF34261),
    focusGap: Color(0xFF0B0B0C),
    focusOnColor: Color(0xFFFFFFFF),
    focusOnColorGap: Color(0xFF070707),
    focusRing: Color(0xFF629DFF),
    focusSuccess: Color(0xFF2ED714),
    focusWarning: Color(0xFFFF9000),
    interactionHoverBrandSecondary: Color(0x293582FF),
    interactionHoverBrandTertiary: Color(0x293582FF),
    interactionHoverErrorPrimary: Color(0xFFB30A26),
    interactionHoverNeutral: Color(0x0AFCFCFC),
    interactionHoverSuccessSecondary: Color(0x2E2ED714),
    interactionHoverWarningSecondary: Color(0x2EFF9000),
    interactionPressedSuccessSecondary: Color(0x522ED714),
    interactionPressedWarningSecondary: Color(0x52FF9000),
    overlayBold: Color(0x3DFCFCFC),
    overlayGlass: Color(0x14FCFCFC),
    overlayHeavy: Color(0xA3000000),
    overlayInk: Color(0xFFFCFCFC),
    overlayLight: Color(0x0FFCFCFC),
    overlayLightX2: Color(0x0AFCFCFC),
    overlayLightX3: Color(0x05FCFCFC),
    overlayMedium: Color(0x1FFCFCFC),
    overlayOnColorHover: Color(0x29FFFFFF),
    overlayOnColorPressed: Color(0x3DFFFFFF),
    overlaySoft: Color(0x14FCFCFC),
    overlayStrong: Color(0x29FCFCFC),
    overlayWhite: Color(0x3DFCFCFC),
    overlayWhiteMedium: Color(0x1FFCFCFC),
    overlayWhiteSoft: Color(0x14FCFCFC),
    successBorderFocused: Color(0xFF2ED714),
    successBorderLine: Color(0x424CC27F),
    successBorderSoft: Color(0xFFACF79E),
    successBorderSubtle: Color(0xFF56EE3D),
    successContentCheck: Color(0xFF1D8511),
    successContentDefault: Color(0xFF56EE3D),
    successContentOnPressed: Color(0xFF4CC27F),
    successContentOnTint: Color(0xFF4CC27F),
    successContentPressed: Color(0xFFACF79E),
    successContentStrong: Color(0xFFACF79E),
    successSurfaceBase: Color(0xFF2ED714),
    successSurfaceClear: Color(0x144CC27F),
    successSurfaceHover: Color(0xFF229A14),
    successSurfaceMeter: Color(0xFF1D8511),
    successSurfaceNotice: Color(0x1F2ED714),
    successSurfacePressed: Color(0xFF186112),
    successSurfaceSoft: Color(0x2E2ED714),
    successSurfaceSolid: Color(0xFF1D8511),
    successSurfaceSubtle: Color(0x244CC27F),
    successSurfaceTint: Color(0x3D2ED714),
    surfaceChip: Color(0xFF2A2A2D),
    surfaceDark: Color(0xFFFCFCFC),
    surfaceDarkPressed: Color(0xFFCBCBCB),
    surfaceDarkSection: Color(0xFF1F1F1F),
    surfaceDefault: Color(0xFF121213),
    surfaceDisabled: Color(0xFF1A1A1C),
    surfaceGlyphEmpty: Color(0xFF6D6D6D),
    surfaceInverse: Color(0xFFFCFCFC),
    surfaceLight: Color(0xFF0B0B0C),
    surfaceMuted: Color(0xFF1C1C1F),
    surfaceMutedStrong: Color(0xFF2A2A2D),
    surfaceOffline: Color(0xFF6D6D6D),
    surfaceOnDark: Color(0xFFFFFFFF),
    surfaceOnDarkHover: Color(0xFFF2F2F2),
    surfaceOnDarkPressed: Color(0xFFCBCBCB),
    surfacePage: Color(0xFF0B0B0C),
    surfacePlaceholder: Color(0xFF2A2A2A),
    surfacePurple: Color(0xFF9B49DD),
    surfacePurpleClear: Color(0x339B49DD),
    surfaceRaised: Color(0xFF121213),
    surfaceSoft: Color(0xFF4C4C4C),
    surfaceSofter: Color(0xFF1A1A1C),
    surfaceStaticDark: Color(0xFF070707),
    surfaceStaticDarkRaised: Color(0xFF2A2A2A),
    surfaceStrong: Color(0xFFE1E1E1),
    surfaceSubtle: Color(0xFF1A1A1C),
    warningBorderFocused: Color(0xFFFF9000),
    warningBorderLine: Color(0x5CFFC14D),
    warningBorderSoft: Color(0xFFFFD19F),
    warningBorderSubtle: Color(0xFFFFA83C),
    warningContentDefault: Color(0xFFFFBE71),
    warningContentOnPressed: Color(0xFFFFC14D),
    warningContentOnTint: Color(0xFFFFC14D),
    warningContentPressed: Color(0xFFFFD19F),
    warningContentStrong: Color(0xFFFFD19F),
    warningSurfaceBase: Color(0xFFFF9000),
    warningSurfaceClear: Color(0x14FFC14D),
    warningSurfaceHighlight: Color(0xFFFDDA2A),
    warningSurfaceHover: Color(0xFFBE6A00),
    warningSurfaceMeter: Color(0xFFD97706),
    warningSurfaceNotice: Color(0x1FFF9000),
    warningSurfacePressed: Color(0xFF7A4400),
    warningSurfaceSoft: Color(0x2EFF9000),
    warningSurfaceStar: Color(0xFFF5B302),
    warningSurfaceSubtle: Color(0x24FFC14D),
    warningSurfaceTint: Color(0x3DFF9000),
  );

  /// A copy with the given roles replaced.
  OrvainColors copyWith({
    Color? borderControl,
    Color? borderCool,
    Color? borderDefault,
    Color? borderDisabled,
    Color? borderFaint,
    Color? borderFocused,
    Color? borderGlass,
    Color? borderLight,
    Color? borderMuted,
    Color? borderMutedStrong,
    Color? borderOnDark,
    Color? borderOnDarkLine,
    Color? borderPurpleSoft,
    Color? borderSoft,
    Color? borderStrong,
    Color? borderSubtle,
    Color? brandBorderDefault,
    Color? brandBorderFocused,
    Color? brandBorderSoft,
    Color? brandBorderSubtle,
    Color? brandBorderTint,
    Color? brandContentDefault,
    Color? brandContentEmphasis,
    Color? brandContentOnDark,
    Color? brandContentOnSolid,
    Color? brandContentOnTint,
    Color? brandContentPressed,
    Color? brandContentStrong,
    Color? brandContentSubtle,
    Color? brandSurfaceBase,
    Color? brandSurfaceClear,
    Color? brandSurfaceDeep,
    Color? brandSurfaceDefault,
    Color? brandSurfaceHover,
    Color? brandSurfacePressed,
    Color? brandSurfaceSoft,
    Color? brandSurfaceSolid,
    Color? brandSurfaceSubtle,
    Color? brandSurfaceTint,
    Color? brandSurfaceTintOpaque,
    Color? brandSurfaceTintStrong,
    Color? brandSurfaceTrack,
    Color? contentCool,
    Color? contentDisabled,
    Color? contentFaint,
    Color? contentInverse,
    Color? contentInverted,
    Color? contentMuted,
    Color? contentMutedOnFill,
    Color? contentMutedOnStrongFill,
    Color? contentOnBright,
    Color? contentOnDark,
    Color? contentOnDarkFaint,
    Color? contentOnDarkMuted,
    Color? contentOnDarkPressed,
    Color? contentOnDarkSecondary,
    Color? contentOnDarkSoft,
    Color? contentOnLight,
    Color? contentOnSolid,
    Color? contentOnSolidSecondary,
    Color? contentOnSolidSubtle,
    Color? contentOutsideMonth,
    Color? contentPrimary,
    Color? contentPurple,
    Color? contentSecondary,
    Color? contentSecondaryOnFill,
    Color? contentSubtle,
    Color? errorBorderFocused,
    Color? errorBorderLine,
    Color? errorBorderNotice,
    Color? errorBorderSoft,
    Color? errorBorderSubtle,
    Color? errorBorderZone,
    Color? errorContentDefault,
    Color? errorContentOnTint,
    Color? errorContentPressed,
    Color? errorContentStrong,
    Color? errorContentStrongAlt,
    Color? errorSurfaceBadge,
    Color? errorSurfaceBase,
    Color? errorSurfaceClear,
    Color? errorSurfaceMeter,
    Color? errorSurfaceNotice,
    Color? errorSurfacePressed,
    Color? errorSurfaceSoft,
    Color? errorSurfaceSolid,
    Color? errorSurfaceSubtle,
    Color? errorSurfaceTint,
    Color? errorSurfaceZone,
    Color? focusError,
    Color? focusGap,
    Color? focusOnColor,
    Color? focusOnColorGap,
    Color? focusRing,
    Color? focusSuccess,
    Color? focusWarning,
    Color? interactionHoverBrandSecondary,
    Color? interactionHoverBrandTertiary,
    Color? interactionHoverErrorPrimary,
    Color? interactionHoverNeutral,
    Color? interactionHoverSuccessSecondary,
    Color? interactionHoverWarningSecondary,
    Color? interactionPressedSuccessSecondary,
    Color? interactionPressedWarningSecondary,
    Color? overlayBold,
    Color? overlayGlass,
    Color? overlayHeavy,
    Color? overlayInk,
    Color? overlayLight,
    Color? overlayLightX2,
    Color? overlayLightX3,
    Color? overlayMedium,
    Color? overlayOnColorHover,
    Color? overlayOnColorPressed,
    Color? overlaySoft,
    Color? overlayStrong,
    Color? overlayWhite,
    Color? overlayWhiteMedium,
    Color? overlayWhiteSoft,
    Color? successBorderFocused,
    Color? successBorderLine,
    Color? successBorderSoft,
    Color? successBorderSubtle,
    Color? successContentCheck,
    Color? successContentDefault,
    Color? successContentOnPressed,
    Color? successContentOnTint,
    Color? successContentPressed,
    Color? successContentStrong,
    Color? successSurfaceBase,
    Color? successSurfaceClear,
    Color? successSurfaceHover,
    Color? successSurfaceMeter,
    Color? successSurfaceNotice,
    Color? successSurfacePressed,
    Color? successSurfaceSoft,
    Color? successSurfaceSolid,
    Color? successSurfaceSubtle,
    Color? successSurfaceTint,
    Color? surfaceChip,
    Color? surfaceDark,
    Color? surfaceDarkPressed,
    Color? surfaceDarkSection,
    Color? surfaceDefault,
    Color? surfaceDisabled,
    Color? surfaceGlyphEmpty,
    Color? surfaceInverse,
    Color? surfaceLight,
    Color? surfaceMuted,
    Color? surfaceMutedStrong,
    Color? surfaceOffline,
    Color? surfaceOnDark,
    Color? surfaceOnDarkHover,
    Color? surfaceOnDarkPressed,
    Color? surfacePage,
    Color? surfacePlaceholder,
    Color? surfacePurple,
    Color? surfacePurpleClear,
    Color? surfaceRaised,
    Color? surfaceSoft,
    Color? surfaceSofter,
    Color? surfaceStaticDark,
    Color? surfaceStaticDarkRaised,
    Color? surfaceStrong,
    Color? surfaceSubtle,
    Color? warningBorderFocused,
    Color? warningBorderLine,
    Color? warningBorderSoft,
    Color? warningBorderSubtle,
    Color? warningContentDefault,
    Color? warningContentOnPressed,
    Color? warningContentOnTint,
    Color? warningContentPressed,
    Color? warningContentStrong,
    Color? warningSurfaceBase,
    Color? warningSurfaceClear,
    Color? warningSurfaceHighlight,
    Color? warningSurfaceHover,
    Color? warningSurfaceMeter,
    Color? warningSurfaceNotice,
    Color? warningSurfacePressed,
    Color? warningSurfaceSoft,
    Color? warningSurfaceStar,
    Color? warningSurfaceSubtle,
    Color? warningSurfaceTint,
  }) {
    return OrvainColors(
      borderControl: borderControl ?? this.borderControl,
      borderCool: borderCool ?? this.borderCool,
      borderDefault: borderDefault ?? this.borderDefault,
      borderDisabled: borderDisabled ?? this.borderDisabled,
      borderFaint: borderFaint ?? this.borderFaint,
      borderFocused: borderFocused ?? this.borderFocused,
      borderGlass: borderGlass ?? this.borderGlass,
      borderLight: borderLight ?? this.borderLight,
      borderMuted: borderMuted ?? this.borderMuted,
      borderMutedStrong: borderMutedStrong ?? this.borderMutedStrong,
      borderOnDark: borderOnDark ?? this.borderOnDark,
      borderOnDarkLine: borderOnDarkLine ?? this.borderOnDarkLine,
      borderPurpleSoft: borderPurpleSoft ?? this.borderPurpleSoft,
      borderSoft: borderSoft ?? this.borderSoft,
      borderStrong: borderStrong ?? this.borderStrong,
      borderSubtle: borderSubtle ?? this.borderSubtle,
      brandBorderDefault: brandBorderDefault ?? this.brandBorderDefault,
      brandBorderFocused: brandBorderFocused ?? this.brandBorderFocused,
      brandBorderSoft: brandBorderSoft ?? this.brandBorderSoft,
      brandBorderSubtle: brandBorderSubtle ?? this.brandBorderSubtle,
      brandBorderTint: brandBorderTint ?? this.brandBorderTint,
      brandContentDefault: brandContentDefault ?? this.brandContentDefault,
      brandContentEmphasis: brandContentEmphasis ?? this.brandContentEmphasis,
      brandContentOnDark: brandContentOnDark ?? this.brandContentOnDark,
      brandContentOnSolid: brandContentOnSolid ?? this.brandContentOnSolid,
      brandContentOnTint: brandContentOnTint ?? this.brandContentOnTint,
      brandContentPressed: brandContentPressed ?? this.brandContentPressed,
      brandContentStrong: brandContentStrong ?? this.brandContentStrong,
      brandContentSubtle: brandContentSubtle ?? this.brandContentSubtle,
      brandSurfaceBase: brandSurfaceBase ?? this.brandSurfaceBase,
      brandSurfaceClear: brandSurfaceClear ?? this.brandSurfaceClear,
      brandSurfaceDeep: brandSurfaceDeep ?? this.brandSurfaceDeep,
      brandSurfaceDefault: brandSurfaceDefault ?? this.brandSurfaceDefault,
      brandSurfaceHover: brandSurfaceHover ?? this.brandSurfaceHover,
      brandSurfacePressed: brandSurfacePressed ?? this.brandSurfacePressed,
      brandSurfaceSoft: brandSurfaceSoft ?? this.brandSurfaceSoft,
      brandSurfaceSolid: brandSurfaceSolid ?? this.brandSurfaceSolid,
      brandSurfaceSubtle: brandSurfaceSubtle ?? this.brandSurfaceSubtle,
      brandSurfaceTint: brandSurfaceTint ?? this.brandSurfaceTint,
      brandSurfaceTintOpaque:
          brandSurfaceTintOpaque ?? this.brandSurfaceTintOpaque,
      brandSurfaceTintStrong:
          brandSurfaceTintStrong ?? this.brandSurfaceTintStrong,
      brandSurfaceTrack: brandSurfaceTrack ?? this.brandSurfaceTrack,
      contentCool: contentCool ?? this.contentCool,
      contentDisabled: contentDisabled ?? this.contentDisabled,
      contentFaint: contentFaint ?? this.contentFaint,
      contentInverse: contentInverse ?? this.contentInverse,
      contentInverted: contentInverted ?? this.contentInverted,
      contentMuted: contentMuted ?? this.contentMuted,
      contentMutedOnFill: contentMutedOnFill ?? this.contentMutedOnFill,
      contentMutedOnStrongFill:
          contentMutedOnStrongFill ?? this.contentMutedOnStrongFill,
      contentOnBright: contentOnBright ?? this.contentOnBright,
      contentOnDark: contentOnDark ?? this.contentOnDark,
      contentOnDarkFaint: contentOnDarkFaint ?? this.contentOnDarkFaint,
      contentOnDarkMuted: contentOnDarkMuted ?? this.contentOnDarkMuted,
      contentOnDarkPressed: contentOnDarkPressed ?? this.contentOnDarkPressed,
      contentOnDarkSecondary:
          contentOnDarkSecondary ?? this.contentOnDarkSecondary,
      contentOnDarkSoft: contentOnDarkSoft ?? this.contentOnDarkSoft,
      contentOnLight: contentOnLight ?? this.contentOnLight,
      contentOnSolid: contentOnSolid ?? this.contentOnSolid,
      contentOnSolidSecondary:
          contentOnSolidSecondary ?? this.contentOnSolidSecondary,
      contentOnSolidSubtle: contentOnSolidSubtle ?? this.contentOnSolidSubtle,
      contentOutsideMonth: contentOutsideMonth ?? this.contentOutsideMonth,
      contentPrimary: contentPrimary ?? this.contentPrimary,
      contentPurple: contentPurple ?? this.contentPurple,
      contentSecondary: contentSecondary ?? this.contentSecondary,
      contentSecondaryOnFill:
          contentSecondaryOnFill ?? this.contentSecondaryOnFill,
      contentSubtle: contentSubtle ?? this.contentSubtle,
      errorBorderFocused: errorBorderFocused ?? this.errorBorderFocused,
      errorBorderLine: errorBorderLine ?? this.errorBorderLine,
      errorBorderNotice: errorBorderNotice ?? this.errorBorderNotice,
      errorBorderSoft: errorBorderSoft ?? this.errorBorderSoft,
      errorBorderSubtle: errorBorderSubtle ?? this.errorBorderSubtle,
      errorBorderZone: errorBorderZone ?? this.errorBorderZone,
      errorContentDefault: errorContentDefault ?? this.errorContentDefault,
      errorContentOnTint: errorContentOnTint ?? this.errorContentOnTint,
      errorContentPressed: errorContentPressed ?? this.errorContentPressed,
      errorContentStrong: errorContentStrong ?? this.errorContentStrong,
      errorContentStrongAlt:
          errorContentStrongAlt ?? this.errorContentStrongAlt,
      errorSurfaceBadge: errorSurfaceBadge ?? this.errorSurfaceBadge,
      errorSurfaceBase: errorSurfaceBase ?? this.errorSurfaceBase,
      errorSurfaceClear: errorSurfaceClear ?? this.errorSurfaceClear,
      errorSurfaceMeter: errorSurfaceMeter ?? this.errorSurfaceMeter,
      errorSurfaceNotice: errorSurfaceNotice ?? this.errorSurfaceNotice,
      errorSurfacePressed: errorSurfacePressed ?? this.errorSurfacePressed,
      errorSurfaceSoft: errorSurfaceSoft ?? this.errorSurfaceSoft,
      errorSurfaceSolid: errorSurfaceSolid ?? this.errorSurfaceSolid,
      errorSurfaceSubtle: errorSurfaceSubtle ?? this.errorSurfaceSubtle,
      errorSurfaceTint: errorSurfaceTint ?? this.errorSurfaceTint,
      errorSurfaceZone: errorSurfaceZone ?? this.errorSurfaceZone,
      focusError: focusError ?? this.focusError,
      focusGap: focusGap ?? this.focusGap,
      focusOnColor: focusOnColor ?? this.focusOnColor,
      focusOnColorGap: focusOnColorGap ?? this.focusOnColorGap,
      focusRing: focusRing ?? this.focusRing,
      focusSuccess: focusSuccess ?? this.focusSuccess,
      focusWarning: focusWarning ?? this.focusWarning,
      interactionHoverBrandSecondary:
          interactionHoverBrandSecondary ?? this.interactionHoverBrandSecondary,
      interactionHoverBrandTertiary:
          interactionHoverBrandTertiary ?? this.interactionHoverBrandTertiary,
      interactionHoverErrorPrimary:
          interactionHoverErrorPrimary ?? this.interactionHoverErrorPrimary,
      interactionHoverNeutral:
          interactionHoverNeutral ?? this.interactionHoverNeutral,
      interactionHoverSuccessSecondary: interactionHoverSuccessSecondary ??
          this.interactionHoverSuccessSecondary,
      interactionHoverWarningSecondary: interactionHoverWarningSecondary ??
          this.interactionHoverWarningSecondary,
      interactionPressedSuccessSecondary: interactionPressedSuccessSecondary ??
          this.interactionPressedSuccessSecondary,
      interactionPressedWarningSecondary: interactionPressedWarningSecondary ??
          this.interactionPressedWarningSecondary,
      overlayBold: overlayBold ?? this.overlayBold,
      overlayGlass: overlayGlass ?? this.overlayGlass,
      overlayHeavy: overlayHeavy ?? this.overlayHeavy,
      overlayInk: overlayInk ?? this.overlayInk,
      overlayLight: overlayLight ?? this.overlayLight,
      overlayLightX2: overlayLightX2 ?? this.overlayLightX2,
      overlayLightX3: overlayLightX3 ?? this.overlayLightX3,
      overlayMedium: overlayMedium ?? this.overlayMedium,
      overlayOnColorHover: overlayOnColorHover ?? this.overlayOnColorHover,
      overlayOnColorPressed:
          overlayOnColorPressed ?? this.overlayOnColorPressed,
      overlaySoft: overlaySoft ?? this.overlaySoft,
      overlayStrong: overlayStrong ?? this.overlayStrong,
      overlayWhite: overlayWhite ?? this.overlayWhite,
      overlayWhiteMedium: overlayWhiteMedium ?? this.overlayWhiteMedium,
      overlayWhiteSoft: overlayWhiteSoft ?? this.overlayWhiteSoft,
      successBorderFocused: successBorderFocused ?? this.successBorderFocused,
      successBorderLine: successBorderLine ?? this.successBorderLine,
      successBorderSoft: successBorderSoft ?? this.successBorderSoft,
      successBorderSubtle: successBorderSubtle ?? this.successBorderSubtle,
      successContentCheck: successContentCheck ?? this.successContentCheck,
      successContentDefault:
          successContentDefault ?? this.successContentDefault,
      successContentOnPressed:
          successContentOnPressed ?? this.successContentOnPressed,
      successContentOnTint: successContentOnTint ?? this.successContentOnTint,
      successContentPressed:
          successContentPressed ?? this.successContentPressed,
      successContentStrong: successContentStrong ?? this.successContentStrong,
      successSurfaceBase: successSurfaceBase ?? this.successSurfaceBase,
      successSurfaceClear: successSurfaceClear ?? this.successSurfaceClear,
      successSurfaceHover: successSurfaceHover ?? this.successSurfaceHover,
      successSurfaceMeter: successSurfaceMeter ?? this.successSurfaceMeter,
      successSurfaceNotice: successSurfaceNotice ?? this.successSurfaceNotice,
      successSurfacePressed:
          successSurfacePressed ?? this.successSurfacePressed,
      successSurfaceSoft: successSurfaceSoft ?? this.successSurfaceSoft,
      successSurfaceSolid: successSurfaceSolid ?? this.successSurfaceSolid,
      successSurfaceSubtle: successSurfaceSubtle ?? this.successSurfaceSubtle,
      successSurfaceTint: successSurfaceTint ?? this.successSurfaceTint,
      surfaceChip: surfaceChip ?? this.surfaceChip,
      surfaceDark: surfaceDark ?? this.surfaceDark,
      surfaceDarkPressed: surfaceDarkPressed ?? this.surfaceDarkPressed,
      surfaceDarkSection: surfaceDarkSection ?? this.surfaceDarkSection,
      surfaceDefault: surfaceDefault ?? this.surfaceDefault,
      surfaceDisabled: surfaceDisabled ?? this.surfaceDisabled,
      surfaceGlyphEmpty: surfaceGlyphEmpty ?? this.surfaceGlyphEmpty,
      surfaceInverse: surfaceInverse ?? this.surfaceInverse,
      surfaceLight: surfaceLight ?? this.surfaceLight,
      surfaceMuted: surfaceMuted ?? this.surfaceMuted,
      surfaceMutedStrong: surfaceMutedStrong ?? this.surfaceMutedStrong,
      surfaceOffline: surfaceOffline ?? this.surfaceOffline,
      surfaceOnDark: surfaceOnDark ?? this.surfaceOnDark,
      surfaceOnDarkHover: surfaceOnDarkHover ?? this.surfaceOnDarkHover,
      surfaceOnDarkPressed: surfaceOnDarkPressed ?? this.surfaceOnDarkPressed,
      surfacePage: surfacePage ?? this.surfacePage,
      surfacePlaceholder: surfacePlaceholder ?? this.surfacePlaceholder,
      surfacePurple: surfacePurple ?? this.surfacePurple,
      surfacePurpleClear: surfacePurpleClear ?? this.surfacePurpleClear,
      surfaceRaised: surfaceRaised ?? this.surfaceRaised,
      surfaceSoft: surfaceSoft ?? this.surfaceSoft,
      surfaceSofter: surfaceSofter ?? this.surfaceSofter,
      surfaceStaticDark: surfaceStaticDark ?? this.surfaceStaticDark,
      surfaceStaticDarkRaised:
          surfaceStaticDarkRaised ?? this.surfaceStaticDarkRaised,
      surfaceStrong: surfaceStrong ?? this.surfaceStrong,
      surfaceSubtle: surfaceSubtle ?? this.surfaceSubtle,
      warningBorderFocused: warningBorderFocused ?? this.warningBorderFocused,
      warningBorderLine: warningBorderLine ?? this.warningBorderLine,
      warningBorderSoft: warningBorderSoft ?? this.warningBorderSoft,
      warningBorderSubtle: warningBorderSubtle ?? this.warningBorderSubtle,
      warningContentDefault:
          warningContentDefault ?? this.warningContentDefault,
      warningContentOnPressed:
          warningContentOnPressed ?? this.warningContentOnPressed,
      warningContentOnTint: warningContentOnTint ?? this.warningContentOnTint,
      warningContentPressed:
          warningContentPressed ?? this.warningContentPressed,
      warningContentStrong: warningContentStrong ?? this.warningContentStrong,
      warningSurfaceBase: warningSurfaceBase ?? this.warningSurfaceBase,
      warningSurfaceClear: warningSurfaceClear ?? this.warningSurfaceClear,
      warningSurfaceHighlight:
          warningSurfaceHighlight ?? this.warningSurfaceHighlight,
      warningSurfaceHover: warningSurfaceHover ?? this.warningSurfaceHover,
      warningSurfaceMeter: warningSurfaceMeter ?? this.warningSurfaceMeter,
      warningSurfaceNotice: warningSurfaceNotice ?? this.warningSurfaceNotice,
      warningSurfacePressed:
          warningSurfacePressed ?? this.warningSurfacePressed,
      warningSurfaceSoft: warningSurfaceSoft ?? this.warningSurfaceSoft,
      warningSurfaceStar: warningSurfaceStar ?? this.warningSurfaceStar,
      warningSurfaceSubtle: warningSurfaceSubtle ?? this.warningSurfaceSubtle,
      warningSurfaceTint: warningSurfaceTint ?? this.warningSurfaceTint,
    );
  }

  /// Blends towards [other] by [t] (0 = this, 1 = other).
  OrvainColors lerp(OrvainColors? other, double t) {
    if (other == null) return this;
    return OrvainColors(
      borderControl: Color.lerp(borderControl, other.borderControl, t)!,
      borderCool: Color.lerp(borderCool, other.borderCool, t)!,
      borderDefault: Color.lerp(borderDefault, other.borderDefault, t)!,
      borderDisabled: Color.lerp(borderDisabled, other.borderDisabled, t)!,
      borderFaint: Color.lerp(borderFaint, other.borderFaint, t)!,
      borderFocused: Color.lerp(borderFocused, other.borderFocused, t)!,
      borderGlass: Color.lerp(borderGlass, other.borderGlass, t)!,
      borderLight: Color.lerp(borderLight, other.borderLight, t)!,
      borderMuted: Color.lerp(borderMuted, other.borderMuted, t)!,
      borderMutedStrong:
          Color.lerp(borderMutedStrong, other.borderMutedStrong, t)!,
      borderOnDark: Color.lerp(borderOnDark, other.borderOnDark, t)!,
      borderOnDarkLine:
          Color.lerp(borderOnDarkLine, other.borderOnDarkLine, t)!,
      borderPurpleSoft:
          Color.lerp(borderPurpleSoft, other.borderPurpleSoft, t)!,
      borderSoft: Color.lerp(borderSoft, other.borderSoft, t)!,
      borderStrong: Color.lerp(borderStrong, other.borderStrong, t)!,
      borderSubtle: Color.lerp(borderSubtle, other.borderSubtle, t)!,
      brandBorderDefault:
          Color.lerp(brandBorderDefault, other.brandBorderDefault, t)!,
      brandBorderFocused:
          Color.lerp(brandBorderFocused, other.brandBorderFocused, t)!,
      brandBorderSoft: Color.lerp(brandBorderSoft, other.brandBorderSoft, t)!,
      brandBorderSubtle:
          Color.lerp(brandBorderSubtle, other.brandBorderSubtle, t)!,
      brandBorderTint: Color.lerp(brandBorderTint, other.brandBorderTint, t)!,
      brandContentDefault:
          Color.lerp(brandContentDefault, other.brandContentDefault, t)!,
      brandContentEmphasis:
          Color.lerp(brandContentEmphasis, other.brandContentEmphasis, t)!,
      brandContentOnDark:
          Color.lerp(brandContentOnDark, other.brandContentOnDark, t)!,
      brandContentOnSolid:
          Color.lerp(brandContentOnSolid, other.brandContentOnSolid, t)!,
      brandContentOnTint:
          Color.lerp(brandContentOnTint, other.brandContentOnTint, t)!,
      brandContentPressed:
          Color.lerp(brandContentPressed, other.brandContentPressed, t)!,
      brandContentStrong:
          Color.lerp(brandContentStrong, other.brandContentStrong, t)!,
      brandContentSubtle:
          Color.lerp(brandContentSubtle, other.brandContentSubtle, t)!,
      brandSurfaceBase:
          Color.lerp(brandSurfaceBase, other.brandSurfaceBase, t)!,
      brandSurfaceClear:
          Color.lerp(brandSurfaceClear, other.brandSurfaceClear, t)!,
      brandSurfaceDeep:
          Color.lerp(brandSurfaceDeep, other.brandSurfaceDeep, t)!,
      brandSurfaceDefault:
          Color.lerp(brandSurfaceDefault, other.brandSurfaceDefault, t)!,
      brandSurfaceHover:
          Color.lerp(brandSurfaceHover, other.brandSurfaceHover, t)!,
      brandSurfacePressed:
          Color.lerp(brandSurfacePressed, other.brandSurfacePressed, t)!,
      brandSurfaceSoft:
          Color.lerp(brandSurfaceSoft, other.brandSurfaceSoft, t)!,
      brandSurfaceSolid:
          Color.lerp(brandSurfaceSolid, other.brandSurfaceSolid, t)!,
      brandSurfaceSubtle:
          Color.lerp(brandSurfaceSubtle, other.brandSurfaceSubtle, t)!,
      brandSurfaceTint:
          Color.lerp(brandSurfaceTint, other.brandSurfaceTint, t)!,
      brandSurfaceTintOpaque:
          Color.lerp(brandSurfaceTintOpaque, other.brandSurfaceTintOpaque, t)!,
      brandSurfaceTintStrong:
          Color.lerp(brandSurfaceTintStrong, other.brandSurfaceTintStrong, t)!,
      brandSurfaceTrack:
          Color.lerp(brandSurfaceTrack, other.brandSurfaceTrack, t)!,
      contentCool: Color.lerp(contentCool, other.contentCool, t)!,
      contentDisabled: Color.lerp(contentDisabled, other.contentDisabled, t)!,
      contentFaint: Color.lerp(contentFaint, other.contentFaint, t)!,
      contentInverse: Color.lerp(contentInverse, other.contentInverse, t)!,
      contentInverted: Color.lerp(contentInverted, other.contentInverted, t)!,
      contentMuted: Color.lerp(contentMuted, other.contentMuted, t)!,
      contentMutedOnFill:
          Color.lerp(contentMutedOnFill, other.contentMutedOnFill, t)!,
      contentMutedOnStrongFill: Color.lerp(
          contentMutedOnStrongFill, other.contentMutedOnStrongFill, t)!,
      contentOnBright: Color.lerp(contentOnBright, other.contentOnBright, t)!,
      contentOnDark: Color.lerp(contentOnDark, other.contentOnDark, t)!,
      contentOnDarkFaint:
          Color.lerp(contentOnDarkFaint, other.contentOnDarkFaint, t)!,
      contentOnDarkMuted:
          Color.lerp(contentOnDarkMuted, other.contentOnDarkMuted, t)!,
      contentOnDarkPressed:
          Color.lerp(contentOnDarkPressed, other.contentOnDarkPressed, t)!,
      contentOnDarkSecondary:
          Color.lerp(contentOnDarkSecondary, other.contentOnDarkSecondary, t)!,
      contentOnDarkSoft:
          Color.lerp(contentOnDarkSoft, other.contentOnDarkSoft, t)!,
      contentOnLight: Color.lerp(contentOnLight, other.contentOnLight, t)!,
      contentOnSolid: Color.lerp(contentOnSolid, other.contentOnSolid, t)!,
      contentOnSolidSecondary: Color.lerp(
          contentOnSolidSecondary, other.contentOnSolidSecondary, t)!,
      contentOnSolidSubtle:
          Color.lerp(contentOnSolidSubtle, other.contentOnSolidSubtle, t)!,
      contentOutsideMonth:
          Color.lerp(contentOutsideMonth, other.contentOutsideMonth, t)!,
      contentPrimary: Color.lerp(contentPrimary, other.contentPrimary, t)!,
      contentPurple: Color.lerp(contentPurple, other.contentPurple, t)!,
      contentSecondary:
          Color.lerp(contentSecondary, other.contentSecondary, t)!,
      contentSecondaryOnFill:
          Color.lerp(contentSecondaryOnFill, other.contentSecondaryOnFill, t)!,
      contentSubtle: Color.lerp(contentSubtle, other.contentSubtle, t)!,
      errorBorderFocused:
          Color.lerp(errorBorderFocused, other.errorBorderFocused, t)!,
      errorBorderLine: Color.lerp(errorBorderLine, other.errorBorderLine, t)!,
      errorBorderNotice:
          Color.lerp(errorBorderNotice, other.errorBorderNotice, t)!,
      errorBorderSoft: Color.lerp(errorBorderSoft, other.errorBorderSoft, t)!,
      errorBorderSubtle:
          Color.lerp(errorBorderSubtle, other.errorBorderSubtle, t)!,
      errorBorderZone: Color.lerp(errorBorderZone, other.errorBorderZone, t)!,
      errorContentDefault:
          Color.lerp(errorContentDefault, other.errorContentDefault, t)!,
      errorContentOnTint:
          Color.lerp(errorContentOnTint, other.errorContentOnTint, t)!,
      errorContentPressed:
          Color.lerp(errorContentPressed, other.errorContentPressed, t)!,
      errorContentStrong:
          Color.lerp(errorContentStrong, other.errorContentStrong, t)!,
      errorContentStrongAlt:
          Color.lerp(errorContentStrongAlt, other.errorContentStrongAlt, t)!,
      errorSurfaceBadge:
          Color.lerp(errorSurfaceBadge, other.errorSurfaceBadge, t)!,
      errorSurfaceBase:
          Color.lerp(errorSurfaceBase, other.errorSurfaceBase, t)!,
      errorSurfaceClear:
          Color.lerp(errorSurfaceClear, other.errorSurfaceClear, t)!,
      errorSurfaceMeter:
          Color.lerp(errorSurfaceMeter, other.errorSurfaceMeter, t)!,
      errorSurfaceNotice:
          Color.lerp(errorSurfaceNotice, other.errorSurfaceNotice, t)!,
      errorSurfacePressed:
          Color.lerp(errorSurfacePressed, other.errorSurfacePressed, t)!,
      errorSurfaceSoft:
          Color.lerp(errorSurfaceSoft, other.errorSurfaceSoft, t)!,
      errorSurfaceSolid:
          Color.lerp(errorSurfaceSolid, other.errorSurfaceSolid, t)!,
      errorSurfaceSubtle:
          Color.lerp(errorSurfaceSubtle, other.errorSurfaceSubtle, t)!,
      errorSurfaceTint:
          Color.lerp(errorSurfaceTint, other.errorSurfaceTint, t)!,
      errorSurfaceZone:
          Color.lerp(errorSurfaceZone, other.errorSurfaceZone, t)!,
      focusError: Color.lerp(focusError, other.focusError, t)!,
      focusGap: Color.lerp(focusGap, other.focusGap, t)!,
      focusOnColor: Color.lerp(focusOnColor, other.focusOnColor, t)!,
      focusOnColorGap: Color.lerp(focusOnColorGap, other.focusOnColorGap, t)!,
      focusRing: Color.lerp(focusRing, other.focusRing, t)!,
      focusSuccess: Color.lerp(focusSuccess, other.focusSuccess, t)!,
      focusWarning: Color.lerp(focusWarning, other.focusWarning, t)!,
      interactionHoverBrandSecondary: Color.lerp(interactionHoverBrandSecondary,
          other.interactionHoverBrandSecondary, t)!,
      interactionHoverBrandTertiary: Color.lerp(interactionHoverBrandTertiary,
          other.interactionHoverBrandTertiary, t)!,
      interactionHoverErrorPrimary: Color.lerp(
          interactionHoverErrorPrimary, other.interactionHoverErrorPrimary, t)!,
      interactionHoverNeutral: Color.lerp(
          interactionHoverNeutral, other.interactionHoverNeutral, t)!,
      interactionHoverSuccessSecondary: Color.lerp(
          interactionHoverSuccessSecondary,
          other.interactionHoverSuccessSecondary,
          t)!,
      interactionHoverWarningSecondary: Color.lerp(
          interactionHoverWarningSecondary,
          other.interactionHoverWarningSecondary,
          t)!,
      interactionPressedSuccessSecondary: Color.lerp(
          interactionPressedSuccessSecondary,
          other.interactionPressedSuccessSecondary,
          t)!,
      interactionPressedWarningSecondary: Color.lerp(
          interactionPressedWarningSecondary,
          other.interactionPressedWarningSecondary,
          t)!,
      overlayBold: Color.lerp(overlayBold, other.overlayBold, t)!,
      overlayGlass: Color.lerp(overlayGlass, other.overlayGlass, t)!,
      overlayHeavy: Color.lerp(overlayHeavy, other.overlayHeavy, t)!,
      overlayInk: Color.lerp(overlayInk, other.overlayInk, t)!,
      overlayLight: Color.lerp(overlayLight, other.overlayLight, t)!,
      overlayLightX2: Color.lerp(overlayLightX2, other.overlayLightX2, t)!,
      overlayLightX3: Color.lerp(overlayLightX3, other.overlayLightX3, t)!,
      overlayMedium: Color.lerp(overlayMedium, other.overlayMedium, t)!,
      overlayOnColorHover:
          Color.lerp(overlayOnColorHover, other.overlayOnColorHover, t)!,
      overlayOnColorPressed:
          Color.lerp(overlayOnColorPressed, other.overlayOnColorPressed, t)!,
      overlaySoft: Color.lerp(overlaySoft, other.overlaySoft, t)!,
      overlayStrong: Color.lerp(overlayStrong, other.overlayStrong, t)!,
      overlayWhite: Color.lerp(overlayWhite, other.overlayWhite, t)!,
      overlayWhiteMedium:
          Color.lerp(overlayWhiteMedium, other.overlayWhiteMedium, t)!,
      overlayWhiteSoft:
          Color.lerp(overlayWhiteSoft, other.overlayWhiteSoft, t)!,
      successBorderFocused:
          Color.lerp(successBorderFocused, other.successBorderFocused, t)!,
      successBorderLine:
          Color.lerp(successBorderLine, other.successBorderLine, t)!,
      successBorderSoft:
          Color.lerp(successBorderSoft, other.successBorderSoft, t)!,
      successBorderSubtle:
          Color.lerp(successBorderSubtle, other.successBorderSubtle, t)!,
      successContentCheck:
          Color.lerp(successContentCheck, other.successContentCheck, t)!,
      successContentDefault:
          Color.lerp(successContentDefault, other.successContentDefault, t)!,
      successContentOnPressed: Color.lerp(
          successContentOnPressed, other.successContentOnPressed, t)!,
      successContentOnTint:
          Color.lerp(successContentOnTint, other.successContentOnTint, t)!,
      successContentPressed:
          Color.lerp(successContentPressed, other.successContentPressed, t)!,
      successContentStrong:
          Color.lerp(successContentStrong, other.successContentStrong, t)!,
      successSurfaceBase:
          Color.lerp(successSurfaceBase, other.successSurfaceBase, t)!,
      successSurfaceClear:
          Color.lerp(successSurfaceClear, other.successSurfaceClear, t)!,
      successSurfaceHover:
          Color.lerp(successSurfaceHover, other.successSurfaceHover, t)!,
      successSurfaceMeter:
          Color.lerp(successSurfaceMeter, other.successSurfaceMeter, t)!,
      successSurfaceNotice:
          Color.lerp(successSurfaceNotice, other.successSurfaceNotice, t)!,
      successSurfacePressed:
          Color.lerp(successSurfacePressed, other.successSurfacePressed, t)!,
      successSurfaceSoft:
          Color.lerp(successSurfaceSoft, other.successSurfaceSoft, t)!,
      successSurfaceSolid:
          Color.lerp(successSurfaceSolid, other.successSurfaceSolid, t)!,
      successSurfaceSubtle:
          Color.lerp(successSurfaceSubtle, other.successSurfaceSubtle, t)!,
      successSurfaceTint:
          Color.lerp(successSurfaceTint, other.successSurfaceTint, t)!,
      surfaceChip: Color.lerp(surfaceChip, other.surfaceChip, t)!,
      surfaceDark: Color.lerp(surfaceDark, other.surfaceDark, t)!,
      surfaceDarkPressed:
          Color.lerp(surfaceDarkPressed, other.surfaceDarkPressed, t)!,
      surfaceDarkSection:
          Color.lerp(surfaceDarkSection, other.surfaceDarkSection, t)!,
      surfaceDefault: Color.lerp(surfaceDefault, other.surfaceDefault, t)!,
      surfaceDisabled: Color.lerp(surfaceDisabled, other.surfaceDisabled, t)!,
      surfaceGlyphEmpty:
          Color.lerp(surfaceGlyphEmpty, other.surfaceGlyphEmpty, t)!,
      surfaceInverse: Color.lerp(surfaceInverse, other.surfaceInverse, t)!,
      surfaceLight: Color.lerp(surfaceLight, other.surfaceLight, t)!,
      surfaceMuted: Color.lerp(surfaceMuted, other.surfaceMuted, t)!,
      surfaceMutedStrong:
          Color.lerp(surfaceMutedStrong, other.surfaceMutedStrong, t)!,
      surfaceOffline: Color.lerp(surfaceOffline, other.surfaceOffline, t)!,
      surfaceOnDark: Color.lerp(surfaceOnDark, other.surfaceOnDark, t)!,
      surfaceOnDarkHover:
          Color.lerp(surfaceOnDarkHover, other.surfaceOnDarkHover, t)!,
      surfaceOnDarkPressed:
          Color.lerp(surfaceOnDarkPressed, other.surfaceOnDarkPressed, t)!,
      surfacePage: Color.lerp(surfacePage, other.surfacePage, t)!,
      surfacePlaceholder:
          Color.lerp(surfacePlaceholder, other.surfacePlaceholder, t)!,
      surfacePurple: Color.lerp(surfacePurple, other.surfacePurple, t)!,
      surfacePurpleClear:
          Color.lerp(surfacePurpleClear, other.surfacePurpleClear, t)!,
      surfaceRaised: Color.lerp(surfaceRaised, other.surfaceRaised, t)!,
      surfaceSoft: Color.lerp(surfaceSoft, other.surfaceSoft, t)!,
      surfaceSofter: Color.lerp(surfaceSofter, other.surfaceSofter, t)!,
      surfaceStaticDark:
          Color.lerp(surfaceStaticDark, other.surfaceStaticDark, t)!,
      surfaceStaticDarkRaised: Color.lerp(
          surfaceStaticDarkRaised, other.surfaceStaticDarkRaised, t)!,
      surfaceStrong: Color.lerp(surfaceStrong, other.surfaceStrong, t)!,
      surfaceSubtle: Color.lerp(surfaceSubtle, other.surfaceSubtle, t)!,
      warningBorderFocused:
          Color.lerp(warningBorderFocused, other.warningBorderFocused, t)!,
      warningBorderLine:
          Color.lerp(warningBorderLine, other.warningBorderLine, t)!,
      warningBorderSoft:
          Color.lerp(warningBorderSoft, other.warningBorderSoft, t)!,
      warningBorderSubtle:
          Color.lerp(warningBorderSubtle, other.warningBorderSubtle, t)!,
      warningContentDefault:
          Color.lerp(warningContentDefault, other.warningContentDefault, t)!,
      warningContentOnPressed: Color.lerp(
          warningContentOnPressed, other.warningContentOnPressed, t)!,
      warningContentOnTint:
          Color.lerp(warningContentOnTint, other.warningContentOnTint, t)!,
      warningContentPressed:
          Color.lerp(warningContentPressed, other.warningContentPressed, t)!,
      warningContentStrong:
          Color.lerp(warningContentStrong, other.warningContentStrong, t)!,
      warningSurfaceBase:
          Color.lerp(warningSurfaceBase, other.warningSurfaceBase, t)!,
      warningSurfaceClear:
          Color.lerp(warningSurfaceClear, other.warningSurfaceClear, t)!,
      warningSurfaceHighlight: Color.lerp(
          warningSurfaceHighlight, other.warningSurfaceHighlight, t)!,
      warningSurfaceHover:
          Color.lerp(warningSurfaceHover, other.warningSurfaceHover, t)!,
      warningSurfaceMeter:
          Color.lerp(warningSurfaceMeter, other.warningSurfaceMeter, t)!,
      warningSurfaceNotice:
          Color.lerp(warningSurfaceNotice, other.warningSurfaceNotice, t)!,
      warningSurfacePressed:
          Color.lerp(warningSurfacePressed, other.warningSurfacePressed, t)!,
      warningSurfaceSoft:
          Color.lerp(warningSurfaceSoft, other.warningSurfaceSoft, t)!,
      warningSurfaceStar:
          Color.lerp(warningSurfaceStar, other.warningSurfaceStar, t)!,
      warningSurfaceSubtle:
          Color.lerp(warningSurfaceSubtle, other.warningSurfaceSubtle, t)!,
      warningSurfaceTint:
          Color.lerp(warningSurfaceTint, other.warningSurfaceTint, t)!,
    );
  }
}
