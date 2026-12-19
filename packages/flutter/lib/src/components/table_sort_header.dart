import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The sort state of a column.
enum OrvainSortDirection {
  /// Sortable, not sorted.
  none,

  /// Sorted A to Z, smallest first. The arrow points up.
  ascending,

  /// Sorted Z to A, largest first. The arrow points down.
  descending,
}

/// A table column header: a 12px label in muted ink, and, when the column is
/// sortable, a pill button with a sort arrow.
///
/// The arrow fades in on hover and focus, stays on while the column is
/// sorted and turns over for descending. Pressing the header calls [onSort];
/// cycle [sort] in your own state.
///
/// ```dart
/// OrvainTableSortHeader(
///   label: 'Company name',
///   sort: sortColumn == 0 ? direction : OrvainSortDirection.none,
///   onSort: () => setState(() => cycle(0)),
/// )
/// ```
class OrvainTableSortHeader extends StatelessWidget {
  /// A header reading [label]. Leave [sort] null for a column that does not
  /// sort.
  const OrvainTableSortHeader({
    super.key,
    required this.label,
    this.sort,
    this.onSort,
    this.alignEnd = false,
    this.bold = false,
    this.width,
    this.semanticLabel,
  });

  /// The column name, in sentence case.
  final String label;

  /// The sort state. Null draws a plain label.
  final OrvainSortDirection? sort;

  /// Called when the sortable header is pressed (tap, Enter or Space).
  final VoidCallback? onSort;

  /// Right-aligns the header and puts the arrow first, for number columns.
  final bool alignEnd;

  /// The bold weight instead of semibold.
  final bool bold;

  /// The cell width. Null fills what it is given.
  final double? width;

  /// Screen reader name of the button, when [label] alone is not enough.
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final style = theme.text.labelSmMedium.copyWith(
      fontSize: 12,
      fontWeight: bold ? FontWeight.w700 : FontWeight.w600,
      height: 1.4,
      letterSpacing: 0,
    );

    Widget content;
    if (sort == null) {
      content = Semantics(
        header: true,
        child: Text(
          label,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: style.copyWith(color: c.contentMuted),
        ),
      );
    } else {
      content = _SortButton(
        label: label,
        sort: sort!,
        onSort: onSort,
        alignEnd: alignEnd,
        style: style,
        semanticLabel: semanticLabel,
      );
    }

    return SizedBox(
      width: width,
      height: 40,
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space3),
        child: Align(
          alignment: alignEnd
              ? AlignmentDirectional.centerEnd
              : AlignmentDirectional.centerStart,
          child: content,
        ),
      ),
    );
  }
}

class _SortButton extends StatelessWidget {
  const _SortButton({
    required this.label,
    required this.sort,
    required this.onSort,
    required this.alignEnd,
    required this.style,
    required this.semanticLabel,
  });

  final String label;
  final OrvainSortDirection sort;
  final VoidCallback? onSort;
  final bool alignEnd;
  final TextStyle style;
  final String? semanticLabel;

  // The pill's own side padding. The button hangs out by it, so the label
  // lines up with the column's other cells.
  static const double _pad = OrvainSpacing.space3p5;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final sorted = sort != OrvainSortDirection.none;
    final value = switch (sort) {
      OrvainSortDirection.none => 'not sorted',
      OrvainSortDirection.ascending => 'sorted ascending',
      OrvainSortDirection.descending => 'sorted descending',
    };
    final dir = Directionality.of(context);
    final hang =
        (alignEnd ? _pad : -_pad) * (dir == TextDirection.rtl ? -1 : 1);

    return Transform.translate(
      offset: Offset(hang, 0),
      child: Semantics(
        header: true,
        value: value,
        child: OrvainInteractive(
          onPressed: onSort,
          semanticLabel: semanticLabel,
          builder: (context, states) {
            final hovered = states.contains(WidgetState.hovered);
            final pressed = states.contains(WidgetState.pressed);
            final focused = states.contains(WidgetState.focused);
            final ink = hovered || sorted ? c.contentPrimary : c.contentMuted;
            final arrowOpacity = sorted
                ? 1.0
                : hovered || focused
                    ? 0.55
                    : 0.0;
            final fast = still ? Duration.zero : OrvainMotion.durationFast;
            final arrow = AnimatedOpacity(
              opacity: arrowOpacity,
              duration: fast,
              curve: OrvainMotion.standard,
              child: AnimatedRotation(
                turns: sort == OrvainSortDirection.descending ? 0.5 : 0,
                duration: still ? Duration.zero : OrvainMotion.durationBase,
                curve: OrvainMotion.standard,
                child: SizedBox.square(
                  dimension: 14,
                  child: CustomPaint(painter: _ArrowUpPainter(ink)),
                ),
              ),
            );
            final text = Flexible(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: style.copyWith(color: ink),
              ),
            );
            return OrvainFocusRing(
              visible: focused,
              color: c.focusRing,
              radius: 14,
              child: AnimatedContainer(
                duration: fast,
                curve: OrvainMotion.standard,
                height: 28,
                padding: const EdgeInsets.symmetric(horizontal: _pad),
                decoration: BoxDecoration(
                  color: pressed
                      ? c.surfaceSoft
                      : hovered
                          ? c.surfaceSofter
                          : const Color(0x00000000),
                  borderRadius: BorderRadius.circular(OrvainRadius.full),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: OrvainSpacing.space1p5,
                  children: alignEnd ? [arrow, text] : [text, arrow],
                ),
              ),
            );
          },
        ),
      ),
    );
  }
}

class _ArrowUpPainter extends CustomPainter {
  _ArrowUpPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    canvas.drawPath(
      Path()
        ..moveTo(12, 20)
        ..lineTo(12, 4)
        ..moveTo(5, 11)
        ..lineTo(12, 4)
        ..lineTo(19, 11),
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.8
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_ArrowUpPainter old) => old.color != color;
}
