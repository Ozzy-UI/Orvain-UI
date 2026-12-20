import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

// Small shared parts for the AI and agent blocks: line glyphs, the AI star,
// app tiles drawn as monogram tiles, status badges, shimmer text, a fold and a
// rail row. They are used by the blocks in this folder and are not exported
// from `package:orvain_ui/orvain_ui.dart`.

/// Line glyphs the AI and agent blocks draw, on a 20 × 20 grid.
enum OrvainAiGlyph {
  /// A chevron pointing down.
  chevronDown,

  /// A chevron pointing up.
  chevronUp,

  /// A chevron pointing left.
  chevronLeft,

  /// A chevron pointing right.
  chevronRight,

  /// A close cross.
  close,

  /// A check mark.
  check,

  /// A short bar.
  minus,

  /// A clock face.
  clock,

  /// Two chain links.
  link,

  /// A cross in a circle.
  closeCircle,

  /// A target.
  target,

  /// A capital T.
  text,

  /// Three dots.
  more,

  /// A bulleted list.
  listBullet,

  /// A check in a circle.
  checkCircle,

  /// A flag.
  flag,

  /// A magnifying glass.
  search,

  /// A payment card.
  creditCard,

  /// A lab flask.
  flask,

  /// A hash sign.
  hashtag,

  /// A plus.
  plus,

  /// A play triangle.
  play,

  /// Two pause bars.
  pause,

  /// A stop square.
  stop,

  /// The Enter (return) key arrow.
  enter,

  /// Two stacked pages.
  copy,

  /// A circular arrow.
  retry,

  /// A thumb up.
  thumbUp,

  /// A thumb down.
  thumbDown,

  /// An hourglass.
  hourglass,

  /// An exclamation mark in a triangle.
  warning,
}

/// Draws an [OrvainAiGlyph]. Without a size or colour it takes the
/// surrounding [IconTheme]'s.
class OrvainAiGlyphIcon extends StatelessWidget {
  /// A glyph.
  const OrvainAiGlyphIcon(this.glyph,
      {super.key, this.size, this.color, this.strokeWidth});

  /// Which glyph.
  final OrvainAiGlyph glyph;

  /// Width and height. Defaults to the icon theme size, or 20.
  final double? size;

  /// Line colour. Defaults to the icon theme colour.
  final Color? color;

  /// Line width on the 20 × 20 grid. Default 1.5.
  final double? strokeWidth;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    final color =
        this.color ?? icons.color ?? context.orvain.colors.contentPrimary;
    return ExcludeSemantics(
      child: SizedBox.square(
        dimension: size ?? icons.size ?? 20,
        child: CustomPaint(
          painter: _AiGlyphPainter(glyph, color, strokeWidth ?? 1.5),
        ),
      ),
    );
  }
}

class _AiGlyphPainter extends CustomPainter {
  _AiGlyphPainter(this.glyph, this.color, this.strokeWidth);

  final OrvainAiGlyph glyph;
  final Color color;
  final double strokeWidth;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round
      ..strokeWidth = strokeWidth;
    final fill = Paint()..color = color;
    void line(double x1, double y1, double x2, double y2) =>
        canvas.drawLine(Offset(x1, y1), Offset(x2, y2), p);
    void poly(List<double> xy, {bool close = false}) {
      final path = Path()..moveTo(xy[0], xy[1]);
      for (var i = 2; i < xy.length; i += 2) {
        path.lineTo(xy[i], xy[i + 1]);
      }
      if (close) path.close();
      canvas.drawPath(path, p);
    }

