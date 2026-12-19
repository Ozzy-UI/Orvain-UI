import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../components/card.dart';
import '../components/link.dart';
import '../components/segmented_control.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'data_parts.dart';

const _months = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', //
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/// One option of the period control of an [OrvainAreaTrendBlock]: a year of
/// monthly earnings, the actual months first, then the forecast.
@immutable
class OrvainAreaTrendPeriod {
  /// Creates a period.
  const OrvainAreaTrendPeriod({
    required this.id,
    required this.label,
    required this.year,
    required this.values,
    required this.actual,
    required this.previous,
    required this.against,
  });

  /// A stable id.
  final String id;

  /// What the period control shows ("2026").
  final String label;

  /// The year.
  final int year;

  /// Earnings per month in thousands, January first (12 values).
  final List<double> values;

  /// How many of [values] are actual; the rest are forecast.
  final int actual;

  /// The actual total to compare with, in thousands.
  final double previous;

  /// What [previous] covers ("Jan–Oct 2025").
  final String against;
}

/// A running level over a year, with what is forecast set apart from what is
/// earned: a hatched area up to the last actual month and a lighter, dotted
/// forecast after it.
///
/// The header has the title and a period control; under it the key figure,
/// its change and three facts; then the chart, a legend and a footer with
/// when it was updated and a link.
///
/// ```dart
/// OrvainAreaTrendBlock(onLinkPressed: () => openEarnings())
/// ```
class OrvainAreaTrendBlock extends StatefulWidget {
  /// Creates the block. With no arguments it shows the demo earnings.
  const OrvainAreaTrendBlock({
    super.key,
    this.title = 'Earnings',
    this.periods = demoPeriods,
    this.defaultPeriod,
    this.updated = 'Updated 1 h ago',
    this.linkLabel = 'View earnings',
    this.onPeriodChange,
    this.onLinkPressed,
    this.state,
    this.stateTitle,
    this.stateDescription,
    this.stateActionLabel,
    this.onStateAction,
  });

  /// The card's title.
  final String title;

  /// One entry per option of the period control.
  final List<OrvainAreaTrendPeriod> periods;

  /// The id shown first. Defaults to the last period.
  final String? defaultPeriod;

  /// The footer's note.
  final String updated;

  /// The footer link's label.
  final String linkLabel;

  /// Called when the period changes.
  final ValueChanged<String>? onPeriodChange;

  /// Called by the footer link.
  final VoidCallback? onLinkPressed;

  /// Swaps the body for a loading, empty or error state.
  final OrvainDataBlockState? state;

  /// What the empty or error state says.
  final String? stateTitle;

  /// A second line under the state message.
  final String? stateDescription;

  /// The state's pill label ("Retry").
  final String? stateActionLabel;

  /// Called by the state's pill.
  final VoidCallback? onStateAction;

  /// The demo: 2025 in full and 2026 to October.
  static const List<OrvainAreaTrendPeriod> demoPeriods = [
    OrvainAreaTrendPeriod(
      id: '2025',
      label: '2025',
      year: 2025,
      values: [
        11.8, 12.4, 13.9, 13.1, 15.2, 16.0, //
        15.4, 17.6, 18.3, 19.1, 20.4, 21.9,
      ],
      actual: 12,
      previous: 160.3,
      against: '2024',
    ),
    OrvainAreaTrendPeriod(
      id: '2026',
      label: '2026',
      year: 2026,
      values: [
        14.2, 15.8, 17.1, 16.4, 19.2, 20.6, //
        19.8, 22.4, 23.1, 24.9, 25.6, 27.2,
      ],
      actual: 10,
      previous: 152.8,
      against: 'Jan–Oct 2025',
    ),
  ];

  @override
  State<OrvainAreaTrendBlock> createState() => _OrvainAreaTrendBlockState();
}

String _k(double v) => '\$${v.toStringAsFixed(1)}k';

