import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'field_hint_text.dart';
import 'field_label.dart';
import 'interactive.dart';
import 'radio_group.dart';

export 'radio_group.dart';

/// The mark style of an [OrvainRadio].
enum OrvainRadioSize {
  /// A 16px circle in a 20px slot; chosen, the ring thickens. The default.
  md,

  /// An 18px circle; chosen, it fills and a small dot settles in.
  lg,
}

/// Which side of the circle the label sits on.
enum OrvainRadioLabelPlacement {
  /// The label before the circle.
  start,

  /// The circle, then the label. The default.
  end,
}

/// The Orvain radio button, with an optional label and description.
///
/// ```dart
/// OrvainRadio<String>(
///   value: 'email',
///   groupValue: channel,
///   label: 'Email me',
///   description: 'You can change this later.',
///   onChanged: (v) => setState(() => channel = v),
/// )
/// ```
///
/// Inside an [OrvainRadioGroup] of the same type, leave [groupValue] and
/// [onChanged] out: the group supplies them.
class OrvainRadio<T> extends StatelessWidget {
  /// A radio that is chosen when [value] equals [groupValue].
  const OrvainRadio({
    super.key,
    required this.value,
    this.groupValue,
    this.onChanged,
    this.enabled = true,
    this.label,
    this.description,
    this.errorText,
    this.labelPlacement = OrvainRadioLabelPlacement.end,
    this.size = OrvainRadioSize.md,
    this.brand = false,
    this.shadow = false,
    this.invalid = false,
    this.readOnly = false,
    this.required = false,
    this.optional = false,
    this.semanticLabel,
    this.focusNode,
    this.autofocus = false,
  });

  /// The value this radio stands for.
  final T value;

  /// The chosen value of the set. Taken from the group when null inside an
  /// [OrvainRadioGroup].
  final T? groupValue;

  /// Called with [value] when the user chooses this radio. Taken from the
  /// group inside an [OrvainRadioGroup]. Null (and no group) disables it.
  final ValueChanged<T>? onChanged;

  /// When false, the radio is disabled.
  final bool enabled;

  /// Text beside the circle. Tapping it chooses the radio too.
  final String? label;

  /// A quieter line under [label].
  final String? description;

  /// An error line under [label]. Also marks the radio invalid.
  final String? errorText;

  /// Which side of the circle the [label] sits on.
  final OrvainRadioLabelPlacement labelPlacement;

  /// The mark style.
  final OrvainRadioSize size;

  /// Draws the chosen ring in the brand blue.
  final bool brand;

  /// A raised inner disc at rest, and a solid fill with a floating dot when
  /// chosen. Ignored at [OrvainRadioSize.lg].
  final bool shadow;

  /// A red ring on the unchosen circle, for a required choice left empty.
  final bool invalid;

  /// Stays focusable but is never chosen by a tap or key.
  final bool readOnly;

  /// Shows a red asterisk after [label].
  final bool required;

  /// Shows a muted "(Optional)" after [label]. Ignored when [required].
  final bool optional;

  /// A name for screen readers when there is no [label].
  final String? semanticLabel;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final group = OrvainRadioGroupScope.maybeOf<T>(context);
    final selected = groupValue ?? group?.value;
    final checked = selected != null && selected == value;
    final onChanged = this.onChanged ?? group?.onChanged;
    final readOnly = this.readOnly || (group?.readOnly ?? false);
    final invalid =
        this.invalid || errorText != null || (group?.invalid ?? false);
    final required = this.required || (group?.required ?? false);
    final on = enabled && onChanged != null;

