import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../generated/colors.g.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// How much weight an [OrvainButton] carries on the page.
enum OrvainButtonVariant {
  /// A solid fill: the main action.
  primary,

  /// An outline on a light fill.
  secondary,

  /// Text only, with a tint on hover.
  tertiary,

  /// A soft grey fill with dark text.
  soft,

  /// Muted text that darkens on hover. For toolbars and quiet actions.
  quiet,

  /// A white fill with a hairline border.
  white,
}

/// The colour family of an [OrvainButton]. Applies to the primary, secondary
/// and tertiary variants; soft, quiet and white are always neutral.
enum OrvainButtonIntent {
  /// The Orvain blue.
  brand,

  /// Black and greys.
  neutral,

  /// Green, for confirming.
  success,

  /// Orange, for caution.
  warning,

  /// Red, for destructive actions.
  error,
}

/// The height of an [OrvainButton].
enum OrvainButtonSize {
  /// 24 high.
  xxs(24, 8, 10, 4, 12, 12, OrvainRadius.tag, 4, 0.8),

  /// 32 high.
  xs(32, 12, 14, 6, 12, 14, OrvainRadius.md, 4, 0.8),

  /// 40 high.
  sm(40, 16, 20, 8, 14, 18, OrvainRadius.mdPlus, 6, 1),

  /// 48 high. The default, and the usual touch size on phones.
  md(48, 24, 32, 10, 14, 20, OrvainRadius.lg, 6, 1.5),

  /// 60 high. The web default, for hero actions.
  lg(60, 32, 40, 12, 16, 28, OrvainRadius.xl, 8, 2),

  /// 72 high.
  xl(72, 40, 48, 14, 18, 32, OrvainRadius.xlPlus, 10, 2);

  const OrvainButtonSize(
    this.height,
    this.padding,
    this.pillPadding,
    this.tertiaryPadding,
    this.fontSize,
    this.iconSize,
    this.radius,
    this.gap,
    this.stroke,
  );

  /// Box height.
  final double height;

  /// Side padding.
  final double padding;

  /// Side padding when the button is a pill.
  final double pillPadding;

  /// Side padding for the tertiary variant.
  final double tertiaryPadding;

  /// Label size.
  final double fontSize;

  /// Icon size.
  final double iconSize;

  /// Corner radius.
  final double radius;

  /// Space between icon and label.
  final double gap;

  /// Outline width of the secondary variant.
  final double stroke;
}

