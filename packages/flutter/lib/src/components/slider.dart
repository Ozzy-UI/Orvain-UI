import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The two ends of an [OrvainRangeSlider].
@immutable
class OrvainSliderRange {
  /// A range from [start] to [end] (`start <= end`).
  const OrvainSliderRange(this.start, this.end);

  /// The lower end.
  final double start;

  /// The upper end.
  final double end;

  @override
  bool operator ==(Object other) =>
      other is OrvainSliderRange && other.start == start && other.end == end;

  @override
  int get hashCode => Object.hash(start, end);

  @override
  String toString() => 'OrvainSliderRange($start, $end)';
}

/// The Orvain slider: a 6px rail, a brand fill and a small ringed thumb,
/// with an optional label, value read-out and value bubble.
///
/// ```dart
/// OrvainSlider(
///   label: 'Volume',
///   value: volume,
///   max: 1000,
///   onChanged: (v) => setState(() => volume = v),
/// )
/// ```
///
/// Drag the thumb or tap the rail. With focus, the arrow keys move by
/// [step], Page Up / Page Down by ten steps, Home / End to the ends. A null
/// [onChanged] disables the slider. For two thumbs, use [OrvainRangeSlider].
class OrvainSlider extends StatelessWidget {
  /// A slider showing [value] between [min] and [max].
  const OrvainSlider({
    super.key,
    required this.value,
    required this.onChanged,
    this.onChangeEnd,
    this.min = 0,
    this.max = 100,
    this.step = 1,
    this.label,
    this.optional = false,
    this.showValue = true,
    this.tooltip = false,
    this.formatValue,
    this.semanticLabel,
    this.focusNode,
    this.autofocus = false,
  });

  /// The current value.
  final double value;

  /// Called with the new value while it changes. Null disables the slider.
  final ValueChanged<double>? onChanged;

  /// Called once a drag, tap or key press has finished.
  final ValueChanged<double>? onChangeEnd;

  /// The lowest value.
  final double min;

  /// The highest value.
  final double max;

  /// The distance between values. Zero or less means any value.
  final double step;

  /// Text above the rail.
  final String? label;

  /// Adds a quiet "(Optional)" after [label].
  final bool optional;

  /// Shows the value at the right of the label row.
  final bool showValue;

  /// Shows a value bubble above the thumb while it is hovered, focused or
  /// dragged.
  final bool tooltip;

  /// Turns the value into text (defaults to thousands separators).
  final String Function(double value)? formatValue;

  /// A name for screen readers when there is no [label].
  final String? semanticLabel;

  /// An optional focus node for the thumb.
  final FocusNode? focusNode;

  /// Whether the thumb takes focus when first shown.
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final format = formatValue ?? _formatNumber;
    return _RailSlider(
      values: [value],
      onChanged: onChanged == null ? null : (v) => onChanged!(v[0]),
      onChangeEnd: onChangeEnd == null ? null : (v) => onChangeEnd!(v[0]),
      min: min,
      max: max,
      step: step,
      minDistance: 0,
      label: label,
      optional: optional,
      showValue: showValue,
      tooltip: tooltip,
      readout: format(value.clamp(min, max)),
      format: format,
      thumbLabels: [semanticLabel ?? label ?? ''],
      focusNodes: [focusNode],
      autofocus: autofocus,
    );
  }
}

/// The Orvain range slider: the [OrvainSlider] rail with two thumbs and the
/// fill between them.
///
/// ```dart
/// OrvainRangeSlider(
///   label: 'Price',
///   values: const OrvainSliderRange(200, 800),
///   max: 1000,
///   onChanged: (r) => setState(() => price = r),
/// )
/// ```
///
/// A tap on the rail moves the nearest thumb. The thumbs keep at least
/// [minDistance] apart. A null [onChanged] disables the slider.
class OrvainRangeSlider extends StatelessWidget {
  /// A slider showing the range [values] between [min] and [max].
  const OrvainRangeSlider({
    super.key,
    required this.values,
    required this.onChanged,
    this.onChangeEnd,
    this.min = 0,
    this.max = 100,
    this.step = 1,
    this.minDistance,
    this.label,
    this.optional = false,
    this.showValue = true,
    this.tooltip = false,
    this.formatValue,
    this.lowerLabel,
    this.upperLabel,
  });