class _OrvainAreaTrendBlockState extends State<OrvainAreaTrendBlock> {
  late String _period = widget.defaultPeriod ??
      (widget.periods.isEmpty ? '' : widget.periods.last.id);

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 520;
      final header = Row(children: [
        Container(
          width: 32,
          height: 32,
          decoration: BoxDecoration(
            color: c.brandSurfaceTint,
            borderRadius: BorderRadius.circular(OrvainRadius.md),
          ),
          child: CustomPaint(painter: _ChartIconPainter(c.brandContentDefault)),
        ),
        const SizedBox(width: OrvainSpacing.space3),
        Expanded(
          child: Text(widget.title,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: theme.text.labelLMedium
                  .copyWith(color: c.contentPrimary, fontSize: 18)),
        ),
        if (widget.periods.length > 1 && widget.state == null)
          Semantics(
            label: widget.title,
            container: true,
            child: OrvainSegmentedControl<String>(
              size: OrvainSegmentedSize.sm,
              value: _period,
              segments: [
                for (final p in widget.periods)
                  OrvainSegment(value: p.id, label: p.label),
              ],
              onChanged: (id) {
                setState(() => _period = id);
                widget.onPeriodChange?.call(id);
              },
            ),
          ),
      ]);
      final body = widget.state != null || widget.periods.isEmpty
          ? OrvainDataStateView(
              state: widget.state ?? OrvainDataBlockState.empty,
              title: widget.stateTitle,
              description: widget.stateDescription,
              actionLabel: widget.stateActionLabel,
              onAction: widget.onStateAction,
              height: 360,
            )
          : _body(context, narrow);
      return OrvainCard(
        variant: OrvainCardVariant.bordered,
        radius: OrvainRadius.xxl,
        padding: EdgeInsets.all(narrow ? OrvainSpacing.space5 : 28),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            header,
            const SizedBox(height: OrvainSpacing.space5),
            body,
            const SizedBox(height: OrvainSpacing.space5),
            Container(height: 1, color: c.borderMuted),
            const SizedBox(height: OrvainSpacing.space4),
            Row(children: [
              Expanded(
                child: Text(widget.updated,
                    style: theme.text.bodySm.copyWith(color: c.contentMuted)),
              ),
              OrvainLink(
                label: widget.linkLabel,
                onPressed: widget.onLinkPressed ?? () {},
                trailingIcon: OrvainLinkIcon.arrow,
                underline: OrvainLinkUnderline.hover,
              ),
            ]),
          ],
        ),
      );
    });
  }

  Widget _body(BuildContext context, bool narrow) {
    final theme = context.orvain;
    final c = theme.colors;
    final p = widget.periods
        .firstWhere((e) => e.id == _period, orElse: () => widget.periods.last);
    final actual = p.values.take(p.actual).toList();
    final earned = actual.fold<double>(0, (a, b) => a + b);
    final total = p.values.fold<double>(0, (a, b) => a + b);
    final rest = total - earned;
    final change = (earned - p.previous) / p.previous * 100;
    final best = actual.indexOf(actual.reduce(math.max));
    final partial = p.actual < 12;
    final range = partial
        ? '${_months[0]}–${_months[p.actual - 1]} ${p.year}'
        : 'Full year ${p.year}';
    final forecastLabel =
        partial ? 'Forecast, ${_months[p.actual]}–${_months[11]}' : '';
    final up = change >= 0;

    final keyFigure = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Semantics(
          label: _k(earned),
          excludeSemantics: true,
          child: Text.rich(TextSpan(children: [
            TextSpan(
                text: r'$',
                style: theme.text.h4.copyWith(
                    color: c.contentSecondary, fontWeight: FontWeight.w400)),
            TextSpan(
              text: earned.toStringAsFixed(1),
              style: theme.text.display.copyWith(
                color: c.contentPrimary,
                fontSize: narrow ? 44 : 56,
                fontWeight: FontWeight.w500,
              ),
            ),
            TextSpan(
                text: 'k',
                style: theme.text.h4.copyWith(
                    color: c.contentSecondary, fontWeight: FontWeight.w400)),
          ])),
        ),
        const SizedBox(height: OrvainSpacing.space3),
        Wrap(
          spacing: OrvainSpacing.space3,
          runSpacing: OrvainSpacing.space1,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            OrvainDataChangeBadge(
              label: '${up ? '+' : '−'}${change.abs().toStringAsFixed(1)}%',
              up: up,
            ),
            Text('vs ${p.against}',
                style: theme.text.bodySm.copyWith(color: c.contentMuted)),
          ],
        ),
      ],
    );
    final facts = <(String, String)>[
      ('Period', range),
      ('Best month', '${_months[best]}, ${_k(actual[best])}'),
      partial
          ? ('Forecast for the year', _k(total))
          : ('Monthly average', _k(total / 12)),
    ];
    final factList = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        for (final f in facts)
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Row(children: [
              Expanded(
                child: Text(f.$1,
                    style:
                        theme.text.bodySm.copyWith(color: c.contentSecondary)),
              ),
              const SizedBox(width: OrvainSpacing.space3),
              Text(f.$2,
                  style: theme.text.labelMdMedium
                      .copyWith(color: c.contentPrimary)),
            ]),
          ),
      ],
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      children: [
        if (narrow) ...[
          keyFigure,
          const SizedBox(height: OrvainSpacing.space4),
          factList,
        ] else
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(child: keyFigure),
              const SizedBox(width: OrvainSpacing.space6),
              SizedBox(width: 320, child: factList),
            ],
          ),
        const SizedBox(height: OrvainSpacing.space6),
        Semantics(
          label:
              'Earnings per month in ${p.year}: ${_k(p.values.first)} in January to ${_k(actual.last)} in ${_months[p.actual - 1]}'
              '${partial ? ', forecast to reach ${_k(p.values.last)} in December' : ''}.',
          excludeSemantics: true,
          child: SizedBox(
            height: narrow ? 220 : 280,
            child: CustomPaint(
              size: Size.infinite,
              painter: _AreaPainter(
                values: p.values,
                actual: p.actual,
                line: c.brandSurfaceBase,
                tint: c.brandSurfaceTint,
                grid: c.borderMuted,
                faint: c.contentMuted,
                ink: c.contentPrimary,
                text: theme.text.bodySm,
                bold: theme.text.labelSmSemiBold,
              ),
            ),
          ),
        ),
        const SizedBox(height: OrvainSpacing.space4),
        Wrap(
          spacing: OrvainSpacing.space8,
          runSpacing: OrvainSpacing.space2,
          children: [
            _LegendItem(
              label: 'Earned',
              value: _k(earned),
              dashed: false,
              wide: !narrow,
            ),
            if (partial)
              _LegendItem(
                label: forecastLabel,
                value: _k(rest),
                dashed: true,
                wide: !narrow,
              ),
          ],
        ),
      ],
    );
  }
}