    const c = Offset(10, 10);
    switch (glyph) {
      case OrvainAiGlyph.chevronDown:
        poly([6, 8, 10, 12, 14, 8]);
      case OrvainAiGlyph.chevronUp:
        poly([6, 12, 10, 8, 14, 12]);
      case OrvainAiGlyph.chevronLeft:
        poly([12, 6, 8, 10, 12, 14]);
      case OrvainAiGlyph.chevronRight:
        poly([8, 6, 12, 10, 8, 14]);
      case OrvainAiGlyph.close:
        line(6, 6, 14, 14);
        line(14, 6, 6, 14);
      case OrvainAiGlyph.check:
        poly([5, 10.4, 8.4, 13.6, 15, 6.6]);
      case OrvainAiGlyph.minus:
        line(5.5, 10, 14.5, 10);
      case OrvainAiGlyph.clock:
        canvas.drawCircle(c, 7, p);
        poly([10, 6.2, 10, 10, 12.8, 11.8]);
      case OrvainAiGlyph.link:
        for (final at in const [Offset(7.6, 12.4), Offset(12.4, 7.6)]) {
          canvas.save();
          canvas.translate(at.dx, at.dy);
          canvas.rotate(-math.pi / 4);
          canvas.drawRRect(
            RRect.fromRectAndRadius(
              Rect.fromCenter(center: Offset.zero, width: 8.4, height: 5),
              const Radius.circular(2.5),
            ),
            p,
          );
          canvas.restore();
        }
      case OrvainAiGlyph.closeCircle:
        canvas.drawCircle(c, 7.5, p);
        line(7.6, 7.6, 12.4, 12.4);
        line(12.4, 7.6, 7.6, 12.4);
      case OrvainAiGlyph.target:
        canvas.drawCircle(c, 7.2, p);
        canvas.drawCircle(c, 3.6, p);
        canvas.drawCircle(c, 1, fill);
      case OrvainAiGlyph.text:
        line(5, 4.5, 15, 4.5);
        line(10, 4.5, 10, 15.5);
      case OrvainAiGlyph.more:
        for (final x in const [5.0, 10.0, 15.0]) {
          canvas.drawCircle(Offset(x, 10), 1.25, fill);
        }
      case OrvainAiGlyph.listBullet:
        for (final y in const [5.5, 10.0, 14.5]) {
          canvas.drawCircle(Offset(4.5, y), 1.1, fill);
          line(8, y, 16, y);
        }
      case OrvainAiGlyph.checkCircle:
        canvas.drawCircle(c, 7.5, p);
        poly([6.9, 10.2, 9, 12.3, 13.2, 8]);
      case OrvainAiGlyph.flag:
        line(5, 3.5, 5, 16.5);
        poly([5, 4, 14.5, 4, 12.2, 7.5, 14.5, 11, 5, 11]);
      case OrvainAiGlyph.search:
        canvas.drawCircle(const Offset(9, 9), 5.2, p);
        line(12.8, 12.8, 16.5, 16.5);
      case OrvainAiGlyph.creditCard:
        canvas.drawRRect(
          RRect.fromLTRBR(3, 5, 17, 15, const Radius.circular(2)),
          p,
        );
        line(3, 8.5, 17, 8.5);
        line(6, 12, 9, 12);
      case OrvainAiGlyph.flask:
        line(7.5, 3.5, 12.5, 3.5);
        canvas.drawPath(
          Path()
            ..moveTo(8.5, 3.5)
            ..lineTo(8.5, 8)
            ..lineTo(4.6, 15)
            ..quadraticBezierTo(4, 16.5, 5.6, 16.5)
            ..lineTo(14.4, 16.5)
            ..quadraticBezierTo(16, 16.5, 15.4, 15)
            ..lineTo(11.5, 8)
            ..lineTo(11.5, 3.5),
          p,
        );
      case OrvainAiGlyph.hashtag:
        line(8.2, 4, 6.8, 16);
        line(13.2, 4, 11.8, 16);
        line(4.5, 7.8, 15.8, 7.8);
        line(4.2, 12.2, 15.5, 12.2);
      case OrvainAiGlyph.plus:
        line(10, 4.5, 10, 15.5);
        line(4.5, 10, 15.5, 10);
      case OrvainAiGlyph.play:
        poly([7, 5, 15, 10, 7, 15], close: true);
      case OrvainAiGlyph.pause:
        line(7.5, 5, 7.5, 15);
        line(12.5, 5, 12.5, 15);
      case OrvainAiGlyph.stop:
        canvas.drawRRect(
          RRect.fromLTRBR(5.5, 5.5, 14.5, 14.5, const Radius.circular(1.6)),
          p,
        );
      case OrvainAiGlyph.enter:
        canvas.drawPath(
          Path()
            ..moveTo(15, 5)
            ..lineTo(15, 10.5)
            ..quadraticBezierTo(15, 12, 13.5, 12)
            ..lineTo(5, 12),
          p,
        );
        poly([8, 9, 5, 12, 8, 15]);
      case OrvainAiGlyph.copy:
        canvas.drawRRect(
          RRect.fromLTRBR(7, 7, 16, 16, const Radius.circular(2)),
          p,
        );
        canvas.drawPath(
          Path()
            ..moveTo(13, 7)
            ..lineTo(13, 5.6)
            ..quadraticBezierTo(13, 4, 11.4, 4)
            ..lineTo(5.6, 4)
            ..quadraticBezierTo(4, 4, 4, 5.6)
            ..lineTo(4, 11.4)
            ..quadraticBezierTo(4, 13, 5.6, 13)
            ..lineTo(7, 13),
          p,
        );
      case OrvainAiGlyph.retry:
        canvas.drawArc(Rect.fromCircle(center: c, radius: 6), -math.pi / 3,
            math.pi * 5 / 3, false, p);
        poly([13.2, 2.8, 13.2, 5.2, 15.6, 5.6]);
      case OrvainAiGlyph.thumbUp:
      case OrvainAiGlyph.thumbDown:
        if (glyph == OrvainAiGlyph.thumbDown) {
          canvas.translate(0, 20);
          canvas.scale(1, -1);
        }
        canvas.drawRRect(
          RRect.fromLTRBR(3.5, 9, 6.5, 16.5, const Radius.circular(1)),
          p,
        );
        canvas.drawPath(
          Path()
            ..moveTo(6.5, 9)
            ..lineTo(9.2, 3.8)
            ..quadraticBezierTo(11.4, 3.6, 11.4, 5.8)
            ..lineTo(11.4, 8)
            ..lineTo(15, 8)
            ..quadraticBezierTo(16.6, 8.2, 16.3, 9.8)
            ..lineTo(15.2, 15.2)
            ..quadraticBezierTo(14.9, 16.5, 13.5, 16.5)
            ..lineTo(6.5, 16.5),
          p,
        );
      case OrvainAiGlyph.hourglass:
        line(6, 3.5, 14, 3.5);
        line(6, 16.5, 14, 16.5);
        canvas.drawPath(
          Path()
            ..moveTo(7, 3.5)
            ..quadraticBezierTo(7, 8, 10, 10)
            ..quadraticBezierTo(13, 12, 13, 16.5)
            ..moveTo(13, 3.5)
            ..quadraticBezierTo(13, 8, 10, 10)
            ..quadraticBezierTo(7, 12, 7, 16.5),
          p,
        );
      case OrvainAiGlyph.warning:
        poly([10, 3.2, 17.4, 16.2, 2.6, 16.2], close: true);
        line(10, 8, 10, 11.4);
        canvas.drawCircle(const Offset(10, 13.8), 0.9, fill);
    }
  }

  @override
  bool shouldRepaint(_AiGlyphPainter old) =>
      old.glyph != glyph ||
      old.color != color ||
      old.strokeWidth != strokeWidth;
}

