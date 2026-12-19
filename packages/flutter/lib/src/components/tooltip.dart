import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/gestures.dart' show PointerDeviceKind;
import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'icons.dart';
import 'interactive.dart';

/// Which side of its trigger an [OrvainTooltip] sits on. The tail points
/// back at the trigger, from the opposite edge of the bubble.
enum OrvainTooltipSide {
  /// Above the trigger, tail on the bubble's bottom edge.
  top,

  /// Below the trigger, tail on the bubble's top edge.
  bottom,

  /// Left of the trigger, tail on the bubble's right edge.
  left,

  /// Right of the trigger, tail on the bubble's left edge.
  right,
}

/// How a top or bottom [OrvainTooltip] lines up with its trigger. Left and
/// right tooltips are always centred.
enum OrvainTooltipAlign {
  /// The tail sits near the bubble's left end, over the trigger's centre.
  start,

  /// The bubble is centred on the trigger.
  center,

  /// The tail sits near the bubble's right end, over the trigger's centre.
  end,
}

/// The size of a one-line [OrvainTooltip]. A tooltip with a title, an icon or
/// a dismiss button is always the large card.
enum OrvainTooltipSize {
  /// 24 high, 12px text, an 8 × 4 tail. The default.
  xxs(6, 2, 1, OrvainRadius.sm, 8, 4, 8, 12, 1.5),

  /// 34 high, 14px text, a 12 × 6 tail.
  xs(10, 4, 4, OrvainRadius.md, 12, 6, 12, 14, 1.4);

  const OrvainTooltipSize(
    this.paddingX,
    this.paddingTop,
    this.paddingBottom,
    this.radius,
    this.tailWidth,
    this.tailHeight,
    this.tailOffset,
    this.fontSize,
    this.lineHeight,
  );

  /// Side padding of the label.
  final double paddingX;

  /// Padding above the label.
  final double paddingTop;

  /// Padding below the label.
  final double paddingBottom;

  /// Corner radius.
  final double radius;

  /// Tail width (along the edge).
  final double tailWidth;

  /// Tail height (out from the edge).
  final double tailHeight;

  /// Space between the bubble's end and the tail, for start / end alignment.
  final double tailOffset;

  /// Label size.
  final double fontSize;

  /// Label line height.
  final double lineHeight;
}

class _Geometry {
  const _Geometry(this.radius, this.tailWidth, this.tailHeight, this.offset);

  final double radius, tailWidth, tailHeight, offset;
}

const _largeGeometry = _Geometry(OrvainRadius.xl, 12, 6, 16);
const double _largeWidth = 268;

/// The tooltip bubble on its own: a white (or dark) rounded panel with a
/// hairline edge, the soft shadow and a small tail that points at what it
/// describes.
///
/// [OrvainTooltip] shows one of these next to a widget on hover, focus or
/// long-press. Use the bubble directly for a tooltip you place yourself, or
/// for onboarding hints that stay on screen.
///
/// ```dart
/// OrvainTooltipBubble(message: 'Copy link')
/// OrvainTooltipBubble(
///   title: 'New: shared folders',
///   message: 'Invite people to a folder and they see everything in it.',
///   onDismiss: () => setState(() => hint = false),
/// )
/// ```
class OrvainTooltipBubble extends StatelessWidget {
  /// A bubble reading [message]. Give a [title], an [icon] or [onDismiss] for
  /// the large card.
  const OrvainTooltipBubble({
    super.key,
    this.message,
    this.title,
    this.icon,
    this.onDismiss,
    this.dismissLabel = 'Dismiss',
    this.side = OrvainTooltipSide.bottom,
    this.align = OrvainTooltipAlign.start,
    this.size = OrvainTooltipSize.xxs,
    this.dark = false,
    this.tail = true,
    this.pill = false,
    this.shortcut,
  }) : assert(message != null || title != null, 'Give a message or a title.');

  /// The text. In the large card it is the description under the title.
  final String? message;

  /// A heading. Makes this the large card.
  final String? title;

  /// A 20px icon before the text. Makes this the large card.
  final Widget? icon;

  /// Shows a small × in the large card and calls this when it is pressed.
  final VoidCallback? onDismiss;

  /// Screen reader name of the ×.
  final String dismissLabel;

  /// Where the bubble sits relative to what it points at. The tail is on the
  /// opposite edge.
  final OrvainTooltipSide side;

  /// Where the tail sits along a top or bottom edge.
  final OrvainTooltipAlign align;

  /// The one-line size. Ignored by the large card.
  final OrvainTooltipSize size;

  /// The dark bubble.
  final bool dark;

