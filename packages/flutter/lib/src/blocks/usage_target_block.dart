import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../components/badge.dart';
import '../components/button.dart';
import '../components/card.dart';
import '../components/icons.dart';
import '../components/segmented_control.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'data_parts.dart';

/// How an [OrvainUsageMeter] writes its figures.
enum OrvainUsageFormat {
  /// As they are ("38").
  plain,

  /// In thousands ("61k").
  thousands,

  /// With grouped digits ("61,000").
  grouped,
}

/// One meter of an [OrvainUsageTargetBlock]: what is used of a total, and a
/// target you can move.
@immutable
class OrvainUsageMeter {
  /// Creates a meter.
  const OrvainUsageMeter({
    required this.key,
    required this.title,
    required this.used,
    required this.total,
    required this.goal,
    required this.step,
    required this.prev,
    required this.unit,
    this.shortUnit = '',
    this.format = OrvainUsageFormat.plain,
  });

  /// A stable id.
  final String key;

  /// The meter's name ("Seats").
  final String title;

  /// How much is used.
  final num used;

  /// The plan's total.
  final num total;

  /// The target at first.
  final num goal;

  /// The step the target moves by.
  final num step;

  /// Used at the same point last period (for the change line).
  final num prev;

  /// After the figure (" seats").
  final String unit;

  /// After a short figure (" GB"); empty for seats and calls.
  final String shortUnit;

  /// How figures are written.
  final OrvainUsageFormat format;

  /// [v] written the way this meter writes figures.
  String figure(num v) => switch (format) {
        OrvainUsageFormat.thousands => '${_trim(v / 1000)}k',
        OrvainUsageFormat.grouped => orvainGroupDigits(v),
        OrvainUsageFormat.plain => _trim(v),
      };

  /// [v] with the short unit ("400 GB").
  String short(num v) => '${figure(v)}$shortUnit';

  static String _trim(num v) =>
      v == v.roundToDouble() ? v.round().toString() : v.toStringAsFixed(1);
}

/// Usage against a target: a switch between meters, the figure against the
/// total, one bar with a target line and its tag, a status (under, on or over
/// target), the change against last month and an Edit target stepper whose
/// buttons repeat while held.
///
/// ```dart
/// OrvainUsageTargetBlock(
///   onTargetChange: (key, goal) => save(key, goal),
/// )
/// ```
class OrvainUsageTargetBlock extends StatefulWidget {
  /// Creates the block. With no arguments it shows the demo team plan.
  const OrvainUsageTargetBlock({
    super.key,
    this.meters = demoMeters,
    this.title = 'Plan usage',
    this.meta = 'Team plan · renews 1 December',
    this.onTargetChange,
    this.onMeterChange,
    this.state,
    this.onRetry,
  });

  /// The meters the switch offers.
  final List<OrvainUsageMeter> meters;

  /// The card's title.
  final String title;

  /// The line under the title.
  final String meta;

  /// A target moved.
  final void Function(String key, num goal)? onTargetChange;

  /// Another meter was picked.
  final ValueChanged<String>? onMeterChange;

  /// Shows a loading, empty or error state in place of the figure and bar.
  final OrvainDataBlockState? state;

  /// Retry was pressed in the error state.
  final VoidCallback? onRetry;

  /// The demo: seats, storage and API calls.
  static const List<OrvainUsageMeter> demoMeters = [
    OrvainUsageMeter(
      key: 'seats',
      title: 'Seats',
      used: 38,
      total: 50,
      goal: 45,
      step: 1,
      prev: 35,
      unit: ' seats',
    ),
    OrvainUsageMeter(
      key: 'storage',
      title: 'Storage',
      used: 412,
      total: 500,
      goal: 400,
      step: 10,
      prev: 378,
      unit: ' GB',
      shortUnit: ' GB',
    ),
    OrvainUsageMeter(
      key: 'calls',
      title: 'API calls',
      used: 61000,
      total: 100000,
      goal: 80000,
      step: 1000,
      prev: 56000,
      unit: ' calls',
      format: OrvainUsageFormat.thousands,
    ),
  ];

  @override
  State<OrvainUsageTargetBlock> createState() => _OrvainUsageTargetBlockState();
}

class _OrvainUsageTargetBlockState extends State<OrvainUsageTargetBlock> {
  late String _key = widget.meters.isEmpty ? '' : widget.meters.first.key;
  late final Map<String, num> _goals = {
    for (final m in widget.meters) m.key: m.goal,
  };
  bool _editing = false;
  Timer? _repeat;
  final _raiseFocus = FocusNode(debugLabel: 'raise target');
  final _editFocus = FocusNode(debugLabel: 'edit target');