/// What the AI star is doing.
enum OrvainAiStarState {
  /// At rest.
  idle,

  /// Working: the star turns slowly.
  thinking,

  /// Writing an answer: the star turns slowly.
  responding,

  /// Finished.
  done,
}

/// The assistant's mark: a round blue disc with a soft star face. Drawn, so
/// it needs no image asset.
class OrvainAiStar extends StatefulWidget {
  /// A star [size] wide.
  const OrvainAiStar(
      {super.key, this.size = 40, this.state = OrvainAiStarState.idle});

  /// Width and height.
  final double size;

  /// What it is doing; [OrvainAiStarState.thinking] and `responding` turn it.
  final OrvainAiStarState state;

  @override
  State<OrvainAiStar> createState() => _OrvainAiStarState();
}

class _OrvainAiStarState extends State<OrvainAiStar>
    with SingleTickerProviderStateMixin {
  late final AnimationController _turn = AnimationController(
    vsync: this,
    duration: OrvainMotion.spinDuration * 4,
  );

  bool get _busy =>
      widget.state == OrvainAiStarState.thinking ||
      widget.state == OrvainAiStarState.responding;

  void _sync() {
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (_busy && !still) {
      if (!_turn.isAnimating) _turn.repeat();
    } else {
      _turn.stop();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(OrvainAiStar oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  @override
  void dispose() {
    _turn.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return ExcludeSemantics(
      child: SizedBox.square(
        dimension: widget.size,
        child: CustomPaint(
          painter: _StarPainter(
            turn: _turn,
            top: c.brandSurfaceTintStrong,
            bottom: c.brandSurfaceBase,
            face: c.contentOnDark,
            eyes: c.brandSurfaceBase,
          ),
        ),
      ),
    );
  }
}

class _StarPainter extends CustomPainter {
  _StarPainter({
    required this.turn,
    required this.top,
    required this.bottom,
    required this.face,
    required this.eyes,
  }) : super(repaint: turn);

  final Animation<double> turn;
  final Color top, bottom, face, eyes;

  @override
  void paint(Canvas canvas, Size size) {
    final r = size.width / 2;
    final center = Offset(r, r);
    final disc = Rect.fromCircle(center: center, radius: r);
    canvas.drawCircle(
      center,
      r,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: [top, bottom],
        ).createShader(disc),
    );
    // the soft five-point star
    canvas.save();
    canvas.translate(r, r);
    canvas.rotate(turn.value * 2 * math.pi);
    final outer = r * 0.56;
    final inner = r * 0.4;
    final path = Path();
    for (var i = 0; i < 10; i++) {
      final a = -math.pi / 2 + i * math.pi / 5;
      final rr = i.isEven ? outer : inner;
      final pt = Offset(math.cos(a) * rr, math.sin(a) * rr);
      if (i == 0) {
        path.moveTo(pt.dx, pt.dy);
      } else {
        path.lineTo(pt.dx, pt.dy);
      }
    }
    path.close();
    canvas.drawPath(
      path,
      Paint()
        ..color = face.withValues(alpha: face.a * 0.92)
        ..style = PaintingStyle.fill
        ..strokeJoin = StrokeJoin.round,
    );
    canvas.drawPath(
      path,
      Paint()
        ..color = face.withValues(alpha: face.a * 0.92)
        ..style = PaintingStyle.stroke
        ..strokeWidth = r * 0.16
        ..strokeJoin = StrokeJoin.round,
    );
    canvas.restore();
    // eyes
    final eye = Paint()..color = eyes;
    for (final dx in [-0.13, 0.13]) {
      canvas.drawOval(
        Rect.fromCenter(
          center: Offset(r + dx * r, r + 0.02 * r),
          width: r * 0.1,
          height: r * 0.17,
        ),
        eye,
      );
    }
  }

  @override
  bool shouldRepaint(_StarPainter old) =>
      old.top != top ||
      old.bottom != bottom ||
      old.face != face ||
      old.eyes != eyes;
}

/// An app's tile: a rounded square with a monogram, in the app's tone. Used
/// in place of brand logos so the package ships no image assets.
///
/// Known [app] names (as on the web): `stripe`, `stripe-glass`, `zendesk`,
/// `notion`, `linear`, `github`, `slack`, `google-docs`, `google-drive`,
/// `google-analytics`. Any other name shows its first letter on grey.
class OrvainAppTile extends StatelessWidget {
  /// A tile [size] wide for [app].
  const OrvainAppTile({
    super.key,
    required this.app,
    this.size = 24,
    this.monogram,
    this.muted = false,
  });

  /// The app's name, e.g. `stripe`.
  final String app;

  /// Width and height.
  final double size;

  /// The letters shown. Defaults per app.
  final String? monogram;

  /// Fades the tile (a removed file).
  final bool muted;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final (Color bg, Color fg, bool edge, String letter) = switch (app) {
      'stripe' || 'stripe-glass' => (
          c.surfacePurple,
          c.contentOnDark,
          false,
          'S'
        ),
      'zendesk' => (c.surfaceLight, c.contentPrimary, true, 'Z'),
      'notion' => (c.surfaceLight, c.contentPrimary, true, 'N'),
      'linear' => (c.brandSurfaceBase, c.contentOnDark, false, 'L'),
      'github' => (c.surfaceStaticDark, c.contentOnDark, true, 'G'),
      'slack' => (c.surfaceLight, c.contentPurple, true, '#'),
      'google-docs' => (c.brandSurfaceBase, c.contentOnDark, false, 'D'),
      'google-drive' => (c.successSurfaceSolid, c.contentOnDark, false, 'D'),
      'google-analytics' => (
          c.warningSurfaceBase,
          c.contentOnBright,
          false,
          'A'
        ),
      _ => (
          c.surfaceMuted,
          c.contentSecondary,
          false,
          app.isEmpty ? '?' : app.substring(0, 1).toUpperCase()
        ),
    };
    Widget tile = Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(size * 0.28),
        border: edge ? Border.all(color: c.borderSoft, width: 1) : null,
      ),
      child: Text(
        monogram ?? letter,
        maxLines: 1,
        textScaler: TextScaler.noScaling,
        style: theme.text.labelMdBold.copyWith(
          fontSize: size * 0.5,
          height: 1,
          color: fg,
        ),
      ),
    );
    if (muted) tile = Opacity(opacity: 0.45, child: tile);
    return Semantics(label: app, excludeSemantics: true, child: tile);
  }
}