/// The Orvain button.
///
/// ```dart
/// OrvainButton(label: 'Save', onPressed: save)
/// OrvainButton(
///   label: 'Delete',
///   variant: OrvainButtonVariant.secondary,
///   intent: OrvainButtonIntent.error,
///   onPressed: delete,
/// )
/// ```
///
/// A null [onPressed] disables the button.
class OrvainButton extends StatelessWidget {
  /// A button with a [label] and optional [leading] and [trailing] icons.
  const OrvainButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.variant = OrvainButtonVariant.primary,
    this.intent = OrvainButtonIntent.brand,
    this.size = OrvainButtonSize.md,
    this.pill = false,
    this.loading = false,
    this.expand = false,
    this.leading,
    this.trailing,
    this.focusNode,
    this.autofocus = false,
  })  : icon = null,
        semanticLabel = null;

  /// A square button that shows only an [icon]. [semanticLabel] names it for
  /// screen readers.
  const OrvainButton.icon({
    super.key,
    required Widget this.icon,
    required String this.semanticLabel,
    required this.onPressed,
    this.variant = OrvainButtonVariant.primary,
    this.intent = OrvainButtonIntent.brand,
    this.size = OrvainButtonSize.md,
    this.pill = false,
    this.loading = false,
    this.focusNode,
    this.autofocus = false,
  })  : label = null,
        leading = null,
        trailing = null,
        expand = false;

  /// The text on the button.
  final String? label;

  /// The only content of an icon button.
  final Widget? icon;

  /// Called on tap. Null disables the button.
  final VoidCallback? onPressed;

  /// Fill style.
  final OrvainButtonVariant variant;

  /// Colour family.
  final OrvainButtonIntent intent;

  /// Height, padding and type size.
  final OrvainButtonSize size;

  /// Fully round ends.
  final bool pill;

  /// Shows a spinner in place of the content and ignores taps.
  final bool loading;

  /// Fills the width it is given.
  final bool expand;

  /// An icon before the label. Takes the label colour and the size's icon size.
  final Widget? leading;

  /// An icon after the label.
  final Widget? trailing;

  /// Screen reader name of an icon button.
  final String? semanticLabel;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final palette = _palette(theme.colors);
    final iconOnly = icon != null;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final tertiary = variant == OrvainButtonVariant.tertiary;
    final height = tertiary
        ? switch (size) {
            OrvainButtonSize.md => 44.0,
            OrvainButtonSize.lg => 48.0,
            OrvainButtonSize.xl => 52.0,
            _ => size.height,
          }
        : size.height;
    final hPad = iconOnly
        ? 0.0
        : variant == OrvainButtonVariant.quiet
            ? OrvainSpacing.space2
            : tertiary
                ? size.tertiaryPadding
                : pill
                    ? size.pillPadding
                    : size.padding;
    final radius = pill ? OrvainRadius.full : size.radius;

    return OrvainInteractive(
      onPressed: loading ? null : onPressed,
      focusNode: focusNode,
      autofocus: autofocus,
      semanticLabel: semanticLabel ?? (loading ? label : null),
      builder: (context, states) {
        final disabled = onPressed == null;
        final pressed = states.contains(WidgetState.pressed);
        final hovered = states.contains(WidgetState.hovered);
        final focused = states.contains(WidgetState.focused);
        final c = disabled ? palette.disabled(theme.colors, variant) : palette;

        final bg = pressed
            ? c.bgPressed
            : hovered
                ? c.bgHover
                : c.bg;
        final fg = pressed
            ? c.fgPressed
            : hovered
                ? c.fgHover
                : focused
                    ? c.fgFocus
                    : c.fg;
        final border = c.border;
        final borderWidth = disabled && border != null ? 1.0 : c.borderWidth;
        final tint = still ? Duration.zero : OrvainMotion.durationFast;

        Widget content = TweenAnimationBuilder<Color?>(
          tween: ColorTween(end: fg),
          duration: tint,
          curve: OrvainMotion.standard,
          builder: (context, color, _) => IconTheme.merge(
            data: IconThemeData(color: color, size: size.iconSize),
            child: DefaultTextStyle(
              style: theme.text.labelMdMedium.copyWith(
                fontSize: size.fontSize,
                height: 1.5,
                fontWeight: FontWeight.w500,
                color: color,
              ),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              child: _content(color),
            ),
          ),
        );
        if (loading) {
          content = Stack(
            alignment: Alignment.center,
            children: [
              Opacity(opacity: 0, child: content),
              OrvainSpinner(color: fg, size: 20),
            ],
          );
        }

        Widget box = AnimatedContainer(
          duration: tint,
          curve: OrvainMotion.standard,
          height: height,
          width: iconOnly ? height : (expand ? double.infinity : null),
          padding: EdgeInsets.symmetric(horizontal: hPad),
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(radius),
            border: border == null
                ? null
                : Border.all(color: border, width: borderWidth),
          ),
          foregroundDecoration: focused && c.insetFocus
              ? BoxDecoration(
                  borderRadius: BorderRadius.circular(radius),
                  border: Border.all(color: c.focus, width: 2),
                )
              : null,
          child: Center(widthFactor: 1, child: content),
        );

        box = AnimatedScale(
          scale: pressed && !still
              ? (iconOnly
                  ? OrvainMotion.pressScaleSmall
                  : OrvainMotion.pressScale)
              : 1,
          duration: pressed
              ? OrvainMotion.durationInstant
              : OrvainMotion.durationBase,
          curve: OrvainMotion.standard,
          child: box,
        );

        return OrvainFocusRing(
          visible: focused && !c.insetFocus,
          color: c.focus,
          radius: radius,
          child: box,
        );
      },
    );
  }

  Widget _content(Color? color) {
    if (icon != null) return icon!;
    final text = Flexible(child: Text(label!));
    if (leading == null && trailing == null) {
      return expand
          ? Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [text],
            )
          : Text(label!);
    }
    return Row(
      mainAxisSize: expand ? MainAxisSize.max : MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.center,
      spacing: size.gap,
      children: [
        if (leading != null) leading!,
        text,
        if (trailing != null) trailing!
      ],
    );
  }

  _Palette _palette(OrvainColors c) {
    switch (variant) {
      case OrvainButtonVariant.soft:
        return _Palette(
          bg: c.surfaceMuted,
          bgHover: c.surfaceMutedStrong,
          bgPressed: c.surfaceSoft,
          fg: c.contentPrimary,
          focus: c.focusRing,
        );
      case OrvainButtonVariant.quiet:
        return _Palette(
          bg: const Color(0x00000000),
          bgHover: c.surfaceSofter,
          bgPressed: c.surfaceSoft,
          fg: c.contentMuted,
          fgHover: c.contentPrimary,
          fgPressed: c.contentPrimary,
          focus: c.focusRing,
        );
      case OrvainButtonVariant.white:
        return _Palette(
          bg: c.surfaceLight,
          bgHover: c.surfaceSofter,
          bgPressed: c.surfaceSoft,
          fg: c.contentPrimary,
          border: c.borderSubtle,
          borderWidth: 1,
          focus: c.focusRing,
        );
      case OrvainButtonVariant.primary:
      case OrvainButtonVariant.secondary:
      case OrvainButtonVariant.tertiary:
        break;
    }
    final focus = switch (intent) {
      OrvainButtonIntent.success => c.focusSuccess,
      OrvainButtonIntent.warning => c.focusWarning,
      OrvainButtonIntent.error => c.focusError,
      _ => c.focusRing,
    };
    const clear = Color(0x00000000);
    if (variant == OrvainButtonVariant.primary) {
      return switch (intent) {
        OrvainButtonIntent.brand => _Palette(
            bg: c.brandSurfaceBase,
            bgHover: c.brandSurfaceHover,
            bgPressed: c.brandSurfacePressed,
            fg: c.brandContentOnSolid,
            focus: focus,
          ),
        OrvainButtonIntent.neutral => _Palette(
            bg: c.surfaceDark,
            bgHover: c.surfaceStrong,
            bgPressed: c.surfaceDarkPressed,
            fg: c.contentOnSolid,
            focus: focus,
          ),
        OrvainButtonIntent.success => _Palette(
            bg: c.successSurfaceSolid,
            bgHover: c.successSurfacePressed,
            bgPressed: c.successSurfacePressed,
            fg: c.contentOnDark,
            focus: focus,
          ),
        OrvainButtonIntent.warning => _Palette(
            bg: c.warningSurfaceBase,
            bgHover: c.warningSurfaceHover,
            bgPressed: c.warningSurfacePressed,
            fg: c.contentOnBright,
            fgPressed: c.contentOnDark,
            focus: focus,
          ),
        OrvainButtonIntent.error => _Palette(
            bg: c.errorSurfaceSolid,
            bgHover: c.interactionHoverErrorPrimary,
            bgPressed: c.errorSurfacePressed,
            fg: c.brandContentOnSolid,
            focus: focus,
          ),
      };
    }
    final secondary = variant == OrvainButtonVariant.secondary;
    final rest = secondary ? c.surfaceLight : clear;
    final stroke = secondary ? size.stroke : 0.0;
    return switch (intent) {
      OrvainButtonIntent.brand => _Palette(
          bg: rest,
          bgHover: secondary
              ? c.interactionHoverBrandSecondary
              : c.interactionHoverBrandTertiary,
          bgPressed: c.surfaceSoft,
          fg: c.brandContentDefault,
          fgPressed: secondary ? c.brandContentOnTint : null,
          border: secondary ? c.brandContentDefault : null,
          borderWidth: stroke,
          focus: focus,
          insetFocus: !secondary,
        ),
      OrvainButtonIntent.neutral => _Palette(
          bg: rest,
          bgHover: c.surfaceSofter,
          bgPressed: c.surfaceSoft,
          fg: secondary ? c.contentSecondary : c.contentPrimary,
          fgPressed: c.contentPrimary,
          fgFocus: c.contentPrimary,
          border: secondary ? c.borderSubtle : null,
          borderWidth: stroke,
          focus: focus,
          insetFocus: !secondary,
        ),
      OrvainButtonIntent.success => _Palette(
          bg: rest,
          bgHover: c.interactionHoverSuccessSecondary,
          bgPressed: c.interactionPressedSuccessSecondary,
          fg: c.successContentOnTint,
          fgPressed: secondary ? c.successContentOnPressed : null,
          border: secondary ? c.successBorderFocused : null,
          borderWidth: stroke,
          focus: focus,
          insetFocus: !secondary,
        ),
      OrvainButtonIntent.warning => _Palette(
          bg: rest,
          bgHover: c.interactionHoverWarningSecondary,
          bgPressed: c.interactionPressedWarningSecondary,
          fg: c.warningContentOnTint,
          fgPressed: secondary ? c.warningContentOnPressed : null,
          border: secondary ? c.warningSurfaceBase : null,
          borderWidth: stroke,
          focus: focus,
          insetFocus: !secondary,
        ),
      OrvainButtonIntent.error => _Palette(
          bg: rest,
          bgHover: c.surfaceSofter,
          bgPressed: c.surfaceSoft,
          fg: c.errorContentOnTint,
          border: secondary ? c.errorBorderFocused : null,
          borderWidth: stroke,
          focus: focus,
          insetFocus: !secondary,
        ),
    };
  }
}