  /// Whether to draw the tail.
  final bool tail;

  /// Fully round ends. One-line bubbles only.
  final bool pill;

  /// A key hint after a one-line label, such as an `OrvainKbdKey`.
  final Widget? shortcut;

  /// Whether this bubble is the large card.
  bool get isLarge => title != null || icon != null || onDismiss != null;

  _Geometry get _geometry => isLarge
      ? _largeGeometry
      : _Geometry(
          size.radius, size.tailWidth, size.tailHeight, size.tailOffset);

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final g = _geometry;
    final bg = dark ? c.surfaceStaticDark : c.surfaceLight;
    final border = dark ? c.surfaceStaticDark : c.borderSubtle;
    final ink = dark ? c.contentOnDark : c.contentPrimary;

    Widget content;
    if (isLarge) {
      content = SizedBox(
        width: _largeWidth,
        child: Padding(
          padding: const EdgeInsets.all(OrvainSpacing.space3),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OrvainSpacing.space3,
            children: [
              if (icon != null)
                SizedBox.square(
                  dimension: 20,
                  child: IconTheme.merge(
                    data: IconThemeData(
                      size: 20,
                      color: dark ? c.contentOnDarkMuted : c.contentSubtle,
                    ),
                    child: Center(child: icon),
                  ),
                ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: OrvainSpacing.space1,
                  children: [
                    if (title != null)
                      Transform.translate(
                        offset: const Offset(0, 1),
                        child: Text(
                          title!,
                          style: theme.text.h6.copyWith(
                            fontSize: 16,
                            fontWeight: FontWeight.w500,
                            height: 1.3,
                            color: ink,
                          ),
                        ),
                      ),
                    if (message != null)
                      Text(
                        message!,
                        style: theme.text.bodySm.copyWith(
                          fontSize: 14,
                          fontWeight: FontWeight.w400,
                          height: 1.4,
                          color:
                              dark ? c.contentOnDarkSoft : c.contentSecondary,
                        ),
                      ),
                  ],
                ),
              ),
              if (onDismiss != null)
                _DismissButton(
                  onPressed: onDismiss!,
                  label: dismissLabel,
                  dark: dark,
                ),
            ],
          ),
        ),
      );
    } else {
      final label = Text(
        message ?? title!,
        style: theme.text.labelSmMedium.copyWith(
          fontSize: size.fontSize,
          fontWeight: FontWeight.w500,
          height: size.lineHeight,
          color: ink,
        ),
      );
      content = ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: _largeWidth),
        child: Padding(
          padding: EdgeInsets.fromLTRB(
            size.paddingX,
            size.paddingTop,
            size.paddingX,
            size.paddingBottom,
          ),
          child: shortcut == null
              ? label
              : Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: OrvainSpacing.space1p5,
                  children: [Flexible(child: label), shortcut!],
                ),
        ),
      );
    }

    final radius = pill && !isLarge ? OrvainRadius.full : g.radius;
    final surface = DecoratedBox(
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: border),
        boxShadow: theme.shadows.soft,
      ),
      child: content,
    );

    final out = !tail ? surface : _withTail(surface, g, bg, border);
    return Semantics(container: true, child: out);
  }

  Widget _withTail(Widget surface, _Geometry g, Color bg, Color border) {
    // The tail points back at the trigger, so it sits on the edge opposite
    // [side]. It is painted after the surface, over its hairline.
    final vertical =
        side == OrvainTooltipSide.top || side == OrvainTooltipSide.bottom;
    final direction = switch (side) {
      OrvainTooltipSide.top => AxisDirection.down,
      OrvainTooltipSide.bottom => AxisDirection.up,
      OrvainTooltipSide.left => AxisDirection.right,
      OrvainTooltipSide.right => AxisDirection.left,
    };
    final tailBox = SizedBox(
      width: vertical ? g.tailWidth : g.tailHeight,
      height: vertical ? g.tailHeight : g.tailWidth,
      child: CustomPaint(
        painter: _TailPainter(direction, bg, border, g.tailWidth, g.tailHeight),
      ),
    );
    if (!vertical) {
      return Flex(
        direction: Axis.horizontal,
        mainAxisSize: MainAxisSize.min,
        textDirection: side == OrvainTooltipSide.right
            ? TextDirection.rtl
            : TextDirection.ltr,
        children: [surface, tailBox],
      );
    }
    final padded = Padding(
      padding: EdgeInsets.only(
        left: align == OrvainTooltipAlign.start ? g.offset : 0,
        right: align == OrvainTooltipAlign.end ? g.offset : 0,
      ),
      child: tailBox,
    );
    return Flex(
      direction: Axis.vertical,
      mainAxisSize: MainAxisSize.min,
      textDirection: TextDirection.ltr,
      verticalDirection: side == OrvainTooltipSide.bottom
          ? VerticalDirection.up
          : VerticalDirection.down,
      crossAxisAlignment: switch (align) {
        OrvainTooltipAlign.start => CrossAxisAlignment.start,
        OrvainTooltipAlign.center => CrossAxisAlignment.center,
        OrvainTooltipAlign.end => CrossAxisAlignment.end,
      },
      children: [surface, padded],
    );
  }
}

