import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../generated/colors.g.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The two presets of an [OrvainLink].
enum OrvainLinkVariant {
  /// Sits in a line of text: underlined, 14px semibold. The default.
  inline,

  /// The 16px link box with chevrons either side, underlined on hover.
  standalone,
}

/// The colour of an [OrvainLink].
enum OrvainLinkTone {
  /// Primary text. The inline default.
  ink,

  /// Secondary text that darkens on hover. The standalone default.
  muted,

  /// The Orvain blue.
  brand,

  /// Green.
  success,

  /// Orange.
  warning,

  /// Red.
  error,

  /// Light text for ink or dark surfaces.
  inverse,
}

/// A drawn icon before or after the text of an [OrvainLink].
enum OrvainLinkIcon {
  /// No icon.
  none,

  /// A chevron pointing away from the text.
  chevron,

  /// An arrow. A trailing inline arrow nudges 2px on hover.
  arrow,

  /// An arrow up and to the right: the link leaves the app.
  external,

  /// A down chevron that turns over while the link is expanded.
  disclosure,
}

/// When an [OrvainLink] draws its underline.
enum OrvainLinkUnderline {
  /// Always. The inline default. A standalone link also gets a hover fill.
  always,

  /// On hover, press and keyboard focus only. The standalone default.
  hover,

  /// Inline only: a word that opens a menu or editor. Hover, or [OrvainLink.expanded],
  /// washes the word in a soft fill.
  menu,
}

/// A text link: an in-page action or a jump to another place.
///
/// ```dart
/// Text.rich(TextSpan(children: [
///   TextSpan(text: 'Read the '),
///   WidgetSpan(
///     alignment: PlaceholderAlignment.baseline,
///     baseline: TextBaseline.alphabetic,
///     child: OrvainLink(label: 'See pricing', onPressed: openPricing),
///   ),
///   TextSpan(text: ' page.'),
/// ]))
/// OrvainLink(label: 'Read reviews', variant: OrvainLinkVariant.standalone,
///     onPressed: openReviews)
/// ```
///
/// A null [onPressed] disables the link.
class OrvainLink extends StatelessWidget {
  /// A link reading [label].
  const OrvainLink({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = OrvainLinkVariant.inline,
    this.tone,
    this.fontSize,
    this.leadingIcon,
    this.trailingIcon,
    this.underline,
    this.external = false,
    this.expanded,
    this.focusNode,
    this.autofocus = false,
    this.semanticLabel,
  });

  /// The link text.
  final String label;

  /// Called on tap, Enter or Space. Null disables the link.
  final VoidCallback? onPressed;

  /// Inline (in a sentence) or standalone (its own 16px box).
  final OrvainLinkVariant variant;

  /// The colour. Defaults to [OrvainLinkTone.ink] inline and
  /// [OrvainLinkTone.muted] standalone.
  final OrvainLinkTone? tone;

  /// Text size. Defaults to 14 inline and 16 standalone.
  final double? fontSize;

  /// The icon before the text. Defaults to none inline, a chevron standalone
  /// (none for a disclosure).
  final OrvainLinkIcon? leadingIcon;

  /// The icon after the text. Defaults to [OrvainLinkIcon.external] when
  /// [external] is set, [OrvainLinkIcon.disclosure] when [expanded] is set,
  /// else none inline and a chevron standalone.
  final OrvainLinkIcon? trailingIcon;

  /// When the underline shows. Defaults to always inline, hover standalone.
  final OrvainLinkUnderline? underline;

  /// Marks a link that leaves the app: adds the external icon and tells
  /// screen readers it opens elsewhere.
  final bool external;

  /// Makes the link a disclosure (it unfolds content in place). The chevron
  /// turns over while true. Null for an ordinary link.
  final bool? expanded;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  /// A screen reader label used instead of [label].
  final String? semanticLabel;

  bool get _inline => variant == OrvainLinkVariant.inline;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final isDisclosure = expanded != null;
    final lead = leadingIcon ??
        (_inline || isDisclosure
            ? OrvainLinkIcon.none
            : OrvainLinkIcon.chevron);
    final trail = trailingIcon ??
        (external
            ? OrvainLinkIcon.external
            : isDisclosure
                ? OrvainLinkIcon.disclosure
                : _inline
                    ? OrvainLinkIcon.none
                    : OrvainLinkIcon.chevron);
    final tint = still ? Duration.zero : OrvainMotion.durationFast;