class _Palette {
  _Palette({
    required this.bg,
    required this.bgHover,
    required this.bgPressed,
    required this.fg,
    Color? fgHover,
    Color? fgPressed,
    Color? fgFocus,
    this.border,
    this.borderWidth = 0,
    required this.focus,
    this.insetFocus = false,
  })  : fgHover = fgHover ?? fg,
        fgPressed = fgPressed ?? fg,
        fgFocus = fgFocus ?? fg;

  final Color bg, bgHover, bgPressed, fg, fgHover, fgPressed, fgFocus, focus;
  final Color? border;
  final double borderWidth;
  final bool insetFocus;

  _Palette disabled(OrvainColors c, OrvainButtonVariant variant) {
    const clear = Color(0x00000000);
    final fill = switch (variant) {
      OrvainButtonVariant.secondary ||
      OrvainButtonVariant.tertiary ||
      OrvainButtonVariant.quiet =>
        clear,
      OrvainButtonVariant.soft => c.surfaceMuted,
      _ => c.surfaceSubtle,
    };
    return _Palette(
      bg: fill,
      bgHover: fill,
      bgPressed: fill,
      fg: c.contentDisabled,
      border: border == null ? null : c.borderSubtle,
      borderWidth: 1,
      focus: focus,
    );
  }
}

