import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'avatar.dart';
import 'interactive.dart';

/// A person's avatar as a button (opens a profile, a menu or a team panel),
/// or the "+n" overflow pill of an avatar stack.
///
/// ```dart
/// OrvainAvatarButton(name: 'Chris Bell', presence: OrvainPresence.online,
///     onPressed: openProfile)
/// OrvainAvatarButton.count('3', semanticLabel: '3 more members',
///     onPressed: openTeam)
/// ```
///
/// Hover dims the face a little; keyboard focus draws the ring. A null
/// [onPressed] disables the button.
class OrvainAvatarButton extends StatelessWidget {
  /// A face button for [name].
  const OrvainAvatarButton({
    super.key,
    required this.onPressed,
    this.name,
    this.image,
    this.initials,
    this.tone = OrvainAvatarTone.neutral,
    this.size = 32,
    this.presence,
    this.semanticLabel,
    this.expanded = false,
    this.focusNode,
    this.autofocus = false,
  }) : count = null;

  /// The "+[count]" overflow pill, as tall as the faces of a [size] stack.
  /// Give it a [semanticLabel] that says what it opens.
  const OrvainAvatarButton.count(
    String this.count, {
    super.key,
    required this.onPressed,
    this.size = 32,
    this.semanticLabel,
    this.expanded = false,
    this.focusNode,
    this.autofocus = false,
  })  : name = null,
        image = null,
        initials = null,
        tone = OrvainAvatarTone.neutral,
        presence = null;

  /// Called on tap, Enter or Space. Null disables the button.
  final VoidCallback? onPressed;

  /// The person's name: names the button and gives the initials.
  final String? name;

  /// The photo. Without it the initials show.
  final ImageProvider? image;

  /// Initials to show instead of the ones taken from [name].
  final String? initials;

  /// The colour of the initials disc.
  final OrvainAvatarTone tone;

  /// The face diameter. Defaults to 32.
  final double size;

  /// The status dot; read out in the button's name.
  final OrvainPresence? presence;

  /// The overflow count ("3" draws "+3"). Null for a face.
  final String? count;

  /// A screen reader label. Defaults to the name and presence.
  final String? semanticLabel;

  /// Keeps the overflow pill a step deeper while its panel is open.
  final bool expanded;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final tint = still ? Duration.zero : OrvainMotion.durationFast;
    final isCount = count != null;
    final label = semanticLabel ??
        (isCount
            ? '+$count'
            : [
                if (name != null) name!,
                if (presence != null) presence!.name,
              ].join(', '));

    return OrvainInteractive(
      onPressed: onPressed,
      focusNode: focusNode,
      autofocus: autofocus,
      semanticLabel: label,
      builder: (context, states) {
        final disabled = states.contains(WidgetState.disabled);
        final hovered = states.contains(WidgetState.hovered);
        final pressed = states.contains(WidgetState.pressed);
        final focused = states.contains(WidgetState.focused);

        Widget body;
        double radius;
        if (isCount) {
          final h = size - OrvainSpacing.space1p5;
          radius = h / 2;
          final deep = hovered || expanded;
          body = AnimatedContainer(
            duration: tint,
            curve: OrvainMotion.standard,
            height: h,
            constraints: BoxConstraints(minWidth: h),
            padding:
                const EdgeInsets.symmetric(horizontal: OrvainSpacing.space1p5),
            decoration: BoxDecoration(
              color: pressed
                  ? c.surfaceSoft
                  : deep
                      ? c.surfaceSubtle
                      : c.surfaceSofter,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
            ),
            child: Center(
              widthFactor: 1,
              child: Text(
                '+$count',
                maxLines: 1,
                style: theme.text.labelMdMedium.copyWith(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  height: 1,
                  color:
                      deep || pressed ? c.contentPrimary : c.contentSecondary,
                  fontFeatures: const [FontFeature.tabularFigures()],
                ),
              ),
            ),
          );
        } else {
          radius = size / 2;
          body = AnimatedOpacity(
            opacity: hovered ? 0.9 : 1,
            duration: tint,
            curve: OrvainMotion.standard,
            child: OrvainAvatar(
              name: name,
              image: image,
              initials: initials,
              tone: tone,
              size: size,
              presence: presence,
            ),
          );
        }
        body = ExcludeSemantics(child: body);
        if (disabled) body = Opacity(opacity: 0.4, child: body);
        return OrvainFocusRing(
          visible: focused,
          color: c.focusRing,
          radius: radius,
          child: body,
        );
      },
    );
  }
}
