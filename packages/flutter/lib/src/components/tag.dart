import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../generated/colors.g.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The height of an [OrvainTag].
enum OrvainTagSize {
  /// 24 high, 12px text.
  sm(24, 10, 12, 14, 16),

  /// 28 high, 14px text. The default.
  md(28, 12, 14, 16, 20),

  /// 30 high: a tighter step for chips that lead with a 20px tile.
  size30(30, 10, 14, 20, 20),

  /// 32 high, 14px text.
  lg(32, 14, 14, 16, 24);

  const OrvainTagSize(
    this.height,
    this.padding,
    this.fontSize,
    this.iconSize,
    this.avatarSize,
  );

  /// Box height.
  final double height;

  /// Side padding (a side with a leading slot or a × drops 4).
  final double padding;

  /// Label size.
  final double fontSize;

  /// Leading icon, tick and chevron size.
  final double iconSize;

  /// Leading avatar size.
  final double avatarSize;
}

/// The colour of an [OrvainTag].
enum OrvainTagTone {
  /// Grey. The default.
  neutral,

  /// A pale blue tint.
  brand,

  /// A pale green tint.
  success,

  /// A pale yellow tint.
  warning,

  /// A pale red tint.
  error,

  /// The inverse (ink) surface.
  ink,
}

/// The fill of a selected [OrvainTag].
enum OrvainTagSelectedTone {
  /// The brand tint. The default.
  brand,

  /// The inverse (ink) surface.
  inverse,

  /// Stays the grey chip while on; off, a hairline outline with muted text
  /// and a hollow dot (a row of filters that all start on).
  neutral,
}

/// A soft pill chip: a static label, a filter toggle, an action, or a
/// removable token.
///
/// ```dart
/// OrvainTag(label: 'Design')
/// OrvainTag(label: 'Design', selected: on, showCheck: true,
///     onSelectedChange: (v) => setState(() => on = v))
/// OrvainTag(label: 'Paid', tone: OrvainTagTone.success, dot: true)
/// OrvainTag(label: 'Figma', onDismiss: remove)
/// ```
///
/// The tag is a toggle when [selected] is set, a button when [onPressed] is
/// set, and static otherwise.
class OrvainTag extends StatelessWidget {
  /// A tag reading [label].
  const OrvainTag({
    super.key,
    required this.label,
    this.size = OrvainTagSize.md,
    this.tone = OrvainTagTone.neutral,
    this.rounded = false,
    this.selected,
    this.onSelectedChange,
    this.selectedTone = OrvainTagSelectedTone.brand,
    this.onPressed,
    this.showCheck = false,
    this.dot = false,
    this.dotColor,
    this.swatch,
    this.leading,
    this.avatar,
    this.count,
    this.menu = false,
    this.expanded = false,
    this.onDismiss,
    this.dismissLabel,
    this.outlined = false,
    this.dashed = false,
    this.raised = false,
    this.disabled = false,
    this.focusNode,
    this.autofocus = false,
  });

  /// The text.
  final String label;

  /// Height and type size.
  final OrvainTagSize size;

  /// Colour. A selected tag takes [selectedTone] instead.
  final OrvainTagTone tone;

  /// A 10px corner instead of a full pill, for a chip beside square surfaces.
  final bool rounded;

  /// Makes the tag a toggle (filter chip). Null for a static or action tag.
  final bool? selected;

  /// Called with the next value when a toggle tag is tapped.
  final ValueChanged<bool>? onSelectedChange;

  /// The fill of a selected tag.
  final OrvainTagSelectedTone selectedTone;

  /// Makes the tag a one-shot action button. Ignored on a toggle tag.
  final VoidCallback? onPressed;

  /// A tick in the leading slot while [selected]. Replaces any dot, icon or
  /// avatar.
  final bool showCheck;

  /// A leading 6px dot in the label colour.
  final bool dot;

  /// The colour of the [dot] when it is not the label colour.
  final Color? dotColor;

  /// A leading 12px colour swatch in a hairline ring.
  final Color? swatch;

  /// A leading icon, sized to the tag.
  final Widget? leading;

  /// A leading avatar (an `OrvainAvatar`), fitted to the tag.
  final Widget? avatar;

  /// A trailing count in muted text.
  final String? count;

  /// A trailing chevron for a tag that opens a menu. Use with [onPressed].
  final bool menu;

  /// Turns the [menu] chevron over while the menu is open.
  final bool expanded;

  /// Adds a trailing remove button (×) that calls this.
  final VoidCallback? onDismiss;

  /// The screen reader name of the ×. Defaults to "Remove [label]".
  final String? dismissLabel;

  /// A hairline and no fill; selected, an ink hairline on the page surface.
  final bool outlined;

