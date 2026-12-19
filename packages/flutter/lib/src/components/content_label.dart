import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'button.dart';
import 'interactive.dart';

/// One trailing 40px round icon button of an [OrvainContentLabel].
@immutable
class OrvainContentLabelAction {
  /// An action showing [icon], named [label] for screen readers.
  const OrvainContentLabelAction({
    required this.icon,
    required this.label,
    required this.onPressed,
  });

  /// The icon.
  final Widget icon;

  /// The screen reader name of the icon-only button.
  final String label;

  /// Called on tap. Null disables the button.
  final VoidCallback? onPressed;
}

/// A leading visual (a logo, a brand mark), a label with an optional second
/// line and, on the interactive row, trailing icon buttons.
///
/// ```dart
/// OrvainContentLabel(
///   leading: Image.asset('assets/google.png'),
///   label: 'Google',
///   description: 'Connected on 3 May',
/// )
/// ```
class OrvainContentLabel extends StatelessWidget {
  /// A content label reading [label].
  const OrvainContentLabel({
    super.key,
    required this.label,
    this.description,
    this.leading,
    this.interactive = false,
    this.actions = const [],
    this.onPressed,
  });

  /// The primary text.
  final String label;

  /// A second line under the label.
  final String? description;

  /// The leading visual, filling a 40 square.
  final Widget? leading;

  /// Pads the row like a menu row (12 padding, 16 corners) with a soft fill
  /// on hover and focus. When false the label is a plain, unpadded line.
  final bool interactive;

  /// Trailing 40px round icon buttons.
  final List<OrvainContentLabelAction> actions;

  /// Makes the whole interactive row tappable.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    final text = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: OrvainSpacing.space1,
      children: [
        Text(
          label,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: theme.text.labelMdMedium.copyWith(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            height: 1.4,
            color: c.contentPrimary,
          ),
        ),
        if (description != null && description!.isNotEmpty)
          Text(
            description!,
            style: theme.text.bodySm.copyWith(
              fontSize: 14,
              color: c.contentSecondary,
            ),
          ),
      ],
    );

    Widget row(bool lit) {
      Widget content = Row(
        spacing: OrvainSpacing.space3,
        children: [
          if (leading != null)
            ExcludeSemantics(
              child: SizedBox.square(dimension: 40, child: leading),
            ),
          Expanded(child: text),
          if (actions.isNotEmpty)
            Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space3,
              children: [
                for (final a in actions)
                  OrvainButton.icon(
                    icon: a.icon,
                    semanticLabel: a.label,
                    onPressed: a.onPressed,
                    variant: OrvainButtonVariant.secondary,
                    intent: OrvainButtonIntent.neutral,
                    size: OrvainButtonSize.sm,
                    pill: true,
                  ),
              ],
            ),
        ],
      );
      if (!interactive) return content;
      return AnimatedContainer(
        duration: still ? Duration.zero : OrvainMotion.durationFast,
        curve: OrvainMotion.standard,
        constraints: const BoxConstraints(minHeight: 44),
        padding: const EdgeInsets.all(OrvainSpacing.space3),
        decoration: BoxDecoration(
          color: lit ? c.surfaceSofter : c.surfaceSofter.withAlpha(0),
          borderRadius: BorderRadius.circular(OrvainRadius.xl),
        ),
        child: content,
      );
    }

    if (!interactive) {
      return Semantics(container: true, label: label, child: row(false));
    }
    if (onPressed != null) {
      return OrvainInteractive(
        onPressed: onPressed,
        builder: (context, states) => row(
          states.contains(WidgetState.hovered) ||
              states.contains(WidgetState.focused),
        ),
      );
    }
    return _HoverRow(builder: row);
  }
}

/// Tracks pointer hover and focus inside the row for its soft fill.
class _HoverRow extends StatefulWidget {
  const _HoverRow({required this.builder});

  final Widget Function(bool lit) builder;

  @override
  State<_HoverRow> createState() => _HoverRowState();
}

class _HoverRowState extends State<_HoverRow> {
  bool _hovered = false;
  bool _focused = false;

  @override
  Widget build(BuildContext context) {
    return Semantics(
      container: true,
      child: MouseRegion(
        onEnter: (_) => setState(() => _hovered = true),
        onExit: (_) => setState(() => _hovered = false),
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (v) => setState(() => _focused = v),
          child: widget.builder(_hovered || _focused),
        ),
      ),
    );
  }
}
