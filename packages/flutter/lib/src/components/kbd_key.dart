import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// A direction glyph drawn before the text of an [OrvainKbdKey].
enum OrvainKbdArrow {
  /// A chevron pointing left.
  left,

  /// A chevron pointing right.
  right,

  /// A chevron pointing up.
  up,

  /// A chevron pointing down.
  down,
}

/// The size of an [OrvainKbdKey].
enum OrvainKbdKeySize {
  /// The 32px cap with 14px text. The default.
  md(32, 12, OrvainRadius.md, 14, FontWeight.w500, 1.4),

  /// A 20px cap with 12px semibold text: menu rows and hint footers.
  xs(20, 4, OrvainRadius.tag, 12, FontWeight.w600, 1),

  /// An 18px cap with 12px semibold text.
  xxs(18, 4, OrvainRadius.tag, 12, FontWeight.w600, 1);

  const OrvainKbdKeySize(
    this.height,
    this.padding,
    this.radius,
    this.fontSize,
    this.weight,
    this.lineHeight,
  );

  /// Cap height.
  final double height;

  /// Side padding.
  final double padding;

  /// Corner radius.
  final double radius;

  /// Label size.
  final double fontSize;

  /// Label weight.
  final FontWeight weight;

  /// Label line height.
  final double lineHeight;
}

/// A keyboard key cap, such as "⌘K", for shortcut hints.
///
/// ```dart
/// OrvainKbdKey(label: '⌘K')
/// OrvainKbdKey(arrow: OrvainKbdArrow.up, semanticLabel: 'Up arrow')
/// OrvainKbdKey(label: '⌘R', shadow: true)
/// ```
///
/// With [onPressed] the cap is a button (a clickable shortcut hint).
class OrvainKbdKey extends StatelessWidget {
  /// A key cap showing [label] and an optional [arrow].
  const OrvainKbdKey({
    super.key,
    this.label,
    this.arrow,
    this.shadow = false,
    this.size = OrvainKbdKeySize.md,
    this.quiet = false,
    this.onInk = false,
    this.semanticLabel,
    this.onPressed,
    this.focusNode,
  });

  /// The key text, such as "⌘" or "⌘R". Null or empty for an arrow-only cap.
  final String? label;

  /// A direction glyph before the label.
  final OrvainKbdArrow? arrow;

  /// Lifts the cap with a hairline ring and the soft shadow, in place of
  /// the border.
  final bool shadow;

  /// Cap size.
  final OrvainKbdKeySize size;

  /// A quiet cap: no hairline, a faint grey wash and muted text.
  final bool quiet;

  /// For a dark surface (a primary button, a dark tooltip): a light wash and
  /// the surrounding text colour.
  final bool onInk;

  /// What screen readers read, such as "Command K". Defaults to [label].
  final String? semanticLabel;

  /// Makes the cap a button. Null for a static cap.
  final VoidCallback? onPressed;

  /// An optional focus node for an interactive cap.
  final FocusNode? focusNode;

  @override
  Widget build(BuildContext context) {
    final hasLabel = label != null && label!.isNotEmpty;
    final name = semanticLabel ??
        (hasLabel ? label! : (arrow == null ? '' : '${arrow!.name} arrow'));
    if (onPressed == null) {
      return Semantics(
        container: true,
        label: name,
        child: ExcludeSemantics(
            child: _cap(context, hovered: false, pressed: false)),
      );
    }
    return OrvainInteractive(
      onPressed: onPressed,
      focusNode: focusNode,
      semanticLabel: name,
      builder: (context, states) => OrvainFocusRing(
        visible: states.contains(WidgetState.focused),
        color: context.orvain.colors.focusRing,
        radius: size.radius,
        offset: 1,
        child: ExcludeSemantics(
          child: _cap(
            context,
            hovered: states.contains(WidgetState.hovered),
            pressed: states.contains(WidgetState.pressed),
          ),
        ),
      ),
    );
  }