class _DismissButton extends StatelessWidget {
  const _DismissButton({
    required this.onPressed,
    required this.label,
    required this.dark,
  });

  final VoidCallback onPressed;
  final String label;
  final bool dark;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: label,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        final pressed = states.contains(WidgetState.pressed);
        final focused = states.contains(WidgetState.focused);
        final active = hovered || pressed;
        final wash = dark
            ? c.overlayOnColorHover
            : pressed
                ? c.surfaceSoft
                : c.surfaceSofter;
        final ink = dark
            ? (active ? c.contentOnDark : c.contentOnDarkSoft)
            : (active ? c.contentPrimary : c.contentSecondary);
        return OrvainFocusRing(
          visible: focused,
          color: c.focusRing,
          radius: 10,
          child: Container(
            width: 20,
            height: 20,
            decoration: BoxDecoration(
              color: active ? wash : const Color(0x00000000),
              shape: BoxShape.circle,
            ),
            child: OrvainGlyphIcon(
              OrvainGlyph.close,
              size: 20,
              strokeWidth: 1.2,
              color: ink,
            ),
          ),
        );
      },
    );
  }
}

class _TailPainter extends CustomPainter {
  _TailPainter(this.direction, this.fill, this.stroke, this.w, this.h);

  final AxisDirection direction;
  final Color fill;
  final Color stroke;
  final double w;
  final double h;

  @override
  void paint(Canvas canvas, Size size) {
    // Drawn pointing up in a w × h box, then turned to [direction].
    switch (direction) {
      case AxisDirection.up:
        break;
      case AxisDirection.down:
        canvas.translate(w, h);
        canvas.rotate(math.pi);
      case AxisDirection.left:
        canvas.translate(0, w);
        canvas.rotate(-math.pi / 2);
      case AxisDirection.right:
        canvas.translate(h, 0);
        canvas.rotate(math.pi / 2);
    }
    final r = w >= 12 ? 1.4 : 1.0;
    final edge = Path()
      ..moveTo(-0.5, h + 0.5)
      ..lineTo(w / 2 - r, r)
      ..quadraticBezierTo(w / 2, 0, w / 2 + r, r)
      ..lineTo(w + 0.5, h + 0.5);
    // The fill runs 1px past the base, over the bubble's hairline, so the
    // join is seamless.
    final body = Path.from(edge)
      ..lineTo(w + 0.5, h + 1)
      ..lineTo(-0.5, h + 1)
      ..close();
    canvas.drawPath(body, Paint()..color = fill);
    canvas.drawPath(
      edge,
      Paint()
        ..color = stroke
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_TailPainter old) =>
      old.direction != direction ||
      old.fill != fill ||
      old.stroke != stroke ||
      old.w != w ||
      old.h != h;
}

/// Shows a short [message] in an [OrvainTooltipBubble] next to [child] while
/// the pointer rests on it, while it has keyboard focus, or after a
/// long-press on touch screens. Escape hides it.
///
/// ```dart
/// OrvainTooltip(
///   message: 'Copy link',
///   child: OrvainButton.icon(icon: copyIcon, onPressed: copy),
/// )
/// ```
///
/// The bubble flips to the other side when there is no room, and keeps 8px
/// inside the screen. Screen readers get [message] as the child's tooltip.
class OrvainTooltip extends StatefulWidget {
  /// A tooltip reading [message] for [child].
  const OrvainTooltip({
    super.key,
    required this.message,
    required this.child,
    this.title,
    this.icon,
    this.side = OrvainTooltipSide.top,
    this.align = OrvainTooltipAlign.center,
    this.size = OrvainTooltipSize.xxs,
    this.dark = false,
    this.tail = true,
    this.pill = false,
    this.showDelay = OrvainMotion.delayTooltip,
    this.touchDuration = const Duration(milliseconds: 1500),
    this.enabled = true,
  });

  /// The text. Under the [title] in the large card.
  final String message;

  /// The widget the tooltip describes.
  final Widget child;

  /// A heading. Makes the bubble the large card.
  final String? title;

