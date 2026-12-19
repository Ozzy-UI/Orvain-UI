import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'field_hint_text.dart';
import 'field_label.dart';
import 'interactive.dart';
import 'text_field.dart';

/// The Orvain multi-line text field. It shares [OrvainTextField]'s look:
/// the same hairline, hover and focus states, error and success colours.
///
/// The text starts at the top and the box grows with it from [minRows] to
/// [maxRows] lines, then scrolls. With [maxLength] an "n / max" counter sits
/// at the bottom right.
///
/// ```dart
/// OrvainTextArea(
///   label: 'Feedback',
///   required: true,
///   hint: 'What could we do better?',
///   placeholder: 'Placeholder text...',
///   maxLength: 200,
///   message: 'This is a hint text to help user.',
///   onChanged: (v) => feedback = v,
/// )
/// ```
class OrvainTextArea extends StatefulWidget {
  /// A multi-line text field.
  const OrvainTextArea({
    super.key,
    this.controller,
    this.focusNode,
    this.label,
    this.required = false,
    this.optional = false,
    this.showLabelInfo = false,
    this.labelInfoFancy = false,
    this.hint,
    this.placeholder,
    this.message,
    this.infoNote,
    this.state = OrvainFieldState.none,
    this.enabled = true,
    this.readOnly = false,
    this.autofocus = false,
    this.maxLength,
    this.showCounter = true,
    this.minRows,
    this.maxRows,
    this.compact = false,
    this.pill = false,
    this.radius = OrvainRadius.xl,
    this.shadow = false,
    this.toolbar,
    this.footer,
    this.keyboardType = TextInputType.multiline,
    this.textCapitalization = TextCapitalization.sentences,
    this.inputFormatters,
    this.onChanged,
  });

  /// Holds the text. One is made for you when null.
  final TextEditingController? controller;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// A title above the field.
  final String? label;

  /// Shows a red asterisk after the [label].
  final bool required;

  /// Shows a muted "(Optional)" after the [label]. Ignored when [required].
  final bool optional;

  /// Shows a small info icon after the [label].
  final bool showLabelInfo;

  /// Draws that info icon in the primary ink.
  final bool labelInfoFancy;

  /// A quieter line under the [label].
  final String? hint;

  /// Grey text shown while the field is empty.
  final String? placeholder;

  /// A line under the field: a hint, or the error or success message.
  final String? message;

  /// Right-aligned text on the line under the field.
  final String? infoNote;

  /// Validation state: colours the border and [message].
  final OrvainFieldState state;

  /// Whether the field can be used.
  final bool enabled;

  /// Shows the text but does not allow changes.
  final bool readOnly;

  /// Whether to take focus when first shown.
  final bool autofocus;

  /// The most characters allowed, and the limit of the counter.
  final int? maxLength;

  /// Whether the counter shows when [maxLength] is set.
  final bool showCounter;

  /// Text rows the empty field holds. Defaults to 4, or 1 when [compact].
  final int? minRows;

  /// The most rows it grows to before it scrolls. Defaults to 10, or 6 when
  /// [compact].
  final int? maxRows;

  /// A small field that sits inside another surface: starts at one line,
  /// with 10px corners, tighter padding and smaller text.
  final bool compact;

  /// Rounder 24px corners.
  final bool pill;

  /// Corner radius when not [pill] or [compact]: 16 (default) or 20.
  final double radius;

  /// Adds the soft shadow under the box.
  final bool shadow;

  /// A row at the bottom of the box, under a hairline (format buttons).
  final Widget? toolbar;

  /// A row at the bottom of the box without a hairline (attach, send).
  final Widget? footer;

  /// The keyboard to show.
  final TextInputType keyboardType;

  /// How the keyboard capitalises.
  final TextCapitalization textCapitalization;

  /// Rules that filter what can be typed.
  final List<TextInputFormatter>? inputFormatters;

  /// Called on every change.
  final ValueChanged<String>? onChanged;

  @override
  State<OrvainTextArea> createState() => _OrvainTextAreaState();
}

