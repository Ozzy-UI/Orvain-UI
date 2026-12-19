import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../components/card.dart';
import '../components/segmented_control.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'data_parts.dart';

/// The small icon at the top of an [OrvainKpiFigure] tile.
enum OrvainKpiIcon {
  /// A dollar sign in a ring.
  revenue,

  /// Two people.
  users,

  /// Two arrows going round.
  churn,

  /// A clock.
  session,
}

/// What kind of small chart sits at the bottom of a KPI tile.
enum OrvainKpiChartKind {
  /// A row of thin bars; the last one is blue.
  ticks,

  /// A line with a dot on the latest point.
  line,

  /// A tick meter with a limit mark and its labels.
  meter,
}

/// The small chart of one KPI tile. Use [OrvainKpiChart.ticks],
/// [OrvainKpiChart.line] or [OrvainKpiChart.meter].
@immutable
class OrvainKpiChart {
  /// A row of thin bars, one per value.
  const OrvainKpiChart.ticks(this.values, {this.caption})
      : kind = OrvainKpiChartKind.ticks,
        value = 0,
        target = null,
        targetLabel = null,
        startLabel = '',
        endLabel = '';

  /// A line through [values].
  const OrvainKpiChart.line(this.values, {this.caption})
      : kind = OrvainKpiChartKind.line,
        value = 0,
        target = null,
        targetLabel = null,
        startLabel = '',
        endLabel = '';

  /// A tick meter filled to [value] (0 to 1), with a mark at [target].
  const OrvainKpiChart.meter({
    required this.value,
    this.target,
    this.targetLabel,
    this.startLabel = '',
    this.endLabel = '',
    this.caption,
  })  : kind = OrvainKpiChartKind.meter,
        values = const [];

  /// Which chart.
  final OrvainKpiChartKind kind;

  /// The series of a ticks or line chart.
  final List<double> values;

  /// How full a meter is, 0 to 1.
  final double value;

  /// Where the meter's limit mark sits, 0 to 1.
  final double? target;

  /// The limit mark's label ("limit 3%").
  final String? targetLabel;

  /// The label under the meter's start ("0%").
  final String startLabel;

  /// The label under the meter's end ("5%").
  final String endLabel;

  /// What the chart shows, for screen readers.
  final String? caption;
}

/// One headline number of an [OrvainKpiCardRowMetric].
@immutable
class OrvainKpiFigure {
  /// Creates a figure.
  const OrvainKpiFigure({
    required this.key,
    required this.title,
    required this.value,
    required this.change,
    required this.chart,
    this.unit,
    this.currency,
    this.changeLabel,
    this.invert = false,
    this.icon = OrvainKpiIcon.revenue,
  });

  /// A stable id.
  final String key;

  /// The figure's name ("Revenue").
  final String title;

  /// The number as written ("48.2", "2,524", "4m 08s").
  final String value;

  /// A small unit after the number ("k", "%").
  final String? unit;

  /// A small currency sign before the number ("\$").
  final String? currency;

  /// The change in percent (or points). Its sign sets the arrow.
  final double change;

  /// How the change reads. Defaults to "+12.4%".
  final String? changeLabel;

  /// A rise is bad news (churn): the pill turns red when it goes up.
  final bool invert;

  /// The tile's icon.
  final OrvainKpiIcon icon;

  /// The small chart.
  final OrvainKpiChart chart;
}

/// One option of the shared period control.
@immutable
class OrvainKpiPeriod {
  /// Creates a period.
  const OrvainKpiPeriod({
    required this.value,
    required this.label,
    required this.vs,
  });

  /// Its id ("30d").
  final String value;

  /// What the control shows ("30d").
  final String label;

  /// The words after each change ("vs previous 30 days").
  final String vs;
}

/// Four headline numbers over the same period, side by side; one period
/// control changes all four. Each tile has an icon, the number, its change
/// against the period before and a small chart.
///
/// Four across on wide screens, two on tablets, one under the other on a
/// phone. [state] swaps the row for one loading, empty or error card.
///
/// ```dart
/// OrvainKpiCardRowMetric(
///   onPeriodChange: (p) => reload(p),
/// )
/// ```
class OrvainKpiCardRowMetric extends StatefulWidget {
  /// Creates the row. With no arguments it shows the demo shop.
  const OrvainKpiCardRowMetric({
    super.key,
    this.label = 'Period',
    this.title = 'Key metrics',
    this.periods = defaultPeriods,
    this.defaultPeriod = '30d',
    this.onPeriodChange,
    this.figures = demoFigures,
    this.state,
    this.stateTitle,
    this.stateDescription,
    this.stateActionLabel,
    this.onStateAction,
  });