  Widget _cap(
    BuildContext context, {
    required bool hovered,
    required bool pressed,
  }) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final hasLabel = label != null && label!.isNotEmpty;
    final iconOnly = arrow != null && !hasLabel;

    final ink = onInk
        ? DefaultTextStyle.of(context).style.color ?? c.contentOnDark
        : quiet
            ? c.contentMutedOnFill
            : c.contentSecondary;
    final bg = onInk
        ? c.overlayOnColorHover
        : quiet
            ? c.surfaceSofter
            : c.surfaceLight;
    final hairline = !onInk && !quiet && !shadow;
    final small = size != OrvainKbdKeySize.md;

    final overlay = pressed
        ? (onInk ? c.overlayOnColorPressed : c.overlaySoft)
        : hovered
            ? (onInk ? c.overlayOnColorHover : c.overlayLightX2)
            : null;

    final children = <Widget>[
      if (arrow != null) _KbdChevron(arrow!, ink),
      if (hasLabel)
        Flexible(
          child: Text(
            label!,
            maxLines: 1,
            overflow: small ? TextOverflow.visible : TextOverflow.ellipsis,
            softWrap: false,
            style: theme.text.labelMdMedium.copyWith(
              fontSize: size.fontSize,
              fontWeight: size.weight,
              height: size.lineHeight,
              color: ink,
              fontFeatures: small ? const [FontFeature.tabularFigures()] : null,
            ),
          ),
        ),
    ];

    return AnimatedContainer(
      duration: still ? Duration.zero : OrvainMotion.durationFast,
      curve: OrvainMotion.standard,
      height: size.height,
      width: iconOnly ? size.height : null,
      constraints: small ? BoxConstraints(minWidth: size.height) : null,
      padding: EdgeInsets.symmetric(
        horizontal: iconOnly ? 0 : size.padding - (hairline ? 1 : 0),
      ),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(size.radius),
        border: hairline ? Border.all(color: c.borderSubtle) : null,
        boxShadow: shadow && !onInk
            ? [
                BoxShadow(color: c.borderSubtle, spreadRadius: 1),
                ...theme.shadows.soft,
              ]
            : null,
      ),
      foregroundDecoration: overlay == null
          ? null
          : BoxDecoration(
              color: overlay,
              borderRadius: BorderRadius.circular(size.radius),
            ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        mainAxisAlignment: MainAxisAlignment.center,
        spacing: OrvainSpacing.space1,
        children: children,
      ),
    );
  }
}

/// The 16px key-cap chevron (1px stroke on a 16 grid).
class _KbdChevron extends StatelessWidget {
  const _KbdChevron(this.arrow, this.color);

  final OrvainKbdArrow arrow;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return SizedBox.square(
      dimension: 16,
      child: CustomPaint(painter: _KbdChevronPainter(arrow, color)),
    );
  }
}

class _KbdChevronPainter extends CustomPainter {
  _KbdChevronPainter(this.arrow, this.color);

  final OrvainKbdArrow arrow;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 16;
    canvas.scale(s, s);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    // The left chevron, turned for the other directions.
    final turns = switch (arrow) {
      OrvainKbdArrow.left => 0,
      OrvainKbdArrow.up => 1,
      OrvainKbdArrow.right => 2,
      OrvainKbdArrow.down => 3,
    };
    canvas.translate(8, 8);
    canvas.rotate(turns * 3.141592653589793 / 2);
    canvas.translate(-8, -8);
    canvas.drawPath(
      Path()
        ..moveTo(9.33, 4.67)
        ..lineTo(6.47, 7.53)
        ..quadraticBezierTo(6.0, 8.0, 6.47, 8.47)
        ..lineTo(9.33, 11.33),
      paint,
    );
  }

  @override
  bool shouldRepaint(_KbdChevronPainter old) =>
      old.arrow != arrow || old.color != color;
}
