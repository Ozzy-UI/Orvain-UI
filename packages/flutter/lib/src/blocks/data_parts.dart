import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../components/badge.dart';
import '../components/button.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';

/// What a data block shows in place of its content while it is not ready.
enum OrvainDataBlockState {
  /// Skeleton bars while the data is on its way.
  loading,

  /// There is nothing to show yet.
  empty,

  /// The data could not be loaded.
  error,
}

/// The shared in-block state of the data blocks: skeleton bars while
/// loading, a short message when empty, and "Couldn't load" with a Retry
/// pill on error. It keeps [height] so the card does not jump.
class OrvainDataStateView extends StatelessWidget {
  /// Shows [state].
  const OrvainDataStateView({
    super.key,
    required this.state,
    this.title,
    this.description,
    this.actionLabel,
    this.onAction,
    this.height = 200,
  });

  /// Which state.
  final OrvainDataBlockState state;

  /// The message. Defaults to "Nothing here yet" or "Couldn't load".
  final String? title;

  /// A second line under the message.
  final String? description;

  /// The pill's label. Defaults to "Retry" on error.
  final String? actionLabel;

  /// Called by the pill. No pill shows without it.
  final VoidCallback? onAction;

  /// The height the state keeps.
  final double height;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    if (state == OrvainDataBlockState.loading) {
      return Semantics(
        label: 'Loading',
        liveRegion: true,
        child: SizedBox(
          height: height,
          child: LayoutBuilder(builder: (context, box) {
            final widths = [0.42, 0.86, 0.7, 0.92, 0.56];
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                for (final w in widths)
                  Padding(
                    padding: const EdgeInsets.symmetric(
                        vertical: OrvainSpacing.space1p5),
                    child: Container(
                      height: 12,
                      width: box.maxWidth * w,
                      decoration: BoxDecoration(
                        color: c.surfaceMutedStrong,
                        borderRadius: BorderRadius.circular(OrvainRadius.full),
                      ),
                    ),
                  ),
              ],
            );
          }),
        ),
      );
    }
    final error = state == OrvainDataBlockState.error;
    final message = title ?? (error ? "Couldn't load" : 'Nothing here yet');
    final label = actionLabel ?? (error ? 'Retry' : null);
    return Semantics(
      liveRegion: true,
      child: SizedBox(
        height: height,
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 40,
                height: 40,
                decoration: BoxDecoration(
                  color: error ? c.errorSurfaceSubtle : c.surfaceMuted,
                  shape: BoxShape.circle,
                ),
                alignment: Alignment.center,
                child: Text(
                  error ? '!' : '–',
                  style: theme.text.labelMdBold.copyWith(
                    color: error ? c.errorContentDefault : c.contentMuted,
                  ),
                ),
              ),
              const SizedBox(height: OrvainSpacing.space3),
              Text(
                message,
                textAlign: TextAlign.center,
                style:
                    theme.text.labelMdMedium.copyWith(color: c.contentPrimary),
              ),
              if (description != null) ...[
                const SizedBox(height: OrvainSpacing.space1),
                Text(
                  description!,
                  textAlign: TextAlign.center,
                  style: theme.text.bodySm.copyWith(color: c.contentMuted),
                ),
              ],
              if (label != null && onAction != null) ...[
                const SizedBox(height: OrvainSpacing.space3),
                OrvainButton(
                  label: label,
                  onPressed: onAction,
                  variant: OrvainButtonVariant.soft,
                  size: OrvainButtonSize.xs,
                  pill: true,
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// A small trend arrow (a zigzag going up or down to the right), drawn in
/// [color] or the surrounding icon colour.
class OrvainDataTrendGlyph extends StatelessWidget {
  /// Draws the arrow.
  const OrvainDataTrendGlyph({
    super.key,
    required this.up,
    this.size,
    this.color,
  });

  /// Whether the arrow goes up.
  final bool up;

  /// Width and height. Defaults to the icon theme size, or 14.
  final double? size;

  /// Line colour. Defaults to the icon theme colour.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final icon = IconTheme.of(context);
    final s = size ?? icon.size ?? 14;
    return SizedBox.square(
      dimension: s,
      child: CustomPaint(
        painter: _TrendPainter(
          up: up,
          color: color ??
              icon.color ??
              DefaultTextStyle.of(context).style.color ??
              context.orvain.colors.contentPrimary,
        ),
      ),
    );
  }
}

class _TrendPainter extends CustomPainter {
  _TrendPainter({required this.up, required this.color});

  final bool up;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final k = size.width / 16;
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6 * k
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    Offset p(double x, double y) => Offset(x * k, (up ? y : 16 - y) * k);
    final line = Path()
      ..moveTo(p(2, 12).dx, p(2, 12).dy)
      ..lineTo(p(6, 8).dx, p(6, 8).dy)
      ..lineTo(p(9, 10.5).dx, p(9, 10.5).dy)
      ..lineTo(p(14, 5).dx, p(14, 5).dy);
    final head = Path()
      ..moveTo(p(10, 5).dx, p(10, 5).dy)
      ..lineTo(p(14, 5).dx, p(14, 5).dy)
      ..lineTo(p(14, 9).dx, p(14, 9).dy);
    canvas.drawPath(line, paint);
    canvas.drawPath(head, paint);
  }

  @override
  bool shouldRepaint(_TrendPainter old) => old.up != up || old.color != color;
}

/// A change against an earlier period as a tinted pill with a trend arrow:
/// green when the change is good, red when it is bad.
class OrvainDataChangeBadge extends StatelessWidget {
  /// Shows [label] ("+12.4%").
  const OrvainDataChangeBadge({
    super.key,
    required this.label,
    required this.up,
    this.good,
    this.size = OrvainBadgeSize.md,
  });

  /// The change as written.
  final String label;

  /// Whether the figure went up (the arrow's direction).
  final bool up;

  /// Whether the change is good news. Defaults to [up].
  final bool? good;

  /// The pill size.
  final OrvainBadgeSize size;

  @override
  Widget build(BuildContext context) {
    final ok = good ?? up;
    return OrvainBadge(
      label: label,
      intent: ok ? OrvainBadgeIntent.success : OrvainBadgeIntent.error,
      size: size,
      icon: OrvainDataTrendGlyph(up: up),
    );
  }
}

/// A square app tile with the app's first letter, used where the web shows
/// an app logo (Stripe, Figma, Slack).
class OrvainDataAppTile extends StatelessWidget {
  /// Shows the tile for [name].
  const OrvainDataAppTile({
    super.key,
    required this.name,
    this.size = 40,
    this.brand = true,
  });

  /// The app's name. Its first letter shows.
  final String name;

  /// Width and height.
  final double size;

  /// A blue tint; otherwise a grey one.
  final bool brand;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final letter = name.isEmpty ? '?' : name.characters.first.toUpperCase();
    return Semantics(
      label: name,
      excludeSemantics: true,
      child: Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: brand ? c.brandSurfaceTintStrong : c.surfaceMuted,
          borderRadius: BorderRadius.circular(size * 0.28),
          border: Border.all(color: c.borderMuted, width: 1),
        ),
        child: Text(
          letter,
          style: theme.text.labelMdBold.copyWith(
            fontSize: size * 0.44,
            height: 1,
            color: brand ? c.brandContentOnTint : c.contentPrimary,
          ),
        ),
      ),
    );
  }
}

