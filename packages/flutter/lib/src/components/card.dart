import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The surface style of an [OrvainCard].
enum OrvainCardVariant {
  /// A light panel with a hairline border. The default.
  bordered,

  /// A light panel with the soft shadow.
  elevated,

  /// A soft grey panel with no border.
  soft,

  /// A light panel with no border or shadow.
  flat,

  /// A dark panel with light text.
  ink,
}

/// A panel that groups related content.
///
/// ```dart
/// OrvainCard(child: Text('Plan: Pro'))
/// OrvainCard(onPressed: openPlan, child: Text('Plan: Pro'))
/// ```
///
/// With [onPressed] the card is tappable: its border darkens on hover, it
/// shrinks a little on press and shows a focus ring for the keyboard.
class OrvainCard extends StatelessWidget {
  /// A card around [child].
  const OrvainCard({
    super.key,
    required this.child,
    this.variant = OrvainCardVariant.bordered,
    this.padding = const EdgeInsets.all(OrvainSpacing.space6),
    this.radius = OrvainRadius.xl,
    this.onPressed,
    this.selected = false,
    this.semanticLabel,
  });

  /// The content.
  final Widget child;

  /// Surface style.
  final OrvainCardVariant variant;

  /// Inner padding. Defaults to 24.
  final EdgeInsetsGeometry padding;

  /// Corner radius. Defaults to 16.
  final double radius;

  /// Makes the card tappable.
  final VoidCallback? onPressed;

  /// Shows the card as chosen: a dark fill with light text.
  final bool selected;

  /// A name for screen readers when the card is tappable.
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    if (onPressed == null) return _surface(context, const {});
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: semanticLabel,
      selected: selected,
      builder: (context, states) {
        final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
        final pressed = states.contains(WidgetState.pressed);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: context.orvain.colors.focusRing,
          radius: radius,
          child: AnimatedScale(
            scale: pressed && !still ? OrvainMotion.pressScale : 1,
            duration: pressed
                ? OrvainMotion.durationInstant
                : OrvainMotion.durationBase,
            curve: OrvainMotion.standard,
            child: _surface(context, states),
          ),
        );
      },
    );
  }

  Widget _surface(BuildContext context, Set<WidgetState> states) {
    final theme = context.orvain;
    final c = theme.colors;
    final hovered = states.contains(WidgetState.hovered);
    const clear = Color(0x00000000);

    var bg = switch (variant) {
      OrvainCardVariant.soft => c.surfaceSofter,
      OrvainCardVariant.ink => c.surfaceDarkSection,
      _ => c.surfaceLight,
    };
    var border = switch (variant) {
      OrvainCardVariant.bordered => c.borderMuted,
      OrvainCardVariant.ink => c.borderMuted,
      _ => clear,
    };
    var fg =
        variant == OrvainCardVariant.ink ? c.contentOnDark : c.contentPrimary;
    final shadow =
        variant == OrvainCardVariant.elevated ? theme.shadows.soft : null;

    if (hovered) {
      switch (variant) {
        case OrvainCardVariant.bordered:
          border = c.borderSoft;
        case OrvainCardVariant.soft:
          bg = Color.alphaBlend(c.overlayLightX2, bg);
        case OrvainCardVariant.flat:
          bg = c.surfaceSofter;
        case OrvainCardVariant.elevated:
        case OrvainCardVariant.ink:
          break;
      }
    }
    if (selected) {
      bg = c.surfaceInverse;
      fg = c.contentInverted;
      border = clear;
    }
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    return AnimatedContainer(
      duration: still ? Duration.zero : OrvainMotion.durationFast,
      curve: OrvainMotion.standard,
      padding: padding,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: border),
        boxShadow: shadow,
      ),
      child: DefaultTextStyle.merge(
        style: theme.text.bodyMd.copyWith(color: fg),
        child: IconTheme.merge(
          data: IconThemeData(color: fg),
          child: child,
        ),
      ),
    );
  }
}