  /// Names the shared period control for screen readers.
  final String label;

  /// The title of the single card a [state] shows.
  final String title;

  /// The options of the period control.
  final List<OrvainKpiPeriod> periods;

  /// The period shown first.
  final String defaultPeriod;

  /// Called when the period changes.
  final ValueChanged<String>? onPeriodChange;

  /// The four figures for a period.
  final List<OrvainKpiFigure> Function(String period) figures;

  /// Shows a loading, empty or error card in place of the row.
  final OrvainDataBlockState? state;

  /// What the empty or error state says.
  final String? stateTitle;

  /// A second line under the state message.
  final String? stateDescription;

  /// The state's pill label ("Retry").
  final String? stateActionLabel;

  /// Called by the state's pill.
  final VoidCallback? onStateAction;

  /// 7, 30 and 90 days.
  static const List<OrvainKpiPeriod> defaultPeriods = [
    OrvainKpiPeriod(value: '7d', label: '7d', vs: 'vs previous 7 days'),
    OrvainKpiPeriod(value: '30d', label: '30d', vs: 'vs previous 30 days'),
    OrvainKpiPeriod(value: '90d', label: '90d', vs: 'vs previous 90 days'),
  ];

  /// The demo: a small shop's revenue, active users, churn and session
  /// length for '7d', '30d' or '90d'.
  static List<OrvainKpiFigure> demoFigures(String period) {
    final i = period == '7d'
        ? 0
        : period == '30d'
            ? 1
            : 2;
    final n = [7, 30, 45][i];
    List<double> series(int seed, double amp, double trend) {
      final r = orvainSeeded(seed);
      return List.generate(
        n,
        (k) =>
            1 + trend * k / n + amp * (math.sin(k / 2.3) * 0.5 + (r() - 0.5)),
      );
    }

    final r = orvainSeeded(41 + i);
    final sessions = List.generate(math.min(n, 30), (_) => 190 + r() * 130);
    final churn = [1.9, 2.1, 2.4][i];
    final churnChange = [-0.3, -0.4, 0.2][i];
    final seconds = [263, 248, 236][i];
    String pct(double v) =>
        '${v >= 0 ? '+' : '−'}${v.abs().toStringAsFixed(1)}%';
    return [
      OrvainKpiFigure(
        key: 'revenue',
        title: 'Revenue',
        icon: OrvainKpiIcon.revenue,
        value: ([11890, 48210, 139640][i] / 1000).toStringAsFixed(1),
        unit: 'k',
        currency: r'$',
        change: [4.2, 12.4, 9.1][i],
        changeLabel: pct([4.2, 12.4, 9.1][i]),
        chart: OrvainKpiChart.ticks(series(11 + i, 0.35, 0.25),
            caption: 'Daily revenue'),
      ),
      OrvainKpiFigure(
        key: 'users',
        title: 'Active users',
        icon: OrvainKpiIcon.users,
        value: orvainGroupDigits([1812, 2524, 4106][i]),
        change: [-2.0, -1.3, 6.5][i],
        changeLabel: pct([-2.0, -1.3, 6.5][i]),
        chart: OrvainKpiChart.line(series(21 + i, 0.18, -0.04),
            caption: 'Daily active users'),
      ),
      OrvainKpiFigure(
        key: 'churn',
        title: 'Churn',
        icon: OrvainKpiIcon.churn,
        value: churn.toStringAsFixed(1),
        unit: '%',
        change: churnChange,
        invert: true,
        changeLabel:
            '${churnChange > 0 ? '+' : '−'}${churnChange.abs().toStringAsFixed(1)} pt',
        chart: OrvainKpiChart.meter(
          value: churn / 5,
          target: 0.6,
          targetLabel: 'limit 3%',
          startLabel: '0%',
          endLabel: '5%',
          caption:
              'Churn ${churn.toStringAsFixed(1)}% against a 3% limit, on a 0 to 5% scale',
        ),
      ),
      OrvainKpiFigure(
        key: 'session',
        title: 'Avg. session',
        icon: OrvainKpiIcon.session,
        value:
            '${seconds ~/ 60}m ${(seconds % 60).toString().padLeft(2, '0')}s',
        change: [6.0, 1.5, -2.1][i],
        changeLabel: pct([6.0, 1.5, -2.1][i]),
        chart: OrvainKpiChart.ticks(sessions, caption: 'Average session'),
      ),
    ];
  }