    return OrvainInteractive(
      // Read-only stays focusable but never changes the choice.
      onPressed: !on
          ? null
          : readOnly
              ? () {}
              : () => onChanged(value),
      focusNode: focusNode,
      autofocus: autofocus,
      isButton: false,
      checked: checked,
      semanticLabel: label == null ? semanticLabel : null,
      cursor: readOnly ? SystemMouseCursors.basic : SystemMouseCursors.click,
      builder: (context, states) {
        final mark = Semantics(
          inMutuallyExclusiveGroup: true,
          child: _RadioMark(
            checked: checked,
            states: readOnly
                ? states
                    .intersection({WidgetState.focused, WidgetState.disabled})
                : states,
            size: size,
            brand: brand,
            shadow: shadow,
            invalid: invalid,
            readOnly: readOnly,
          ),
        );
        if (label == null) return mark;
        final slot = size == OrvainRadioSize.md ? 20.0 : 18.0;
        final text = Flexible(
          child: Padding(
            // Centres the 18px title line on the mark.
            padding: EdgeInsets.only(top: (slot - 18) / 2),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space1,
              children: [
                OrvainFieldLabel(
                  label: label!,
                  required: required,
                  optional: optional,
                  hint: description,
                  enabled: on,
                ),
                if (errorText != null)
                  OrvainFieldHintText(
                    state: OrvainHintState.error,
                    hint: errorText,
                  ),
              ],
            ),
          ),
        );
        return Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OrvainSpacing.space2,
          children: labelPlacement == OrvainRadioLabelPlacement.end
              ? [mark, text]
              : [text, mark],
        );
      },
    );
  }
}

class _RadioMark extends StatelessWidget {
  const _RadioMark({
    required this.checked,
    required this.states,
    required this.size,
    required this.brand,
    required this.shadow,
    required this.invalid,
    required this.readOnly,
  });

  final bool checked;
  final Set<WidgetState> states;
  final OrvainRadioSize size;
  final bool brand;
  final bool shadow;
  final bool invalid;
  final bool readOnly;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final disabled = states.contains(WidgetState.disabled);
    final hovered = states.contains(WidgetState.hovered);
    final pressed = states.contains(WidgetState.pressed);
    final focused = states.contains(WidgetState.focused);
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final readOnlyBg = Color.lerp(c.surfaceLight, c.surfaceSubtle, 0.55)!;
    final readOnlyFill = Color.lerp(c.surfaceLight, c.contentPrimary, 0.38)!;

    final large = size == OrvainRadioSize.lg;
    final slot = large ? 18.0 : 20.0;
    final circle = large ? 18.0 : 16.0;

    Color bg;
    var ringWidth = 1.5;
    Color ring;
    Color? innerDisc; // the raised 13px disc (shadow, at rest)
    Color? dot; // the dot drawn when chosen
    var dotSize = 10.0;
    var dotShadow = true;

    if (large) {
      final fill = brand ? c.brandSurfaceBase : c.contentPrimary;
      final fillHover = brand
          ? c.brandSurfacePressed
          : Color.lerp(c.surfaceLight, c.contentPrimary, 0.86)!;
      final onFill = brand ? c.brandContentOnSolid : c.surfaceLight;
      dotSize = 7;
      dotShadow = false;
      if (disabled) {
        bg = c.surfaceSubtle;
        ring = c.borderSubtle;
        if (checked) dot = c.borderSubtle;
      } else if (readOnly) {
        bg = checked ? readOnlyFill : readOnlyBg;
        ring = checked ? const Color(0x00000000) : c.borderControl;
        if (checked) dot = c.surfaceLight;
      } else if (checked) {
        bg = hovered ? fillHover : fill;
        ring = const Color(0x00000000);
        dot = onFill;
      } else {
        bg = c.surfaceLight;
        ring = invalid
            ? c.errorBorderFocused
            : c.contentPrimary.withValues(alpha: hovered ? 0.64 : 0.46);
      }
    } else if (disabled) {
      if (shadow && !checked) {
        bg = c.surfaceDisabled;
        ring = c.borderSubtle;
        innerDisc = c.surfaceSubtle;
      } else if (shadow) {
        bg = c.surfaceSubtle;
        ringWidth = 0;
        ring = const Color(0x00000000);
        dot = c.surfaceLight;
        dotShadow = false;
      } else if (checked) {
        bg = c.surfaceLight;
        ringWidth = 3;
        ring = c.borderSubtle;
      } else {
        bg = c.surfaceDisabled;
        ring = c.borderDisabled;
      }
    } else if (readOnly) {
      bg = readOnlyBg;
      ringWidth = checked ? 3 : 1.5;
      ring = checked ? readOnlyFill : c.borderControl;
    } else if (shadow && checked) {
      bg = brand
          ? (hovered ? c.brandSurfaceHover : c.brandSurfaceBase)
          : (hovered ? c.contentInverse : c.surfaceDark);
      ringWidth = 0;
      ring = const Color(0x00000000);
      dot = c.surfaceLight;
    } else if (checked) {
      ringWidth = 3;
      if (brand) {
        bg = hovered && !focused ? c.surfaceSofter : c.surfaceLight;
        ring = hovered && !focused ? c.brandSurfaceHover : c.brandBorderDefault;
      } else {
        bg = hovered && !focused ? c.surfaceSubtle : c.surfaceLight;
        ring = focused
            ? c.surfaceDark
            : hovered
                ? c.contentInverse
                : c.contentPrimary;
      }
    } else if (shadow) {
      bg = hovered ? c.surfaceSoft : c.surfaceSubtle;
      ring = invalid ? c.errorBorderFocused : c.borderControl;
      innerDisc = hovered ? c.surfaceSubtle : c.surfaceLight;
    } else {
      bg = hovered ? c.surfaceSofter : c.surfaceLight;
      ring = invalid ? c.errorBorderFocused : c.borderControl;
    }

