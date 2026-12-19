import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'icons.dart';

/// The header of a form field: a title, a red asterisk or a muted
/// "(Optional)", an info icon or an [action], and a hint line under it.
///
/// The text fields, the radio and the code input draw their header with it.
/// Use it on its own above a custom control.
///
/// ```dart
/// OrvainFieldLabel(
///   label: 'Email',
///   required: true,
///   showInfo: true,
///   hint: 'We never share it.',
/// )
/// ```
class OrvainFieldLabel extends StatelessWidget {
  /// A field header.
  const OrvainFieldLabel({
    super.key,
    required this.label,
    this.required = false,
    this.optional = false,
    this.optionalText = '(Optional)',
    this.showInfo = false,
    this.infoFancy = false,
    this.action,
    this.hint,
    this.enabled = true,
  });

  /// The title.
  final String label;

  /// Shows a red asterisk after the title. Hides "(Optional)".
  final bool required;

  /// Shows the muted [optionalText] after the title. Ignored when [required].
  final bool optional;

  /// The word shown for [optional].
  final String optionalText;

  /// Shows a small info icon at the end of the title row.
  final bool showInfo;

  /// Draws the info icon in the primary ink instead of the faint grey.
  final bool infoFancy;

  /// A widget at the end of the title row, such as a small tip button.
  final Widget? action;

  /// A quieter line under the title.
  final String? hint;

  /// When false, the title and hint use the disabled ink.
  final bool enabled;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final titleStyle = theme.text.labelMdMedium.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w600,
      height: 18 / 14,
      letterSpacing: -0.14,
      color: enabled ? c.contentPrimary : c.contentDisabled,
    );
    final muted = enabled ? c.contentMutedOnFill : c.contentDisabled;

    final title = Text.rich(
      TextSpan(
        text: label,
        children: [
          if (required)
            WidgetSpan(
              alignment: PlaceholderAlignment.baseline,
              baseline: TextBaseline.alphabetic,
              child: Padding(
                padding: const EdgeInsetsDirectional.only(start: 2),
                child: ExcludeSemantics(
                  child: Text(
                    '*',
                    style: titleStyle.copyWith(
                      fontWeight: FontWeight.w700,
                      color:
                          enabled ? c.errorContentDefault : c.contentDisabled,
                    ),
                  ),
                ),
              ),
            )
          else if (optional)
            TextSpan(
              text: ' $optionalText',
              style: TextStyle(fontWeight: FontWeight.w500, color: muted),
            ),
        ],
      ),
      style: titleStyle,
    );

    final row = Row(
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space1,
      children: [
        Flexible(child: title),
        if (showInfo)
          ExcludeSemantics(
            child: OrvainGlyphIcon(
              OrvainGlyph.info,
              size: 16,
              // 1px line at 16px on the 20-unit grid.
              strokeWidth: 1.25,
              color: !enabled
                  ? c.contentDisabled
                  : infoFancy
                      ? c.contentPrimary
                      : c.contentDisabled,
            ),
          ),
        if (action != null) action!,
      ],
    );

    if (hint == null || hint!.isEmpty) return row;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space1,
      children: [
        row,
        Padding(
          // The hint sits 2px further from the field than the title does.
          padding: const EdgeInsets.only(bottom: 2),
          child: Text(
            hint!,
            style: theme.text.captionMd.copyWith(
              fontSize: 12.5,
              fontWeight: FontWeight.w500,
              height: 17 / 12.5,
              letterSpacing: 0,
              color: muted,
            ),
          ),
        ),
      ],
    );
  }
}
