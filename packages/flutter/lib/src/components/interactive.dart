import 'package:flutter/widgets.dart';

/// Hover, press, focus and disabled handling shared by the Orvain controls.
///
/// [builder] gets the current [WidgetState]s and rebuilds when they change.
/// Taps, the Enter and Space keys all call [onPressed]; a null [onPressed]
/// means disabled.
class OrvainInteractive extends StatefulWidget {
  /// Wraps [builder] in pointer, keyboard and focus handling.
  const OrvainInteractive({
    super.key,
    required this.onPressed,
    required this.builder,
    this.focusNode,
    this.autofocus = false,
    this.cursor = SystemMouseCursors.click,
    this.semanticLabel,
    this.isButton = true,
    this.selected,
    this.checked,
    this.toggled,
  });

  /// Called on tap or activation. Null disables the control.
  final VoidCallback? onPressed;

  /// Builds the control for the current states.
  final Widget Function(BuildContext context, Set<WidgetState> states) builder;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  /// The mouse cursor while enabled.
  final MouseCursor cursor;

  /// A label for screen readers, when the child has no text of its own.
  final String? semanticLabel;

  /// Whether screen readers announce this as a button.
  final bool isButton;

  /// Selected state for screen readers (tabs).
  final bool? selected;

  /// Checked state for screen readers (checkboxes).
  final bool? checked;

  /// Toggled state for screen readers (switches).
  final bool? toggled;

  @override
  State<OrvainInteractive> createState() => _OrvainInteractiveState();
}

class _OrvainInteractiveState extends State<OrvainInteractive> {
  bool _hovered = false;
  bool _pressed = false;
  bool _focused = false;

  bool get _enabled => widget.onPressed != null;

  late final Map<Type, Action<Intent>> _actions = {
    ActivateIntent:
        CallbackAction<ActivateIntent>(onInvoke: (_) => _activate()),
    ButtonActivateIntent:
        CallbackAction<ButtonActivateIntent>(onInvoke: (_) => _activate()),
  };

  void _activate() {
    if (!_enabled) return;
    widget.onPressed!();
  }

  void _setPressed(bool value) {
    if (_pressed != value) setState(() => _pressed = value);
  }

  @override
  void didUpdateWidget(OrvainInteractive oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (!_enabled) {
      _pressed = false;
      _hovered = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    final states = <WidgetState>{
      if (!_enabled) WidgetState.disabled,
      if (_enabled && _hovered) WidgetState.hovered,
      if (_enabled && _pressed) WidgetState.pressed,
      if (_enabled && _focused) WidgetState.focused,
      if (widget.selected == true ||
          widget.checked == true ||
          widget.toggled == true)
        WidgetState.selected,
    };
    return Semantics(
      container: true,
      button: widget.isButton,
      enabled: _enabled,
      label: widget.semanticLabel,
      selected: widget.selected,
      checked: widget.checked,
      toggled: widget.toggled,
      onTap: _enabled ? _activate : null,
      child: FocusableActionDetector(
        enabled: _enabled,
        focusNode: widget.focusNode,
        autofocus: widget.autofocus,
        actions: _actions,
        mouseCursor: _enabled ? widget.cursor : SystemMouseCursors.basic,
        onShowFocusHighlight: (v) => setState(() => _focused = v),
        onShowHoverHighlight: (v) => setState(() => _hovered = v),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          excludeFromSemantics: true,
          onTapDown: _enabled ? (_) => _setPressed(true) : null,
          onTapUp: _enabled ? (_) => _setPressed(false) : null,
          onTapCancel: _enabled ? () => _setPressed(false) : null,
          onTap: _enabled ? _activate : null,
          child: widget.builder(context, states),
        ),
      ),
    );
  }
}

/// The keyboard focus ring: a [width] line drawn [offset] outside the child,
/// following its corner [radius]. Shown only while [visible].
class OrvainFocusRing extends StatelessWidget {
  /// Draws a focus ring around [child].
  const OrvainFocusRing({
    super.key,
    required this.visible,
    required this.color,
    required this.radius,
    required this.child,
    this.width = 2,
    this.offset = 2,
  });

  /// Whether the ring shows.
  final bool visible;

  /// The ring colour.
  final Color color;

  /// The child's corner radius; the ring adds [offset] to it.
  final double radius;

  /// The ring's line width.
  final double width;

  /// The gap between the child and the ring.
  final double offset;

  /// The control.
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final outer = offset + width;
    return Stack(
      clipBehavior: Clip.none,
      children: [
        child,
        if (visible)
          Positioned(
            left: -outer,
            top: -outer,
            right: -outer,
            bottom: -outer,
            child: IgnorePointer(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  border: Border.all(color: color, width: width),
                  borderRadius: BorderRadius.circular(radius + outer),
                ),
              ),
            ),
          ),
      ],
    );
  }
}
