import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../orvain_theme.dart';

/// The few glyphs the Orvain components draw themselves (a check, a close
/// cross, status marks), so the package needs no icon font. For a full icon
/// set, use the `orvain_icons` package.
enum OrvainGlyph {
  /// A check mark.
  check,

  /// A horizontal bar (indeterminate checkbox).
  minus,

  /// A close cross.
  close,

  /// An "i" in a circle.
  info,

  /// A check in a circle.
  success,

  /// An exclamation mark in a triangle.
  warning,

  /// An exclamation mark in a circle.
  error,
}

/// Draws an [OrvainGlyph] at [size] in [color], on a 20 × 20 grid. Without a
/// size or colour it takes the surrounding [IconTheme]'s, so it fits inside
/// buttons and badges.
class OrvainGlyphIcon extends StatelessWidget {
  /// Creates a glyph.
  const OrvainGlyphIcon(
    this.glyph, {
    super.key,
    this.size,
    this.color,
    this.strokeWidth,
    this.progress = 1,
  });

  /// Which glyph.
  final OrvainGlyph glyph;

  /// Width and height. Defaults to the icon theme size, or 20.
  final double? size;

  /// Line colour. Defaults to the icon theme colour.
  final Color? color;

  /// Line width on the 20 × 20 grid; defaults per glyph.
  final double? strokeWidth;

  /// How much of a check or minus is drawn, 0 to 1 (for the draw-in motion).
  final double progress;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    final color =
        this.color ?? icons.color ?? context.orvain.colors.contentPrimary;
    return SizedBox.square(
      dimension: size ?? icons.size ?? 20,
      child: CustomPaint(
          painter: _GlyphPainter(glyph, color, strokeWidth, progress)),
    );
  }
}

class _GlyphPainter extends CustomPainter {
  _GlyphPainter(this.glyph, this.color, this.strokeWidth, this.progress);

  final OrvainGlyph glyph;
  final Color color;
  final double? strokeWidth;
  final double progress;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final stroke = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..strokeWidth = strokeWidth ?? 1.6;
    final fill = Paint()..color = color;

    void partial(Path path) {
      if (progress >= 1) {
        canvas.drawPath(path, stroke);
        return;
      }
      for (final metric in path.computeMetrics()) {
        canvas.drawPath(
            metric.extractPath(0, metric.length * progress), stroke);
      }
    }

    switch (glyph) {
      case OrvainGlyph.check:
        partial(Path()
          ..moveTo(5, 10.4)
          ..lineTo(8.4, 13.6)
          ..lineTo(15, 6.6));
      case OrvainGlyph.minus:
        partial(Path()
          ..moveTo(5.5, 10)
          ..lineTo(14.5, 10));
      case OrvainGlyph.close:
        canvas.drawPath(
          Path()
            ..moveTo(5.5, 5.5)
            ..lineTo(14.5, 14.5)
            ..moveTo(14.5, 5.5)
            ..lineTo(5.5, 14.5),
          stroke,
        );
      case OrvainGlyph.info:
        canvas.drawCircle(const Offset(10, 10), 7.5, stroke);
        canvas.drawLine(const Offset(10, 9.2), const Offset(10, 13.6), stroke);
        canvas.drawCircle(const Offset(10, 6.6), 1, fill);
      case OrvainGlyph.success:
        canvas.drawCircle(const Offset(10, 10), 7.5, stroke);
        canvas.drawPath(
          Path()
            ..moveTo(6.9, 10.2)
            ..lineTo(9, 12.3)
            ..lineTo(13.2, 8),
          stroke,
        );
      case OrvainGlyph.error:
        canvas.drawCircle(const Offset(10, 10), 7.5, stroke);
        canvas.drawLine(const Offset(10, 6.4), const Offset(10, 10.8), stroke);
        canvas.drawCircle(const Offset(10, 13.4), 1, fill);
      case OrvainGlyph.warning:
        final r = 1.6;
        final tri = Path()
          ..moveTo(10, 2.9)
          ..lineTo(17.6, 16.3)
          ..lineTo(2.4, 16.3)
          ..close();
        canvas.drawPath(_rounded(tri, r), stroke);
        canvas.drawLine(const Offset(10, 7.6), const Offset(10, 11.2), stroke);
        canvas.drawCircle(const Offset(10, 13.7), 1, fill);
    }
  }

  // softens the triangle's corners with a small radius
  Path _rounded(Path path, double r) {
    final pts = <Offset>[
      const Offset(10, 2.9),
      const Offset(17.6, 16.3),
      const Offset(2.4, 16.3)
    ];
    final out = Path();
    for (var i = 0; i < pts.length; i++) {
      final p = pts[i];
      final prev = pts[(i + pts.length - 1) % pts.length];
      final next = pts[(i + 1) % pts.length];
      final a = p + _unit(prev - p) * r;
      final b = p + _unit(next - p) * r;
      if (i == 0) {
        out.moveTo(a.dx, a.dy);
      } else {
        out.lineTo(a.dx, a.dy);
      }
      out.quadraticBezierTo(p.dx, p.dy, b.dx, b.dy);
    }
    out.close();
    return out;
  }

  Offset _unit(Offset o) {
    final d = math.sqrt(o.dx * o.dx + o.dy * o.dy);
    return d == 0 ? Offset.zero : o / d;
  }

  @override
  bool shouldRepaint(_GlyphPainter old) =>
      old.glyph != glyph ||
      old.color != color ||
      old.strokeWidth != strokeWidth ||
      old.progress != progress;
}