/// App tiles that overlap a little, the later one over the earlier.
class OrvainAppTileStack extends StatelessWidget {
  /// A stack of tiles for [apps].
  const OrvainAppTileStack(
      {super.key, required this.apps, this.size = 20, this.overlap = 4});

  /// The app names, in order.
  final List<String> apps;

  /// Each tile's size.
  final double size;

  /// How much a tile slides under the next.
  final double overlap;

  @override
  Widget build(BuildContext context) {
    if (apps.isEmpty) return const SizedBox.shrink();
    final step = size - overlap;
    return SizedBox(
      width: size + step * (apps.length - 1),
      height: size,
      child: Stack(
        children: [
          for (var i = 0; i < apps.length; i++)
            PositionedDirectional(
              start: step * i,
              top: 0,
              child: OrvainAppTile(app: apps[i], size: size),
            ),
        ],
      ),
    );
  }
}

/// Where a step, a tool call or a run is.
enum OrvainAiRunStatus {
  /// Not started.
  pending,

  /// At work.
  running,

  /// Waiting for someone.
  waiting,

  /// Finished.
  done,

  /// Stopped with an error.
  failed,
}

/// A tile with a small status badge on its bottom end corner: a tick when
/// done, a cross when failed, a spinner while running, a warm dot while
/// waiting.
class OrvainAiTileWithStatus extends StatelessWidget {
  /// Wraps [tile] with a badge for [status].
  const OrvainAiTileWithStatus({
    super.key,
    required this.tile,
    required this.status,
    this.size = 28,
  });

