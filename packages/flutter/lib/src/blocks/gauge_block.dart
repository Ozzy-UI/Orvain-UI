import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../components/badge.dart';
import '../components/button.dart';
import '../components/card.dart';
import '../components/icons.dart';
import '../components/interactive.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';

const _dashes = 40;
const _side = 14;

/// A dial for a reading either side of level (a vehicle's roll): a ring of
/// 40 dashes whose lit arc follows the reading, turning to the warning
/// colour past [warn], a vehicle in the middle, the reading in big digits
/// with its side, and minus and plus buttons under it.
///
/// It is a slider: drag round the dial, use the arrow keys, Home and End, or
/// the buttons (they repeat while held).
///
/// ```dart
/// OrvainGaugeBlock(onValueChange: (deg) => send(deg))
/// ```
class OrvainGaugeBlock extends StatefulWidget {
  /// Creates the gauge. With no arguments it shows the demo roll reading.
  const OrvainGaugeBlock({
    super.key,
    this.label = 'Roll',
    this.detail,
    this.max = 35,
    this.warn = 25,
    this.defaultValue = -4,
    this.onValueChange,
    this.leftLabel = 'Left',
    this.rightLabel = 'Right',
    this.levelLabel = 'Level',
  });

  /// The reading's name.
  final String label;

  /// The line under it. Defaults to "Front axle · limit 35°".
  final String? detail;

  /// The end of the scale in degrees either side.
  final int max;

  /// From here the reading is a warning.
  final int warn;

  /// Where the reading starts, in degrees (negative is left).
  final int defaultValue;

  /// The reading changed (drag, keys or buttons).
  final ValueChanged<int>? onValueChange;

  /// The word for a reading to the left.
  final String leftLabel;

  /// The word for a reading to the right.
  final String rightLabel;

  /// The word for a level reading.
  final String levelLabel;

  @override
  State<OrvainGaugeBlock> createState() => _OrvainGaugeBlockState();
}

class _OrvainGaugeBlockState extends State<OrvainGaugeBlock> {
  late int _value = widget.defaultValue.clamp(-widget.max, widget.max);
  final _focus = FocusNode(debugLabel: 'OrvainGaugeBlock');
  bool _focused = false;
  Timer? _repeat;

  @override
  void dispose() {
    _repeat?.cancel();
    _focus.dispose();
    super.dispose();
  }

  void _set(int v) {
    final next = v.clamp(-widget.max, widget.max);
    if (next == _value) return;
    setState(() => _value = next);
    widget.onValueChange?.call(next);
  }

  String _dir(int a) => a == 0
      ? widget.levelLabel
      : a < 0
          ? widget.leftLabel
          : widget.rightLabel;

  String _text(int a) => a == 0
      ? '${widget.levelLabel}, 0 degrees'
      : '${a.abs()} degrees ${_dir(a).toLowerCase()}'
          '${a.abs() > widget.warn ? ', near the ${widget.max} degree limit' : ''}';

  void _fromPointer(Offset local, Size size) {
    final dx = local.dx - size.width / 2;
    final dy = local.dy - size.height / 2;
    final deg = math.atan2(dx, dy) * 180 / math.pi;
    _set((deg / (_side * 9) * widget.max).round());
  }

  KeyEventResult _onKey(FocusNode node, KeyEvent e) {
    if (e is! KeyDownEvent && e is! KeyRepeatEvent) {
      return KeyEventResult.ignored;
    }
    final k = e.logicalKey;
    if (k == LogicalKeyboardKey.arrowRight || k == LogicalKeyboardKey.arrowUp) {
      _set(_value + 1);
    } else if (k == LogicalKeyboardKey.arrowLeft ||
        k == LogicalKeyboardKey.arrowDown) {
      _set(_value - 1);
    } else if (k == LogicalKeyboardKey.home) {
      _set(-widget.max);
    } else if (k == LogicalKeyboardKey.end) {
      _set(widget.max);
    } else {
      return KeyEventResult.ignored;
    }
    return KeyEventResult.handled;
  }

  void _hold(int step) {
    _repeat?.cancel();
    _repeat = Timer.periodic(const Duration(milliseconds: 90), (_) {
      final before = _value;
      _set(_value + step);
      if (_value == before) _repeat?.cancel();
    });
  }

