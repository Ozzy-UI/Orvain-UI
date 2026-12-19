import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../components/interactive.dart';
import '../components/tag.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'data_parts.dart';

// The world's land (Natural Earth 1:110m, public domain, without
// Antarctica) on the Equal Earth projection, sampled into a 110 × 48 grid.
// Each row is hex, four cells a digit, the leftmost cell the highest bit.
const _cols = 110;
const _x0 = -2.6559606869218446;
const _y1 = 1.3054465753041948;
const _cell = (2.6452953408979467 - _x0) / _cols;
const _land = <String>[
  '00000000073fe060000000000000',
  '00000007b60fe00026ffc8000000',
  '00007fffffffffc0c00000000000',
  '00001ffff91c207fffffffff0000',
  '000073ff860000fbffffffe40000',
  '000081ffc700006fffffff860000',
  '000001ffff8006ffffffffc20000',
  '000003fffc8001ffffffffe00000',
  '000003fffc8003fffffffff80000',
  '000003fffc00019e37fffff40000',
  '000007fff000071ebbffffe00000',
  '000007ffc0000e05fbffff220000',
  '000007ffc00001c07fffff920000',
  '000007ff000007c07fffffc80000',
  '000007fe00000ff7ffffffc00000',
  '000003e000000ffffbffffe00000',
  '000001c000001fffbcffffe00000',
  '000001c200003fffdf8fffc00000',
  '000001c800003fffdf879e800000',
  '000000f100003fffef078e000000',
  '0000007000003fffee0307000000',
  '0000000800003ffff80307800000',
  '00000000c0003ffffa0101800000',
  '00000005f0001ffffe0000000000',
  '00000001f8000ffffc0002100000',
  '00000001fe00003ffc0004100000',
  '00000001ff00003ff80003700000',
  '00000003ff80003ff000037c8000',
  '00000003ffe0003ff000010bf200',
  '00000003fff0001fe00000003c00',
  '00000003fff0001fe00000603800',
  '00000001fff0001ff00000000000',
  '00000001ffe0001ff00000018000',
  '00000000ffe0001ff60000079000',
  '000000007fe0001fc400000ff004',
  '000000003fe0001fc400001ff000',
  '000000003fe0001fc800007ff000',
  '000000003f80001f8800007ff800',
  '000000003f80000f8000007ff000',
  '000000003f00000f0000007ff000',
  '000000001f00000e000000e3e000',
  '000000001e00000000000003c080',
  '000000001e000000000000000080',
  '000000001c000000000000000300',
  '000000001c000000000000000400',
  '0000000018000000000000000000',
  '000000000c000000000000000000',
  '0000000000000000000000000000',
];

bool _isLand(int row, int col) {
  if (row < 0 || row >= _land.length || col < 0 || col >= _cols) return false;
  final digit = int.parse(_land[row][col >> 2], radix: 16);
  return (digit >> (3 - (col & 3))) & 1 == 1;
}

/// Where a longitude and latitude fall on the grid, in cells.
Offset _project(double longitude, double latitude) {
  const a1 = 1.340264, a2 = -0.081106, a3 = 0.000893, a4 = 0.003796;
  final m = math.sqrt(3) / 2;
  final lam = longitude * math.pi / 180;
  final l = math.asin(m * math.sin(latitude * math.pi / 180));
  final l2 = l * l;
  final l6 = l2 * l2 * l2;
  final x = lam *
      math.cos(l) /
      (m * (a1 + 3 * a2 * l2 + l6 * (7 * a3 + 9 * a4 * l2)));
  final y = l * (a1 + a2 * l2 + l6 * (a3 + a4 * l2));
  return Offset((x - _x0) / _cell, (_y1 - y) / _cell);
}

/// One place on an [OrvainInteractiveMapLite].
@immutable
class OrvainMapPlace {
  /// Creates a place.
  const OrvainMapPlace({
    required this.key,
    required this.name,
    required this.longitude,
    required this.latitude,
    required this.value,
    this.display,
  });

  /// A stable id.
  final String key;

  /// The place's name ("New York").
  final String name;

  /// Degrees east (negative is west).
  final double longitude;