  /// The tile.
  final Widget tile;

  /// Which badge.
  final OrvainAiRunStatus status;

  /// The tile's size.
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    Widget? badge;
    const b = 15.0;
    switch (status) {
      case OrvainAiRunStatus.done:
      case OrvainAiRunStatus.failed:
        final failed = status == OrvainAiRunStatus.failed;
        badge = Container(
          width: b,
          height: b,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: failed ? c.errorSurfaceSolid : c.surfaceDark,
            border: Border.all(color: c.surfaceLight, width: 1.5),
          ),
          alignment: Alignment.center,
          child: OrvainAiGlyphIcon(
            failed ? OrvainAiGlyph.close : OrvainAiGlyph.check,
            size: 11,
            color: c.contentOnDark,
            strokeWidth: 2.4,
          ),
        );
      case OrvainAiRunStatus.running:
        badge = Container(
          width: b,
          height: b,
          padding: const EdgeInsets.all(1.5),
          decoration:
              BoxDecoration(shape: BoxShape.circle, color: c.surfaceLight),
          child: OrvainSpinner(size: 12, color: c.warningContentDefault),
        );
      case OrvainAiRunStatus.waiting:
      case OrvainAiRunStatus.pending:
        badge = null;
    }
    return SizedBox.square(
      dimension: size,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Opacity(
              opacity: status == OrvainAiRunStatus.pending ? 0.5 : 1,
              child: tile),
          if (badge != null)
            PositionedDirectional(end: -4, bottom: -4, child: badge),
          if (status == OrvainAiRunStatus.waiting)
            PositionedDirectional(
              end: -3,
              top: -3,
              child: Container(
                width: 10,
                height: 10,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: c.warningSurfaceBase,
                  border: Border.all(color: c.surfaceLight, width: 1.5),
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// Text with a soft light that sweeps across it while [active], the way the
/// assistant shows a live line. Still when animations are off.
class OrvainAiShimmerText extends StatefulWidget {
  /// Shimmering [text].
  const OrvainAiShimmerText(
    this.text, {
    super.key,
    this.style,
    this.active = true,
    this.maxLines,
    this.overflow,
  });

  /// The words.
  final String text;

  /// Text style; defaults to the surrounding one.
  final TextStyle? style;

  /// Whether the light sweeps.
  final bool active;

  /// Line limit.
  final int? maxLines;

  /// How overflowing text ends.
  final TextOverflow? overflow;

  @override
  State<OrvainAiShimmerText> createState() => _OrvainAiShimmerTextState();
}

class _OrvainAiShimmerTextState extends State<OrvainAiShimmerText>
    with SingleTickerProviderStateMixin {
  late final AnimationController _sweep =
      AnimationController(vsync: this, duration: OrvainMotion.shimmerDuration);

  bool _still = false;

  void _sync() {
    _still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (widget.active && !_still) {
      if (!_sweep.isAnimating) _sweep.repeat();
    } else {
      _sweep.stop();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(OrvainAiShimmerText oldWidget) {
    super.didUpdateWidget(oldWidget);
    _sync();
  }

  @override
  void dispose() {
    _sweep.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final text = Text(
      widget.text,
      style: widget.style,
      maxLines: widget.maxLines,
      overflow: widget.overflow,
    );
    if (!widget.active || _still) return text;
    final base = DefaultTextStyle.of(context).style.merge(widget.style).color ??
        context.orvain.colors.contentPrimary;
    final light = context.orvain.colors.contentMuted.withValues(alpha: 0.35);
    return AnimatedBuilder(
      animation: _sweep,
      builder: (context, child) {
        final t = _sweep.value * 3 - 1; // -1 .. 2
        return ShaderMask(
          blendMode: BlendMode.srcIn,
          shaderCallback: (rect) => LinearGradient(
            colors: [base, light, base],
            stops: [
              (t - 0.25).clamp(0.0, 1.0),
              t.clamp(0.0, 1.0),
              (t + 0.25).clamp(0.0, 1.0),
            ],
          ).createShader(rect),
          child: child,
        );
      },
      child: text,
    );
  }
}

/// Opens and closes [child] in place: it grows from the top and fades.
class OrvainAiFold extends StatelessWidget {
  /// A fold around [child].
  const OrvainAiFold({super.key, required this.open, required this.child});

  /// Whether the child shows.
  final bool open;

  /// The content.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final d = still ? Duration.zero : OrvainMotion.durationSlow;
    return AnimatedSize(
      duration: d,
      curve: OrvainMotion.standard,
      alignment: AlignmentDirectional.topStart,
      child: AnimatedOpacity(
        duration: d,
        curve: OrvainMotion.standard,
        opacity: open ? 1 : 0,
        child: open ? child : const SizedBox(width: double.infinity, height: 0),
      ),
    );
  }
}

/// A row on a rail: a [lead] (a tile or a node) in a fixed column with a
/// hairline under it that joins it to the next row, then [child].
class OrvainAiRailRow extends StatelessWidget {
  /// A rail row.
  const OrvainAiRailRow({
    super.key,
    required this.lead,
    required this.leadWidth,
    required this.child,
    this.last = false,
    this.gap = OrvainSpacing.space3,
    this.lineGap = OrvainSpacing.space1,
    this.bottomPadding = OrvainSpacing.space3,
  });

  /// The node on the rail.
  final Widget lead;

  /// The rail column's width.
  final double leadWidth;

  /// The row's content.
  final Widget child;

  /// The last row has no line under its node.
  final bool last;

  /// Space between the rail and the content.
  final double gap;

  /// Space between the node and its line.
  final double lineGap;

  /// Space under the content.
  final double bottomPadding;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            width: leadWidth,
            child: Column(
              children: [
                lead,
                if (!last)
                  Expanded(
                    child: Padding(
                      padding: EdgeInsets.only(top: lineGap),
                      child: Center(
                        child: Container(width: 1, color: c.borderSubtle),
                      ),
                    ),
                  ),
              ],
            ),
          ),
          SizedBox(width: gap),
          Expanded(
            child: Padding(
              padding: EdgeInsets.only(bottom: last ? 0 : bottomPadding),
              child: child,
            ),
          ),
        ],
      ),
    );
  }
}