  @override
  void dispose() {
    _repeat?.cancel();
    _raiseFocus.dispose();
    _editFocus.dispose();
    super.dispose();
  }

  OrvainUsageMeter get _meter => widget.meters
      .firstWhere((m) => m.key == _key, orElse: () => widget.meters.first);

  void _step(int direction) {
    final m = _meter;
    final goal = _goals[m.key] ?? m.goal;
    final next = (goal + direction * m.step).clamp(m.step, m.total);
    if (next == goal) return;
    setState(() => _goals[m.key] = next);
    widget.onTargetChange?.call(m.key, next);
  }

  void _hold(int direction) {
    _repeat?.cancel();
    _repeat = Timer.periodic(
        const Duration(milliseconds: 90), (_) => _step(direction));
  }

  void _release() {
    _repeat?.cancel();
    _repeat = null;
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 480;
      final head = <Widget>[
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.title,
                style: theme.text.h5.copyWith(
                    color: c.contentPrimary, fontWeight: FontWeight.w500)),
            const SizedBox(height: 2),
            Text(widget.meta,
                style: theme.text.bodySm.copyWith(color: c.contentSecondary)),
          ],
        ),
        if (widget.meters.length > 1)
          Semantics(
            label: 'Meter',
            container: true,
            child: OrvainSegmentedControl<String>(
              size: OrvainSegmentedSize.sm,
              value: _key,
              segments: [
                for (final m in widget.meters)
                  OrvainSegment(value: m.key, label: m.title),
              ],
              onChanged: (k) {
                setState(() {
                  _key = k;
                  _editing = false;
                });
                widget.onMeterChange?.call(k);
              },
            ),
          ),
      ];
      return OrvainCard(
        variant: OrvainCardVariant.elevated,
        radius: OrvainRadius.xxl,
        padding: EdgeInsets.all(
            narrow ? OrvainSpacing.space5 : OrvainSpacing.space8),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (narrow)
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  head.first,
                  if (head.length > 1) ...[
                    const SizedBox(height: OrvainSpacing.space3),
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: head.last,
                    ),
                  ],
                ],
              )
            else
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(child: head.first),
                  if (head.length > 1) head.last,
                ],
              ),
            const SizedBox(height: OrvainSpacing.space6),
            if (widget.state != null || widget.meters.isEmpty)
              OrvainDataStateView(
                state: widget.state ?? OrvainDataBlockState.empty,
                title: widget.state == OrvainDataBlockState.error
                    ? null
                    : 'Nothing to show yet',
                onAction: widget.onRetry,
                height: 220,
              )
            else
              _body(context, narrow),
          ],
        ),
      );
    });
  }

  Widget _body(BuildContext context, bool narrow) {
    final theme = context.orvain;
    final c = theme.colors;
    final m = _meter;
    final goal = _goals[m.key] ?? m.goal;
    final over = m.used > goal;
    final status = over
        ? '${m.short(m.used - goal)} over target'
        : m.used == goal
            ? 'On target'
            : '${m.short(goal - m.used)} under target';
    final change = ((m.used - m.prev) / m.prev * 100).round();
    final valueText =
        '${m.figure(m.used)}${m.unit} of ${m.figure(m.total)}, target ${m.figure(goal)}, $status';

    final figure = Text.rich(
      TextSpan(children: [
        TextSpan(
          text: m.figure(m.used),
          style: theme.text.display.copyWith(
            color: c.contentPrimary,
            fontSize: narrow ? 44 : 56,
            fontWeight: FontWeight.w500,
          ),
        ),
        TextSpan(
          text: '  of ${m.figure(m.total)}${m.unit}',
          style: theme.text.bodyL.copyWith(color: c.contentSecondary),
        ),
      ]),
    );
    final pill = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox.square(
          dimension: 16,
          child: CustomPaint(
            painter: _TargetGlyphPainter(
                over ? c.warningContentDefault : c.contentSecondary),
          ),
        ),
        const SizedBox(width: OrvainSpacing.space1),
        Text(status,
            style: theme.text.labelSmMedium.copyWith(
                color: over ? c.warningContentDefault : c.contentSecondary)),
      ],
    );

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Semantics(
          label: valueText,
          excludeSemantics: true,
          liveRegion: true,
          child: narrow
              ? Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [figure, const SizedBox(height: 6), pill],
                )
              : Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Expanded(child: figure),
                    Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: pill),
                  ],
                ),
        ),
        const SizedBox(height: OrvainSpacing.space8),
        ExcludeSemantics(
          child: LayoutBuilder(builder: (context, box) {
            final w = box.maxWidth;
            final tag = 'Target ${m.short(goal)}';
            final tagStyle =
                theme.text.labelSmSemiBold.copyWith(color: c.contentInverted);
            final tp = TextPainter(
              text: TextSpan(text: tag, style: tagStyle),
              textDirection: TextDirection.ltr,
            )..layout();
            final tagW = tp.width + 24;
            final at = (goal / m.total).clamp(0.0, 1.0) * w;
            final left =
                (at - tagW / 2).clamp(0.0, math.max(0.0, w - tagW)).toDouble();
            final scale = theme.text.bodySm.copyWith(color: c.contentSecondary);
            return SizedBox(
              height: 92,
              child: Stack(clipBehavior: Clip.none, children: [
                Positioned(
                  left: left,
                  top: 0,
                  child: Container(
                    height: 28,
                    width: tagW,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: c.surfaceInverse,
                      borderRadius: BorderRadius.circular(OrvainRadius.md),
                    ),
                    child: Text(tag, style: tagStyle, maxLines: 1),
                  ),
                ),
                Positioned(
                  left: 0,
                  right: 0,
                  top: 40,
                  height: 24,
                  child: CustomPaint(
                    painter: _UsageBarPainter(
                      used: (m.used / m.total).clamp(0.0, 1.0).toDouble(),
                      goal: (goal / m.total).clamp(0.0, 1.0).toDouble(),
                      fill: c.brandSurfaceBase,
                      over: c.warningSurfaceBase,
                      track: c.surfaceMutedStrong,
                      hatch: c.borderSoft,
                      mark: c.contentPrimary,
                    ),
                  ),
                ),
                Positioned(left: 0, top: 70, child: Text('0', style: scale)),
                Positioned(
                  left: 0,
                  right: 0,
                  top: 70,
                  child:
                      Center(child: Text(m.short(m.total / 2), style: scale)),
                ),
                Positioned(
                    right: 0,
                    top: 70,
                    child: Text(m.short(m.total), style: scale)),
              ]),
            );
          }),
        ),
        const SizedBox(height: OrvainSpacing.space5),
        Container(height: 1, color: c.borderMuted),
        const SizedBox(height: OrvainSpacing.space4),
        Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          runSpacing: OrvainSpacing.space3,
          spacing: OrvainSpacing.space3,
          children: [
            OrvainBadge(
              label:
                  '${change >= 0 ? 'Up' : 'Down'} ${change.abs()}% from last month',
              intent: OrvainBadgeIntent.neutral,
              size: OrvainBadgeSize.sm,
              icon: OrvainDataTrendGlyph(up: change >= 0),
            ),
            if (_editing)
              Semantics(
                container: true,
                label: 'Target',
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    _HoldIconButton(
                      label: 'Lower target',
                      glyph: const OrvainGlyphIcon(OrvainGlyph.minus),
                      onStep: () => _step(-1),
                      onHold: () => _hold(-1),
                      onRelease: _release,
                    ),
                    SizedBox(
                      width: 72,
                      child: Semantics(
                        liveRegion: true,
                        child: Text(m.short(goal),
                            textAlign: TextAlign.center,
                            style: theme.text.labelMdMedium
                                .copyWith(color: c.contentPrimary)),
                      ),
                    ),
                    _HoldIconButton(
                      label: 'Raise target',
                      glyph: const _PlusGlyph(),
                      focusNode: _raiseFocus,
                      onStep: () => _step(1),
                      onHold: () => _hold(1),
                      onRelease: _release,
                    ),
                    const SizedBox(width: OrvainSpacing.space2),
                    OrvainButton(
                      label: 'Done',
                      size: OrvainButtonSize.xs,
                      intent: OrvainButtonIntent.neutral,
                      pill: true,
                      onPressed: () {
                        setState(() => _editing = false);
                        WidgetsBinding.instance.addPostFrameCallback(
                            (_) => _editFocus.requestFocus());
                      },
                    ),
                  ],
                ),
              )
            else
              OrvainButton(
                label: 'Edit target',
                focusNode: _editFocus,
                size: OrvainButtonSize.xs,
                variant: OrvainButtonVariant.tertiary,
                intent: OrvainButtonIntent.neutral,
                pill: true,
                leading: const _PencilGlyph(),
                onPressed: () {
                  setState(() => _editing = true);
                  WidgetsBinding.instance
                      .addPostFrameCallback((_) => _raiseFocus.requestFocus());
                },
              ),
          ],
        ),
      ],
    );
  }
}