  /// Degrees north (negative is south).
  final double latitude;

  /// Its number: drives the heat and the marker's size.
  final double value;

  /// How the value reads in the callout ("\$212k"). Defaults to the number.
  final String? display;
}

/// A header and a dotted world map, warm where the values are, with a marker
/// per place and one callout that moves from place to place on its own and
/// to whichever marker is hovered, focused or tapped. With animations off it
/// stays on the first place until another is picked.
///
/// ```dart
/// OrvainInteractiveMapLite(
///   title: 'Sales by city',
///   places: cities,
///   onPlacePressed: (p) => open(p),
/// )
/// ```
class OrvainInteractiveMapLite extends StatefulWidget {
  /// Creates the map. With no arguments it shows the demo sales by city.
  const OrvainInteractiveMapLite({
    super.key,
    this.title = 'Sales by city',
    this.subtitle = 'Stripe · November so far',
    this.app = 'Stripe',
    this.places = demoPlaces,
    this.live = true,
    this.liveLabel = 'Live',
    this.interval = const Duration(milliseconds: 3200),
    this.mapLabel,
    this.state,
    this.onRetry,
    this.onPlacePressed,
  });

  /// The card's title.
  final String title;

  /// The line under the title.
  final String? subtitle;

  /// The app the numbers come from; its tile shows its first letter.
  final String? app;

  /// The places.
  final List<OrvainMapPlace> places;

  /// Shows the Live pill.
  final bool live;

  /// The Live pill's label.
  final String liveLabel;

  /// How long the callout stays on a place. [Duration.zero] keeps it still.
  final Duration interval;

  /// The map's name for screen readers. Defaults to [title].
  final String? mapLabel;

  /// Shows a loading, empty or error state in the map's place. No places
  /// shows the empty one.
  final OrvainDataBlockState? state;

  /// Retry was pressed in the error state.
  final VoidCallback? onRetry;

  /// A place's marker was pressed.
  final ValueChanged<OrvainMapPlace>? onPlacePressed;

  /// The demo: five cities' sales.
  static const List<OrvainMapPlace> demoPlaces = [
    OrvainMapPlace(
        key: 'nyc',
        name: 'New York',
        longitude: -74.0,
        latitude: 40.7,
        value: 212,
        display: r'$212k'),
    OrvainMapPlace(
        key: 'sf',
        name: 'San Francisco',
        longitude: -122.4,
        latitude: 37.8,
        value: 184,
        display: r'$184k'),
    OrvainMapPlace(
        key: 'ldn',
        name: 'London',
        longitude: -0.1,
        latitude: 51.5,
        value: 168,
        display: r'$168k'),
    OrvainMapPlace(
        key: 'tyo',
        name: 'Tokyo',
        longitude: 139.7,
        latitude: 35.7,
        value: 119,
        display: r'$119k'),
    OrvainMapPlace(
        key: 'sao',
        name: 'São Paulo',
        longitude: -46.6,
        latitude: -23.5,
        value: 61,
        display: r'$61k'),
  ];

  @override
  State<OrvainInteractiveMapLite> createState() =>
      _OrvainInteractiveMapLiteState();
}