  /// An "add" chip: a dashed hairline and no fill.
  final bool dashed;

  /// A white chip above its surface: a hairline ring and the soft shadow.
  final bool raised;

  /// Greys the tag out and ignores taps.
  final bool disabled;

  /// An optional focus node for the tag body.
  final FocusNode? focusNode;

  /// Whether the tag body takes focus when first shown.
  final bool autofocus;

  bool get _selectable => selected != null;
  bool get _interactive => _selectable || onPressed != null;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    if (!_interactive) {
      return Semantics(
        container: true,
        label: label,
        child: _box(context, theme, const <WidgetState>{}, still),
      );
    }

    VoidCallback? action;
    if (!disabled) {
      action = _selectable
          ? (onSelectedChange == null
              ? null
              : () => onSelectedChange!(!selected!))
          : onPressed;
    }
    return OrvainInteractive(
      onPressed: action,
      focusNode: focusNode,
      autofocus: autofocus,
      semanticLabel: [label, if (count != null) count!].join(', '),
      toggled: selected,
      builder: (context, states) => _box(context, theme, states, still),
    );
  }

  Widget _box(
    BuildContext context,
    OrvainThemeData theme,
    Set<WidgetState> states,
    bool still,
  ) {
    final c = theme.colors;
    final hovered = states.contains(WidgetState.hovered);
    final pressed = states.contains(WidgetState.pressed);
    final focused = states.contains(WidgetState.focused);
    final on = selected == true;
    final look = _look(c, on, hovered && _interactive, pressed && _interactive);
    final tint = still ? Duration.zero : OrvainMotion.durationFast;
    final radius = rounded ? OrvainRadius.mdPlus : OrvainRadius.full;

    final hasLeading = (showCheck && on) ||
        avatar != null ||
        leading != null ||
        swatch != null ||
        dot;
    final hasRemove = onDismiss != null;
    final px = size.padding - (dashed ? 1 : 0);
    const inset = 4.0;

    Widget? lead;
    if (showCheck && on) {
      lead = Padding(
        padding: const EdgeInsetsDirectional.only(end: 0),
        child: _TagGlyph(_TagGlyphKind.check, size.iconSize, look.fg,
            strokeWidth: 2),
      );
    } else if (avatar != null) {
      lead = SizedBox.square(
        dimension: size.avatarSize,
        child: ClipOval(
          child: DecoratedBox(
            decoration: BoxDecoration(color: c.brandSurfaceSubtle),
            child: FittedBox(child: avatar),
          ),
        ),
      );
    } else if (leading != null) {
      lead = IconTheme.merge(
        data: IconThemeData(color: look.fg, size: size.iconSize),
        child: SizedBox.square(
            dimension: size.iconSize, child: Center(child: leading)),
      );
    } else if (swatch != null) {
      lead = Container(
        width: 12,
        height: 12,
        decoration: BoxDecoration(
          color: swatch,
          shape: BoxShape.circle,
          border: Border.all(color: c.borderSoft),
        ),
      );
    } else if (dot) {
      final dc = dotColor ?? look.fg;
      final hollow =
          selectedTone == OrvainTagSelectedTone.neutral && _selectable && !on;
      lead = Padding(
        padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space0p5),
        child: Container(
          width: 6,
          height: 6,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: hollow ? null : dc,
            border: hollow ? Border.all(color: dc) : null,
          ),
        ),
      );
    }

    final labelStyle = theme.text.labelMdMedium.copyWith(
      fontSize: size.fontSize,
      fontWeight: FontWeight.w600,
      height: 1,
      color: look.fg,
    );

    final children = <Widget>[
      if (lead != null) lead,
      Flexible(
        child: Text(
          label,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: labelStyle,
        ),
      ),
      if (count != null)
        Opacity(
          opacity: on &&
                  !outlined &&
                  !raised &&
                  selectedTone == OrvainTagSelectedTone.brand
              ? 0.8
              : 1,
          child: Text(
            count!,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: labelStyle.copyWith(
              color: look.count,
              fontWeight: FontWeight.w500,
              fontFeatures: const [FontFeature.tabularFigures()],
            ),
          ),
        ),
      if (menu)
        Padding(
          padding: const EdgeInsetsDirectional.only(end: 0),
          child: AnimatedRotation(
            turns: expanded ? 0.5 : 0,
            duration: still ? Duration.zero : OrvainMotion.durationBase,
            curve: OrvainMotion.standard,
            child:
                _TagGlyph(_TagGlyphKind.chevronDown, size.iconSize, look.count),
          ),
        ),
      if (hasRemove)
        _RemoveButton(
          label: dismissLabel ?? 'Remove $label',
          color: look.count,
          onPressed: disabled ? null : onDismiss,
          still: still,
        ),
    ];

    final decoration = BoxDecoration(
      color: look.bg,
      borderRadius: BorderRadius.circular(radius),
      border:
          look.edge == null || dashed ? null : Border.all(color: look.edge!),
      boxShadow: raised ? theme.shadows.soft : null,
    );

    Widget box = AnimatedContainer(
      duration: tint,
      curve: OrvainMotion.standard,
      height: size.height,
      padding: EdgeInsetsDirectional.only(
        start: hasLeading ? px - inset : px,
        end: hasRemove ? px - inset : px,
      ),
      decoration: decoration,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        spacing: 6,
        children: children,
      ),
    );
    if (dashed) {
      box = CustomPaint(
        foregroundPainter: _DashedBorderPainter(
          color: look.edge ?? c.borderSubtle,
          radius: radius,
        ),
        child: box,
      );
    }
    if (look.overlay != null) {
      box = DecoratedBox(
        position: DecorationPosition.foreground,
        decoration: BoxDecoration(
          color: look.overlay,
          borderRadius: BorderRadius.circular(radius),
        ),
        child: box,
      );
    }
    box = AnimatedScale(
      scale: pressed && _interactive && !still ? OrvainMotion.pressScale : 1,
      duration:
          pressed ? OrvainMotion.durationInstant : OrvainMotion.durationFast,
      curve: OrvainMotion.standard,
      child: box,
    );
    return OrvainFocusRing(
      visible: focused,
      color: c.focusRing,
      radius: rounded ? radius : size.height / 2,
      child: box,
    );
  }

  _TagLook _look(OrvainColors c, bool on, bool hovered, bool pressed) {
    final count = c.contentMutedOnFill;
    if (disabled) {
      return _TagLook(
        bg: outlined || dashed ? c.surfaceMuted.withAlpha(0) : c.surfaceMuted,
        fg: c.contentDisabled,
        count: c.contentDisabled,
        edge: outlined
            ? c.borderSoft
            : dashed
                ? c.borderSubtle
                : null,
      );
    }
    if (outlined) {
      final filled = on || hovered || pressed;
      return _TagLook(
        bg: filled ? c.surfaceDefault : c.surfaceDefault.withAlpha(0),
        fg: c.contentPrimary,
        count: count,
        edge: on ? c.contentPrimary : c.borderSoft,
      );
    }
    if (dashed) {
      return _TagLook(
        bg: pressed
            ? c.surfaceSoft
            : hovered
                ? c.surfaceSofter
                : c.surfaceSofter.withAlpha(0),
        fg: hovered || pressed ? c.contentPrimary : c.contentSecondary,
        count: c.contentMutedOnFill,
        edge: c.borderSubtle,
      );
    }
    if (raised) {
      return _TagLook(
        bg: pressed
            ? c.surfaceSubtle
            : hovered
                ? c.interactionHoverNeutral
                : c.surfaceDefault,
        fg: c.contentPrimary,
        count: c.contentMuted,
        edge: c.borderSoft,
      );
    }
    if (_selectable && selectedTone == OrvainTagSelectedTone.neutral) {
      if (on) {
        return _TagLook(
          bg: pressed
              ? c.surfaceSoft
              : hovered
                  ? c.surfaceMutedStrong
                  : c.surfaceMuted,
          fg: c.contentPrimary,
          count: count,
        );
      }
      return _TagLook(
        bg: pressed
            ? c.surfaceSoft
            : hovered
                ? c.surfaceSofter
                : c.surfaceSofter.withAlpha(0),
        fg: c.contentMutedOnFill,
        count: c.contentMutedOnFill,
        edge: c.borderSubtle,
      );
    }
    if (on && selectedTone == OrvainTagSelectedTone.inverse) {
      return _TagLook(
        bg: c.surfaceInverse,
        fg: c.contentInverted,
        count: c.contentInverted,
        overlay: pressed
            ? c.overlayOnColorPressed
            : hovered
                ? c.overlayOnColorHover
                : null,
      );
    }
    if (on) {
      return _TagLook(
        bg: pressed
            ? c.brandSurfaceSoft
            : hovered
                ? c.brandSurfaceTintStrong
                : c.brandSurfaceTint,
        fg: c.brandContentOnTint,
        count: c.brandContentOnTint,
      );
    }
    final (bg, fg, hover, press) = switch (tone) {
      OrvainTagTone.neutral => (
          c.surfaceMuted,
          c.contentPrimary,
          c.surfaceMutedStrong,
          c.surfaceSoft,
        ),
      OrvainTagTone.brand => (
          c.brandSurfaceTint,
          c.brandContentOnTint,
          c.brandSurfaceTintStrong,
          c.brandSurfaceSoft,
        ),
      OrvainTagTone.success => (
          c.successSurfaceTint,
          c.successContentOnTint,
          c.successSurfaceSoft,
          c.successSurfaceSoft,
        ),
      OrvainTagTone.warning => (
          c.warningSurfaceTint,
          c.warningContentOnTint,
          c.warningSurfaceSoft,
          c.warningSurfaceSoft,
        ),
      OrvainTagTone.error => (
          c.errorSurfaceTint,
          c.errorContentOnTint,
          c.errorSurfaceSoft,
          c.errorSurfaceSoft,
        ),
      OrvainTagTone.ink => (
          c.surfaceInverse,
          c.contentInverted,
          c.surfaceInverse,
          c.surfaceInverse,
        ),
    };
    final ink = tone == OrvainTagTone.ink;
    return _TagLook(
      bg: pressed
          ? press
          : hovered
              ? hover
              : bg,
      fg: fg,
      count: tone == OrvainTagTone.neutral ? count : fg,
      overlay: ink && pressed
          ? c.overlayOnColorPressed
          : ink && hovered
              ? c.overlayOnColorHover
              : null,
    );
  }
}