/// A ring spinner: a quarter arc turning once every 900ms.
class OrvainSpinner extends StatefulWidget {
  /// A spinner [size] wide in [color].
  const OrvainSpinner(
      {super.key, this.size = 20, this.color, this.strokeWidth});

  /// Box size.
  final double size;

  /// Arc colour. Defaults to the brand blue.
  final Color? color;

  /// Line width. Defaults to a tenth of [size].
  final double? strokeWidth;

  @override
  State<OrvainSpinner> createState() => _OrvainSpinnerState();
}

class _OrvainSpinnerState extends State<OrvainSpinner>
    with SingleTickerProviderStateMixin {
  late final AnimationController _turn = AnimationController(
    vsync: this,
    duration: OrvainMotion.spinDuration,
  );

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (still) {
      _turn.stop();
    } else if (!_turn.isAnimating) {
      _turn.repeat();
    }
  }

  @override
  void dispose() {
    _turn.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final color = widget.color ?? context.orvain.colors.brandContentDefault;
    return Semantics(
      label: 'Loading',
      child: SizedBox.square(
        dimension: widget.size,
        child: CustomPaint(
          painter: _SpinnerPainter(
            turn: _turn,
            color: color,
            width: widget.strokeWidth ?? math.max(1.5, widget.size / 10),
          ),
        ),
      ),
    );
  }
}

class _SpinnerPainter extends CustomPainter {
  _SpinnerPainter(
      {required this.turn, required this.color, required this.width})
      : super(repaint: turn);

  final Animation<double> turn;
  final Color color;
  final double width;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(width / 2);
    final track = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width
      ..color = color.withValues(alpha: color.a * 0.2);
    canvas.drawOval(rect, track);
    final arc = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = width
      ..strokeCap = StrokeCap.round
      ..color = color;
    canvas.drawArc(
        rect, turn.value * 2 * math.pi - math.pi / 2, math.pi / 2, false, arc);
  }

  @override
  bool shouldRepaint(_SpinnerPainter old) =>
      old.color != color || old.width != width;
}