  /// The current range.
  final OrvainSliderRange values;

  /// Called with the new range while it changes. Null disables the slider.
  final ValueChanged<OrvainSliderRange>? onChanged;

  /// Called once a drag, tap or key press has finished.
  final ValueChanged<OrvainSliderRange>? onChangeEnd;

  /// The lowest value.
  final double min;

  /// The highest value.
  final double max;

  /// The distance between values. Zero or less means any value.
  final double step;

  /// The least distance between the thumbs. Defaults to [step].
  final double? minDistance;

  /// Text above the rail.
  final String? label;

  /// Adds a quiet "(Optional)" after [label].
  final bool optional;

  /// Shows the range ("200 – 800") at the right of the label row.
  final bool showValue;

  /// Shows a value bubble above a thumb while it is hovered, focused or
  /// dragged.
  final bool tooltip;

  /// Turns one value into text (defaults to thousands separators).
  final String Function(double value)? formatValue;

  /// The lower thumb's name for screen readers (default "<label> minimum").
  final String? lowerLabel;

  /// The upper thumb's name for screen readers (default "<label> maximum").
  final String? upperLabel;

  @override
  Widget build(BuildContext context) {
    final format = formatValue ?? _formatNumber;
    final lo = values.start.clamp(min, max).toDouble();
    final hi = values.end.clamp(lo, max).toDouble();
    return _RailSlider(
      values: [lo, hi],
      onChanged: onChanged == null
          ? null
          : (v) => onChanged!(OrvainSliderRange(v[0], v[1])),
      onChangeEnd: onChangeEnd == null
          ? null
          : (v) => onChangeEnd!(OrvainSliderRange(v[0], v[1])),
      min: min,
      max: max,
      step: step,
      minDistance: minDistance ?? (step > 0 ? step : 0),
      label: label,
      optional: optional,
      showValue: showValue,
      tooltip: tooltip,
      readout: '${format(lo)} – ${format(hi)}',
      format: format,
      thumbLabels: [
        lowerLabel ?? (label != null ? '$label minimum' : 'Minimum value'),
        upperLabel ?? (label != null ? '$label maximum' : 'Maximum value'),
      ],
      focusNodes: const [null, null],
      autofocus: false,
    );
  }
}

/// "1000" -> "1,000"; keeps up to 4 decimals for non-whole values.
String _formatNumber(double v) {
  final negative = v < 0;
  final a = v.abs();
  String whole;
  var frac = '';
  if (a == a.roundToDouble()) {
    whole = a.round().toString();
  } else {
    final s = a.toStringAsFixed(4).replaceFirst(RegExp(r'0+$'), '');
    final parts = s.split('.');
    whole = parts[0];
    frac = parts.length > 1 && parts[1].isNotEmpty ? '.${parts[1]}' : '';
  }
  final b = StringBuffer();
  for (var i = 0; i < whole.length; i++) {
    if (i > 0 && (whole.length - i) % 3 == 0) b.write(',');
    b.write(whole[i]);
  }
  return '${negative ? '-' : ''}$b$frac';
}

class _RailSlider extends StatefulWidget {
  const _RailSlider({
    required this.values,
    required this.onChanged,
    required this.onChangeEnd,
    required this.min,
    required this.max,
    required this.step,
    required this.minDistance,
    required this.label,
    required this.optional,
    required this.showValue,
    required this.tooltip,
    required this.readout,
    required this.format,
    required this.thumbLabels,
    required this.focusNodes,
    required this.autofocus,
  });

  final List<double> values;
  final ValueChanged<List<double>>? onChanged;
  final ValueChanged<List<double>>? onChangeEnd;
  final double min;
  final double max;
  final double step;
  final double minDistance;
  final String? label;
  final bool optional;
  final bool showValue;
  final bool tooltip;
  final String readout;
  final String Function(double) format;
  final List<String> thumbLabels;
  final List<FocusNode?> focusNodes;
  final bool autofocus;

  @override
  State<_RailSlider> createState() => _RailSliderState();
}

class _RailSliderState extends State<_RailSlider> {
  // Track geometry (web: 16px row, 6px rail, 24px thumb hit box).
  static const double _row = 16;
  static const double _rail = 6;
  static const double _hit = 24;