class _LegendItem extends StatelessWidget {
  const _LegendItem({
    required this.label,
    required this.value,
    required this.dashed,
    required this.wide,
  });

  final String label, value;
  final bool dashed, wide;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: 18,
          height: 12,
          child: CustomPaint(
              painter: _SwatchPainter(c.brandSurfaceBase, dashed: dashed)),
        ),
        const SizedBox(width: OrvainSpacing.space2),
        Flexible(
          child: Text(label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: theme.text.bodySm.copyWith(color: c.contentSecondary)),
        ),
        SizedBox(width: wide ? OrvainSpacing.space12 : OrvainSpacing.space3),
        Text(value,
            style:
                theme.text.labelSmSemiBold.copyWith(color: c.contentPrimary)),
      ],
    );
  }
}

class _SwatchPainter extends CustomPainter {
  _SwatchPainter(this.color, {required this.dashed});

  final Color color;
  final bool dashed;

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = color
      ..strokeWidth = 2
      ..strokeCap = StrokeCap.round;
    if (dashed) {
      for (var x = 2.0; x < size.width; x += 5) {
        canvas.drawCircle(Offset(x, size.height / 2), 1.3, p);
      }
    } else {
      canvas.drawLine(Offset(1, size.height - 1), Offset(7, 1), p);
      canvas.drawLine(Offset(7, size.height - 1), Offset(13, 1), p);
    }
  }

  @override
  bool shouldRepaint(_SwatchPainter old) =>
      old.color != color || old.dashed != dashed;
}

class _AreaPainter extends CustomPainter {
  _AreaPainter({
    required this.values,
    required this.actual,
    required this.line,
    required this.tint,
    required this.grid,
    required this.faint,
    required this.ink,
    required this.text,
    required this.bold,
  });

  final List<double> values;
  final int actual;
  final Color line, tint, grid, faint, ink;
  final TextStyle text, bold;

  TextPainter _label(String s, TextStyle style) => TextPainter(
      text: TextSpan(text: s, style: style), textDirection: TextDirection.ltr)
    ..layout();

