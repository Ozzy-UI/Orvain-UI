/// Turns an Orvain theme into a Material [ThemeData].
///
/// ```dart
/// import 'package:orvain_ui/material.dart';
///
/// MaterialApp(
///   theme: OrvainThemeData.light.toMaterialTheme(),
///   darkTheme: OrvainThemeData.dark.toMaterialTheme(),
/// )
/// ```
library;

// Flutter is moving Material into the separate `material_ui` package. Apps that
// still import `package:flutter/material.dart` (every Flutter version up to now)
// need this ThemeData type, so this file keeps using it during the move.
// ignore: deprecated_member_use
import 'package:flutter/material.dart';

import 'orvain_ui.dart';

export 'orvain_ui.dart';

/// Material theme for an [OrvainThemeData].
extension OrvainMaterialTheme on OrvainThemeData {
  /// A Material [ThemeData] in the Orvain look: Orvain colours mapped onto the
  /// Material colour scheme, the page colour, Satoshi text styles and the
  /// hairline divider.
  ThemeData toMaterialTheme() {
    final c = colors;
    final scheme = ColorScheme(
      brightness: brightness,
      primary: c.brandSurfaceBase,
      onPrimary: c.brandContentOnSolid,
      primaryContainer: c.brandSurfaceTint,
      onPrimaryContainer: c.brandContentStrong,
      secondary: c.surfaceStrong,
      onSecondary: c.contentInverted,
      secondaryContainer: c.surfaceSubtle,
      onSecondaryContainer: c.contentPrimary,
      error: c.errorSurfaceSolid,
      onError: c.brandContentOnSolid,
      errorContainer: c.errorSurfaceTint,
      onErrorContainer: c.errorContentStrong,
      surface: c.surfaceRaised,
      onSurface: c.contentPrimary,
      onSurfaceVariant: c.contentMuted,
      surfaceContainerLowest: c.surfaceLight,
      surfaceContainerLow: c.surfaceSofter,
      surfaceContainer: c.surfaceMuted,
      surfaceContainerHigh: c.surfaceSubtle,
      surfaceContainerHighest: c.surfaceChip,
      outline: c.borderDefault,
      outlineVariant: c.borderSubtle,
      inverseSurface: c.surfaceInverse,
      onInverseSurface: c.contentInverted,
      inversePrimary: c.brandContentOnDark,
      scrim: c.overlayHeavy,
      shadow: const Color(0xFF000000),
      // Orvain surfaces are flat colours: no Material 3 tint on elevation.
      surfaceTint: const Color(0x00000000),
    );
    final t = text;
    final textTheme = TextTheme(
      displayLarge: t.display,
      displayMedium: t.h1,
      displaySmall: t.h2,
      headlineLarge: t.h3,
      headlineMedium: t.h4,
      headlineSmall: t.h5,
      titleLarge: t.h5,
      titleMedium: t.h6,
      titleSmall: t.labelMdMedium,
      bodyLarge: t.bodyL,
      bodyMedium: t.bodyMd,
      bodySmall: t.bodySm,
      labelLarge: t.labelLMedium,
      labelMedium: t.labelMdMedium,
      labelSmall: t.labelSmMedium,
    ).apply(bodyColor: c.contentPrimary, displayColor: c.contentPrimary);

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: scheme,
      fontFamily: OrvainFonts.primary,
      textTheme: textTheme,
      scaffoldBackgroundColor: c.surfacePage,
      canvasColor: c.surfacePage,
      dividerTheme: DividerThemeData(
        color: c.borderSubtle,
        thickness: OrvainBorderWidth.sm,
        space: OrvainBorderWidth.sm,
      ),
    );
  }
}