class _HoldIconButton extends StatelessWidget {
  const _HoldIconButton({
    required this.label,
    required this.glyph,
    required this.onStep,
    required this.onHold,
    required this.onRelease,
    this.focusNode,
  });

  final String label;
  final Widget glyph;
  final VoidCallback onStep;
  final VoidCallback onHold;
  final VoidCallback onRelease;
  final FocusNode? focusNode;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onLongPressStart: (_) => onHold(),
      onLongPressEnd: (_) => onRelease(),
      onLongPressCancel: onRelease,
      child: OrvainButton.icon(
        icon: glyph,
        semanticLabel: label,
        focusNode: focusNode,
        onPressed: onStep,
        variant: OrvainButtonVariant.soft,
        size: OrvainButtonSize.xs,
        pill: true,
      ),
    );
  }
}

class _UsageBarPainter extends CustomPainter {
  _UsageBarPainter({
    required this.used,
    required this.goal,
    required this.fill,
    required this.over,
    required this.track,
    required this.hatch,
    required this.mark,
  });

  final double used, goal;
  final Color fill, over, track, hatch, mark;

  @override
  void paint(Canvas canvas, Size size) {
    const h = 12.0;
    final top = (size.height - h) / 2;
    final r = const Radius.circular(h / 2);
    final whole =
        RRect.fromRectAndRadius(Rect.fromLTWH(0, top, size.width, h), r);
    canvas.drawRRect(whole, Paint()..color = track);
    orvainHatch(
      canvas,
      Path()..addRRect(whole),
      Paint()
        ..color = hatch
        ..strokeWidth = 1.5,
      gap: 5,
    );
    final isOver = used > goal;
    final base = (isOver ? goal : used) * size.width;
    if (base > 0) {
      canvas.drawRRect(
          RRect.fromRectAndRadius(Rect.fromLTWH(0, top, base, h), r),
          Paint()..color = fill);
    }
    if (isOver) {
      canvas.drawRRect(
          RRect.fromRectAndRadius(
              Rect.fromLTWH(
                  goal * size.width, top, (used - goal) * size.width, h),
              r),
          Paint()..color = over);
    }
    final x = goal * size.width;
    canvas.drawLine(
      Offset(x, 0),
      Offset(x, size.height),
      Paint()
        ..color = mark
        ..strokeWidth = 2,
    );
  }

