// GENERATED FILE. Do not edit by hand.
// Source: @orvain/tokens (Style Dictionary build). Regenerate with
// `node packages/flutter/tool/generate.mjs`.

import 'package:flutter/widgets.dart';

/// The one Orvain soft shadow, light and dark.
///
/// Read it with `context.orvain.shadows.soft`.
@immutable
class OrvainShadows {
  /// Creates a shadow set. Use [OrvainShadows.light] or [OrvainShadows.dark].
  const OrvainShadows({required this.soft});

  /// The soft lift used by cards, menus and sheets. `--orvain-shadow-lift-soft`
  final List<BoxShadow> soft;

  /// The light theme.
  static const OrvainShadows light = OrvainShadows(
    soft: <BoxShadow>[
      BoxShadow(
          color: Color(0x0A070707),
          offset: Offset(0, 1),
          blurRadius: 0.87,
          spreadRadius: 0),
      BoxShadow(
          color: Color(0x1A070707),
          offset: Offset(0, 8),
          blurRadius: 19.92,
          spreadRadius: -8),
    ],
  );

  /// The dark theme.
  static const OrvainShadows dark = OrvainShadows(
    soft: <BoxShadow>[
      BoxShadow(
          color: Color(0x0A000000),
          offset: Offset(0, 1),
          blurRadius: 0.87,
          spreadRadius: 0),
      BoxShadow(
          color: Color(0x1A000000),
          offset: Offset(0, 8),
          blurRadius: 19.92,
          spreadRadius: -8),
    ],
  );

  /// A copy with the given shadows replaced.
  OrvainShadows copyWith({List<BoxShadow>? soft}) =>
      OrvainShadows(soft: soft ?? this.soft);

  /// Blends towards [other] by [t] (0 = this, 1 = other).
  OrvainShadows lerp(OrvainShadows? other, double t) {
    if (other == null) return this;
    return OrvainShadows(soft: BoxShadow.lerpList(soft, other.soft, t)!);
  }
}