  void _release() {
    _repeat?.cancel();
    _repeat = null;
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final a = _value;
    final near = a.abs() > widget.warn;
    final detail = widget.detail ?? 'Front axle · limit ${widget.max}°';
    return OrvainCard(
      variant: OrvainCardVariant.elevated,
      radius: OrvainRadius.xxl,
      padding: const EdgeInsets.all(OrvainSpacing.space6),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(widget.label,
                        style: theme.text.h5.copyWith(
                            color: c.contentPrimary,
                            fontWeight: FontWeight.w600)),
                    const SizedBox(height: OrvainSpacing.space1),
                    Text(detail,
                        style: theme.text.bodySm
                            .copyWith(color: c.contentSecondary)),
                  ],
                ),
              ),
              const SizedBox(width: OrvainSpacing.space3),
              Column(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  ExcludeSemantics(
                    child: Text('${a.abs()}°',
                        style: theme.text.h2.copyWith(
                            color: c.contentPrimary,
                            fontWeight: FontWeight.w600,
                            height: 1.1)),
                  ),
                  const SizedBox(height: OrvainSpacing.space2),
                  OrvainBadge(
                    label: near ? '${_dir(a)} · near limit' : _dir(a),
                    intent: near
                        ? OrvainBadgeIntent.warning
                        : OrvainBadgeIntent.neutral,
                    size: OrvainBadgeSize.sm,
                  ),
                ],
              ),
            ],
          ),
          const SizedBox(height: OrvainSpacing.space4),
          LayoutBuilder(builder: (context, box) {
            final side = math.min(box.maxWidth, 300.0);
            return Center(
              child: Semantics(
                slider: true,
                label: widget.label,
                value: _text(a),
                increasedValue: _text(math.min(a + 1, widget.max)),
                decreasedValue: _text(math.max(a - 1, -widget.max)),
                onIncrease: () => _set(a + 1),
                onDecrease: () => _set(a - 1),
                child: Focus(
                  focusNode: _focus,
                  onKeyEvent: _onKey,
                  onFocusChange: (v) => setState(() => _focused = v),
                  child: OrvainFocusRing(
                    visible: _focused,
                    color: c.focusRing,
                    radius: side / 2,
                    child: MouseRegion(
                      cursor: SystemMouseCursors.grab,
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTapDown: (d) {
                          _focus.requestFocus();
                          _fromPointer(d.localPosition, Size.square(side));
                        },
                        onPanUpdate: (d) =>
                            _fromPointer(d.localPosition, Size.square(side)),
                        child: SizedBox.square(
                          dimension: side,
                          child: CustomPaint(
                            painter: _DialPainter(
                              value: a,
                              max: widget.max,
                              warn: widget.warn,
                              off: c.surfaceMutedStrong,
                              ref: c.contentFaint,
                              on: c.brandSurfaceBase,
                              warning: c.warningSurfaceBase,
                              limit: c.contentPrimary,
                              car: c.contentPrimary,
                              carFill: c.surfaceLight,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
            );
          }),
          const SizedBox(height: OrvainSpacing.space4),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              _HoldButton(
                label: 'Roll 1° further ${widget.leftLabel.toLowerCase()}',
                glyph: const OrvainGlyphIcon(OrvainGlyph.minus),
                onStep: a <= -widget.max ? null : () => _set(_value - 1),
                onHold: () => _hold(-1),
                onRelease: _release,
              ),
              const SizedBox(width: OrvainSpacing.space6),
              Text('Limit ±${widget.max}°',
                  style: theme.text.bodyMd.copyWith(color: c.contentSecondary)),
              const SizedBox(width: OrvainSpacing.space6),
              _HoldButton(
                label: 'Roll 1° further ${widget.rightLabel.toLowerCase()}',
                glyph: const _PlusGlyph(),
                onStep: a >= widget.max ? null : () => _set(_value + 1),
                onHold: () => _hold(1),
                onRelease: _release,
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _HoldButton extends StatelessWidget {
  const _HoldButton({
    required this.label,
    required this.glyph,
    required this.onStep,
    required this.onHold,
    required this.onRelease,
  });

  final String label;
  final Widget glyph;
  final VoidCallback? onStep;
  final VoidCallback onHold;
  final VoidCallback onRelease;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onLongPressStart: onStep == null ? null : (_) => onHold(),
      onLongPressEnd: (_) => onRelease(),
      onLongPressCancel: onRelease,
      child: OrvainButton.icon(
        icon: glyph,
        semanticLabel: label,
        onPressed: onStep,
        variant: OrvainButtonVariant.tertiary,
        intent: OrvainButtonIntent.neutral,
        size: OrvainButtonSize.xs,
        pill: true,
      ),
    );
  }
}

class _PlusGlyph extends StatelessWidget {
  const _PlusGlyph();

  @override
  Widget build(BuildContext context) {
    final icon = IconTheme.of(context);
    final s = icon.size ?? 16;
    return SizedBox.square(
      dimension: s,
      child: CustomPaint(
        painter:
            _PlusPainter(icon.color ?? context.orvain.colors.contentPrimary),
      ),
    );
  }
}

class _PlusPainter extends CustomPainter {
  _PlusPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = color
      ..strokeWidth = size.width / 10
      ..strokeCap = StrokeCap.round;
    final m = size.width / 2;
    final r = size.width * 0.32;
    canvas.drawLine(Offset(m - r, m), Offset(m + r, m), p);
    canvas.drawLine(Offset(m, m - r), Offset(m, m + r), p);
  }

  @override
  bool shouldRepaint(_PlusPainter old) => old.color != color;
}

class _DialPainter extends CustomPainter {
  _DialPainter({
    required this.value,
    required this.max,
    required this.warn,
    required this.off,
    required this.ref,
    required this.on,
    required this.warning,
    required this.limit,
    required this.car,
    required this.carFill,
  });

  final int value, max, warn;
  final Color off, ref, on, warning, limit, car, carFill;

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 240;
    canvas.scale(k);
    Offset at(int i, double r) {
      final th = i * 360 / _dashes * math.pi / 180;
      return Offset(120 + math.sin(th) * r, 120 - math.cos(th) * r);
    }

    final a = value;
    final lit = a == 0 ? 0 : math.max(1, (a.abs() / max * _side).round());
    final warnFrom = (warn / max * _side).round();
    for (var i = 0; i < _dashes; i++) {
      final offset = a < 0 ? i - 20 : 20 - i;
      final isOn = a != 0 && offset >= 1 && offset <= lit;
      final isWarn = isOn && offset > warnFrom;
      final color = isWarn
          ? warning
          : isOn
              ? on
              : i == 20
                  ? ref
                  : off;
      canvas.drawLine(
        at(i, 86),
        at(i, 102),
        Paint()
          ..color = color
          ..strokeWidth = 5
          ..strokeCap = StrokeCap.round,
      );
    }
    for (final i in [20 - _side, 20 + _side]) {
      canvas.drawLine(
        at(i, 108),
        at(i, 116),
        Paint()
          ..color = limit
          ..strokeWidth = 1.6
          ..strokeCap = StrokeCap.round,
      );
    }
    // the vehicle, seen from the front
    canvas.save();
    canvas.translate(120, 120);
    final s = Paint()
      ..color = car
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8
      ..strokeJoin = StrokeJoin.round
      ..strokeCap = StrokeCap.round;
    final fill = Paint()..color = carFill;
    final roof = Path()
      ..moveTo(-17, -4)
      ..lineTo(-12, -16)
      ..quadraticBezierTo(-11, -18, -8, -18)
      ..lineTo(8, -18)
      ..quadraticBezierTo(11, -18, 12, -16)
      ..lineTo(17, -4);
    final body = RRect.fromRectAndRadius(
        const Rect.fromLTRB(-28, -4, 28, 13), const Radius.circular(6));
    for (final x in [-20.0, 14.0]) {
      final w = RRect.fromRectAndRadius(
          Rect.fromLTWH(x, 11, 6, 8), const Radius.circular(2));
      canvas.drawRRect(w, fill);
      canvas.drawRRect(w, s);
    }
    canvas.drawRRect(body, fill);
    canvas.drawRRect(body, s);
    canvas.drawPath(roof, s);
    canvas.drawLine(const Offset(-9, -11), const Offset(9, -11), s);
    canvas.drawRRect(
        RRect.fromRectAndRadius(
            const Rect.fromLTRB(-6, 2, 6, 7), const Radius.circular(1.5)),
        s);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_DialPainter old) =>
      old.value != value ||
      old.max != max ||
      old.warn != warn ||
      old.off != off ||
      old.on != on ||
      old.warning != warning ||
      old.limit != limit ||
      old.car != car;
}
