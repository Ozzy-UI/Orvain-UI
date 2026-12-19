import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'icons.dart';
import 'interactive.dart';

/// The status shown by the tile at the start of an [OrvainDialog] header.
enum OrvainDialogTone {
  /// A grey tile with an info glyph.
  info,

  /// A green tile with a tick.
  success,

  /// An orange tile with a warning triangle.
  warning,

  /// A red tile with an alert glyph.
  error,
}

/// Opens [builder]'s dialog over a dimmed page and returns the value it is
/// closed with.
///
/// ```dart
/// final ok = await showOrvainDialog<bool>(
///   context: context,
///   builder: (context) => OrvainDialog(
///     title: 'Delete project?',
///     description: 'This cannot be undone.',
///     tone: OrvainDialogTone.error,
///     actions: [
///       OrvainButton(
///         label: 'Cancel',
///         variant: OrvainButtonVariant.secondary,
///         intent: OrvainButtonIntent.neutral,
///         size: OrvainButtonSize.sm,
///         pill: true,
///         onPressed: () => Navigator.pop(context, false),
///       ),
///       OrvainButton(
///         label: 'Delete',
///         intent: OrvainButtonIntent.error,
///         size: OrvainButtonSize.sm,
///         pill: true,
///         onPressed: () => Navigator.pop(context, true),
///       ),
///     ],
///   ),
/// );
/// ```
///
/// A tap on the dimmed page closes it unless [barrierDismissible] is false.
/// The Escape key always closes it.
Future<T?> showOrvainDialog<T>({
  required BuildContext context,
  required WidgetBuilder builder,
  bool barrierDismissible = true,
  bool useRootNavigator = true,
  String barrierLabel = 'Close',
}) {
  final colors = context.orvain.colors;
  return Navigator.of(context, rootNavigator: useRootNavigator).push<T>(
    _OrvainDialogRoute<T>(
      builder: builder,
      barrierColor: colors.overlayHeavy,
      barrierDismissible: barrierDismissible,
      barrierLabel: barrierLabel,
      theme: OrvainTheme.of(context),
    ),
  );
}

class _OrvainDialogRoute<T> extends PopupRoute<T> {
  _OrvainDialogRoute({
    required this.builder,
    required this.barrierColor,
    required this.barrierDismissible,
    required this.barrierLabel,
    required this.theme,
  });

  final WidgetBuilder builder;
  final OrvainThemeData theme;

  @override
  final Color barrierColor;

  @override
  final bool barrierDismissible;

  @override
  final String barrierLabel;

  @override
  Duration get transitionDuration => OrvainMotion.durationBase;

  @override
  Duration get reverseTransitionDuration => OrvainMotion.durationExit;

  @override
  Widget buildPage(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
  ) {
    return OrvainTheme(
      data: theme,
      child: Actions(
        actions: {
          DismissIntent: CallbackAction<DismissIntent>(
            onInvoke: (_) => Navigator.of(context).maybePop(),
          ),
        },
        child: Focus(
          autofocus: true,
          child: SafeArea(child: Center(child: Builder(builder: builder))),
        ),
      ),
    );
  }

  @override
  Widget buildTransitions(
    BuildContext context,
    Animation<double> animation,
    Animation<double> secondaryAnimation,
    Widget child,
  ) {
    if (MediaQuery.maybeDisableAnimationsOf(context) ?? false) return child;
    final curved = CurvedAnimation(
      parent: animation,
      curve: OrvainMotion.standard,
    );
    return FadeTransition(
      opacity: curved,
      child: ScaleTransition(
        scale: Tween(begin: OrvainMotion.scaleModal, end: 1.0).animate(curved),
        child: child,
      ),
    );
  }
}

/// The Orvain dialog surface: a header with a title, an optional body and a
/// row of actions. Open it with [showOrvainDialog].
class OrvainDialog extends StatelessWidget {
  /// A dialog titled [title].
  const OrvainDialog({
    super.key,
    required this.title,
    this.description,
    this.tone,
    this.icon,
    this.content,
    this.actions = const [],
    this.stretchActions = false,
    this.showCloseButton = true,
    this.width = 440,
  });

  /// The heading.
  final String title;

  /// A line under the title.
  final String? description;

  /// Shows a status tile before the title.
  final OrvainDialogTone? tone;

  /// Shows this icon in a grey tile before the title, when no [tone] is set.
  final Widget? icon;

  /// The body. It scrolls when it does not fit.
  final Widget? content;

  /// Buttons at the bottom right. Orvain dialog buttons are pills.
  final List<Widget> actions;

  /// Gives every action the same width across the dialog.
  final bool stretchActions;

  /// Shows the × in the top corner.
  final bool showCloseButton;

  /// The width on wide screens. Narrow screens leave 16 on each side.
  final double width;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final screen = MediaQuery.sizeOf(context);

