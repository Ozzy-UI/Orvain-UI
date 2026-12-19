import 'package:flutter/widgets.dart';

import '../generated/colors.g.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';

/// The colour family of an [OrvainBadge].
enum OrvainBadgeIntent {
  /// The Orvain blue.
  brand,

  /// Near-black.
  black,

  /// Grey.
  neutral,

  /// Green.
  success,

  /// Orange.
  warning,

  /// Red.
  error,
}

/// How strongly an [OrvainBadge] is filled.
enum OrvainBadgeAppearance {
  /// A soft tinted fill. The default.
  tint,

  /// A solid fill with white text.
  fill,

  /// A very light fill.
  lighter,

  /// A white fill with a hairline border and coloured text.
  outline,
}

/// The size of an [OrvainBadge].
enum OrvainBadgeSize {
  /// 32 high, 16px text.
  lg(32, 12, 6, 8, 16, 16, FontWeight.w500, 1.4),

  /// 26 high, 14px text. The default.
  md(26, 8, 4, 4, 14, 14, FontWeight.w500, 1),

  /// 24 high, 12px text.
  sm(24, 6, 4, 4, 12, 12, FontWeight.w500, 1.4),

  /// 20 high, 12px semibold text.
  xs(20, 6, 4, 4, 12, 12, FontWeight.w600, 1);

  const OrvainBadgeSize(
    this.height,
    this.padding,
    this.iconPadding,
    this.gap,
    this.fontSize,
    this.iconSize,
    this.weight,
    this.lineHeight,
  );

  /// Box height.
  final double height;

  /// Side padding (a pill adds 4).
  final double padding;

  /// Padding on the side that has an icon.
  final double iconPadding;

  /// Space between icon and label.
  final double gap;

  /// Label size.
  final double fontSize;

  /// Icon size.
  final double iconSize;

  /// Label weight.
  final FontWeight weight;

  /// Label line height.
  final double lineHeight;
}

/// A small status label.
///
/// ```dart
/// OrvainBadge(label: 'New')
/// OrvainBadge(label: 'Paid', intent: OrvainBadgeIntent.success)
/// ```
class OrvainBadge extends StatelessWidget {
  /// A badge reading [label], with an optional [icon] before it.
  const OrvainBadge({
    super.key,
    required this.label,
    this.intent = OrvainBadgeIntent.brand,
    this.appearance = OrvainBadgeAppearance.tint,
    this.size = OrvainBadgeSize.md,
    this.pill = true,
    this.icon,
    this.disabled = false,
  });

  /// The text.
  final String label;

  /// Colour family.
  final OrvainBadgeIntent intent;

  /// Fill strength.
  final OrvainBadgeAppearance appearance;

  /// Height and type size.
  final OrvainBadgeSize size;

  /// Fully round ends. When false the corners are 4.
  final bool pill;

  /// An icon before the label. Takes the badge colour.
  final Widget? icon;

  /// Greys the badge out.
  final bool disabled;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final p = _intentPalette(c, intent);
    late Color bg;
    late Color fg;
    Color? border;
    switch (appearance) {
      case OrvainBadgeAppearance.tint:
        bg = p.subtle;
        fg = p.content;
      case OrvainBadgeAppearance.fill:
        bg = p.base;
        fg = p.onSolid;
      case OrvainBadgeAppearance.lighter:
        bg = p.clear;
        fg = p.content;
      case OrvainBadgeAppearance.outline:
        bg = c.surfaceLight;
        fg = p.content;
        border = c.borderSubtle;
    }
    if (disabled) {
      bg = c.surfaceSubtle;
      fg = c.contentDisabled;
      border = border == null ? null : c.borderSubtle;
    }
    final pad = size.padding + (pill ? 4 : 0);
    final iconPad = size.iconPadding + (pill ? 1 : 0);

    return Semantics(
      label: label,
      excludeSemantics: true,
      child: Container(
        height: size.height,
        padding: EdgeInsetsDirectional.only(
          start: icon == null ? pad : iconPad,
          end: pad,
        ),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(
            pill ? OrvainRadius.full : OrvainRadius.sm,
          ),
          border: border == null ? null : Border.all(color: border),
        ),
        child: IconTheme.merge(
          data: IconThemeData(color: fg, size: size.iconSize),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: size.gap,
            children: [
              if (icon != null) icon!,
              Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.text.labelMdMedium.copyWith(
                  fontSize: size.fontSize,
                  fontWeight: size.weight,
                  height: size.lineHeight,
                  color: fg,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _IntentPalette {
  const _IntentPalette({
    required this.base,
    required this.subtle,
    required this.clear,
    required this.content,
    required this.onSolid,
  });

  final Color base, subtle, clear, content, onSolid;
}

_IntentPalette _intentPalette(OrvainColors c, OrvainBadgeIntent intent) {
  return switch (intent) {
    OrvainBadgeIntent.brand => _IntentPalette(
        base: c.brandSurfaceBase,
        subtle: c.brandSurfaceSubtle,
        clear: c.brandSurfaceClear,
        content: c.brandContentOnTint,
        onSolid: c.brandContentOnSolid,
      ),
    OrvainBadgeIntent.black => _IntentPalette(
        base: c.surfaceDark,
        subtle: c.overlaySoft,
        clear: c.surfaceSubtle,
        content: c.contentPrimary,
        onSolid: c.contentOnSolid,
      ),
    OrvainBadgeIntent.neutral => _IntentPalette(
        base: c.contentMuted,
        subtle: c.overlayLightX2,
        clear: c.surfaceDefault,
        content: c.contentSecondary,
        onSolid: c.contentOnSolid,
      ),
    OrvainBadgeIntent.success => _IntentPalette(
        base: c.successSurfaceSolid,
        subtle: c.successSurfaceSubtle,
        clear: c.successSurfaceClear,
        content: c.successContentOnTint,
        onSolid: c.contentOnDark,
      ),
    OrvainBadgeIntent.warning => _IntentPalette(
        base: c.warningSurfaceBase,
        subtle: c.warningSurfaceSubtle,
        clear: c.warningSurfaceClear,
        content: c.warningContentOnTint,
        onSolid: c.contentOnBright,
      ),
    OrvainBadgeIntent.error => _IntentPalette(
        base: c.errorSurfaceSolid,
        subtle: c.errorSurfaceSubtle,
        clear: c.errorSurfaceClear,
        content: c.errorContentOnTint,
        onSolid: c.contentOnDark,
      ),
  };
}