class _OrvainTextAreaState extends State<OrvainTextArea>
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
  void didUpdateWidget(OrvainTextArea old) {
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
    final enabled = widget.enabled;
    final readOnly = widget.readOnly;
    final compact = widget.compact;
    final focused = _focus.hasFocus && enabled;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    final minRows = widget.minRows ?? (compact ? 1 : 4);
    final maxRows = (widget.maxRows ?? (compact ? 6 : 10)).clamp(minRows, 999);
    final radius = widget.pill
        ? OrvainRadius.xxl
        : compact
            ? OrvainRadius.mdPlus
            : widget.radius;
    final fontSize = compact ? 13.5 : 15.0;
    final lineHeight = compact ? 20.0 : 22.0;
    // Insets from the outer edge; the 1px line comes off them.
    final insetBlock = compact ? OrvainSpacing.space2 : OrvainSpacing.space3;
    final insetStart = widget.pill
        ? 23.0
        : compact
            ? OrvainSpacing.space3
            : 14.0;
    final insetEnd = compact ? OrvainSpacing.space2 : 14.0;

    final Color bg;
    Color? border;
    if (!enabled) {
      bg = c.surfaceDisabled;
    } else {
      bg = readOnly
          ? Color.lerp(c.surfaceLight, c.surfaceSubtle, 0.55)!
          : c.surfaceLight;
      border = switch (widget.state) {
        OrvainFieldState.error => c.errorBorderFocused,
        OrvainFieldState.success => c.successBorderFocused,
        OrvainFieldState.none =>
          focused || (_hovered && !readOnly) ? c.borderSoft : c.borderSubtle,
      };
    }
    final line = border == null ? 0.0 : 1.0;

    final textStyle = theme.text.labelMdMedium.copyWith(
      fontSize: fontSize,
      fontWeight: FontWeight.w500,
      height: lineHeight / fontSize,
      letterSpacing: -0.1,
      color: !enabled
          ? c.contentDisabled
          : readOnly
              ? c.contentSecondary
              : c.contentPrimary,
    );
    final placeholderColor = enabled ? c.contentMutedOnFill : c.contentDisabled;

    final editable = EditableText(
      key: editableTextKey,
      controller: _controller,
      focusNode: _focus,
      readOnly: readOnly || !enabled,
      autofocus: widget.autofocus,
      style: textStyle,
      strutStyle: StrutStyle.fromTextStyle(textStyle, forceStrutHeight: true),
      cursorColor: widget.state == OrvainFieldState.error
          ? c.errorBorderFocused
          : c.contentPrimary,
      backgroundCursorColor: c.contentDisabled,
      selectionColor: c.overlayMedium,
      keyboardType: widget.keyboardType,
      textInputAction: TextInputAction.newline,
      textCapitalization: widget.textCapitalization,
      inputFormatters: [
        if (widget.maxLength != null)
          LengthLimitingTextInputFormatter(widget.maxLength),
        ...?widget.inputFormatters,
      ],
      onChanged: widget.onChanged,
      rendererIgnoresPointer: true,
      cursorWidth: 1.5,
      cursorRadius: const Radius.circular(1),
      minLines: minRows,
      maxLines: maxRows,
    );

    final text = Stack(
      children: [
        if (_controller.text.isEmpty && widget.placeholder != null)
          IgnorePointer(
            child: Text(
              widget.placeholder!,
              maxLines: minRows,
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

    final showCounter = widget.showCounter && widget.maxLength != null;
    Widget box = AnimatedContainer(
      duration: still ? Duration.zero : OrvainMotion.durationFast,
      curve: OrvainMotion.standard,
      padding: EdgeInsetsDirectional.only(
        start: insetStart - line,
        end: insetEnd - line,
        top: insetBlock - line,
        bottom: insetBlock - line,
      ),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(
          color: border ?? const Color(0x00000000),
          width: line,
        ),
        boxShadow: widget.shadow && enabled ? theme.shadows.soft : null,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        spacing: OrvainSpacing.space2,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            spacing: OrvainSpacing.space1,
            children: [
              text,
              if (showCounter)
                Align(
                  alignment: AlignmentDirectional.centerEnd,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: OrvainSpacing.space1,
                    ),
                    child: _Counter(
                      count: _controller.text.characters.length,
                      max: widget.maxLength!,
                      enabled: enabled,
                    ),
                  ),
                ),
            ],
          ),
          if (widget.toolbar != null && !compact)
            Container(height: 1, color: c.borderSubtle),
          if (widget.toolbar != null)
            Row(spacing: OrvainSpacing.space2, children: [
              Expanded(child: widget.toolbar!),
            ]),
          if (widget.footer != null) widget.footer!,
        ],
      ),
    );

    box = MouseRegion(
      cursor: enabled && !readOnly
          ? SystemMouseCursors.text
          : SystemMouseCursors.basic,
      onEnter: (_) => setState(() => _hovered = true),
      onExit: (_) => setState(() => _hovered = false),
      child: GestureDetector(
        // A tap on the padding or the counter also focuses the text.
        onTap: enabled ? _focus.requestFocus : null,
        child: OrvainFocusRing(
          visible: focused,
          color: switch (widget.state) {
            OrvainFieldState.error => c.focusError,
            OrvainFieldState.success => c.focusSuccess,
            OrvainFieldState.none => c.focusRing,
          },
          radius: radius,
          child: box,
        ),
      ),
    );

    final hasFooter = (widget.message != null && widget.message!.isNotEmpty) ||
        (widget.infoNote != null && widget.infoNote!.isNotEmpty);
    if (widget.label == null && !hasFooter) return box;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space1,
      children: [
        if (widget.label != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 2),
            child: Align(
              alignment: AlignmentDirectional.centerStart,
              child: OrvainFieldLabel(
                label: widget.label!,
                required: widget.required,
                optional: widget.optional,
                showInfo: widget.showLabelInfo,
                infoFancy: widget.labelInfoFancy,
                hint: widget.hint,
                enabled: enabled,
              ),
            ),
          ),
        box,
        if (hasFooter)
          OrvainFieldHintText(
            state: !enabled
                ? OrvainHintState.disabled
                : switch (widget.state) {
                    OrvainFieldState.error => OrvainHintState.error,
                    OrvainFieldState.success => OrvainHintState.success,
                    OrvainFieldState.none => OrvainHintState.neutral,
                  },
            hint: widget.message,
            info: widget.infoNote,
          ),
      ],
    );
  }
}

/// The "n / max" counter inside the box.
class _Counter extends StatelessWidget {
  const _Counter({
    required this.count,
    required this.max,
    required this.enabled,
  });

  final int count;
  final int max;
  final bool enabled;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final warn = count >= max * 0.9;
    return Text(
      '$count / $max',
      style: theme.text.captionMd.copyWith(
        fontSize: 12,
        fontWeight: FontWeight.w500,
        height: 16 / 12,
        letterSpacing: 0.1,
        fontFeatures: const [FontFeature.tabularFigures()],
        color: !enabled
            ? c.contentDisabled
            : warn
                ? c.warningContentDefault
                : c.contentSecondary,
      ),
    );
  }
}