    final tile = _tile(context);
    final header = Padding(
      padding: const EdgeInsets.fromLTRB(24, 24, 24, 20),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OrvainSpacing.space4,
        children: [
          if (tile != null) tile,
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: 6,
              children: [
                Semantics(
                  header: true,
                  child: Text(
                    title,
                    style: theme.text.labelMdMedium.copyWith(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      height: 1.3,
                      color: c.contentPrimary,
                    ),
                  ),
                ),
                if (description != null)
                  Text(
                    description!,
                    style: theme.text.labelMdMedium.copyWith(
                      height: 1.5,
                      color: c.contentMuted,
                    ),
                  ),
              ],
            ),
          ),
          if (showCloseButton)
            Transform.translate(
              offset: const Offset(4, -4),
              child: OrvainCloseButton(
                onPressed: () => Navigator.of(context).maybePop(),
              ),
            ),
        ],
      ),
    );

    final footer = actions.isEmpty
        ? null
        : Container(
            padding: const EdgeInsets.fromLTRB(24, 12, 24, 16),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(color: c.borderSubtle, width: 0.5),
              ),
            ),
            child: stretchActions
                ? Row(
                    spacing: OrvainSpacing.space2,
                    children: [
                      for (final a in actions)
                        Expanded(child: _Stretch(child: a)),
                    ],
                  )
                : Align(
                    alignment: AlignmentDirectional.centerEnd,
                    child: Wrap(
                      spacing: OrvainSpacing.space2,
                      runSpacing: 10,
                      alignment: WrapAlignment.end,
                      children: actions,
                    ),
                  ),
          );

    return Semantics(
      scopesRoute: true,
      namesRoute: true,
      explicitChildNodes: true,
      label: title,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxWidth: math.min(width, screen.width - 32),
          maxHeight: screen.height - 32,
        ),
        child: Container(
          decoration: BoxDecoration(
            color: c.surfaceRaised,
            borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
            boxShadow: theme.shadows.soft,
          ),
          foregroundDecoration: BoxDecoration(
            borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
            border: Border.all(color: c.borderSubtle, width: 0.5),
          ),
          clipBehavior: Clip.antiAlias,
          child: DefaultTextStyle(
            style: theme.text.bodyMd.copyWith(
              height: 1.4,
              color: c.contentPrimary,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                header,
                if (content != null)
                  Flexible(
                    child: SingleChildScrollView(
                      padding: const EdgeInsets.fromLTRB(24, 0, 24, 20),
                      child: content,
                    ),
                  ),
                if (footer != null) footer,
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget? _tile(BuildContext context) {
    final c = context.orvain.colors;
    if (tone == null && icon == null) return null;
    final (bg, fg, glyph) = switch (tone) {
      OrvainDialogTone.error => (
          c.errorSurfaceNotice,
          c.errorContentOnTint,
          OrvainGlyph.error,
        ),
      OrvainDialogTone.warning => (
          c.warningSurfaceNotice,
          c.warningContentOnTint,
          OrvainGlyph.warning,
        ),
      OrvainDialogTone.success => (
          c.successSurfaceNotice,
          c.successContentOnTint,
          OrvainGlyph.success,
        ),
      OrvainDialogTone.info || null => (
          c.surfaceSofter,
          c.contentPrimary,
          OrvainGlyph.info,
        ),
    };
    final plain = tone == null || tone == OrvainDialogTone.info;
    return Container(
      width: 44,
      height: 44,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(OrvainRadius.lg),
        border: plain ? Border.all(color: c.borderSubtle, width: 0.5) : null,
      ),
      child: tone == null && icon != null
          ? IconTheme.merge(
              data: IconThemeData(color: fg, size: 22),
              child: icon!,
            )
          : OrvainGlyphIcon(glyph, size: 22, color: fg),
    );
  }
}

class _Stretch extends StatelessWidget {
  const _Stretch({required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) =>
      SizedBox(width: double.infinity, child: child);
}

/// The small × button used to close dialogs and toasts.
class OrvainCloseButton extends StatelessWidget {
  /// A close button [size] wide.
  const OrvainCloseButton({
    super.key,
    required this.onPressed,
    this.size = 28,
    this.round = false,
    this.semanticLabel = 'Close',
  });

  /// Called on tap.
  final VoidCallback? onPressed;

  /// Box size. Defaults to 28.
  final double size;

  /// A circle instead of a rounded square.
  final bool round;

  /// Screen reader name.
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final radius = round ? size / 2 : OrvainRadius.md;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: semanticLabel,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        final pressed = states.contains(WidgetState.pressed);
        final focused = states.contains(WidgetState.focused);
        final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
        return AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationFast,
          curve: OrvainMotion.standard,
          width: size,
          height: size,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: pressed
                ? c.surfaceSoft
                : hovered
                    ? c.surfaceSofter
                    : const Color(0x00000000),
            borderRadius: BorderRadius.circular(radius),
          ),
          foregroundDecoration: focused
              ? BoxDecoration(
                  borderRadius: BorderRadius.circular(radius),
                  border: Border.all(color: c.focusRing, width: 2),
                )
              : null,
          child: OrvainGlyphIcon(
            OrvainGlyph.close,
            size: 16,
            color: hovered || pressed ? c.contentPrimary : c.contentSecondary,
          ),
        );
      },
    );
  }
}