    final name = [
      semanticLabel ?? label,
      if (external) 'opens outside the app',
      if (expanded == true) 'expanded',
      if (expanded == false) 'collapsed',
    ].join(', ');

    return OrvainInteractive(
      onPressed: onPressed,
      focusNode: focusNode,
      autofocus: autofocus,
      isButton: isDisclosure,
      semanticLabel: name,
      builder: (context, states) {
        final rtl = Directionality.of(context) == TextDirection.rtl;
        final child = _inline
            ? _buildInline(theme, states, lead, trail, tint, still, rtl)
            : _buildStandalone(theme, states, lead, trail, tint, still);
        return Semantics(
          link: !isDisclosure,
          child: ExcludeSemantics(child: child),
        );
      },
    );
  }

  Widget _buildInline(
    OrvainThemeData theme,
    Set<WidgetState> states,
    OrvainLinkIcon lead,
    OrvainLinkIcon trail,
    Duration tint,
    bool still,
    bool rtl,
  ) {
    final c = theme.colors;
    final p = _inlinePalette(c, tone ?? OrvainLinkTone.ink);
    final disabled = states.contains(WidgetState.disabled);
    final hovered = states.contains(WidgetState.hovered);
    final pressed = states.contains(WidgetState.pressed);
    final focused = states.contains(WidgetState.focused);
    final mode = underline ?? OrvainLinkUnderline.always;
    final active = hovered || pressed;
    final size = fontSize ?? 14;

    var fg = active ? p.hover : p.text;
    var opacity = 1.0;
    if (disabled) {
      if (tone == OrvainLinkTone.inverse) {
        fg = p.text;
        opacity = 0.4;
      } else {
        fg = c.contentDisabled;
      }
    }
    final showLine =
        !disabled && (mode != OrvainLinkUnderline.hover || active || focused);
    final lineColor =
        active || (mode == OrvainLinkUnderline.menu && expanded == true)
            ? fg
            : p.line;
    final menuWash = mode == OrvainLinkUnderline.menu &&
        !disabled &&
        (hovered || expanded == true);

    Widget glyph(OrvainLinkIcon icon, bool leading) {
      final g = _LinkGlyph(
        icon: icon,
        leading: leading,
        size: icon == OrvainLinkIcon.external ? size * 0.9 : size,
        color: fg,
        expanded: expanded == true,
        still: still,
      );
      final nudge = !leading && icon == OrvainLinkIcon.arrow && hovered;
      return Padding(
        padding: EdgeInsetsDirectional.only(
          start: leading ? 0 : OrvainSpacing.space0p5,
          end: leading ? OrvainSpacing.space0p5 : 0,
        ),
        child: AnimatedSlide(
          offset: Offset(nudge ? 2 / size * (rtl ? -1 : 1) : 0, 0),
          duration: tint,
          curve: OrvainMotion.standard,
          child: g,
        ),
      );
    }

    final text = _Underlined(
      show: showLine,
      color: lineColor,
      thickness: pressed ? 2 : 1,
      offset: mode == OrvainLinkUnderline.menu ? 5 : 3,
      duration: tint,
      child: Text(
        label,
        style: theme.text.labelMdMedium.copyWith(
          fontSize: size,
          fontWeight:
              tone == OrvainLinkTone.muted ? FontWeight.w500 : FontWeight.w600,
          height: 1.4,
          color: fg,
        ),
      ),
    );

    Widget body = Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        if (lead != OrvainLinkIcon.none) glyph(lead, true),
        Flexible(child: text),
        if (trail != OrvainLinkIcon.none) glyph(trail, false),
      ],
    );
    body = AnimatedContainer(
      duration: tint,
      curve: OrvainMotion.standard,
      padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space0p5),
      decoration: BoxDecoration(
        color: menuWash ? c.surfaceSofter : c.surfaceSofter.withAlpha(0),
        borderRadius: BorderRadius.circular(OrvainRadius.sm),
      ),
      child: body,
    );
    if (opacity < 1) body = Opacity(opacity: opacity, child: body);
    return MouseRegion(
      cursor: disabled ? SystemMouseCursors.forbidden : MouseCursor.defer,
      child: OrvainFocusRing(
        visible: focused,
        color: p.ring,
        radius: OrvainRadius.sm,
        child: _GapRing(
          visible: focused,
          color: p.ringGap,
          radius: OrvainRadius.sm,
          child: body,
        ),
      ),
    );
  }

  Widget _buildStandalone(
    OrvainThemeData theme,
    Set<WidgetState> states,
    OrvainLinkIcon lead,
    OrvainLinkIcon trail,
    Duration tint,
    bool still,
  ) {
    final c = theme.colors;
    final p = _standalonePalette(c, tone ?? OrvainLinkTone.muted);
    final disabled = states.contains(WidgetState.disabled);
    final hovered = states.contains(WidgetState.hovered);
    final pressed = states.contains(WidgetState.pressed);
    final focused = states.contains(WidgetState.focused);
    final always =
        (underline ?? OrvainLinkUnderline.hover) == OrvainLinkUnderline.always;
    final isDisclosure = expanded != null;

    Color fg;
    Color iconColor;
    if (disabled) {
      fg = tone == OrvainLinkTone.inverse
          ? c.contentOnDarkMuted
          : c.contentDisabled;
      iconColor = fg;
    } else if (pressed) {
      fg = p.pressed;
      iconColor = p.iconPressed ?? p.pressed;
    } else if (hovered) {
      fg = p.hover;
      iconColor = fg;
    } else {
      fg = p.text;
      iconColor = fg;
    }
    final wash = !disabled && !pressed && hovered && (always || isDisclosure);
    final showLine = !disabled &&
        (always || (!isDisclosure && !pressed && (hovered || focused)));

    Widget slot(OrvainLinkIcon icon, bool leading) {
      final disclosure = icon == OrvainLinkIcon.disclosure;
      final box = disclosure ? 16.0 : 28.0;
      return SizedBox.square(
        dimension: box,
        child: Center(
          child: _LinkGlyph(
            icon: icon,
            leading: leading,
            size: icon == OrvainLinkIcon.chevron ? 28 : 16,
            color: iconColor,
            expanded: expanded == true,
            still: still,
            boxChevron: true,
          ),
        ),
      );
    }

    final box = AnimatedContainer(
      duration: pressed ? Duration.zero : tint,
      curve: OrvainMotion.standard,
      padding: const EdgeInsets.all(OrvainSpacing.space1),
      decoration: BoxDecoration(
        color: wash ? p.hoverBg : p.hoverBg.withAlpha(0),
        borderRadius: BorderRadius.circular(OrvainRadius.md),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        spacing: isDisclosure ? OrvainSpacing.space1 : OrvainSpacing.space2,
        children: [
          if (lead != OrvainLinkIcon.none) slot(lead, true),
          Flexible(
            child: _Underlined(
              show: showLine,
              color: fg,
              thickness: 1.28,
              offset: 2,
              duration: tint,
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.text.labelMdMedium.copyWith(
                  fontSize: fontSize ?? 16,
                  fontWeight: FontWeight.w500,
                  height: 1.5,
                  color: fg,
                ),
              ),
            ),
          ),
          if (trail != OrvainLinkIcon.none) slot(trail, false),
        ],
      ),
    );
    return OrvainFocusRing(
      visible: focused,
      color: p.ring,
      radius: OrvainRadius.md,
      child: box,
    );
  }
}