  late List<FocusNode> _ownNodes;
  final List<bool> _focused = [false, false];
  bool _hovered = false;
  int? _active; // the thumb being dragged
  late List<double> _latest;

  bool get _enabled => widget.onChanged != null;
  bool get _isRange => widget.values.length == 2;

  @override
  void initState() {
    super.initState();
    _ownNodes =
        List.generate(2, (i) => FocusNode(debugLabel: 'OrvainSlider thumb $i'));
    _latest = List.of(widget.values);
  }

  @override
  void didUpdateWidget(_RailSlider old) {
    super.didUpdateWidget(old);
    _latest = List.of(widget.values);
    if (!_enabled) {
      _active = null;
      _hovered = false;
    }
  }

  @override
  void dispose() {
    for (final n in _ownNodes) {
      n.dispose();
    }
    super.dispose();
  }

  FocusNode _node(int i) =>
      (i < widget.focusNodes.length ? widget.focusNodes[i] : null) ??
      _ownNodes[i];

  double get _span => widget.max - widget.min;

  double _fraction(double v) =>
      _span <= 0 ? 0 : ((v - widget.min) / _span).clamp(0.0, 1.0);

  double _snap(double v) {
    var x = v.clamp(widget.min, widget.max).toDouble();
    if (widget.step > 0) {
      x = widget.min + ((x - widget.min) / widget.step).round() * widget.step;
      // Avoid 0.30000000000000004-style drift.
      x = double.parse(x.toStringAsFixed(10));
      x = x.clamp(widget.min, widget.max).toDouble();
    }
    return x;
  }

  /// Moves thumb [i] to [v], keeping a range's thumbs apart.
  void _set(int i, double v) {
    final next = List.of(_latest);
    var x = _snap(v);
    if (_isRange) {
      final d = widget.minDistance;
      if (i == 0) {
        x = x.clamp(widget.min, next[1] - d).toDouble();
      } else {
        x = x.clamp(next[0] + d, widget.max).toDouble();
      }
      x = x.clamp(widget.min, widget.max).toDouble();
    }
    if (next[i] == x) return;
    next[i] = x;
    _latest = next;
    widget.onChanged?.call(List.unmodifiable(next));
  }

  void _commit() => widget.onChangeEnd?.call(List.unmodifiable(_latest));

  double _valueAt(double dx, double width) =>
      widget.min + (width <= 0 ? 0 : (dx / width).clamp(0.0, 1.0)) * _span;

  int _nearest(double v) {
    if (!_isRange) return 0;
    final lo = _latest[0];
    final hi = _latest[1];
    if (v <= lo) return 0;
    if (v >= hi) return 1;
    return (v - lo) <= (hi - v) ? 0 : 1;
  }

  void _press(double dx, double width) {
    final v = _valueAt(dx, width);
    final i = _nearest(v);
    setState(() => _active = i);
    _set(i, v);
    _node(i).requestFocus();
  }

  KeyEventResult _onKey(int i, KeyEvent event) {
    if (!_enabled || event is KeyUpEvent) return KeyEventResult.ignored;
    final step = widget.step > 0 ? widget.step : _span / 100;
    final v = _latest[i];
    final key = event.logicalKey;
    double? next;
    if (key == LogicalKeyboardKey.arrowRight ||
        key == LogicalKeyboardKey.arrowUp) {
      next = v + step;
    } else if (key == LogicalKeyboardKey.arrowLeft ||
        key == LogicalKeyboardKey.arrowDown) {
      next = v - step;
    } else if (key == LogicalKeyboardKey.pageUp) {
      next = v + step * 10;
    } else if (key == LogicalKeyboardKey.pageDown) {
      next = v - step * 10;
    } else if (key == LogicalKeyboardKey.home) {
      next = widget.min;
    } else if (key == LogicalKeyboardKey.end) {
      next = widget.max;
    }
    if (next == null) return KeyEventResult.ignored;
    _set(i, next);
    _commit();
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final enabled = _enabled;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final values = widget.values;
    final lo = _isRange ? values[0] : widget.min;
    final hi = values.last;
    final atMin = hi <= widget.min;
    final bubbleOn = widget.tooltip &&
        enabled &&
        (_hovered || _active != null || _focused.contains(true));

    final labelStyle = theme.text.labelSmMedium.copyWith(
      color: enabled ? c.contentPrimary : c.contentSubtle,
    );

    Widget? header;
    if (widget.label != null || widget.showValue) {
      header = SizedBox(
        height: 18,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            Expanded(
              child: widget.label == null
                  ? const SizedBox()
                  : Text.rich(
                      TextSpan(children: [
                        TextSpan(text: widget.label, style: labelStyle),
                        if (widget.optional)
                          TextSpan(
                            text: ' (Optional)',
                            style: theme.text.labelSmRegular
                                .copyWith(color: c.contentSubtle),
                          ),
                      ]),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
            ),
            if (widget.showValue)
              ExcludeSemantics(
                child: Visibility(
                  visible: !bubbleOn,
                  maintainSize: true,
                  maintainAnimation: true,
                  maintainState: true,
                  child: Text(
                    widget.readout,
                    style: theme.text.labelSmMedium.copyWith(
                      color: enabled ? c.contentSecondary : c.contentDisabled,
                    ),
                  ),
                ),
              ),
          ],
        ),
      );
    }