  @override
  bool shouldRepaint(_UsageBarPainter old) =>
      old.used != used ||
      old.goal != goal ||
      old.fill != fill ||
      old.track != track ||
      old.mark != mark;
}

class _TargetGlyphPainter extends CustomPainter {
  _TargetGlyphPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4;
    canvas.drawCircle(c, size.width * 0.42, p);
    canvas.drawCircle(c, size.width * 0.22, p);
    canvas.drawCircle(c, 1.4, Paint()..color = color);
  }

  @override
  bool shouldRepaint(_TargetGlyphPainter old) => old.color != color;
}

class _PlusGlyph extends StatelessWidget {
  const _PlusGlyph();

  @override
  Widget build(BuildContext context) {
    final icon = IconTheme.of(context);
    final s = icon.size ?? 16;
    final color = icon.color ?? context.orvain.colors.contentPrimary;
    return SizedBox.square(
      dimension: s,
      child: CustomPaint(painter: _LinesPainter(color, plus: true)),
    );
  }
}

class _PencilGlyph extends StatelessWidget {
  const _PencilGlyph();

  @override
  Widget build(BuildContext context) {
    final icon = IconTheme.of(context);
    final s = icon.size ?? 16;
    final color = icon.color ?? context.orvain.colors.contentPrimary;
    return SizedBox.square(
      dimension: s,
      child: CustomPaint(painter: _LinesPainter(color, plus: false)),
    );
  }
}

class _LinesPainter extends CustomPainter {
  _LinesPainter(this.color, {required this.plus});

  final Color color;
  final bool plus;

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 16;
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5 * k
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    if (plus) {
      canvas.drawLine(Offset(3 * k, 8 * k), Offset(13 * k, 8 * k), p);
      canvas.drawLine(Offset(8 * k, 3 * k), Offset(8 * k, 13 * k), p);
    } else {
      canvas.drawPath(
        Path()
          ..moveTo(2.5 * k, 13.5 * k)
          ..lineTo(3 * k, 10.5 * k)
          ..lineTo(10.5 * k, 3 * k)
          ..lineTo(13 * k, 5.5 * k)
          ..lineTo(5.5 * k, 13 * k)
          ..close(),
        p,
      );
    }
  }

  @override
  bool shouldRepaint(_LinesPainter old) =>
      old.color != color || old.plus != plus;
}