  @override
  State<OrvainKpiCardRowMetric> createState() => _OrvainKpiCardRowMetricState();
}

class _OrvainKpiCardRowMetricState extends State<OrvainKpiCardRowMetric> {
  late String _period = widget.defaultPeriod;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    if (widget.state != null) {
      return OrvainCard(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(widget.title,
                style: theme.text.labelLMedium
                    .copyWith(color: theme.colors.contentPrimary)),
            OrvainDataStateView(
              state: widget.state!,
              title: widget.stateTitle,
              description: widget.stateDescription,
              actionLabel: widget.stateActionLabel,
              onAction: widget.onStateAction,
            ),
          ],
        ),
      );
    }
    final period = widget.periods.firstWhere((p) => p.value == _period,
        orElse: () => widget.periods.first);
    final figures = widget.figures(period.value);
    return LayoutBuilder(builder: (context, box) {
      final w = box.maxWidth;
      final cols = w >= 900
          ? 4
          : w >= 520
              ? 2
              : 1;
      const gap = OrvainSpacing.space4;
      final rows = <Widget>[];
      for (var start = 0; start < figures.length; start += cols) {
        final slice = figures.skip(start).take(cols).toList();
        rows.add(IntrinsicHeight(
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              for (var k = 0; k < cols; k++) ...[
                if (k > 0) const SizedBox(width: gap),
                Expanded(
                  child: k < slice.length
                      ? _KpiTile(
                          figure: slice[k],
                          vs: period.vs,
                          compact: w < 520,
                        )
                      : const SizedBox.shrink(),
                ),
              ],
            ],
          ),
        ));
      }
      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Align(
            alignment: AlignmentDirectional.centerEnd,
            child: Semantics(
              label: widget.label,
              container: true,
              child: OrvainSegmentedControl<String>(
                size: OrvainSegmentedSize.sm,
                value: period.value,
                segments: [
                  for (final p in widget.periods)
                    OrvainSegment(value: p.value, label: p.label),
                ],
                onChanged: (v) {
                  setState(() => _period = v);
                  widget.onPeriodChange?.call(v);
                },
              ),
            ),
          ),
          const SizedBox(height: OrvainSpacing.space4),
          for (var k = 0; k < rows.length; k++) ...[
            if (k > 0) const SizedBox(height: gap),
            rows[k],
          ],
        ],
      );
    });
  }
}

class _KpiTile extends StatelessWidget {
  const _KpiTile({
    required this.figure,
    required this.vs,
    required this.compact,
  });

  final OrvainKpiFigure figure;
  final String vs;
  final bool compact;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final up = figure.change >= 0;
    final big = theme.text.h3.copyWith(
      fontSize: compact ? 30 : 34,
      fontWeight: FontWeight.w500,
      color: c.contentPrimary,
      height: 1.1,
    );
    final small = theme.text.bodyL.copyWith(color: c.contentSecondary);
    return OrvainCard(
      padding: EdgeInsets.all(compact ? OrvainSpacing.space5 : 28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(children: [
            SizedBox.square(
              dimension: 24,
              child: CustomPaint(
                painter: _KpiIconPainter(figure.icon, c.brandContentDefault),
              ),
            ),
            const SizedBox(width: OrvainSpacing.space3),
            Expanded(
              child: Text(
                figure.title,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.text.labelLMedium
                    .copyWith(color: c.contentPrimary, fontSize: 18),
              ),
            ),
          ]),
          const SizedBox(height: OrvainSpacing.space5),
          Semantics(
            label:
                '${figure.title}: ${figure.currency ?? ''}${figure.value}${figure.unit ?? ''}',
            excludeSemantics: true,
            child: Text.rich(
              TextSpan(children: [
                if (figure.currency != null)
                  TextSpan(text: figure.currency, style: small),
                TextSpan(text: figure.value, style: big),
                if (figure.unit != null)
                  TextSpan(text: figure.unit, style: small),
              ]),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
          const SizedBox(height: OrvainSpacing.space4),
          Wrap(
            spacing: OrvainSpacing.space3,
            runSpacing: OrvainSpacing.space1,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              OrvainDataChangeBadge(
                label: figure.changeLabel ??
                    '${up ? '+' : '−'}${figure.change.abs().toStringAsFixed(1)}%',
                up: up,
                good: figure.invert ? !up : up,
              ),
              Text(vs,
                  style: theme.text.bodySm.copyWith(color: c.contentMuted)),
            ],
          ),
          const SizedBox(height: OrvainSpacing.space6),
          const Spacer(),
          Semantics(
            label: figure.chart.caption,
            excludeSemantics: true,
            child: _KpiChart(chart: figure.chart),
          ),
        ],
      ),
    );
  }
}

