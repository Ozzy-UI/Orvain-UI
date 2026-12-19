import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'badge.dart';
import 'icons.dart';
import 'interactive.dart';

/// The highlight and tick colour of an [OrvainSelectOption].
enum OrvainSelectOptionTone {
  /// A soft grey highlight and a dark tick. The default.
  neutral,

  /// The chosen label and its tick in the brand blue.
  brand,
}

/// One row of a dropdown or select list: an optional icon, a label with a
/// grey sub-label, a description line, a badge and a trailing tick.
///
/// ```dart
/// OrvainSelectOption(
///   label: 'Cherry',
///   selected: value == 'cherry',
///   onPressed: () => setState(() => value = 'cherry'),
/// )
/// OrvainSelectOption(
///   label: 'Mango',
///   description: 'In season from May',
///   onPressed: () => pick('mango'),
/// )
/// ```
class OrvainSelectOption extends StatelessWidget {
  /// A list row.
  const OrvainSelectOption({
    super.key,
    required this.label,
    this.onPressed,
    this.enabled = true,
    this.selected = false,
    this.active = false,
    this.multiple = false,
    this.icon,
    this.subLabel,
    this.description,
    this.badge,
    this.trailing,
    this.tone = OrvainSelectOptionTone.neutral,
    this.sharedHighlight = false,
    this.focusNode,
    this.autofocus = false,
  });

  /// The row's text.
  final String label;

  /// Called when the row is tapped or activated with a key.
  final VoidCallback? onPressed;

  /// When false, the row is greyed out and cannot be chosen.
  final bool enabled;

  /// Whether this is the chosen row: a soft fill and a tick.
  final bool selected;

  /// Whether this is the keyboard-highlighted row: the soft fill.
  final bool active;

  /// For a multi-select list: the tick keeps its place on every row.
  final bool multiple;

  /// A leading icon, drawn at 20px in a 32px slot.
  final Widget? icon;

  /// Grey text after the label, such as "(Sublabel)".
  final String? subLabel;

  /// A grey line under the label.
  final String? description;

  /// A small pill after the label, such as "New".
  final String? badge;

  /// Content before the tick, such as a count. The tick then keeps its place
  /// on every row so the column lines up.
  final Widget? trailing;

  /// Highlight and tick colours.
  final OrvainSelectOptionTone tone;

  /// Leaves the row unpainted, for a list that slides one highlight behind
  /// its rows.
  final bool sharedHighlight;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    return OrvainInteractive(
      onPressed: enabled ? onPressed : null,
      focusNode: focusNode,
      autofocus: autofocus,
      isButton: false,
      selected: selected,
      builder: (context, states) {
        final disabled = !enabled;
        final hovered =
            onPressed != null && states.contains(WidgetState.hovered);
        final focused = states.contains(WidgetState.focused);
        final lit = !disabled && (hovered || selected || active);
        final brand = tone == OrvainSelectOptionTone.brand;

        final labelColor = disabled
            ? c.contentDisabled
            : brand && selected
                ? c.brandContentDefault
                : c.contentPrimary;
        final subColor = disabled ? c.contentDisabled : c.contentSecondary;
        final tickColor = disabled
            ? c.contentDisabled
            : brand
                ? c.brandContentDefault
                : c.contentPrimary;

        final base = theme.text.labelMdMedium.copyWith(
          fontSize: 14,
          height: 1.4,
          fontWeight: FontWeight.w500,
          color: labelColor,
        );
        final quiet =
            base.copyWith(fontWeight: FontWeight.w400, color: subColor);

        final showTick = multiple || selected || trailing != null;
        final tick = Visibility.maintain(
          visible: selected,
          child: OrvainGlyphIcon(
            OrvainGlyph.check,
            size: 16,
            color: tickColor,
            strokeWidth: 1.7,
          ),
        );

        return AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationFast,
          curve: OrvainMotion.standard,
          constraints: const BoxConstraints(minHeight: 44),
          padding: const EdgeInsets.all(OrvainSpacing.space3),
          decoration: BoxDecoration(
            color: sharedHighlight || disabled
                ? const Color(0x00000000)
                : lit
                    ? c.surfaceSofter
                    : c.surfaceLight,
            borderRadius: BorderRadius.circular(OrvainRadius.xl),
          ),
          foregroundDecoration: focused && !disabled
              ? BoxDecoration(
                  borderRadius: BorderRadius.circular(OrvainRadius.xl),
                  border: Border.all(color: c.focusRing, width: 2),
                )
              : null,
          child: Row(
            spacing: OrvainSpacing.space3,
            children: [
              if (icon != null)
                SizedBox.square(
                  dimension: 32,
                  child: Center(
                    child: IconTheme.merge(
                      data: IconThemeData(color: labelColor, size: 20),
                      child: ExcludeSemantics(child: icon!),
                    ),
                  ),
                ),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  spacing: OrvainSpacing.space1,
                  children: [
                    Row(
                      spacing: OrvainSpacing.space1,
                      children: [
                        Flexible(
                          child: Text(
                            label,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: base,
                          ),
                        ),
                        if (subLabel != null)
                          Text(subLabel!, maxLines: 1, style: quiet),
                        if (badge != null)
                          OrvainBadge(
                            label: badge!,
                            appearance: OrvainBadgeAppearance.lighter,
                            size: OrvainBadgeSize.xs,
                            disabled: disabled,
                          ),
                      ],
                    ),
                    if (description != null) Text(description!, style: quiet),
                  ],
                ),
              ),
              if (trailing != null)
                DefaultTextStyle.merge(style: quiet, child: trailing!),
              if (showTick) ExcludeSemantics(child: tick),
            ],
          ),
        );
      },
    );
  }
}
