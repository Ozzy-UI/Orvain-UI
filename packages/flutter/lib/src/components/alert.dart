import 'package:flutter/widgets.dart';

import '../generated/colors.g.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'button.dart';
import 'icons.dart';
import 'interactive.dart';

/// The status of an [OrvainAlert].
enum OrvainAlertIntent {
  /// Blue "i". The default.
  info,

  /// Green tick.
  success,

  /// Orange warning triangle.
  warning,

  /// Red exclamation mark.
  error,

  /// Blue refresh arrow: a new feature or an update.
  update,
}

/// The surface of an [OrvainAlert].
enum OrvainAlertLook {
  /// The soft alert: the lightest grey, flat. It sits in the page or a card.
  /// The default.
  wash,

  /// The raised alert: white with a hairline and the soft shadow. It floats
  /// over content.
  card,
}

/// Where an [OrvainAlert]'s actions go.
enum OrvainAlertActionsPlacement {
  /// Under the text. The default.
  below,

  /// On the title line, before the ×: the one-line alert. Use it with a
  /// title and no body.
  inline,
}

/// An inline message: a status square, a title, an optional body, pill
/// actions and a round ×.
///
/// ```dart
/// OrvainAlert(
///   intent: OrvainAlertIntent.warning,
///   title: 'Your trial ends in 3 days',
///   body: 'Add a card to keep your projects.',
///   actions: [
///     OrvainButton(
///       label: 'Add card',
///       size: OrvainButtonSize.xs,
///       pill: true,
///       intent: OrvainButtonIntent.neutral,
///       onPressed: addCard,
///     ),
///   ],
///   onDismiss: () => setState(() => shown = false),
/// )
/// ```
class OrvainAlert extends StatelessWidget {
  /// An alert reading [title].
  const OrvainAlert({
    super.key,
    required this.title,
    this.body,
    this.intent = OrvainAlertIntent.info,
    this.look = OrvainAlertLook.wash,
    this.actions = const [],
    this.actionsPlacement = OrvainAlertActionsPlacement.below,
    this.onDismiss,
    this.dismissLabel = 'Dismiss',
    this.icon,
    this.busy = false,
    this.live = false,
  });

  /// The title line.
  final String title;

  /// Text under the title.
  final String? body;

  /// The status: sets the glyph and its colour.
  final OrvainAlertIntent intent;

  /// The soft [OrvainAlertLook.wash] or the raised [OrvainAlertLook.card].
  final OrvainAlertLook look;

  /// Pill buttons, usually [OrvainButton]s of size xs.
  final List<Widget> actions;

  /// Under the text, or on the title line.
  final OrvainAlertActionsPlacement actionsPlacement;

  /// Shows the × and calls this when it is pressed.
  final VoidCallback? onDismiss;

  /// Screen reader name of the ×.
  final String dismissLabel;

  /// Replaces the status glyph inside the square.
  final Widget? icon;

  /// Turns a spinner in the status square.
  final bool busy;

  /// Announces the alert when it appears. Use it for alerts that show up
  /// after something happened, not for ones that are there from the start.
  final bool live;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final wash = look == OrvainAlertLook.wash;
    final tone = _tone(c, intent);
    final inline = actionsPlacement == OrvainAlertActionsPlacement.inline;