/// Splits `a **b** c` into spans with the marked parts in [bold].
List<TextSpan> orvainAiBoldSpans(String text, TextStyle bold) {
  final parts = text.split('**');
  return [
    for (var i = 0; i < parts.length; i++)
      if (parts[i].isNotEmpty)
        TextSpan(text: parts[i], style: i.isOdd ? bold : null),
  ];
}

/// A small round dot between two pieces of text.
class OrvainAiDot extends StatelessWidget {
  /// A dot.
  const OrvainAiDot({super.key, this.color});

  /// Dot colour. Defaults to the quiet border colour.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 3,
      height: 3,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: color ?? context.orvain.colors.contentFaint,
      ),
    );
  }
}

/// One figure in an agent header ("0:42", Elapsed).
@immutable
class OrvainAgentKpi {
  /// A figure.
  const OrvainAgentKpi({required this.value, required this.label, this.unit});

  /// The big value.
  final String value;

  /// After the value, quieter ("/7").
  final String? unit;

  /// Under the value ("Elapsed").
  final String label;
}

/// The run pill's tone in an agent header.
enum OrvainAgentPillTone {
  /// Running.
  running,

  /// Waiting.
  waiting,

  /// Finished.
  done,

  /// Failed.
  failed,

  /// A clock.
  clock,
}