  @override
  void paint(Canvas canvas, Size size) {
    if (values.isEmpty) return;
    final top = math.max(30.0, (values.reduce(math.max) / 10).ceil() * 10.0);
    final ticks = [for (var v = 0.0; v <= top; v += 10) v];
    final small = text.copyWith(color: faint);
    const axisW = 52.0;
    const bottomH = 28.0;
    const topH = 26.0;
    final plot =
        Rect.fromLTRB(axisW, topH, size.width - 6, size.height - bottomH);
    double y(double v) => plot.bottom - plot.height * v / top;
    final n = values.length;
    double x(int i) => plot.left + plot.width * i / (n - 1);

    for (final t in ticks) {
      final yy = y(t);
      canvas.drawLine(
          Offset(plot.left, yy), Offset(plot.right, yy), Paint()..color = grid);
      final tp = _label('\$${t.toInt()}${t == 0 ? '' : 'k'}', small);
      tp.paint(canvas, Offset(axisW - tp.width - 12, yy - tp.height / 2));
    }

    Path curve(int from, int to) {
      final path = Path()..moveTo(x(from), y(values[from]));
      for (var i = from + 1; i <= to; i++) {
        final mx = (x(i - 1) + x(i)) / 2;
        path.cubicTo(
            mx, y(values[i - 1]), mx, y(values[i]), x(i), y(values[i]));
      }
      return path;
    }

    Path area(int from, int to) => curve(from, to)
      ..lineTo(x(to), plot.bottom)
      ..lineTo(x(from), plot.bottom)
      ..close();

    final last = math.min(actual, n) - 1;
    final hatch = Paint()
      ..color = line
      ..strokeWidth = 1.4;
    if (last >= 1) orvainHatch(canvas, area(0, last), hatch, gap: 7);
    final stroke = Paint()
      ..color = line
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.4
      ..strokeCap = StrokeCap.round;
    if (last >= 1) canvas.drawPath(curve(0, last), stroke);

    if (last < n - 1 && last >= 0) {
      final f = area(last, n - 1);
      canvas.drawPath(f, Paint()..color = tint);
      orvainHatch(
          canvas,
          f,
          Paint()
            ..color = line.withValues(alpha: 0.35)
            ..strokeWidth = 1,
          gap: 9);
      final metric = curve(last, n - 1).computeMetrics();
      final dot = Paint()..color = line;
      for (final m in metric) {
        for (var d = 0.0; d < m.length; d += 6) {
          final t = m.getTangentForOffset(d);
          if (t != null) canvas.drawCircle(t.position, 1.5, dot);
        }
      }
      // the divider and its label
      final dx = x(last);
      for (var yy = plot.top - 18; yy < plot.bottom; yy += 4) {
        canvas.drawLine(
            Offset(dx, yy), Offset(dx, yy + 2), Paint()..color = faint);
      }
      final fl = _label('Forecast', small);
      fl.paint(canvas, Offset(dx + 8, plot.top - 26));
    }
    if (last >= 0) {
      final p = Offset(x(last), y(values[last]));
      canvas.drawCircle(p, 4, Paint()..color = line);
      final tl = _label(_k(values[last]), bold.copyWith(color: ink));
      tl.paint(canvas, Offset(p.dx - tl.width - 10, p.dy - tl.height - 8));
    }

    final every = size.width < 420 ? 2 : 1;
    for (var i = 0; i < n; i++) {
      if (i % every != 0 && i != last) continue;
      final tp = _label(
          _months[i % 12], i == last ? bold.copyWith(color: ink) : small);
      final cx = (x(i) - tp.width / 2).clamp(0.0, size.width - tp.width);
      tp.paint(canvas, Offset(cx, plot.bottom + 8));
    }
  }

  @override
  bool shouldRepaint(_AreaPainter old) =>
      old.values != values ||
      old.actual != actual ||
      old.line != line ||
      old.tint != tint ||
      old.grid != grid ||
      old.faint != faint ||
      old.ink != ink;
}

class _ChartIconPainter extends CustomPainter {
  _ChartIconPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 32;
    canvas.scale(k);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.drawRRect(
        RRect.fromRectAndRadius(
            const Rect.fromLTWH(8, 8, 16, 16), const Radius.circular(3)),
        p);
    canvas.drawLine(const Offset(12, 20), const Offset(12, 17), p);
    canvas.drawLine(const Offset(16, 20), const Offset(16, 15), p);
    canvas.drawLine(const Offset(20, 20), const Offset(20, 13), p);
    canvas.drawPath(
        Path()
          ..moveTo(11.5, 14)
          ..lineTo(15, 11.5)
          ..lineTo(20.5, 11),
        p);
  }

  @override
  bool shouldRepaint(_ChartIconPainter old) => old.color != color;
}
