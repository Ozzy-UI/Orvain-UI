import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The mark drawn between two [OrvainBreadcrumbs] crumbs.
enum OrvainBreadcrumbSeparator {
  /// A thin chevron. The default.
  chevron,

  /// A small arrow.
  arrow,

  /// A forward slash.
  slash,

  /// A dot.
  dot,

  /// Two dots, one over the other.
  colon,

  /// A short arrow head.
  head,

  /// Three dots, one over the other.
  rule,
}

/// One page in an [OrvainBreadcrumbs] trail.
class OrvainBreadcrumb {
  /// A crumb reading [label].
  const OrvainBreadcrumb({
    required this.label,
    this.icon,
    this.home = false,
    this.semanticLabel,
  });

  /// The page name.
  final String label;

  /// A 16px glyph before the label.
  final Widget? icon;

  /// Draws the house glyph before the label (when there is no [icon]).
  final bool home;

  /// A screen reader name, when [label] alone is not enough.
  final String? semanticLabel;
}

/// Where you are: the pages above this one, each a link, then the current
/// page on a soft pill.
///
/// ```dart
/// OrvainBreadcrumbs(
///   items: const [
///     OrvainBreadcrumb(label: 'Home', home: true),
///     OrvainBreadcrumb(label: 'Workspace'),
///     OrvainBreadcrumb(label: 'Projects'),
///     OrvainBreadcrumb(label: 'Orvain'),
///   ],
///   onNavigate: (i) => router.go(paths[i]),
/// )
/// ```
///
/// The last item is the current page. With [maxItems], a long trail folds
/// its middle behind a "…" button that shows every crumb again. The trail
/// wraps onto more lines when it does not fit.
class OrvainBreadcrumbs extends StatefulWidget {
  /// A trail of [items], root first.
  const OrvainBreadcrumbs({
    super.key,
    required this.items,
    this.onNavigate,
    this.separator = OrvainBreadcrumbSeparator.chevron,
    this.maxItems,
    this.itemsBeforeCollapse = 1,
    this.itemsAfterCollapse = 1,
    this.semanticLabel = 'Breadcrumbs',
    this.expandLabel = 'Show all breadcrumbs',
  });

  /// The pages, root first. The last one is the current page.
  final List<OrvainBreadcrumb> items;

  /// Called with the index of a crumb that was pressed. Null makes the
  /// ancestors plain text.
  final ValueChanged<int>? onNavigate;

  /// The mark between crumbs.
  final OrvainBreadcrumbSeparator separator;

  /// Fold the middle of the trail when it has more crumbs than this.
  final int? maxItems;

  /// Crumbs kept before the "…" when folded.
  final int itemsBeforeCollapse;

  /// Crumbs kept after the "…" when folded.
  final int itemsAfterCollapse;

  /// Screen reader name of the trail.
  final String semanticLabel;

  /// Screen reader name of the "…" button.
  final String expandLabel;

  @override
  State<OrvainBreadcrumbs> createState() => _OrvainBreadcrumbsState();
}

class _OrvainBreadcrumbsState extends State<OrvainBreadcrumbs> {
  bool _expanded = false;

  @override
  void didUpdateWidget(OrvainBreadcrumbs oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.items.length != widget.items.length) _expanded = false;
  }

  @override
  Widget build(BuildContext context) {
    final items = widget.items;
    final n = items.length;
    final before = widget.itemsBeforeCollapse;
    final after = widget.itemsAfterCollapse;
    final collapsed = !_expanded &&
        widget.maxItems != null &&
        n > widget.maxItems! &&
        n > before + after;

    // null stands for the "…" slot.
    final slots = <int?>[
      if (collapsed) ...[
        for (var i = 0; i < before; i++) i,
        null,
        for (var i = n - after; i < n; i++) i,
      ] else
        for (var i = 0; i < n; i++) i,
    ];

    final children = <Widget>[];
    for (var s = 0; s < slots.length; s++) {
      final index = slots[s];
      final crumb = index == null
          ? _MoreCrumb(
              label: widget.expandLabel,
              onPressed: () => setState(() => _expanded = true),
            )
          : _Crumb(
              crumb: items[index],
              current: index == n - 1,
              onPressed: widget.onNavigate == null || index == n - 1
                  ? null
                  : () => widget.onNavigate!(index),
            );
      children.add(
        Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            if (s > 0) _SeparatorMark(widget.separator),
            crumb,
          ],
        ),
      );
    }

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.semanticLabel,
      child: Wrap(
        crossAxisAlignment: WrapCrossAlignment.center,
        children: children,
      ),
    );
  }
}