  /// A 20px icon. Makes the bubble the large card.
  final Widget? icon;

  /// The side of [child] the bubble prefers.
  final OrvainTooltipSide side;

  /// How a top or bottom bubble lines up with [child].
  final OrvainTooltipAlign align;

  /// The one-line size.
  final OrvainTooltipSize size;

  /// The dark bubble.
  final bool dark;

  /// Whether to draw the tail.
  final bool tail;

  /// Fully round ends (one-line bubbles).
  final bool pill;

  /// How long the pointer rests before the bubble shows.
  final Duration showDelay;

  /// How long the bubble stays after a long-press.
  final Duration touchDuration;

  /// Whether the tooltip shows at all.
  final bool enabled;

  @override
  State<OrvainTooltip> createState() => _OrvainTooltipState();
}

class _OrvainTooltipState extends State<OrvainTooltip>
    with SingleTickerProviderStateMixin {
  final _portal = OverlayPortalController();
  late final AnimationController _fade = AnimationController(
    vsync: this,
    duration: OrvainMotion.durationFast,
    reverseDuration: OrvainMotion.durationExit,
  );
  Timer? _showTimer;
  Timer? _hideTimer;
  bool _hovered = false;
  bool _focused = false;
  late OrvainTooltipSide _shownSide = widget.side;

  bool get _still => MediaQuery.maybeDisableAnimationsOf(context) ?? false;

  bool get _visible =>
      _portal.isShowing && _fade.status != AnimationStatus.reverse;

  void _show({Duration? delay}) {
    if (!widget.enabled) return;
    _hideTimer?.cancel();
    if (_visible) return;
    _showTimer?.cancel();
    _showTimer = Timer(delay ?? widget.showDelay, () {
      if (!mounted) return;
      _shownSide = widget.side;
      _portal.show();
      if (_still) {
        _fade.value = 1;
      } else {
        _fade.forward();
      }
    });
  }

  void _hide({bool now = false}) {
    _showTimer?.cancel();
    _hideTimer?.cancel();
    if (!_portal.isShowing) return;
    void close() {
      if (!mounted) return;
      if (_still || now) {
        _fade.value = 0;
        _portal.hide();
        return;
      }
      _fade.reverse().whenComplete(() {
        if (mounted && _fade.isDismissed) _portal.hide();
      });
    }

    if (now) {
      close();
    } else {
      _hideTimer = Timer(OrvainMotion.delayTooltipOut, close);
    }
  }

  void _sync() {
    if (_hovered || _focused) {
      _show();
    } else {
      _hide();
    }
  }

  void _resolved(OrvainTooltipSide side) {
    if (side == _shownSide) return;
    SchedulerBinding.instance.addPostFrameCallback((_) {
      if (mounted && side != _shownSide) setState(() => _shownSide = side);
    });
  }

  @override
  void didUpdateWidget(OrvainTooltip oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!widget.enabled && oldWidget.enabled) {
      // The overlay cannot change while the tree builds.
      SchedulerBinding.instance.addPostFrameCallback((_) {
        if (mounted) _hide(now: true);
      });
    }
    if (oldWidget.side != widget.side) _shownSide = widget.side;
  }

  @override
  void dispose() {
    _showTimer?.cancel();
    _hideTimer?.cancel();
    _fade.dispose();
    super.dispose();
  }

  OrvainTooltipBubble _bubble(OrvainTooltipSide side) => OrvainTooltipBubble(
        message: widget.message,
        title: widget.title,
        icon: widget.icon,
        side: side,
        align: widget.align,
        size: widget.size,
        dark: widget.dark,
        tail: widget.tail,
        pill: widget.pill,
      );