/// Paints a gap ring of [color] 2px outside [child] while [visible]
/// (the inner half of the inline link's two-colour focus ring).
class _GapRing extends StatelessWidget {
  const _GapRing({
    required this.visible,
    required this.color,
    required this.radius,
    required this.child,
  });

  final bool visible;
  final Color color;
  final double radius;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      children: [
        child,
        if (visible)
          Positioned(
            left: -2,
            top: -2,
            right: -2,
            bottom: -2,
            child: IgnorePointer(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  border: Border.all(color: color, width: 2),
                  borderRadius: BorderRadius.circular(radius + 2),
                ),
              ),
            ),
          ),
      ],
    );
  }
}

/// Draws a [thickness] underline [offset] below the text baseline.
class _Underlined extends StatelessWidget {
  const _Underlined({
    required this.show,
    required this.color,
    required this.thickness,
    required this.offset,
    required this.duration,
    required this.child,
  });

  final bool show;
  final Color color;
  final double thickness;
  final double offset;
  final Duration duration;
  final Text child;

  @override
  Widget build(BuildContext context) {
    final style = DefaultTextStyle.of(context).style.merge(child.style);
    final target = show ? color : color.withAlpha(0);
    return TweenAnimationBuilder<Color?>(
      tween: ColorTween(end: target),
      duration: duration,
      curve: OrvainMotion.standard,
      builder: (context, value, text) => CustomPaint(
        foregroundPainter: _UnderlinePainter(
          color: value ?? target,
          thickness: thickness,
          offset: offset,
          style: style,
          textScaler: MediaQuery.textScalerOf(context),
        ),
        child: text,
      ),
      child: child,
    );
  }
}