class _Crumb extends StatelessWidget {
  const _Crumb({
    required this.crumb,
    required this.current,
    required this.onPressed,
  });

  final OrvainBreadcrumb crumb;
  final bool current;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    Widget face(Set<WidgetState> states) {
      final hovered = states.contains(WidgetState.hovered);
      final pressed = states.contains(WidgetState.pressed);
      final focused = states.contains(WidgetState.focused);
      final ink = current || hovered || pressed
          ? c.contentPrimary
          : c.contentMutedOnFill;
      final bg = current
          ? c.surfaceSofter
          : pressed
              ? c.surfaceMuted
              : hovered
                  ? c.surfaceSofter
                  : const Color(0x00000000);
      final lead = crumb.icon ?? (crumb.home ? _HomeGlyph(color: ink) : null);
      return OrvainFocusRing(
        visible: focused,
        color: c.focusRing,
        radius: 16,
        child: AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationFast,
          curve: OrvainMotion.standard,
          height: 32,
          padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space2),
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(OrvainRadius.full),
          ),
          child: IconTheme.merge(
            data: IconThemeData(color: ink, size: 16),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space1p5,
              children: [
                if (lead != null) lead,
                ConstrainedBox(
                  constraints: BoxConstraints(maxWidth: current ? 272 : 160),
                  child: Text(
                    crumb.label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.text.labelMdMedium.copyWith(
                      fontSize: 14,
                      fontWeight: current ? FontWeight.w600 : FontWeight.w500,
                      height: 1.4,
                      color: ink,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    if (current || onPressed == null) {
      return Semantics(
        label: crumb.semanticLabel,
        value: current ? 'current page' : null,
        excludeSemantics: crumb.semanticLabel != null,
        child: face(const {}),
      );
    }
    return OrvainInteractive(
      onPressed: onPressed,
      isButton: false,
      semanticLabel: crumb.semanticLabel,
      builder: (context, states) => Semantics(link: true, child: face(states)),
    );
  }
}

class _MoreCrumb extends StatelessWidget {
  const _MoreCrumb({required this.label, required this.onPressed});

  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: label,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        final pressed = states.contains(WidgetState.pressed);
        final focused = states.contains(WidgetState.focused);
        final ink =
            hovered || pressed ? c.contentPrimary : c.contentMutedOnFill;
        return OrvainFocusRing(
          visible: focused,
          color: c.focusRing,
          radius: 16,
          child: AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            curve: OrvainMotion.standard,
            width: 32,
            height: 32,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: pressed
                  ? c.surfaceMuted
                  : hovered
                      ? c.surfaceSofter
                      : const Color(0x00000000),
            ),
            child: SizedBox.square(
              dimension: 16,
              child: CustomPaint(painter: _DotsPainter(ink, vertical: false)),
            ),
          ),
        );
      },
    );
  }
}

class _SeparatorMark extends StatelessWidget {
  const _SeparatorMark(this.type);

  final OrvainBreadcrumbSeparator type;

  @override
  Widget build(BuildContext context) {
    final color = context.orvain.colors.contentOutsideMonth;
    return ExcludeSemantics(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space0p5),
        child: SizedBox(
          width: type == OrvainBreadcrumbSeparator.rule ? 12 : 16,
          height: 32,
          child: Center(
            child: SizedBox.square(
              dimension: 16,
              child: CustomPaint(painter: _SeparatorPainter(type, color)),
            ),
          ),
        ),
      ),
    );
  }
}

Paint _stroke(Color color, double width) => Paint()
  ..color = color
  ..style = PaintingStyle.stroke
  ..strokeWidth = width
  ..strokeCap = StrokeCap.round
  ..strokeJoin = StrokeJoin.round;

