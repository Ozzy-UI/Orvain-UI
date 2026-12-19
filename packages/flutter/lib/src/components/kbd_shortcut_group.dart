import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'kbd_key.dart';

/// One key cap in an [OrvainKbdShortcut].
@immutable
class OrvainKbdShortcutKey {
  /// A cap showing [label] and an optional [arrow].
  const OrvainKbdShortcutKey({this.label, this.arrow, this.semanticLabel});

  /// The key text, such as "⌘". Null for an arrow-only cap.
  final String? label;

  /// A direction glyph before the label.
  final OrvainKbdArrow? arrow;

  /// What screen readers read for this key.
  final String? semanticLabel;
}

/// One shortcut in an [OrvainKbdShortcutGroup]: its key caps and what it
/// does.
@immutable
class OrvainKbdShortcut {
  /// A shortcut of [keys], described by [label].
  const OrvainKbdShortcut({required this.keys, this.label});

  /// A shortcut whose caps are plain text, such as `['⌘', 'K']`.
  OrvainKbdShortcut.text(List<String> keys, {this.label})
      : keys = [for (final k in keys) OrvainKbdShortcutKey(label: k)];

  /// The caps, in order.
  final List<OrvainKbdShortcutKey> keys;

  /// What the shortcut does, such as "Navigate". Null for a bare combo.
  final String? label;
}

/// A row of keyboard shortcut hints, such as the footer of a command menu.
/// Wraps onto more lines when it runs out of room.
///
/// ```dart
/// OrvainKbdShortcutGroup(items: [
///   OrvainKbdShortcut(label: 'Navigate', keys: [
///     OrvainKbdShortcutKey(arrow: OrvainKbdArrow.up, semanticLabel: 'Up'),
///     OrvainKbdShortcutKey(arrow: OrvainKbdArrow.down, semanticLabel: 'Down'),
///   ]),
///   OrvainKbdShortcut.text(['⌘', 'K'], label: 'Open'),
/// ])
/// ```
class OrvainKbdShortcutGroup extends StatelessWidget {
  /// A row of [items].
  const OrvainKbdShortcutGroup({
    super.key,
    required this.items,
    this.separator,
    this.size = OrvainKbdKeySize.md,
    this.shadow = false,
    this.quiet = false,
    this.onInk = false,
  });

  /// The shortcuts, left to right.
  final List<OrvainKbdShortcut> items;

  /// Text drawn between shortcuts, such as "·". Null for none.
  final String? separator;

  /// The cap size. The small sizes make a tighter strip with 12px muted
  /// labels.
  final OrvainKbdKeySize size;

  /// Lifts every cap with the soft shadow.
  final bool shadow;

  /// Quiet caps (no hairline, a faint wash).
  final bool quiet;

  /// For a dark surface: the caps, labels and separator take the
  /// surrounding text colour.
  final bool onInk;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final small = size != OrvainKbdKeySize.md;
    final wide = MediaQuery.maybeSizeOf(context)?.width ?? 0;
    final gap = small
        ? OrvainSpacing.space3
        : (wide >= OrvainBreakpoints.tabletMin
            ? OrvainSpacing.space4
            : OrvainSpacing.space3);
    final itemGap = small ? OrvainSpacing.space1 : OrvainSpacing.space2;
    final inherited = DefaultTextStyle.of(context).style.color;

    final labelStyle = theme.text.labelMdMedium.copyWith(
      fontSize: small ? 12 : 14,
      fontWeight: FontWeight.w500,
      height: small ? 1.2 : 1.4,
      color: onInk
          ? inherited ?? c.contentOnDark
          : small
              ? c.contentMuted
              : c.contentSecondary,
    );

    final children = <Widget>[];
    for (var i = 0; i < items.length; i++) {
      final item = items[i];
      if (i > 0 && separator != null) {
        children.add(ExcludeSemantics(
          child: Opacity(
            opacity: onInk ? 0.4 : 1,
            child: Text(
              separator!,
              style: labelStyle.copyWith(
                color: onInk ? inherited ?? c.contentOnDark : c.contentFaint,
              ),
            ),
          ),
        ));
      }
      children.add(Row(
        mainAxisSize: MainAxisSize.min,
        spacing: itemGap,
        children: [
          for (final k in item.keys)
            OrvainKbdKey(
              label: k.label,
              arrow: k.arrow,
              semanticLabel: k.semanticLabel,
              size: size,
              shadow: shadow,
              quiet: quiet,
              onInk: onInk,
            ),
          if (item.label != null && item.label!.isNotEmpty)
            Flexible(
              child: Text(
                item.label!,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: labelStyle,
              ),
            ),
        ],
      ));
    }

    return Wrap(
      spacing: gap,
      runSpacing: small ? OrvainSpacing.space1p5 : OrvainSpacing.space2,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: children,
    );
  }
}
