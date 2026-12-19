import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'icons.dart';
import 'interactive.dart';

/// The height of an [OrvainTextField].
enum OrvainFieldSize {
  /// 36 high.
  xs(36, OrvainRadius.mdPlus, 11, 5, 14, 16),

  /// 40 high.
  sm(40, OrvainRadius.mdPlus, 11, 5, 14, 16),

  /// 44 high. The default.
  md(44, OrvainRadius.lg, 11, 5, 14.5, 17),

  /// 48 high.
  lg(48, OrvainRadius.lg, 13, 7, 15, 18);

  const OrvainFieldSize(
    this.height,
    this.radius,
    this.padStart,
    this.padEnd,
    this.fontSize,
    this.iconSize,
  );

  /// Box height.
  final double height;

  /// Corner radius.
  final double radius;

  /// Padding before the text (inside the 1px border).
  final double padStart;

  /// Padding at the end (inside the 1px border).
  final double padEnd;

  /// Text size.
  final double fontSize;

  /// Size of the leading and trailing icons.
  final double iconSize;
}

/// A field's validation state.
enum OrvainFieldState {
  /// No message colour.
  none,

  /// A red border and red message.
  error,

  /// A green border and green message.
  success,
}

/// The Orvain text field, with an optional label above and a message below.
///
/// ```dart
/// OrvainTextField(
///   label: 'Email',
///   placeholder: 'you@example.com',
///   keyboardType: TextInputType.emailAddress,
///   onChanged: (v) => email = v,
/// )
/// OrvainTextField(
///   label: 'Password',
///   obscureText: true,
///   state: OrvainFieldState.error,
///   message: 'At least 8 characters',
/// )
/// ```
class OrvainTextField extends StatefulWidget {
  /// A single-line text field.
  const OrvainTextField({
    super.key,
    this.controller,
    this.focusNode,
    this.label,
    this.placeholder,
    this.message,
    this.state = OrvainFieldState.none,
    this.size = OrvainFieldSize.md,
    this.leading,
    this.trailing,
    this.enabled = true,
    this.readOnly = false,
    this.obscureText = false,
    this.autofocus = false,
    this.keyboardType,
    this.textInputAction,
    this.autofillHints,
    this.inputFormatters,
    this.maxLength,
    this.onChanged,
    this.onSubmitted,
  });

  /// Holds the text. One is made for you when null.
  final TextEditingController? controller;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// A title above the field.
  final String? label;

  /// Grey text shown while the field is empty.
  final String? placeholder;

  /// A line under the field: a hint, or the error or success message.
  final String? message;

  /// Validation state: colours the border and [message].
  final OrvainFieldState state;

  /// Height and type size.
  final OrvainFieldSize size;

  /// An icon before the text, in the placeholder colour.
  final Widget? leading;

  /// A widget after the text, such as an icon or a small button.
  final Widget? trailing;

  /// Whether the field can be used.
  final bool enabled;

  /// Shows the text but does not allow changes.
  final bool readOnly;

  /// Hides the text, for passwords.
  final bool obscureText;

  /// Whether to take focus when first shown.
  final bool autofocus;

  /// The keyboard to show.
  final TextInputType? keyboardType;

  /// The keyboard's action button.
  final TextInputAction? textInputAction;

  /// Hints for password managers and autofill.
  final Iterable<String>? autofillHints;

  /// Rules that filter what can be typed.
  final List<TextInputFormatter>? inputFormatters;

  /// The most characters allowed.
  final int? maxLength;

  /// Called on every change.
  final ValueChanged<String>? onChanged;

  /// Called when the keyboard's action button is pressed.
  final ValueChanged<String>? onSubmitted;

  @override
  State<OrvainTextField> createState() => _OrvainTextFieldState();
}