class _TagLook {
  const _TagLook({
    required this.bg,
    required this.fg,
    required this.count,
    this.edge,
    this.overlay,
  });

  final Color bg, fg, count;
  final Color? edge, overlay;
}

/// The 16px round × of a removable tag.
class _RemoveButton extends StatelessWidget {
  const _RemoveButton({
    required this.label,
    required this.color,
    required this.onPressed,
    required this.still,
  });

  final String label;
  final Color color;
  final VoidCallback? onPressed;
  final bool still;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return Padding(
      padding: const EdgeInsetsDirectional.only(start: OrvainSpacing.space0p5),
      child: OrvainInteractive(
        onPressed: onPressed,
        semanticLabel: label,
        builder: (context, states) {
          final hovered = states.contains(WidgetState.hovered);
          return OrvainFocusRing(
            visible: states.contains(WidgetState.focused),
            color: c.focusRing,
            radius: 8,
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              curve: OrvainMotion.standard,
              width: 16,
              height: 16,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: hovered ? c.overlaySoft : c.overlaySoft.withAlpha(0),
              ),
              child: Center(
                child: _TagGlyph(_TagGlyphKind.close, 12,
                    hovered ? c.contentPrimary : color),
              ),
            ),
          );
        },
      ),
    );
  }
}

enum _TagGlyphKind { check, chevronDown, close }

