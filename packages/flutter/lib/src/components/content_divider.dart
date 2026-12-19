import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';

/// The layout of an [OrvainContentDivider].
enum OrvainContentDividerType {
  /// A plain hairline across the width. The default.
  section,

  /// A hairline with a label in the middle ("Today").
  centerLabel,

  /// A hairline with a small hollow orb in the middle.
  orb,

  /// A label at the start, then the hairline ("Or").
  leftLabel,

  /// A label on a soft band, then the hairline ("Amount & Account").
  solidText,

  /// A hairline with one or more controls in the middle (pass them as
  /// [OrvainContentDivider.child], for example an `OrvainButton`).
  control,
}

/// The label size of a [OrvainContentDividerType.leftLabel] divider.
enum OrvainContentDividerLabelSize {
  /// 14px medium. The default.
  md,

  /// 12px bold: a day line in a feed.
  sm,
}

/// A hairline that splits content, with an optional label, orb or controls.
///
/// ```dart
/// const OrvainContentDivider()
/// const OrvainContentDivider(
///     type: OrvainContentDividerType.centerLabel, label: 'Today')
/// OrvainContentDivider(
///   type: OrvainContentDividerType.control,
///   child: OrvainButton(label: 'Add', variant: OrvainButtonVariant.secondary,
///       size: OrvainButtonSize.xs, pill: true, onPressed: add),
/// )
/// ```
class OrvainContentDivider extends StatelessWidget {
  /// A divider of [type].
  const OrvainContentDivider({
    super.key,
    this.type = OrvainContentDividerType.section,
    this.label,
    this.child,
    this.showDash = true,
    this.labelSize = OrvainContentDividerLabelSize.md,
    this.brand = false,
  });

  /// The layout.
  final OrvainContentDividerType type;

  /// The text of a label divider.
  final String? label;

  /// The controls in the middle of a [OrvainContentDividerType.control]
  /// divider. Several controls go in a `Row`.
  final Widget? child;

  /// Draws the trailing line after a start label.
  final bool showDash;

  /// The size of a [OrvainContentDividerType.leftLabel] label.
  final OrvainContentDividerLabelSize labelSize;

  /// Draws the label and line in the brand colour (a "New" line in a feed).
  final bool brand;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final lineColor = brand ? c.brandBorderTint : c.borderSubtle;
    final centerColor = brand ? c.brandContentOnTint : c.contentSecondary;
    final startColor = brand ? c.brandContentOnTint : c.contentSubtle;

    Widget line() => Expanded(
          child: Container(height: OrvainBorderWidth.sm, color: lineColor),
        );

    // The label keeps its own width but never pushes the lines out.
    Widget text(Color color, {bool small = false}) => _Capped(
          reserve: type == OrvainContentDividerType.centerLabel ? 2 : 1,
          child: Text(
            label ?? '',
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: theme.text.labelMdMedium.copyWith(
              fontSize: small ? 12 : 14,
              fontWeight: small ? FontWeight.w700 : FontWeight.w500,
              height: 1.5,
              color: color,
            ),
          ),
        );

    final startLabel = type == OrvainContentDividerType.leftLabel ||
        type == OrvainContentDividerType.solidText;

    List<Widget> children;
    var gap = OrvainSpacing.space3;
    EdgeInsets padding = EdgeInsets.zero;
    Color? background;

    if (startLabel) {
      children = [
        text(startColor,
            small: type == OrvainContentDividerType.leftLabel &&
                labelSize == OrvainContentDividerLabelSize.sm),
        if (showDash) line(),
      ];
      if (type == OrvainContentDividerType.leftLabel) {
        padding = const EdgeInsets.symmetric(
          horizontal: OrvainSpacing.space2,
          vertical: OrvainSpacing.space0p5,
        );
      } else {
        padding = const EdgeInsets.symmetric(
          horizontal: OrvainSpacing.space4,
          vertical: OrvainSpacing.space1,
        );
        background = c.surfaceSofter;
      }
    } else {
      Widget? middle;
      switch (type) {
        case OrvainContentDividerType.section:
          gap = 0;
        case OrvainContentDividerType.centerLabel:
          middle = text(centerColor);
        case OrvainContentDividerType.orb:
          middle = Container(
            width: 14,
            height: 14,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: c.surfaceLight,
              border: Border.all(color: c.borderSubtle),
            ),
          );
        case OrvainContentDividerType.control:
          middle = child;
        case OrvainContentDividerType.leftLabel:
        case OrvainContentDividerType.solidText:
          break;
      }
      children = [
        line(),
        if (middle != null) middle,
        if (type != OrvainContentDividerType.section) line(),
      ];
    }

    Widget row = Container(
      padding: padding,
      color: background,
      child: LayoutBuilder(
        builder: (context, constraints) => _RowWidth(
          width: constraints.maxWidth,
          child: Row(spacing: gap, children: children),
        ),
      ),
    );

    if (type == OrvainContentDividerType.control) return row;
    final labelled = startLabel || type == OrvainContentDividerType.centerLabel;
    return Semantics(
      container: true,
      label: labelled ? label : null,
      child: ExcludeSemantics(child: row),
    );
  }
}

/// Caps a label at the row's width less the gaps, so the lines are never
/// pushed out of the row.
class _Capped extends StatelessWidget {
  const _Capped({required this.reserve, required this.child});

  /// How many 12px gaps beside the label to keep free.
  final int reserve;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final max = _RowWidth.of(context);
    if (max == null) return child;
    final room = max - reserve * OrvainSpacing.space3;
    return ConstrainedBox(
      constraints: BoxConstraints(maxWidth: room < 0 ? 0 : room),
      child: child,
    );
  }
}

class _RowWidth extends InheritedWidget {
  const _RowWidth({required this.width, required super.child});

  final double width;

  static double? of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType<_RowWidth>()?.width;

  @override
  bool updateShouldNotify(_RowWidth old) => old.width != width;
}
