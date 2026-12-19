import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The colour of an [OrvainSwitch] when it is on.
enum OrvainSwitchIntent {
  /// Near-black. The default.
  grey,

  /// The Orvain blue.
  brand,
}

/// The size of an [OrvainSwitch].
enum OrvainSwitchSize {
  /// A 44 × 24 track. The default.
  md(44, 24, 16, 18),

  /// A 36 × 20 track.
  sm(36, 20, 16, 16);

  const OrvainSwitchSize(this.width, this.height, this.thumb, this.thumbOn);

  /// Track width.
  final double width;

  /// Track height.
  final double height;

  /// Thumb size when off.
  final double thumb;

  /// Thumb size when on.
  final double thumbOn;
}

/// The Orvain on/off switch.
///
/// ```dart
/// OrvainSwitch(
///   value: wifi,
///   label: 'Wi-Fi',
///   onChanged: (v) => setState(() => wifi = v),
/// )
/// ```
///
/// A null [onChanged] disables the switch.
class OrvainSwitch extends StatelessWidget {
  /// A switch that is on when [value] is true.
  const OrvainSwitch({
    super.key,
    required this.value,
    required this.onChanged,
    this.intent = OrvainSwitchIntent.grey,
    this.size = OrvainSwitchSize.md,
    this.label,
    this.focusNode,
    this.autofocus = false,
  });

  /// On or off.
  final bool value;

  /// Called with the new value. Null disables the switch.
  final ValueChanged<bool>? onChanged;

  /// The colour when on.
  final OrvainSwitchIntent intent;

  /// Track size.
  final OrvainSwitchSize size;

  /// Text before the switch. Tapping it toggles the switch too.
  final String? label;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return OrvainInteractive(
      onPressed: onChanged == null ? null : () => onChanged!(!value),
      focusNode: focusNode,
      autofocus: autofocus,
      isButton: false,
      toggled: value,
      builder: (context, states) {
        final track = _track(context, states);
        if (label == null) return track;
        return Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space3,
          children: [
            Flexible(
              child: Text(
                label!,
                style: theme.text.labelMdMedium.copyWith(
                  color:
                      onChanged == null ? c.contentDisabled : c.contentPrimary,
                ),
              ),
            ),
            track,
          ],
        );
      },
    );
  }

  Widget _track(BuildContext context, Set<WidgetState> states) {
    final theme = context.orvain;
    final c = theme.colors;
    final disabled = states.contains(WidgetState.disabled);
    final hovered = states.contains(WidgetState.hovered);
    final pressed = states.contains(WidgetState.pressed);
    final focused = states.contains(WidgetState.focused);
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    final Color trackColor;
    final Color thumbColor;
    if (disabled && !value) {
      trackColor = c.surfaceLight;
      thumbColor = c.surfaceSubtle;
    } else if (!value) {
      trackColor = c.surfaceSoft;
      thumbColor = c.surfaceOnDark;
    } else if (intent == OrvainSwitchIntent.brand) {
      trackColor = hovered ? c.brandSurfaceHover : c.brandSurfaceBase;
      thumbColor = c.surfaceOnDark;
    } else {
      trackColor = hovered ? c.surfaceInverse : c.surfaceDark;
      thumbColor = c.contentOnSolid;
    }

    // On md, a press while on pulls the thumb in from 18 to 16 with a 4 pad.
    var thumb = value ? size.thumbOn : size.thumb;
    var pad = 2.0;
    if (value && pressed && size == OrvainSwitchSize.md) {
      thumb = 16;
      pad = 4;
    } else if (value && pressed) {
      thumb = 14;
      pad = 3;
    }
    final left = value ? size.width - pad - thumb : pad;
    final top = (size.height - thumb) / 2;
    final slide = still ? Duration.zero : OrvainMotion.durationBase;

    Widget control = AnimatedContainer(
      duration: slide,
      curve: OrvainMotion.standard,
      width: size.width,
      height: size.height,
      decoration: BoxDecoration(
        color: trackColor,
        borderRadius: BorderRadius.circular(OrvainRadius.full),
        border: Border.all(color: c.borderSubtle),
      ),
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          AnimatedPositioned(
            duration: slide,
            curve: OrvainMotion.spring,
            // The border is inside the box; positions count from its edge.
            left: left - 1,
            top: top - 1,
            width: thumb,
            height: thumb,
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              decoration: BoxDecoration(
                color: thumbColor,
                shape: BoxShape.circle,
                boxShadow: disabled ? null : theme.shadows.soft,
              ),
            ),
          ),
        ],
      ),
    );

    control = AnimatedScale(
      scale: pressed && !still ? OrvainMotion.pressScaleSmall : 1,
      duration:
          pressed ? OrvainMotion.durationInstant : OrvainMotion.durationBase,
      curve: OrvainMotion.standard,
      child: OrvainFocusRing(
        visible: focused,
        color: c.focusRing,
        radius: size.height / 2,
        child: control,
      ),
    );

    if (disabled && value) control = Opacity(opacity: 0.2, child: control);

    // Keeps the hit area at least 24 high.
    return ConstrainedBox(
      constraints: const BoxConstraints(minHeight: 24),
      child: Center(widthFactor: 1, heightFactor: 1, child: control),
    );
  }
}