// Line widths are in the 24 grid's units, like the web icons.
const double _lineOn24 = 1.6;

class _SeparatorPainter extends CustomPainter {
  _SeparatorPainter(this.type, this.color);

  final OrvainBreadcrumbSeparator type;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    final line = _stroke(color, _lineOn24);
    final fill = Paint()..color = color;
    switch (type) {
      case OrvainBreadcrumbSeparator.chevron:
        canvas.drawPath(
          Path()
            ..moveTo(10, 7)
            ..lineTo(14.29, 11.29)
            ..quadraticBezierTo(14.8, 12, 14.29, 12.71)
            ..lineTo(10, 17),
          line,
        );
      case OrvainBreadcrumbSeparator.arrow:
        canvas.drawPath(
          Path()
            ..moveTo(13.5, 8)
            ..lineTo(17.5, 12)
            ..lineTo(13.5, 16)
            ..moveTo(17.5, 12)
            ..lineTo(6.5, 12),
          line,
        );
      case OrvainBreadcrumbSeparator.slash:
        canvas.drawLine(const Offset(14.6, 4.8), const Offset(9.4, 19.2), line);
      case OrvainBreadcrumbSeparator.dot:
        canvas.drawCircle(const Offset(12, 12), 1.75, fill);
      case OrvainBreadcrumbSeparator.colon:
        canvas.drawCircle(const Offset(12, 8.9), 1.55, fill);
        canvas.drawCircle(const Offset(12, 15.1), 1.55, fill);
      case OrvainBreadcrumbSeparator.head:
        canvas.drawPath(
          Path()
            ..moveTo(10.6, 8.4)
            ..lineTo(14.2, 12)
            ..lineTo(10.6, 15.6),
          _stroke(color, 2),
        );
      case OrvainBreadcrumbSeparator.rule:
        canvas.drawCircle(const Offset(12, 6.2), 1.4, fill);
        canvas.drawCircle(const Offset(12, 12), 1.4, fill);
        canvas.drawCircle(const Offset(12, 17.8), 1.4, fill);
    }
  }

  @override
  bool shouldRepaint(_SeparatorPainter old) =>
      old.type != type || old.color != color;
}

class _DotsPainter extends CustomPainter {
  _DotsPainter(this.color, {required this.vertical});

  final Color color;
  final bool vertical;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    final fill = Paint()..color = color;
    for (final d in const [6.0, 12.0, 18.0]) {
      canvas.drawCircle(vertical ? Offset(12, d) : Offset(d, 12), 1.5, fill);
    }
  }

  @override
  bool shouldRepaint(_DotsPainter old) =>
      old.color != color || old.vertical != vertical;
}

/// The house glyph of the home crumb.
class _HomeGlyph extends StatelessWidget {
  const _HomeGlyph({required this.color});

  final Color color;

  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: 16,
        child: CustomPaint(painter: _HomePainter(color)),
      );
}

class _HomePainter extends CustomPainter {
  _HomePainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    final line = _stroke(color, _lineOn24);
    canvas.drawPath(
      Path()
        ..moveTo(21, 16.08)
        ..lineTo(21, 11.41)
        ..cubicTo(21, 10.01, 20.39, 8.67, 19.32, 7.74)
        ..lineTo(15.32, 4.24)
        ..cubicTo(13.43, 2.59, 10.57, 2.59, 8.68, 4.24)
        ..lineTo(4.68, 7.74)
        ..cubicTo(3.61, 8.67, 3, 10.01, 3, 11.41)
        ..lineTo(3, 16.08)
        ..cubicTo(3, 18.8, 5.24, 21, 8, 21)
        ..lineTo(16, 21)
        ..cubicTo(18.76, 21, 21, 18.8, 21, 16.08)
        ..close()
        ..moveTo(15, 14)
        ..cubicTo(15, 15.66, 13.66, 17, 12, 17)
        ..cubicTo(10.34, 17, 9, 15.66, 9, 14),
      line,
    );
  }

  @override
  bool shouldRepaint(_HomePainter old) => old.color != color;
}