class _OrvainInteractiveMapLiteState extends State<OrvainInteractiveMapLite> {
  int _active = 0;
  String? _hovered;
  Timer? _timer;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _restart();
  }

  @override
  void didUpdateWidget(OrvainInteractiveMapLite old) {
    super.didUpdateWidget(old);
    if (_active >= widget.places.length) _active = 0;
    if (old.interval != widget.interval ||
        old.places.length != widget.places.length) {
      _restart();
    }
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _restart() {
    _timer?.cancel();
    _timer = null;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (widget.interval == Duration.zero ||
        _hovered != null ||
        widget.places.length < 2 ||
        still) {
      return;
    }
    _timer = Timer.periodic(widget.interval, (_) {
      if (!mounted) return;
      setState(() => _active = (_active + 1) % widget.places.length);
    });
  }

  void _hover(int i, bool on) {
    setState(() {
      _hovered = on ? widget.places[i].key : null;
      if (on) _active = i;
    });
    _restart();
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final view = widget.state ??
        (widget.places.isEmpty ? OrvainDataBlockState.empty : null);
    return Container(
      padding: const EdgeInsets.all(OrvainSpacing.space2),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.xxl + 4),
        border: Border.all(color: c.borderMuted),
      ),
      child: Container(
        padding: const EdgeInsets.all(OrvainSpacing.space2),
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          boxShadow: theme.shadows.soft,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                  OrvainSpacing.space3,
                  OrvainSpacing.space3,
                  OrvainSpacing.space3,
                  OrvainSpacing.space4),
              child: Row(children: [
                if (widget.app != null) ...[
                  OrvainDataAppTile(name: widget.app!, size: 44),
                  const SizedBox(width: OrvainSpacing.space4),
                ],
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(widget.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: theme.text.labelLMedium
                              .copyWith(color: c.contentPrimary)),
                      if (widget.subtitle != null)
                        Text(widget.subtitle!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: theme.text.bodySm
                                .copyWith(color: c.contentMuted)),
                    ],
                  ),
                ),
                if (widget.live) ...[
                  const SizedBox(width: OrvainSpacing.space3),
                  Semantics(
                    liveRegion: true,
                    child: OrvainTag(
                        label: widget.liveLabel,
                        size: OrvainTagSize.md,
                        rounded: true,
                        raised: true),
                  ),
                ],
              ]),
            ),
            ClipRRect(
              borderRadius: BorderRadius.circular(OrvainRadius.xl),
              child: ColoredBox(
                color: c.surfaceSofter,
                child: view != null
                    ? OrvainDataStateView(
                        state: view,
                        title: view == OrvainDataBlockState.empty
                            ? 'No places to show'
                            : null,
                        actionLabel: 'Retry',
                        onAction: widget.onRetry,
                        height: 260,
                      )
                    : _map(context),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _map(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final places = widget.places;
    final max = math.max(1.0, orvainMaxOf(places.map((p) => p.value)));
    final shown = places[math.min(_active, places.length - 1)];
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return LayoutBuilder(builder: (context, box) {
      final w = box.maxWidth;
      final h = w / 2.05;
      const pad = 16.0;
      final rows = _land.length;
      final k = math.min((w - pad * 2) / _cols, (h - pad * 2) / rows);
      final origin = Offset((w - k * _cols) / 2, (h - k * rows) / 2);
      Offset spot(OrvainMapPlace p) =>
          origin + _project(p.longitude, p.latitude) * k;
      final s = spot(shown);
      const calloutW = 150.0;
      final calloutLeft = (s.dx - calloutW / 2)
          .clamp(4.0, math.max(4.0, w - calloutW - 4))
          .toDouble();
      final calloutTop = math.max(4.0, s.dy - 76);
      return Semantics(
        label: widget.mapLabel ?? widget.title,
        container: true,
        child: SizedBox(
          width: w,
          height: h,
          child: Stack(clipBehavior: Clip.hardEdge, children: [
            Positioned.fill(
              child: ExcludeSemantics(
                child: CustomPaint(
                  painter: _DotsPainter(
                    k: k,
                    origin: origin,
                    heat: [
                      for (final p in places)
                        (_project(p.longitude, p.latitude), p.value / max),
                    ],
                    dot: c.contentFaint.withValues(alpha: 0.45),
                    warm: c.warningBorderSoft,
                    hot: c.errorContentOnTint,
                  ),
                ),
              ),
            ),
            for (var i = 0; i < places.length; i++)
              _Marker(
                key: ValueKey(places[i].key),
                center: spot(places[i]),
                radius: 4 + math.sqrt(math.max(0, places[i].value) / max) * 5,
                selected: places[i].key == shown.key,
                label:
                    '${places[i].name}, ${places[i].display ?? orvainGroupDigits(places[i].value)}',
                onHover: (on) => _hover(i, on),
                onPressed: () {
                  setState(() => _active = i);
                  widget.onPlacePressed?.call(places[i]);
                },
              ),
            AnimatedPositioned(
              duration: still ? Duration.zero : OrvainMotion.durationSlow,
              curve: OrvainMotion.standard,
              left: calloutLeft,
              top: calloutTop,
              width: calloutW,
              child: IgnorePointer(
                child: Semantics(
                  liveRegion: true,
                  child: Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: OrvainSpacing.space3,
                        vertical: OrvainSpacing.space2),
                    decoration: BoxDecoration(
                      color: c.surfaceLight,
                      borderRadius: BorderRadius.circular(OrvainRadius.xl),
                      boxShadow: theme.shadows.soft,
                    ),
                    child: AnimatedSwitcher(
                      duration:
                          still ? Duration.zero : OrvainMotion.durationFast,
                      child: Column(
                        key: ValueKey(shown.key),
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(shown.name,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: theme.text.bodyXs
                                  .copyWith(color: c.contentMuted)),
                          Text(shown.display ?? orvainGroupDigits(shown.value),
                              maxLines: 1,
                              style: theme.text.labelMdBold.copyWith(
                                  color: c.contentPrimary,
                                  fontFeatures: const [
                                    FontFeature.tabularFigures()
                                  ])),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ]),
        ),
      );
    });
  }
}

class _Marker extends StatelessWidget {
  const _Marker({
    super.key,
    required this.center,
    required this.radius,
    required this.selected,
    required this.label,
    required this.onHover,
    required this.onPressed,
  });

  final Offset center;
  final double radius;
  final bool selected;
  final String label;
  final ValueChanged<bool> onHover;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    const hit = 28.0;
    return Positioned(
      left: center.dx - hit / 2,
      top: center.dy - hit / 2,
      width: hit,
      height: hit,
      child: MouseRegion(
        onEnter: (_) => onHover(true),
        onExit: (_) => onHover(false),
        child: OrvainInteractive(
          onPressed: onPressed,
          semanticLabel: label,
          selected: selected,
          builder: (context, states) {
            final focused = states.contains(WidgetState.focused);
            final ring = selected ? c.errorContentOnTint : c.contentFaint;
            return Center(
              child: OrvainFocusRing(
                visible: focused,
                color: c.focusRing,
                radius: radius + 2,
                child: Container(
                  width: (radius + 2) * 2,
                  height: (radius + 2) * 2,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: (selected ? c.errorSurfaceSubtle : c.surfaceLight)
                        .withValues(alpha: 0.85),
                    border: Border.all(color: ring, width: 1.2),
                  ),
                  alignment: Alignment.center,
                  child: Container(
                    width: 5,
                    height: 5,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: selected ? c.errorContentOnTint : c.contentPrimary,
                    ),
                  ),
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

class _DotsPainter extends CustomPainter {
  _DotsPainter({
    required this.k,
    required this.origin,
    required this.heat,
    required this.dot,
    required this.warm,
    required this.hot,
  });

  final double k;
  final Offset origin;
  final List<(Offset, double)> heat;
  final Color dot, warm, hot;

  @override
  void paint(Canvas canvas, Size size) {
    final r = math.max(1.0, k * 0.3);
    final paint = Paint();
    const sigma = 2.4;
    for (var row = 0; row < _land.length; row++) {
      for (var col = 0; col < _cols; col++) {
        if (!_isLand(row, col)) continue;
        final cell = Offset(col + 0.5, row + 0.5);
        var t = 0.0;
        for (final (at, v) in heat) {
          final d = (cell - at).distanceSquared;
          if (d < 100) t += v * math.exp(-d / (2 * sigma * sigma));
        }
        t = t.clamp(0.0, 1.0);
        // five even steps, like the web heat
        final step = t < 0.06
            ? 0
            : t < 0.16
                ? 1
                : t < 0.32
                    ? 2
                    : t < 0.55
                        ? 3
                        : t < 0.8
                            ? 4
                            : 5;
        const shades = [0.0, 0.3, 0.48, 0.66, 0.84, 1.0];
        final shade = shades[step];
        paint.color = step == 0 ? dot : Color.lerp(warm, hot, shade)!;
        canvas.drawCircle(origin + cell * k, step >= 4 ? r * 1.15 : r, paint);
      }
    }
  }

  @override
  bool shouldRepaint(_DotsPainter old) =>
      old.k != k ||
      old.origin != origin ||
      old.heat.length != heat.length ||
      old.dot != dot ||
      old.warm != warm;
}