class _UnderlinePainter extends CustomPainter {
  _UnderlinePainter({
    required this.color,
    required this.thickness,
    required this.offset,
    required this.style,
    required this.textScaler,
  });

  final Color color;
  final double thickness;
  final double offset;
  final TextStyle style;
  final TextScaler textScaler;

  @override
  void paint(Canvas canvas, Size size) {
    if (color.a == 0) return;
    final probe = TextPainter(
      text: TextSpan(text: 'x', style: style),
      textDirection: TextDirection.ltr,
      textScaler: textScaler,
    )..layout();
    final baseline =
        probe.computeDistanceToActualBaseline(TextBaseline.alphabetic);
    probe.dispose();
    final y = (baseline + offset).clamp(0.0, size.height + offset);
    canvas.drawRect(
      Rect.fromLTWH(0, y - thickness / 2, size.width, thickness),
      Paint()..color = color,
    );
  }

  @override
  bool shouldRepaint(_UnderlinePainter old) =>
      old.color != color ||
      old.thickness != thickness ||
      old.offset != offset ||
      old.style != style;
}

class _InlinePalette {
  const _InlinePalette(
      this.text, this.hover, this.line, this.ring, this.ringGap);
  final Color text, hover, line, ring, ringGap;
}

_InlinePalette _inlinePalette(OrvainColors c, OrvainLinkTone tone) {
  return switch (tone) {
    OrvainLinkTone.ink => _InlinePalette(c.contentPrimary, c.contentPrimary,
        c.borderSubtle, c.brandBorderFocused, c.focusGap),
    OrvainLinkTone.muted => _InlinePalette(c.contentSecondary, c.contentPrimary,
        c.borderSubtle, c.brandBorderFocused, c.focusGap),
    OrvainLinkTone.brand => _InlinePalette(
        c.brandContentDefault,
        c.brandContentEmphasis,
        c.brandBorderTint,
        c.brandBorderFocused,
        c.focusGap),
    OrvainLinkTone.success => _InlinePalette(
        c.successContentDefault,
        c.successContentDefault,
        c.successBorderLine,
        c.brandBorderFocused,
        c.focusGap),
    OrvainLinkTone.warning => _InlinePalette(
        c.warningContentDefault,
        c.warningContentDefault,
        c.warningBorderLine,
        c.brandBorderFocused,
        c.focusGap),
    OrvainLinkTone.error => _InlinePalette(
        c.errorContentDefault,
        c.errorContentDefault,
        c.errorBorderLine,
        c.brandBorderFocused,
        c.focusGap),
    OrvainLinkTone.inverse => _InlinePalette(c.contentInverted,
        c.contentInverted, c.borderOnDark, c.contentInverted, c.surfaceInverse),
  };
}

class _StandalonePalette {
  const _StandalonePalette({
    required this.text,
    required this.hover,
    required this.pressed,
    required this.ring,
    required this.hoverBg,
    this.iconPressed,
  });
  final Color text, hover, pressed, ring, hoverBg;
  final Color? iconPressed;
}

_StandalonePalette _standalonePalette(OrvainColors c, OrvainLinkTone tone) {
  return switch (tone) {
    OrvainLinkTone.muted => _StandalonePalette(
        text: c.contentSecondary,
        hover: c.contentPrimary,
        pressed: c.contentInverse,
        ring: c.focusRing,
        hoverBg: c.surfaceSofter),
    OrvainLinkTone.ink => _StandalonePalette(
        text: c.contentPrimary,
        hover: c.contentPrimary,
        pressed: c.contentPrimary,
        ring: c.focusRing,
        hoverBg: c.surfaceSofter),
    OrvainLinkTone.brand => _StandalonePalette(
        text: c.brandContentDefault,
        hover: c.brandContentDefault,
        pressed: c.brandContentPressed,
        ring: c.focusRing,
        hoverBg: c.surfaceSofter),
    OrvainLinkTone.success => _StandalonePalette(
        text: c.successContentDefault,
        hover: c.successContentDefault,
        pressed: c.successContentPressed,
        ring: c.focusSuccess,
        hoverBg: c.surfaceSofter),
    OrvainLinkTone.warning => _StandalonePalette(
        text: c.warningContentDefault,
        hover: c.warningContentDefault,
        pressed: c.warningContentPressed,
        ring: c.focusWarning,
        hoverBg: c.surfaceSofter),
    OrvainLinkTone.error => _StandalonePalette(
        text: c.errorContentDefault,
        hover: c.errorContentDefault,
        pressed: c.errorContentPressed,
        ring: c.focusError,
        hoverBg: c.surfaceSofter),
    OrvainLinkTone.inverse => _StandalonePalette(
        text: c.contentOnDark,
        hover: c.contentOnDark,
        pressed: c.contentOnDarkPressed,
        iconPressed: c.contentSubtle,
        ring: c.focusOnColor,
        hoverBg: c.overlayWhiteMedium),
  };
}