    final track = LayoutBuilder(builder: (context, box) {
      final width = box.maxWidth;
      final loX = _fraction(lo) * width;
      final hiX = _fraction(hi) * width;
      final dur = still ? Duration.zero : OrvainMotion.durationFast;

      Widget thumb(int i, double x) {
        final focused = _focused[i] && enabled;
        final pressed = _active == i;
        final ring = !enabled
            ? const Color(0x00000000)
            : pressed
                ? c.brandSurfaceBase.withValues(alpha: 0.32)
                : _hovered
                    ? c.brandSurfaceBase.withValues(alpha: 0.16)
                    : const Color(0x00000000);
        final rim = !enabled || atMin ? c.surfaceSoft : c.surfaceLight;
        final dot = !enabled
            ? c.surfaceSoft
            : atMin
                ? c.surfaceSubtle
                : c.brandSurfaceBase;
        final v = values[i];
        final text = widget.format(v);
        final semantic = widget.thumbLabels[i];
        double stepped(int dir) =>
            _snap(v + dir * (widget.step > 0 ? widget.step : _span / 100));
        return Positioned(
          left: x - _hit / 2,
          top: (_row - _hit) / 2,
          width: _hit,
          height: _hit,
          child: Semantics(
            slider: true,
            enabled: enabled,
            focusable: enabled,
            label: semantic.isEmpty ? null : semantic,
            value: text,
            increasedValue: widget.format(stepped(1)),
            decreasedValue: widget.format(stepped(-1)),
            onIncrease: enabled
                ? () {
                    _set(i, stepped(1));
                    _commit();
                  }
                : null,
            onDecrease: enabled
                ? () {
                    _set(i, stepped(-1));
                    _commit();
                  }
                : null,
            child: Focus(
              focusNode: _node(i),
              autofocus: widget.autofocus && i == 0,
              canRequestFocus: enabled,
              skipTraversal: !enabled,
              onKeyEvent: (_, e) => _onKey(i, e),
              onFocusChange: (f) => setState(() => _focused[i] = f),
              child: OrvainFocusRing(
                visible: focused,
                color: c.focusRing,
                radius: _hit / 2,
                offset: 0,
                child: AnimatedContainer(
                  duration: dur,
                  curve: OrvainMotion.standard,
                  width: _hit,
                  height: _hit,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    border:
                        Border.all(color: ring, width: OrvainBorderWidth.lg),
                  ),
                  alignment: Alignment.center,
                  child: Container(
                    width: 16,
                    height: 16,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: c.surfaceLight,
                      border: Border.all(color: rim),
                    ),
                    alignment: Alignment.center,
                    child: Container(
                      width: 6,
                      height: 6,
                      decoration:
                          BoxDecoration(shape: BoxShape.circle, color: dot),
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
      }

      Widget bubble(double x, String text) => Positioned(
            left: x,
            bottom: _row + 7,
            child: FractionalTranslation(
              translation: const Offset(-0.5, 0),
              child: IgnorePointer(
                child: ExcludeSemantics(
                  child: AnimatedOpacity(
                    opacity: bubbleOn ? 1 : 0,
                    duration: dur,
                    curve: OrvainMotion.standard,
                    child: _Bubble(text: text),
                  ),
                ),
              ),
            ),
          );

      // Which thumb shows the bubble: the active / focused one, else the
      // upper one.
      final bubbleThumb =
          _active ?? (_focused[0] && _isRange ? 0 : (_isRange ? 1 : 0));

      return MouseRegion(
        cursor: enabled ? SystemMouseCursors.click : SystemMouseCursors.basic,
        onEnter: enabled ? (_) => setState(() => _hovered = true) : null,
        onExit: (_) => setState(() => _hovered = false),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          excludeFromSemantics: true,
          onTapDown: enabled
              ? (d) {
                  _press(d.localPosition.dx, width);
                }
              : null,
          onTapUp: enabled
              ? (_) {
                  setState(() => _active = null);
                  _commit();
                }
              : null,
          onTapCancel: enabled ? () => setState(() => _active = null) : null,
          onHorizontalDragStart:
              enabled ? (d) => _press(d.localPosition.dx, width) : null,
          onHorizontalDragUpdate: enabled
              ? (d) {
                  final i = _active;
                  if (i != null) _set(i, _valueAt(d.localPosition.dx, width));
                }
              : null,
          onHorizontalDragEnd: enabled
              ? (_) {
                  setState(() => _active = null);
                  _commit();
                }
              : null,
          onHorizontalDragCancel:
              enabled ? () => setState(() => _active = null) : null,
          child: SizedBox(
            height: _row,
            width: width,
            child: Stack(
              clipBehavior: Clip.none,
              children: [
                if (!enabled)
                  Positioned.fill(
                    child: ColoredBox(color: c.surfaceDisabled),
                  ),
                Positioned(
                  left: 0,
                  right: 0,
                  top: (_row - _rail) / 2,
                  height: _rail,
                  child: DecoratedBox(
                    decoration: ShapeDecoration(
                      shape: const StadiumBorder(),
                      color: c.surfaceSubtle,
                    ),
                  ),
                ),
                Positioned(
                  left: loX,
                  width: (hiX - loX).clamp(0.0, width),
                  top: (_row - _rail) / 2,
                  height: _rail,
                  child: DecoratedBox(
                    decoration: ShapeDecoration(
                      shape: const StadiumBorder(),
                      color: enabled ? c.brandSurfaceBase : c.surfaceSoft,
                    ),
                  ),
                ),
                if (_isRange) thumb(0, loX),
                thumb(_isRange ? 1 : 0, hiX),
                if (widget.tooltip)
                  bubble(
                    bubbleThumb == 0 && _isRange ? loX : hiX,
                    widget.format(values[bubbleThumb]),
                  ),
              ],
            ),
          ),
        ),
      );
    });

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OrvainSpacing.space1,
      children: [
        if (header != null) header,
        // Room for the 24px hit box, which overhangs the 16px row.
        Padding(
          padding: const EdgeInsets.symmetric(vertical: (_hit - _row) / 2),
          child: track,
        ),
      ],
    );
  }
}

/// The value bubble: an inverse chip with a small tail under it.
class _Bubble extends StatelessWidget {
  const _Bubble({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          padding: const EdgeInsets.symmetric(
            horizontal: OrvainSpacing.space1p5,
            vertical: OrvainSpacing.space0p5,
          ),
          decoration: BoxDecoration(
            color: c.surfaceInverse,
            borderRadius: BorderRadius.circular(OrvainRadius.sm),
            border: Border.all(color: c.borderStrong),
            boxShadow: theme.shadows.soft,
          ),
          child: Text(
            text,
            maxLines: 1,
            style: theme.text.labelSmMedium.copyWith(color: c.contentOnSolid),
          ),
        ),
        CustomPaint(
          size: const Size(12, 5),
          painter: _TailPainter(c.surfaceInverse),
        ),
      ],
    );
  }
}

class _TailPainter extends CustomPainter {
  _TailPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final path = Path()
      ..moveTo(0, 0)
      ..lineTo(w, 0)
      ..lineTo(w / 2 + 1.2, h - 1)
      ..quadraticBezierTo(w / 2, h, w / 2 - 1.2, h - 1)
      ..close();
    canvas.drawPath(path, Paint()..color = color);
  }

  @override
  bool shouldRepaint(_TailPainter old) => old.color != color;
}