class _KpiChart extends StatelessWidget {
  const _KpiChart({required this.chart});

  final OrvainKpiChart chart;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    if (chart.kind == OrvainKpiChartKind.meter) {
      return SizedBox(
        height: 84,
        width: double.infinity,
        child: CustomPaint(
          painter: _MeterPainter(
            value: chart.value,
            target: chart.target,
            on: c.brandSurfaceBase,
            off: c.surfaceMutedStrong,
            mark: c.contentPrimary,
            label: theme.text.bodySm.copyWith(color: c.contentMuted),
            startLabel: chart.startLabel,
            targetLabel: chart.targetLabel,
            endLabel: chart.endLabel,
          ),
        ),
      );
    }
    return SizedBox(
      height: 84,
      width: double.infinity,
      child: CustomPaint(
        painter: chart.kind == OrvainKpiChartKind.ticks
            ? _TicksPainter(
                chart.values, c.surfacePlaceholder, c.brandSurfaceBase)
            : _LinePainter(chart.values, c.brandSurfaceBase),
      ),
    );
  }
}

class _TicksPainter extends CustomPainter {
  _TicksPainter(this.values, this.rest, this.last);

  final List<double> values;
  final Color rest, last;

  @override
  void paint(Canvas canvas, Size size) {
    if (values.isEmpty) return;
    final lo = values.reduce(math.min);
    final hi = values.reduce(math.max);
    final n = values.length;
    final step = size.width / n;
    final w = math.min(4.0, step * 0.45);
    for (var i = 0; i < n; i++) {
      final t = hi == lo ? 1.0 : (values[i] - lo) / (hi - lo);
      final h = size.height * (0.6 + 0.4 * t);
      final x = step * i + step / 2;
      final paint = Paint()
        ..color = i == n - 1 ? last : rest
        ..strokeWidth = w
        ..strokeCap = StrokeCap.round;
      canvas.drawLine(Offset(x, size.height - w / 2),
          Offset(x, size.height - h + w / 2), paint);
    }
  }

  @override
  bool shouldRepaint(_TicksPainter old) =>
      old.values != values || old.rest != rest || old.last != last;
}

class _LinePainter extends CustomPainter {
  _LinePainter(this.values, this.color);

  final List<double> values;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    if (values.length < 2) return;
    final lo = values.reduce(math.min);
    final hi = values.reduce(math.max);
    final pad = 8.0;
    Offset at(int i) {
      final t = hi == lo ? 0.5 : (values[i] - lo) / (hi - lo);
      return Offset(
        pad / 2 + (size.width - pad) * i / (values.length - 1),
        pad + (size.height - pad * 2) * (1 - t),
      );
    }

    final path = Path()..moveTo(at(0).dx, at(0).dy);
    for (var i = 1; i < values.length; i++) {
      final a = at(i - 1);
      final b = at(i);
      final mx = (a.dx + b.dx) / 2;
      path.cubicTo(mx, a.dy, mx, b.dy, b.dx, b.dy);
    }
    canvas.drawPath(
      path,
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..strokeJoin = StrokeJoin.round,
    );
    canvas.drawCircle(at(values.length - 1), 3, Paint()..color = color);
  }

  @override
  bool shouldRepaint(_LinePainter old) =>
      old.values != values || old.color != color;
}

class _MeterPainter extends CustomPainter {
  _MeterPainter({
    required this.value,
    required this.target,
    required this.on,
    required this.off,
    required this.mark,
    required this.label,
    required this.startLabel,
    required this.targetLabel,
    required this.endLabel,
  });

  final double value;
  final double? target;
  final Color on, off, mark;
  final TextStyle label;
  final String startLabel, endLabel;
  final String? targetLabel;

  TextPainter _text(String s) => TextPainter(
        text: TextSpan(text: s, style: label),
        textDirection: TextDirection.ltr,
      )..layout();