/// Writes [value] with thousands grouped by commas ("2,524").
String orvainGroupDigits(num value, {int decimals = 0}) {
  final negative = value < 0;
  final fixed = value.abs().toStringAsFixed(decimals);
  final parts = fixed.split('.');
  final whole = parts[0];
  final out = StringBuffer();
  for (var i = 0; i < whole.length; i++) {
    if (i > 0 && (whole.length - i) % 3 == 0) out.write(',');
    out.write(whole[i]);
  }
  final tail = parts.length > 1 ? '.${parts[1]}' : '';
  return '${negative ? '−' : ''}$out$tail';
}

/// A small repeatable random source for demo series, so a demo draws the
/// same every time.
double Function() orvainSeeded(int seed) {
  var s = seed * 9301 + 49297;
  return () {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return (s % 233280) / 233280;
  };
}

/// Draws diagonal hatch lines inside [path], [gap] apart, in [paint].
void orvainHatch(Canvas canvas, Path path, Paint paint, {double gap = 6}) {
  final b = path.getBounds();
  canvas.save();
  canvas.clipPath(path);
  final h = b.height;
  for (var x = b.left - h; x < b.right + h; x += gap) {
    canvas.drawLine(Offset(x, b.bottom), Offset(x + h, b.top), paint);
  }
  canvas.restore();
}

/// The same as [math.max] over a list; 0 for an empty one.
double orvainMaxOf(Iterable<double> values) =>
    values.isEmpty ? 0 : values.reduce(math.max);