    final fast = still ? Duration.zero : OrvainMotion.durationFast;
    final base = still ? Duration.zero : OrvainMotion.durationBase;

    final mark = Stack(
      alignment: Alignment.center,
      children: [
        AnimatedContainer(
          duration: base,
          curve: OrvainMotion.standard,
          width: circle,
          height: circle,
          decoration: BoxDecoration(
            color: bg,
            shape: BoxShape.circle,
            border: ringWidth == 0
                ? null
                : Border.all(color: ring, width: ringWidth),
          ),
        ),
        if (innerDisc != null)
          AnimatedContainer(
            duration: fast,
            curve: OrvainMotion.standard,
            width: 13,
            height: 13,
            decoration: BoxDecoration(
              color: innerDisc,
              shape: BoxShape.circle,
              boxShadow: theme.shadows.soft,
            ),
          ),
        if (large)
          AnimatedOpacity(
            opacity: dot == null ? 0 : 1,
            duration: dot == null
                ? fast
                : (still ? Duration.zero : OrvainMotion.durationSlow),
            curve: OrvainMotion.standard,
            child: Container(
              width: dotSize,
              height: dotSize,
              decoration: BoxDecoration(
                color: dot ?? c.surfaceLight,
                shape: BoxShape.circle,
              ),
            ),
          )
        else if (dot != null)
          TweenAnimationBuilder<double>(
            tween: Tween(begin: still ? 1 : OrvainMotion.scaleIcon, end: 1),
            duration: base,
            curve: OrvainMotion.standard,
            builder: (context, t, child) =>
                Transform.scale(scale: t, child: child),
            child: Container(
              width: dotSize,
              height: dotSize,
              decoration: BoxDecoration(
                color: dot,
                shape: BoxShape.circle,
                boxShadow: dotShadow ? theme.shadows.soft : null,
              ),
            ),
          ),
      ],
    );

    return SizedBox.square(
      dimension: slot,
      child: Center(
        child: OrvainFocusRing(
          visible: focused,
          color: c.focusRing,
          radius: circle / 2,
          child: AnimatedScale(
            scale: pressed && !still && !readOnly
                ? (large ? 0.88 : OrvainMotion.pressScaleSmall)
                : 1,
            duration: pressed
                ? (large
                    ? OrvainMotion.durationFast
                    : OrvainMotion.durationInstant)
                : base,
            curve: OrvainMotion.standard,
            child: SizedBox.square(dimension: circle, child: mark),
          ),
        ),
      ),
    );
  }
}