  @override
  void paint(Canvas canvas, Size full) {
    // ticks in the top 40, labels under them
    canvas.save();
    canvas.translate(0, 10);
    final size = Size(full.width, 40);
    _ticks(canvas, size);
    canvas.restore();
    const y = 58.0;
    final start = _text(startLabel);
    start.paint(canvas, const Offset(0, y));
    final end = _text(endLabel);
    end.paint(canvas, Offset(full.width - end.width, y));
    if (target != null && targetLabel != null) {
      final t = _text(targetLabel!);
      final x = (full.width * target!.clamp(0, 1) + 6)
          .clamp(start.width + 8,
              math.max(start.width + 8, full.width - end.width - t.width - 8))
          .toDouble();
      t.paint(canvas, Offset(x, y));
    }
  }

  void _ticks(Canvas canvas, Size size) {
    const n = 30;
    final step = size.width / n;
    final w = math.min(5.0, step * 0.55);
    final lit = (value.clamp(0, 1) * n).round();
    for (var i = 0; i < n; i++) {
      final x = step * i + step / 2;
      canvas.drawLine(
        Offset(x, w / 2),
        Offset(x, size.height - w / 2),
        Paint()
          ..color = i < lit ? on : off
          ..strokeWidth = w
          ..strokeCap = StrokeCap.round,
      );
    }
    if (target != null) {
      final x = size.width * target!.clamp(0, 1);
      canvas.drawLine(
        Offset(x, -4),
        Offset(x, size.height + 4),
        Paint()
          ..color = mark
          ..strokeWidth = 2,
      );
    }
  }

  @override
  bool shouldRepaint(_MeterPainter old) =>
      old.value != value ||
      old.target != target ||
      old.on != on ||
      old.off != off ||
      old.mark != mark ||
      old.label != label ||
      old.startLabel != startLabel ||
      old.targetLabel != targetLabel ||
      old.endLabel != endLabel;
}

class _KpiIconPainter extends CustomPainter {
  _KpiIconPainter(this.icon, this.color);

  final OrvainKpiIcon icon;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 24;
    canvas.scale(k);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.7
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (icon) {
      case OrvainKpiIcon.revenue:
        canvas.drawCircle(const Offset(12, 12), 9, p);
        final s = Path()
          ..moveTo(14.6, 9.2)
          ..cubicTo(14, 8.4, 13, 8, 12, 8)
          ..cubicTo(10.4, 8, 9.4, 8.9, 9.4, 10)
          ..cubicTo(9.4, 12.6, 14.8, 11.2, 14.8, 14)
          ..cubicTo(14.8, 15.2, 13.6, 16, 12, 16)
          ..cubicTo(10.8, 16, 9.8, 15.5, 9.2, 14.7);
        canvas.drawPath(s, p);
        canvas.drawLine(const Offset(12, 6.5), const Offset(12, 8), p);
        canvas.drawLine(const Offset(12, 16), const Offset(12, 17.5), p);
      case OrvainKpiIcon.users:
        canvas.drawCircle(const Offset(9, 8), 3.5, p);
        canvas.drawPath(
            Path()
              ..moveTo(3, 20)
              ..cubicTo(3, 16, 5.8, 14, 9, 14)
              ..cubicTo(12.2, 14, 15, 16, 15, 20),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(15, 4.6)
              ..cubicTo(17, 5, 18, 6.4, 18, 8)
              ..cubicTo(18, 9.6, 17, 11, 15, 11.4),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(17.5, 14.4)
              ..cubicTo(19.6, 15, 21, 17, 21, 20),
            p);
      case OrvainKpiIcon.churn:
        canvas.drawPath(
            Path()
              ..moveTo(4, 11)
              ..cubicTo(4, 8, 6, 6.5, 9, 6.5)
              ..lineTo(19, 6.5),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(16, 3.5)
              ..lineTo(19, 6.5)
              ..lineTo(16, 9.5),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(20, 13)
              ..cubicTo(20, 16, 18, 17.5, 15, 17.5)
              ..lineTo(5, 17.5),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(8, 14.5)
              ..lineTo(5, 17.5)
              ..lineTo(8, 20.5),
            p);
      case OrvainKpiIcon.session:
        canvas.drawCircle(const Offset(12, 12), 9, p);
        canvas.drawPath(
            Path()
              ..moveTo(12, 7)
              ..lineTo(12, 12)
              ..lineTo(15, 14),
            p);
    }
  }

  @override
  bool shouldRepaint(_KpiIconPainter old) =>
      old.icon != icon || old.color != color;
}
