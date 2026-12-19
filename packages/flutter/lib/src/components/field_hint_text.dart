import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'icons.dart';

/// The colour state of an [OrvainFieldHintText].
enum OrvainHintState {
  /// Grey text and a small grey info icon.
  neutral,

  /// Red text and a larger dark info icon.
  error,

  /// Faint text and a larger dark info icon.
  disabled,

  /// Green text and icon.
  success,

  /// Amber text and a warning icon.
  warning,
}

/// The helper or error line under a form field: an icon, the [hint] text and
/// an optional right-aligned [info] text or character counter.
///
/// ```dart
/// OrvainFieldHintText(hint: 'We never share it.', info: 'Info Here')
/// OrvainFieldHintText(
///   state: OrvainHintState.error,
///   hint: 'Tell us a little more.',
/// )
/// OrvainFieldHintText(count: 212, countMax: 280)
/// ```
///
/// With [count] and [countMax] the info slot shows "212 / 280". It turns amber
/// from 90% of the limit and red with "12 over" past it.
class OrvainFieldHintText extends StatelessWidget {
  /// A field's hint line.
  const OrvainFieldHintText({
    super.key,
    this.state = OrvainHintState.neutral,
    this.hint,
    this.info,
    this.showIcon = true,
    this.icon,
    this.count,
    this.countMax,
    this.countFrom = 0,
    this.countOverText,
  });

  /// Colours and icon.
  final OrvainHintState state;

  /// The message next to the icon.
  final String? hint;

  /// Right-aligned text, such as a note. Hidden when a counter shows.
  final String? info;

  /// Whether the icon shows before [hint].
  final bool showIcon;

  /// Replaces the default icon.
  final Widget? icon;

  /// The current count, for the counter.
  final int? count;

  /// The limit of the counter.
  final int? countMax;

  /// Share of the limit (0 to 1) below which the counter is hidden but keeps
  /// its place.
  final double countFrom;

  /// Words shown past the limit in place of "12 over".
  final String? countOverText;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    final Color textColor;
    Color infoColor = c.contentSecondary;
    final Color iconColor;
    var iconSize = 16.0;
    switch (state) {
      case OrvainHintState.neutral:
        textColor = c.contentSecondary;
        iconColor = c.contentSubtle;
      case OrvainHintState.error:
        textColor = c.errorContentDefault;
        iconColor = c.contentPrimary;
        iconSize = 20;
      case OrvainHintState.disabled:
        textColor = c.contentDisabled;
        infoColor = c.contentDisabled;
        iconColor = c.contentPrimary;
        iconSize = 20;
      case OrvainHintState.success:
        textColor = c.successContentDefault;
        iconColor = c.successBorderFocused;
      case OrvainHintState.warning:
        textColor = c.warningContentDefault;
        iconColor = c.warningContentDefault;
    }

    final style = theme.text.captionMd.copyWith(
      fontSize: 12,
      fontWeight: FontWeight.w500,
      height: 1.5,
      letterSpacing: 0,
    );
    final hasHint = hint != null && hint!.isNotEmpty;

    Widget? end;
    if (count != null && countMax != null) {
      final over = count! > countMax!;
      final warn = !over && count! >= countMax! * 0.9;
      final hidden = count! < countMax! * countFrom;
      final text = over
          ? (countOverText ?? '${count! - countMax!} over')
          : '$count / $countMax';
      end = AnimatedOpacity(
        opacity: hidden ? 0 : 1,
        duration: still ? Duration.zero : OrvainMotion.durationBase,
        curve: OrvainMotion.standard,
        child: Semantics(
          liveRegion: over,
          child: Text(
            text,
            maxLines: 1,
            style: style.copyWith(
              color: over
                  ? c.errorContentDefault
                  : warn
                      ? c.warningContentDefault
                      : infoColor,
              fontFeatures: const [FontFeature.tabularFigures()],
            ),
          ),
        ),
      );
    } else if (info != null && info!.isNotEmpty) {
      end = Text(info!,
          textAlign: TextAlign.end, style: style.copyWith(color: infoColor));
    }

    if (!hasHint && end == null) return const SizedBox.shrink();

    return LayoutBuilder(
      builder: (context, constraints) => Row(
        spacing: OrvainSpacing.space1p5,
        children: [
          if (hasHint && showIcon)
            ExcludeSemantics(
              child: icon ??
                  OrvainGlyphIcon(
                    state == OrvainHintState.warning
                        ? OrvainGlyph.warning
                        : OrvainGlyph.info,
                    size: iconSize,
                    color: iconColor,
                    // A 1px line at either size on the 20-unit grid.
                    strokeWidth: 20 / iconSize,
                  ),
            ),
          if (hasHint)
            Expanded(
              child: Semantics(
                // Its own node, so a new message is read out on its own.
                container: true,
                liveRegion: true,
                child: Text(hint!, style: style.copyWith(color: textColor)),
              ),
            )
          else
            const Spacer(),
          if (end != null)
            ConstrainedBox(
              // The info text takes at most half the row; a counter keeps
              // its width.
              constraints: BoxConstraints(
                maxWidth: count != null && countMax != null
                    ? double.infinity
                    : constraints.maxWidth / 2,
              ),
              child: end,
            ),
        ],
      ),
    );
  }
}