    final square = Container(
      width: 32,
      height: 32,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: wash ? c.surfaceLight : c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.md),
      ),
      child: IconTheme.merge(
        data: IconThemeData(color: tone, size: 18),
        child: icon ??
            (busy
                ? OrvainSpinner(size: 18, color: tone)
                : switch (intent) {
                    OrvainAlertIntent.info =>
                      const OrvainGlyphIcon(OrvainGlyph.info, size: 18),
                    OrvainAlertIntent.success =>
                      const OrvainGlyphIcon(OrvainGlyph.success, size: 18),
                    OrvainAlertIntent.warning =>
                      const OrvainGlyphIcon(OrvainGlyph.warning, size: 18),
                    OrvainAlertIntent.error =>
                      const OrvainGlyphIcon(OrvainGlyph.error, size: 18),
                    OrvainAlertIntent.update =>
                      _RefreshGlyph(color: tone, size: 18),
                  }),
      ),
    );

    final titleText = Text(
      title,
      style: theme.text.labelMdMedium.copyWith(
        fontSize: 14,
        fontWeight: FontWeight.w600,
        height: 1.4,
        letterSpacing: 0,
        color: c.contentPrimary,
      ),
    );
    final bodyText = body == null
        ? null
        : Text(
            body!,
            style: theme.text.labelMdMedium.copyWith(
              fontSize: 14,
              fontWeight: FontWeight.w500,
              height: 1.4,
              color: wash ? c.contentSecondary : c.contentMutedOnFill,
            ),
          );
    final acts = actions.isEmpty
        ? null
        : Wrap(
            spacing: OrvainSpacing.space2,
            runSpacing: OrvainSpacing.space2,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: actions,
          );
    final dismiss = onDismiss == null
        ? null
        : _AlertCloseButton(
            onPressed: onDismiss!,
            label: dismissLabel,
            wash: wash,
          );

    final Widget row;
    if (inline) {
      row = Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OrvainSpacing.space3,
        children: [
          square,
          Expanded(
            child: ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 32),
              child: Align(
                alignment: AlignmentDirectional.centerStart,
                heightFactor: 1,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  spacing: OrvainSpacing.space0p5,
                  children: [titleText, if (bodyText != null) bodyText],
                ),
              ),
            ),
          ),
          if (actions.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(left: OrvainSpacing.space1),
              child: SizedBox(
                height: 32,
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: OrvainSpacing.space2,
                  children: actions,
                ),
              ),
            ),
          if (dismiss != null) dismiss,
        ],
      );
    } else {
      row = Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OrvainSpacing.space3,
        children: [
          square,
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(top: OrvainSpacing.space1p5),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: OrvainSpacing.space0p5,
                children: [
                  titleText,
                  if (bodyText != null) bodyText,
                  if (acts != null)
                    Padding(
                      padding: const EdgeInsets.only(top: OrvainSpacing.space3),
                      child: acts,
                    ),
                ],
              ),
            ),
          ),
          if (dismiss != null) dismiss,
        ],
      );
    }

    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return Semantics(
      container: true,
      liveRegion: live,
      child: AnimatedContainer(
        duration: still ? Duration.zero : OrvainMotion.durationSlower,
        curve: OrvainMotion.standard,
        padding: const EdgeInsets.fromLTRB(
          OrvainSpacing.space3p5,
          OrvainSpacing.space3p5,
          OrvainSpacing.space3,
          OrvainSpacing.space3p5,
        ),
        decoration: BoxDecoration(
          color: wash ? c.surfaceSofter : c.surfaceDefault,
          borderRadius: BorderRadius.circular(OrvainRadius.xl),
          boxShadow: wash
              ? null
              : [
                  BoxShadow(color: c.borderSubtle, spreadRadius: 1),
                  ...theme.shadows.soft,
                ],
        ),
        child: row,
      ),
    );
  }
}

Color _tone(OrvainColors c, OrvainAlertIntent intent) => switch (intent) {
      OrvainAlertIntent.info ||
      OrvainAlertIntent.update =>
        c.brandContentOnTint,
      OrvainAlertIntent.success => c.successContentOnTint,
      OrvainAlertIntent.warning => c.warningContentOnTint,
      OrvainAlertIntent.error => c.errorContentOnTint,
    };

class _AlertCloseButton extends StatelessWidget {
  const _AlertCloseButton({
    required this.onPressed,
    required this.label,
    required this.wash,
  });

  final VoidCallback onPressed;
  final String label;
  final bool wash;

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
        final hoverWash = wash ? c.surfaceSoft : c.surfaceSofter;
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
                  ? c.surfaceSoft
                  : hovered
                      ? hoverWash
                      : const Color(0x00000000),
            ),
            child: OrvainGlyphIcon(
              OrvainGlyph.close,
              size: 16,
              color: hovered || pressed ? c.contentPrimary : c.contentSecondary,
            ),
          ),
        );
      },
    );
  }
}

/// The "update" glyph: an open circle with an arrow head at its end.
class _RefreshGlyph extends StatelessWidget {
  const _RefreshGlyph({required this.color, required this.size});

  final Color color;
  final double size;

  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: size,
        child: CustomPaint(painter: _RefreshPainter(color)),
      );
}

class _RefreshPainter extends CustomPainter {
  _RefreshPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.92
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    final path = Path()
      ..moveTo(21, 12)
      ..cubicTo(21, 16.97, 16.97, 21, 12, 21)
      ..cubicTo(7.03, 21, 3, 16.97, 3, 12)
      ..cubicTo(3, 7.03, 7.03, 3, 12, 3)
      ..cubicTo(15.33, 3, 18.24, 4.81, 19.8, 7.5)
      ..moveTo(19.8, 7.5)
      ..lineTo(19.8, 3);
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(_RefreshPainter old) => old.color != color;
}