class _TagGlyph extends StatelessWidget {
  const _TagGlyph(this.kind, this.size, this.color, {this.strokeWidth = 1.5});

  final _TagGlyphKind kind;
  final double size;
  final Color color;
  final double strokeWidth;

  @override
  Widget build(BuildContext context) {
    return SizedBox.square(
      dimension: size,
      child: CustomPaint(painter: _TagGlyphPainter(kind, color, strokeWidth)),
    );
  }
}

class _TagGlyphPainter extends CustomPainter {
  _TagGlyphPainter(this.kind, this.color, this.strokeWidth);

  final _TagGlyphKind kind;
  final Color color;
  final double strokeWidth;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..strokeWidth = math.max(strokeWidth, 1.25 / s);
    final path = switch (kind) {
      _TagGlyphKind.check => Path()
        ..moveTo(5, 12)
        ..lineTo(10, 17)
        ..lineTo(19, 6),
      _TagGlyphKind.chevronDown => Path()
        ..moveTo(5, 9)
        ..lineTo(12, 16)
        ..lineTo(19, 9),
      _TagGlyphKind.close => Path()
        ..moveTo(6, 6)
        ..lineTo(18, 18)
        ..moveTo(18, 6)
        ..lineTo(6, 18),
    };
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(_TagGlyphPainter old) =>
      old.kind != kind || old.color != color || old.strokeWidth != strokeWidth;
}

class _DashedBorderPainter extends CustomPainter {
  _DashedBorderPainter({required this.color, required this.radius});

  final Color color;
  final double radius;

  @override
  void paint(Canvas canvas, Size size) {
    final r = math.min(radius, size.height / 2);
    final rrect = RRect.fromRectAndRadius(
      (Offset.zero & size).deflate(0.5),
      Radius.circular(r),
    );
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;
    for (final metric in (Path()..addRRect(rrect)).computeMetrics()) {
      var d = 0.0;
      while (d < metric.length) {
        canvas.drawPath(metric.extractPath(d, d + 3), paint);
        d += 6;
      }
    }
  }

  @override
  bool shouldRepaint(_DashedBorderPainter old) =>
      old.color != color || old.radius != radius;
}
