import 'package:flutter/widgets.dart';

import 'generated/colors.g.dart';
import 'generated/shadows.g.dart';
import 'generated/typography.g.dart';

/// Everything that changes between Orvain themes: colours, the soft shadow
/// and the text size set.
@immutable
class OrvainThemeData {
  /// Creates a theme. Most apps use [OrvainThemeData.light] and
  /// [OrvainThemeData.dark], or [copyWith] on one of them.
  const OrvainThemeData({
    required this.brightness,
    required this.colors,
    required this.shadows,
    this.text = OrvainTextStyles.mobile,
  });

  /// The light theme with phone text sizes.
  static const OrvainThemeData light = OrvainThemeData(
    brightness: Brightness.light,
    colors: OrvainColors.light,
    shadows: OrvainShadows.light,
  );

  /// The dark theme with phone text sizes.
  static const OrvainThemeData dark = OrvainThemeData(
    brightness: Brightness.dark,
    colors: OrvainColors.dark,
    shadows: OrvainShadows.dark,
  );

  /// Whether this is a light or a dark theme.
  final Brightness brightness;

  /// The colour roles.
  final OrvainColors colors;

  /// The soft shadow.
  final OrvainShadows shadows;

  /// The text styles ([OrvainTextStyles.mobile], `tablet` or `desktop`).
  final OrvainTextStyles text;

  /// A copy with the given parts replaced.
  OrvainThemeData copyWith({
    Brightness? brightness,
    OrvainColors? colors,
    OrvainShadows? shadows,
    OrvainTextStyles? text,
  }) {
    return OrvainThemeData(
      brightness: brightness ?? this.brightness,
      colors: colors ?? this.colors,
      shadows: shadows ?? this.shadows,
      text: text ?? this.text,
    );
  }

  /// Blends towards [other] by [t] (0 = this, 1 = other).
  OrvainThemeData lerp(OrvainThemeData other, double t) {
    return OrvainThemeData(
      brightness: t < 0.5 ? brightness : other.brightness,
      colors: colors.lerp(other.colors, t),
      shadows: shadows.lerp(other.shadows, t),
      text: text.lerp(other.text, t),
    );
  }
}

/// Gives the widgets below it an Orvain theme.
///
/// Works with any app: `MaterialApp`, `CupertinoApp` or `WidgetsApp`.
///
/// ```dart
/// OrvainTheme(
///   data: OrvainThemeData.dark,
///   child: MyScreen(),
/// )
/// ```
///
/// Without an [OrvainTheme] above it, `context.orvain` follows the phone's
/// light or dark setting.
class OrvainTheme extends InheritedWidget {
  /// Applies [data] to [child].
  const OrvainTheme({super.key, required this.data, required super.child});

  /// The theme for the widgets below.
  final OrvainThemeData data;

  /// The nearest theme, or light / dark from the phone setting when there is
  /// no [OrvainTheme] above [context].
  static OrvainThemeData of(BuildContext context) {
    final theme = context.dependOnInheritedWidgetOfExactType<OrvainTheme>();
    if (theme != null) return theme.data;
    final brightness =
        MediaQuery.maybePlatformBrightnessOf(context) ?? Brightness.light;
    return brightness == Brightness.dark
        ? OrvainThemeData.dark
        : OrvainThemeData.light;
  }

  @override
  bool updateShouldNotify(OrvainTheme oldWidget) => data != oldWidget.data;
}

/// Shortcut to the Orvain theme from any widget.
///
/// ```dart
/// Container(color: context.orvain.colors.surfaceSofter)
/// ```
extension OrvainThemeContext on BuildContext {
  /// The current [OrvainThemeData]; see [OrvainTheme.of].
  OrvainThemeData get orvain => OrvainTheme.of(this);
}