  Widget _overlay(BuildContext context) {
    final overlay =
        Overlay.of(this.context).context.findRenderObject()! as RenderBox;
    final box = this.context.findRenderObject()! as RenderBox;
    final target = box.localToGlobal(Offset.zero, ancestor: overlay) & box.size;
    final bubble = _bubble(_shownSide);
    final g = bubble._geometry;
    final scaleFrom = switch (_shownSide) {
      OrvainTooltipSide.top => Alignment.bottomCenter,
      OrvainTooltipSide.bottom => Alignment.topCenter,
      OrvainTooltipSide.left => Alignment.centerRight,
      OrvainTooltipSide.right => Alignment.centerLeft,
    };
    final curve = CurvedAnimation(parent: _fade, curve: OrvainMotion.standard);
    return Positioned.fill(
      child: IgnorePointer(
        child: ExcludeSemantics(
          child: CustomSingleChildLayout(
            delegate: _AnchorLayout(
              target: target,
              side: widget.side,
              align: widget.align,
              gap: 4 + (widget.tail ? 0 : g.tailHeight),
              anchorPoint: g.offset + g.tailWidth / 2,
              onResolved: _resolved,
            ),
            child: FadeTransition(
              opacity: curve,
              child: ScaleTransition(
                alignment: scaleFrom,
                scale: Tween<double>(begin: OrvainMotion.scaleTooltip, end: 1)
                    .animate(curve),
                child: bubble,
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Semantics(
      tooltip: widget.message,
      child: OverlayPortal(
        controller: _portal,
        overlayChildBuilder: _overlay,
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (f) {
            _focused = f;
            _sync();
          },
          onKeyEvent: (node, event) {
            if (event is KeyDownEvent &&
                event.logicalKey == LogicalKeyboardKey.escape &&
                _portal.isShowing) {
              _hide(now: true);
              return KeyEventResult.handled;
            }
            return KeyEventResult.ignored;
          },
          child: MouseRegion(
            onEnter: (_) {
              _hovered = true;
              _sync();
            },
            onExit: (_) {
              _hovered = false;
              _sync();
            },
            child: Listener(
              onPointerDown: (e) {
                if (e.kind == PointerDeviceKind.mouse) _hide(now: true);
              },
              child: GestureDetector(
                behavior: HitTestBehavior.translucent,
                excludeFromSemantics: true,
                onLongPress: () {
                  _show(delay: Duration.zero);
                  _hideTimer?.cancel();
                  _hideTimer = Timer(widget.touchDuration, () {
                    if (!_hovered && !_focused) _hide();
                  });
                },
                child: widget.child,
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Places a floating panel next to [target]: on [side], flipped to the other
/// side when it does not fit, and kept [padding] inside the overlay.
class _AnchorLayout extends SingleChildLayoutDelegate {
  _AnchorLayout({
    required this.target,
    required this.side,
    required this.align,
    required this.gap,
    required this.anchorPoint,
    required this.onResolved,
  });

  final Rect target;
  final OrvainTooltipSide side;
  final OrvainTooltipAlign align;
  final double gap;
  final double anchorPoint;
  final ValueChanged<OrvainTooltipSide> onResolved;
  static const double padding = 8;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) =>
      constraints.deflate(const EdgeInsets.all(padding)).loosen();

  Offset _at(OrvainTooltipSide s, Size child) {
    switch (s) {
      case OrvainTooltipSide.top:
      case OrvainTooltipSide.bottom:
        final y = s == OrvainTooltipSide.top
            ? target.top - gap - child.height
            : target.bottom + gap;
        final x = switch (align) {
          OrvainTooltipAlign.start => target.center.dx - anchorPoint,
          OrvainTooltipAlign.center => target.center.dx - child.width / 2,
          OrvainTooltipAlign.end =>
            target.center.dx + anchorPoint - child.width,
        };
        return Offset(x, y);
      case OrvainTooltipSide.left:
      case OrvainTooltipSide.right:
        final x = s == OrvainTooltipSide.left
            ? target.left - gap - child.width
            : target.right + gap;
        return Offset(x, target.center.dy - child.height / 2);
    }
  }

  bool _fits(OrvainTooltipSide s, Offset p, Size child, Size area) =>
      switch (s) {
        OrvainTooltipSide.top => p.dy >= padding,
        OrvainTooltipSide.bottom =>
          p.dy + child.height <= area.height - padding,
        OrvainTooltipSide.left => p.dx >= padding,
        OrvainTooltipSide.right => p.dx + child.width <= area.width - padding,
      };

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    var s = side;
    var p = _at(s, childSize);
    if (!_fits(s, p, childSize, size)) {
      final other = switch (s) {
        OrvainTooltipSide.top => OrvainTooltipSide.bottom,
        OrvainTooltipSide.bottom => OrvainTooltipSide.top,
        OrvainTooltipSide.left => OrvainTooltipSide.right,
        OrvainTooltipSide.right => OrvainTooltipSide.left,
      };
      final q = _at(other, childSize);
      if (_fits(other, q, childSize, size)) {
        s = other;
        p = q;
      }
    }
    onResolved(s);
    final maxX = math.max(padding, size.width - padding - childSize.width);
    final maxY = math.max(padding, size.height - padding - childSize.height);
    return Offset(p.dx.clamp(padding, maxX), p.dy.clamp(padding, maxY));
  }

  @override
  bool shouldRelayout(_AnchorLayout old) =>
      old.target != target ||
      old.side != side ||
      old.align != align ||
      old.gap != gap ||
      old.anchorPoint != anchorPoint;
}
