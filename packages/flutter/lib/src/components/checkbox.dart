import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'icons.dart';
import 'interactive.dart';

/// The Orvain checkbox, with an optional label and description.
///
/// ```dart
/// OrvainCheckbox(
///   value: agreed,
///   label: 'I agree to the terms',
///   onChanged: (v) => setState(() => agreed = v),
/// )
/// ```
///
/// A null [value] shows a dash (some, but not all, are checked). Tapping it
/// checks the box. A null [onChanged] disables the checkbox.
class OrvainCheckbox extends StatelessWidget {
  /// A checkbox that is checked when [value] is true.
  const OrvainCheckbox({
    super.key,
    required this.value,
    required this.onChanged,
    this.label,
    this.description,
    this.brand = false,
    this.invalid = false,
    this.focusNode,
    this.autofocus = false,
  });

  /// Checked (true), unchecked (false) or partly checked (null).
  final bool? value;

  /// Called with the new value. Null disables the checkbox.
  final ValueChanged<bool>? onChanged;

  /// Text beside the box. Tapping it toggles the box too.
  final String? label;

  /// A quieter line under [label].
  final String? description;

  /// Fills the checked box with the brand blue instead of near-black.
  final bool brand;

  /// Draws a red border, for a required box left empty.
  final bool invalid;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final enabled = onChanged != null;
    return OrvainInteractive(
      onPressed: enabled ? () => onChanged!(value != true) : null,
      focusNode: focusNode,
      autofocus: autofocus,
      isButton: false,
      checked: value ?? false,
      builder: (context, states) {
        final box = _CheckboxBox(
          value: value,
          brand: brand,
          invalid: invalid,
          states: states,
        );
        if (label == null && description == null) return box;
        return Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OrvainSpacing.space2,
          children: [
            box,
            Flexible(
              child: Padding(
                padding: const EdgeInsets.only(top: 1),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    if (label != null)
                      Text(
                        label!,
                        style: theme.text.labelMdMedium.copyWith(
                          height: 18 / 14,
                          color: enabled ? c.contentPrimary : c.contentDisabled,
                        ),
                      ),
                    if (description != null)
                      Text(
                        description!,
                        style: theme.text.bodySm.copyWith(
                          color: enabled
                              ? c.contentMutedOnFill
                              : c.contentDisabled,
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

class _CheckboxBox extends StatefulWidget {
  const _CheckboxBox({
    required this.value,
    required this.brand,
    required this.invalid,
    required this.states,
  });

  final bool? value;
  final bool brand;
  final bool invalid;
  final Set<WidgetState> states;

  @override
  State<_CheckboxBox> createState() => _CheckboxBoxState();
}

class _CheckboxBoxState extends State<_CheckboxBox>
    with SingleTickerProviderStateMixin {
  // 80ms wait, then the tick draws over 350ms.
  static const _delay = 80;
  static const _draw = 350;

  late final AnimationController _tick = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: _delay + _draw),
    value: widget.value == false ? 0 : 1,
  );
  late final Animation<double> _progress = CurvedAnimation(
    parent: _tick,
    curve: const Interval(
      _delay / (_delay + _draw),
      1,
      curve: OrvainMotion.standard,
    ),
  );

  @override
  void didUpdateWidget(_CheckboxBox old) {
    super.didUpdateWidget(old);
    if ((old.value == false) == (widget.value == false)) return;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (widget.value == false) {
      _tick.value = 0;
    } else if (still) {
      _tick.value = 1;
    } else {
      _tick.forward(from: 0);
    }
  }

  @override
  void dispose() {
    _tick.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final states = widget.states;
    final disabled = states.contains(WidgetState.disabled);
    final hovered = states.contains(WidgetState.hovered);
    final pressed = states.contains(WidgetState.pressed);
    final focused = states.contains(WidgetState.focused);
    final on = widget.value != false;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    final Color fill;
    Color? border;
    final Color glyph;
    if (disabled) {
      fill = c.surfaceDisabled;
      glyph = c.contentDisabled;
    } else if (!on) {
      fill = hovered ? c.surfaceSofter : c.surfaceLight;
      border = widget.invalid ? c.errorBorderFocused : c.borderControl;
      glyph = c.contentOnSolid;
    } else if (widget.brand) {
      fill = focused
          ? c.brandSurfacePressed
          : hovered
              ? c.brandSurfaceHover
              : c.brandSurfaceBase;
      glyph = c.brandContentOnSolid;
    } else {
      fill = focused
          ? c.surfaceInverse
          : hovered
              ? c.surfaceDark
              : c.surfaceStrong;
      glyph = c.contentOnSolid;
    }

    return SizedBox.square(
      dimension: 20,
      child: Center(
        child: OrvainFocusRing(
          visible: focused,
          color: c.focusRing,
          radius: OrvainRadius.sm,
          child: AnimatedScale(
            scale: pressed && !still ? OrvainMotion.pressScaleSmall : 1,
            duration: pressed
                ? OrvainMotion.durationInstant
                : OrvainMotion.durationBase,
            curve: OrvainMotion.standard,
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              curve: OrvainMotion.standard,
              width: 16,
              height: 16,
              decoration: BoxDecoration(
                color: fill,
                borderRadius: BorderRadius.circular(OrvainRadius.sm),
                border: border == null ? null : Border.all(color: border),
              ),
              alignment: Alignment.center,
              child: on
                  ? AnimatedBuilder(
                      animation: _progress,
                      builder: (context, _) => OrvainGlyphIcon(
                        widget.value == null
                            ? OrvainGlyph.minus
                            : OrvainGlyph.check,
                        size: 12,
                        color: glyph,
                        // 1.6 on the 12-unit box; the glyph grid is 20 units.
                        strokeWidth: 1.6 * 20 / 12,
                        progress: _progress.value,
                      ),
                    )
                  : null,
            ),
          ),
        ),
      ),
    );
  }
}