class _OrvainTextFieldState extends State<OrvainTextField>
    implements TextSelectionGestureDetectorBuilderDelegate {
  TextEditingController? _ownController;
  FocusNode? _ownFocus;
  bool _hovered = false;

  @override
  final GlobalKey<EditableTextState> editableTextKey =
      GlobalKey<EditableTextState>();

  @override
  bool get forcePressEnabled => false;

  @override
  bool get selectionEnabled => widget.enabled;

  late final TextSelectionGestureDetectorBuilder _gestures =
      TextSelectionGestureDetectorBuilder(delegate: this);

  TextEditingController get _controller =>
      widget.controller ?? (_ownController ??= TextEditingController());
  FocusNode get _focus => widget.focusNode ?? (_ownFocus ??= FocusNode());

  @override
  void initState() {
    super.initState();
    _focus.addListener(_rebuild);
    _controller.addListener(_rebuild);
  }

  @override
  void didUpdateWidget(OrvainTextField old) {
    super.didUpdateWidget(old);
    if (old.focusNode != widget.focusNode) {
      (old.focusNode ?? _ownFocus)?.removeListener(_rebuild);
      _focus.addListener(_rebuild);
    }
    if (old.controller != widget.controller) {
      (old.controller ?? _ownController)?.removeListener(_rebuild);
      _controller.addListener(_rebuild);
    }
  }

  void _rebuild() => setState(() {});

  @override
  void dispose() {
    _focus.removeListener(_rebuild);
    _controller.removeListener(_rebuild);
    _ownController?.dispose();
    _ownFocus?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final s = widget.size;
    final enabled = widget.enabled;
    final focused = _focus.hasFocus && enabled;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    final Color bg;
    Color? border;
    if (!enabled) {
      bg = c.surfaceDisabled;
    } else if (widget.readOnly) {
      bg = Color.lerp(c.surfaceLight, c.surfaceSubtle, 0.55)!;
      border = c.borderSubtle;
    } else {
      bg = c.surfaceLight;
      border = switch (widget.state) {
        OrvainFieldState.error => c.errorBorderFocused,
        OrvainFieldState.success => c.successBorderFocused,
        OrvainFieldState.none =>
          focused || _hovered ? c.borderSoft : c.borderSubtle,
      };
    }
    // Without a border the padding grows by the 1px it gave up.
    final edge = border == null ? 1.0 : 0.0;

    final textStyle = theme.text.labelMdMedium.copyWith(
      fontSize: s.fontSize,
      height: 1.4,
      letterSpacing: -0.01 * s.fontSize,
      color: !enabled
          ? c.contentDisabled
          : widget.readOnly
              ? c.contentSecondary
              : c.contentPrimary,
    );
    final placeholderColor = enabled ? c.contentMutedOnFill : c.contentDisabled;

    final editable = EditableText(
      key: editableTextKey,
      controller: _controller,
      focusNode: _focus,
      readOnly: widget.readOnly || !enabled,
      obscureText: widget.obscureText,
      autofocus: widget.autofocus,
      style: textStyle,
      cursorColor: widget.state == OrvainFieldState.error
          ? c.errorBorderFocused
          : c.contentPrimary,
      backgroundCursorColor: c.contentDisabled,
      selectionColor: c.overlayMedium,
      keyboardType: widget.keyboardType,
      textInputAction: widget.textInputAction,
      autofillHints: widget.autofillHints,
      inputFormatters: [
        if (widget.maxLength != null)
          LengthLimitingTextInputFormatter(widget.maxLength),
        ...?widget.inputFormatters,
      ],
      onChanged: widget.onChanged,
      onSubmitted: widget.onSubmitted,
      rendererIgnoresPointer: true,
      cursorWidth: 1.5,
      cursorRadius: const Radius.circular(1),
      maxLines: 1,
    );

    final text = Stack(
      alignment: AlignmentDirectional.centerStart,
      children: [
        if (_controller.text.isEmpty && widget.placeholder != null)
          IgnorePointer(
            child: Text(
              widget.placeholder!,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: textStyle.copyWith(color: placeholderColor),
            ),
          ),
        _gestures.buildGestureDetector(
          behavior: HitTestBehavior.translucent,
          child: editable,
        ),
      ],
    );

    Widget field = AnimatedContainer(
      duration: still ? Duration.zero : OrvainMotion.durationFast,
      curve: OrvainMotion.standard,
      height: s.height,
      padding: EdgeInsetsDirectional.only(
        start: s.padStart + edge,
        end: (widget.trailing == null ? s.padStart : s.padEnd) + edge,
      ),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(s.radius),
        border: Border.all(
          color: border ?? const Color(0x00000000),
          width: border == null ? 0 : 1,
        ),
      ),
      child: Row(
        spacing: OrvainSpacing.space2,
        children: [
          if (widget.leading != null)
            IconTheme.merge(
              data: IconThemeData(color: placeholderColor, size: s.iconSize),
              child: widget.leading!,
            ),
          Expanded(child: text),
          if (widget.trailing != null)
            IconTheme.merge(
              data: IconThemeData(
                color: enabled ? c.contentPrimary : c.contentDisabled,
                size: s.iconSize,
              ),
              child: widget.trailing!,
            ),
        ],
      ),
    );

    field = MouseRegion(
      cursor: enabled ? SystemMouseCursors.text : SystemMouseCursors.basic,
      onEnter: (_) => setState(() => _hovered = true),
      onExit: (_) => setState(() => _hovered = false),
      child: GestureDetector(
        // A tap on the padding or an icon also focuses the field.
        onTap: enabled ? _focus.requestFocus : null,
        child: OrvainFocusRing(
          visible: focused,
          color: switch (widget.state) {
            OrvainFieldState.error => c.focusError,
            OrvainFieldState.success => c.focusSuccess,
            OrvainFieldState.none => c.focusRing,
          },
          radius: s.radius,
          child: field,
        ),
      ),
    );

    if (widget.label == null && widget.message == null) return field;

    final messageColor = !enabled
        ? c.contentDisabled
        : switch (widget.state) {
            OrvainFieldState.error => c.errorSurfaceSolid,
            OrvainFieldState.success => c.successSurfaceSolid,
            OrvainFieldState.none => c.contentSecondary,
          };

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space1,
      children: [
        if (widget.label != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 2),
            child: Text(
              widget.label!,
              style: theme.text.labelMdMedium.copyWith(
                fontWeight: FontWeight.w600,
                height: 18 / 14,
                letterSpacing: -0.14,
                color: enabled ? c.contentPrimary : c.contentDisabled,
              ),
            ),
          ),
        field,
        if (widget.message != null)
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 6,
            children: [
              if (widget.state != OrvainFieldState.none)
                Padding(
                  padding: const EdgeInsets.only(top: 1),
                  child: OrvainGlyphIcon(
                    widget.state == OrvainFieldState.error
                        ? OrvainGlyph.error
                        : OrvainGlyph.success,
                    size: 16,
                    color: messageColor,
                  ),
                ),
              Expanded(
                child: Text(
                  widget.message!,
                  style: theme.text.captionMd.copyWith(
                    fontSize: 12,
                    fontWeight: FontWeight.w500,
                    height: 1.5,
                    letterSpacing: 0,
                    color: messageColor,
                  ),
                ),
              ),
            ],
          ),
      ],
    );
  }
}