/// The frame every agent block shares: a quiet grey tray holding the ink
/// header, the white card and an optional footer.
class OrvainAgentTray extends StatelessWidget {
  /// A tray.
  const OrvainAgentTray({
    super.key,
    required this.header,
    required this.card,
    this.footer,
  });

  /// The ink header.
  final Widget header;

  /// The card's content.
  final Widget card;

  /// Under the card, inside the tray.
  final Widget? footer;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(OrvainSpacing.space1p5),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        border: Border.all(color: c.borderSubtle),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          header,
          Container(
            margin: const EdgeInsets.only(top: OrvainSpacing.space1p5),
            decoration: BoxDecoration(
              color: c.surfaceDefault,
              borderRadius: BorderRadius.circular(OrvainRadius.lgPlus),
              border: Border.all(color: c.borderSubtle),
              boxShadow: theme.shadows.soft,
            ),
            child: card,
          ),
          if (footer != null)
            Padding(
              padding: const EdgeInsetsDirectional.fromSTEB(14, 12, 6, 6),
              child: footer,
            ),
        ],
      ),
    );
  }
}

/// The agent header: an ink panel with the AI star, title and subtitle, a
/// pill, big light figures, the apps at work and a progress strip.
class OrvainAgentHeader extends StatelessWidget {
  /// A header.
  const OrvainAgentHeader({
    super.key,
    required this.title,
    this.subtitle,
    this.star = OrvainAiStarState.idle,
    this.pillLabel,
    this.pillTone = OrvainAgentPillTone.running,
    this.kpis = const [],
    this.workingIn = const [],
    this.strip,
  });

  /// The agent's name or goal.
  final String title;

  /// Under the title.
  final String? subtitle;

  /// What the star is doing.
  final OrvainAiStarState star;

  /// The pill's words.
  final String? pillLabel;

  /// The pill's tone.
  final OrvainAgentPillTone pillTone;

  /// Big figures.
  final List<OrvainAgentKpi> kpis;

  /// The apps at work ([OrvainAppTile] names), under "Working in".
  final List<String> workingIn;