/// One link glyph, drawn as a stroke. Mirrors in right-to-left text.
class _LinkGlyph extends StatelessWidget {
  const _LinkGlyph({
    required this.icon,
    required this.leading,
    required this.size,
    required this.color,
    required this.expanded,
    required this.still,
    this.boxChevron = false,
  });

  final OrvainLinkIcon icon;
  final bool leading;
  final double size;
  final Color color;
  final bool expanded;
  final bool still;
  final bool boxChevron;

  @override
  Widget build(BuildContext context) {
    final rtl = Directionality.of(context) == TextDirection.rtl;
    Widget glyph = SizedBox.square(
      dimension: size,
      child: CustomPaint(
        painter: _LinkGlyphPainter(icon, leading, color, boxChevron),
      ),
    );
    if (rtl && icon != OrvainLinkIcon.disclosure) {
      glyph = Transform.flip(flipX: true, child: glyph);
    }
    if (icon == OrvainLinkIcon.disclosure) {
      glyph = AnimatedRotation(
        turns: expanded ? 0.5 : 0,
        duration: still ? Duration.zero : OrvainMotion.durationBase,
        curve: OrvainMotion.standard,
        child: glyph,
      );
    }
    return glyph;
  }
}

class _LinkGlyphPainter extends CustomPainter {
  _LinkGlyphPainter(this.icon, this.leading, this.color, this.boxChevron);

  final OrvainLinkIcon icon;
  final bool leading;
  final Color color;
  final bool boxChevron;

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    if (icon == OrvainLinkIcon.chevron && boxChevron) {
      // The Figma link chevron: a 12-unit grid, 0.8 stroke.
      final s = size.width / 12;
      canvas.scale(s, s);
      paint.strokeWidth = 0.8;
      final path = leading
          ? (Path()
            ..moveTo(7, 3.5)
            ..lineTo(4.854, 5.646)
            ..quadraticBezierTo(4.5, 6, 4.854, 6.354)
            ..lineTo(7, 8.5))
          : (Path()
            ..moveTo(5, 3.5)
            ..lineTo(7.146, 5.646)
            ..quadraticBezierTo(7.5, 6, 7.146, 6.354)
            ..lineTo(5, 8.5));
      canvas.drawPath(path, paint);
      return;
    }
    final s = size.width / 24;
    canvas.scale(s, s);
    paint.strokeWidth = math.max(1.5, 1.25 / s);
    final path = Path();
    switch (icon) {
      case OrvainLinkIcon.none:
        return;
      case OrvainLinkIcon.chevron:
        if (leading) {
          path
            ..moveTo(15, 5)
            ..lineTo(8, 12)
            ..lineTo(15, 19);
        } else {
          path
            ..moveTo(9, 5)
            ..lineTo(16, 12)
            ..lineTo(9, 19);
        }
      case OrvainLinkIcon.arrow:
        if (leading) {
          path
            ..moveTo(20, 12)
            ..lineTo(4, 12)
            ..moveTo(11, 5)
            ..lineTo(4, 12)
            ..lineTo(11, 19);
        } else {
          path
            ..moveTo(4, 12)
            ..lineTo(20, 12)
            ..moveTo(13, 5)
            ..lineTo(20, 12)
            ..lineTo(13, 19);
        }
      case OrvainLinkIcon.external:
        path
          ..moveTo(7, 17)
          ..lineTo(17, 7)
          ..moveTo(8, 7)
          ..lineTo(17, 7)
          ..lineTo(17, 16);
      case OrvainLinkIcon.disclosure:
        path
          ..moveTo(5, 9)
          ..lineTo(12, 16)
          ..lineTo(19, 9);
    }
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(_LinkGlyphPainter old) =>
      old.icon != icon ||
      old.leading != leading ||
      old.color != color ||
      old.boxChevron != boxChevron;
}