  /// The progress strip.
  final Widget? strip;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final muted =
        theme.text.captionSm.copyWith(color: c.contentOnDarkSecondary);
    final pillColor = switch (pillTone) {
      OrvainAgentPillTone.waiting => c.warningSurfaceBase,
      OrvainAgentPillTone.failed => c.errorSurfaceSolid,
      _ => c.contentOnDark,
    };
    return Container(
      padding: const EdgeInsetsDirectional.fromSTEB(12, 14, 16, 16),
      decoration: BoxDecoration(
        color: c.surfaceStaticDark,
        borderRadius: BorderRadius.circular(OrvainRadius.lgPlus),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            children: [
              OrvainAiStar(size: 40, state: star),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.text.labelMdBold
                            .copyWith(color: c.contentOnDark, height: 1.3)),
                    if (subtitle != null)
                      Semantics(
                        liveRegion: true,
                        child: Text(subtitle!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: muted.copyWith(height: 1.3)),
                      ),
                  ],
                ),
              ),
              if (pillLabel != null) ...[
                const SizedBox(width: 8),
                Container(
                  height: 28,
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: c.overlayWhiteSoft,
                    borderRadius: BorderRadius.circular(OrvainRadius.full),
                  ),
                  child: Text(
                    pillLabel!,
                    style: theme.text.labelMdMedium.copyWith(
                      color: pillColor,
                      fontFeatures: const [FontFeature.tabularFigures()],
                    ),
                  ),
                ),
              ],
            ],
          ),
          if (kpis.isNotEmpty || workingIn.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 20),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  Expanded(
                    child: Wrap(
                      spacing: 32,
                      runSpacing: 12,
                      children: [
                        for (final k in kpis)
                          Semantics(
                            label: '${k.label}: ${k.value}${k.unit ?? ''}',
                            excludeSemantics: true,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Text.rich(
                                  TextSpan(children: [
                                    TextSpan(text: k.value),
                                    if (k.unit != null)
                                      TextSpan(
                                        text: k.unit,
                                        style: theme.text.labelMdRegular
                                            .copyWith(
                                                color:
                                                    c.contentOnDarkSecondary),
                                      ),
                                  ]),
                                  maxLines: 1,
                                  style: theme.text.h3.copyWith(
                                    fontSize: 32,
                                    fontWeight: FontWeight.w400,
                                    height: 1.1,
                                    color: c.contentOnDark,
                                    fontFeatures: const [
                                      FontFeature.tabularFigures()
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 4),
                                Text(k.label, style: muted),
                              ],
                            ),
                          ),
                      ],
                    ),
                  ),
                  if (workingIn.isNotEmpty)
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text('Working in', style: muted),
                        const SizedBox(height: 6),
                        Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            for (final a in workingIn)
                              Padding(
                                padding:
                                    const EdgeInsetsDirectional.only(start: 6),
                                child: OrvainAppTile(app: a, size: 24),
                              ),
                          ],
                        ),
                      ],
                    ),
                ],
              ),
            ),
          if (strip != null)
            Padding(padding: const EdgeInsets.only(top: 16), child: strip),
        ],
      ),
    );
  }
}

/// The header's progress strip: one segment per step.
class OrvainAgentStrip extends StatelessWidget {
  /// A strip for [segments].
  const OrvainAgentStrip({
    super.key,
    required this.segments,
    this.weighted = true,
    this.label = 'Progress',
  });

  /// One status per step.
  final List<OrvainAiRunStatus> segments;

  /// Done steps take more room than the ones still to come.
  final bool weighted;

  /// Screen reader name.
  final String label;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final done = segments.where((s) => s == OrvainAiRunStatus.done).length;
    return Semantics(
      label: '$label: $done of ${segments.length}',
      excludeSemantics: true,
      child: SizedBox(
        height: 4,
        child: Row(
          children: [
            for (var i = 0; i < segments.length; i++) ...[
              if (i > 0) const SizedBox(width: 3),
              Expanded(
                flex: !weighted
                    ? 1
                    : switch (segments[i]) {
                        OrvainAiRunStatus.done || OrvainAiRunStatus.failed => 8,
                        OrvainAiRunStatus.running ||
                        OrvainAiRunStatus.waiting =>
                          2,
                        OrvainAiRunStatus.pending => 1,
                      },
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    borderRadius: BorderRadius.circular(OrvainRadius.full),
                    color: switch (segments[i]) {
                      OrvainAiRunStatus.done => c.contentOnDark,
                      OrvainAiRunStatus.failed => c.errorSurfaceSolid,
                      OrvainAiRunStatus.running ||
                      OrvainAiRunStatus.waiting =>
                        c.warningSurfaceBase,
                      OrvainAiRunStatus.pending => c.overlayWhiteMedium,
                    },
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
