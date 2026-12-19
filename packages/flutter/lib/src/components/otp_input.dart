import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'field_hint_text.dart';
import 'field_label.dart';
import 'icons.dart';
import 'interactive.dart';

/// Which characters an [OrvainOtpInput] accepts.
enum OrvainOtpMode {
  /// Digits only; shows the number pad.
  numeric,

  /// Letters and digits, shown in capitals.
  alphanumeric,
}

/// The size of an [OrvainOtpInput]'s cells.
enum OrvainOtpSize {
  /// 48 × 48 cells, for cards and sign-in rows.
  md(48),

  /// 52 × 52 cells. The default.
  lg(52);

  const OrvainOtpSize(this.cell);

  /// Cell width and height.
  final double cell;
}

/// A one-time code field: a row of cells, one character each.
///
/// Typing fills the next cell, Backspace clears the last one, and a pasted
/// or autofilled code fills them all.
///
/// ```dart
/// OrvainOtpInput(
///   label: 'Verification code',
///   message: 'Enter your verification code.',
///   onCompleted: (code) => verify(code),
/// )
/// ```
class OrvainOtpInput extends StatefulWidget {
  /// A code input with [length] cells.
  const OrvainOtpInput({
    super.key,
    this.controller,
    this.focusNode,
    this.length = 6,
    this.mode = OrvainOtpMode.numeric,
    this.size = OrvainOtpSize.lg,
    this.label,
    this.hint,
    this.message,
    this.error = false,
    this.valid = false,
    this.enabled = true,
    this.readOnly = false,
    this.busy = false,
    this.pill = false,
    this.shadow = false,
    this.separatorAfter,
    this.shake = 0,
    this.autofocus = false,
    this.semanticLabel = 'Verification code',
    this.onChanged,
    this.onCompleted,
  });

  /// Holds the code. One is made for you when null.
  final TextEditingController? controller;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Number of cells.
  final int length;

  /// Which characters are accepted.
  final OrvainOtpMode mode;

  /// Cell size.
  final OrvainOtpSize size;

  /// A title above the cells.
  final String? label;

  /// A quieter line under the [label].
  final String? hint;

  /// A line under the cells: a hint, or the error or success message.
  final String? message;

  /// Red borders and a red [message], for a wrong code.
  final bool error;

  /// Green borders and a check after the cells. Ignored with [error].
  final bool valid;

  /// Whether the field can be used.
  final bool enabled;

  /// Shows the code but does not allow changes.
  final bool readOnly;

  /// A check is running: the code is greyed and takes no input.
  final bool busy;

  /// Fully round cells.
  final bool pill;

  /// Adds the soft shadow under each cell.
  final bool shadow;

  /// Draws a short dash after this many cells (3 for a 3-3 code).
  final int? separatorAfter;

  /// Change this number to play one short shake, such as after a wrong code.
  final int shake;

  /// Whether to take focus when first shown.
  final bool autofocus;

  /// A name for screen readers.
  final String semanticLabel;

  /// Called with the code on every change.
  final ValueChanged<String>? onChanged;

  /// Called once each time every cell becomes filled.
  final ValueChanged<String>? onCompleted;

  @override
  State<OrvainOtpInput> createState() => _OrvainOtpInputState();
}

class _OrvainOtpInputState extends State<OrvainOtpInput>
    with TickerProviderStateMixin {
  TextEditingController? _ownController;
  FocusNode? _ownFocus;
  bool _hovered = false;
  bool _wasComplete = false;

  late final AnimationController _shake = AnimationController(
    vsync: this,
    duration: OrvainMotion.durationSlow,
  );
  late final AnimationController _blink = AnimationController(
    vsync: this,
    duration: const Duration(milliseconds: 1000),
  );

  TextEditingController get _controller =>
      widget.controller ?? (_ownController ??= TextEditingController());
  FocusNode get _focus => widget.focusNode ?? (_ownFocus ??= FocusNode());

  bool get _locked => widget.readOnly || widget.busy || !widget.enabled;

  @override
  void initState() {
    super.initState();
    _focus.addListener(_onFocus);
    _controller.addListener(_onText);
    _wasComplete = _controller.text.length >= widget.length;
  }

  @override
  void didUpdateWidget(OrvainOtpInput old) {
    super.didUpdateWidget(old);
    if (old.focusNode != widget.focusNode) {
      (old.focusNode ?? _ownFocus)?.removeListener(_onFocus);
      _focus.addListener(_onFocus);
    }
    if (old.controller != widget.controller) {
      (old.controller ?? _ownController)?.removeListener(_onText);
      _controller.addListener(_onText);
    }
    if (old.shake != widget.shake) {
      final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
      if (!still) _shake.forward(from: 0);
    }
  }

  void _onFocus() {
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (_focus.hasFocus && !still && !_locked) {
      _blink.repeat();
    } else {
      _blink.stop();
      _blink.value = 0;
    }
    setState(() {});
  }

  void _onText() {
    final code = _controller.text;
    final complete = code.length >= widget.length;
    if (complete && !_wasComplete) widget.onCompleted?.call(code);
    _wasComplete = complete;
    setState(() {});
  }

  @override
  void dispose() {
    _focus.removeListener(_onFocus);
    _controller.removeListener(_onText);
    _ownController?.dispose();
    _ownFocus?.dispose();
    _shake.dispose();
    _blink.dispose();
    super.dispose();
  }

  // -6, +8, -6, +3, 0 across the shake.
  double _shakeOffset(double t) {
    const stops = [0.0, -OrvainMotion.distanceSm, OrvainMotion.distanceMd];
    final keys = <double>[
      stops[0],
      stops[1],
      stops[2],
      stops[1],
      OrvainMotion.distanceXs * 0.75,
      0,
    ];
    final x = t * 5;
    final i = math.min(x.floor(), 4);
    final f = OrvainMotion.standard.transform(x - i);
    return keys[i] + (keys[i + 1] - keys[i]) * f;
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final enabled = widget.enabled;
    final error = widget.error;
    final valid = widget.valid && !error;
    final focused = _focus.hasFocus && enabled;
    final code = _controller.text;
    final active = math.min(code.length, widget.length - 1);
    final cellSize = widget.size.cell;
    final radius = widget.pill ? cellSize / 2 : OrvainRadius.lg;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    final digitStyle = theme.text.labelMdMedium.copyWith(
      fontSize: 15,
      fontWeight: FontWeight.w500,
      height: 1.4,
      letterSpacing: -0.15,
      color: !enabled
          ? c.contentDisabled
          : widget.readOnly || widget.busy
              ? c.contentSecondary
              : c.contentPrimary,
    );

    Widget cell(int i) {
      final char = i < code.length ? code[i] : '';
      final isActive = focused && i == active;
      final Color bg;
      Color? border;
      if (!enabled) {
        bg = c.surfaceDisabled;
      } else {
        bg = widget.readOnly
            ? Color.lerp(c.surfaceLight, c.surfaceSubtle, 0.55)!
            : c.surfaceLight;
        border = error
            ? c.errorBorderFocused
            : valid
                ? c.successBorderFocused
                : isActive || (_hovered && !_locked)
                    ? c.borderSoft
                    : c.borderSubtle;
      }
      final showCaret = isActive && char.isEmpty && !_locked;
      return OrvainFocusRing(
        visible: isActive,
        color: error
            ? c.focusError
            : valid
                ? c.focusSuccess
                : c.focusRing,
        radius: radius,
        child: AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationFast,
          curve: OrvainMotion.standard,
          width: cellSize,
          height: cellSize,
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: bg,
            borderRadius: BorderRadius.circular(radius),
            border: border == null ? null : Border.all(color: border),
            boxShadow: widget.shadow && enabled && !widget.readOnly
                ? theme.shadows.soft
                : null,
          ),
          child: showCaret
              ? AnimatedBuilder(
                  animation: _blink,
                  builder: (context, _) => Opacity(
                    opacity: _blink.value < 0.5 ? 1 : 0,
                    child: Container(
                      width: 1.5,
                      height: 20,
                      decoration: BoxDecoration(
                        color: error ? c.errorBorderFocused : c.contentPrimary,
                        borderRadius: BorderRadius.circular(1),
                      ),
                    ),
                  ),
                )
              : Text(char, style: digitStyle),
        ),
      );
    }

    final cells = <Widget>[];
    for (var i = 0; i < widget.length; i++) {
      if (widget.separatorAfter != null &&
          i == widget.separatorAfter &&
          i > 0) {
        cells.add(Container(width: 8, height: 1, color: c.borderSoft));
      }
      cells.add(cell(i));
    }
    if (valid) {
      cells.add(SizedBox.square(
        dimension: 20,
        child: Center(
          child: OrvainGlyphIcon(
            OrvainGlyph.check,
            size: 16,
            color: enabled ? c.successContentDefault : c.contentDisabled,
          ),
        ),
      ));
    }

    // One hidden text input takes the keys, paste and SMS autofill; the cells
    // only draw its text.
    final input = EditableText(
      controller: _controller,
      focusNode: _focus,
      readOnly: _locked,
      autofocus: widget.autofocus,
      showCursor: false,
      enableInteractiveSelection: false,
      style: digitStyle.copyWith(color: const Color(0x00000000)),
      cursorColor: const Color(0x00000000),
      backgroundCursorColor: const Color(0x00000000),
      keyboardType: widget.mode == OrvainOtpMode.numeric
          ? TextInputType.number
          : TextInputType.visiblePassword,
      textCapitalization: TextCapitalization.characters,
      autofillHints: const [AutofillHints.oneTimeCode],
      autocorrect: false,
      enableSuggestions: false,
      inputFormatters: [
        widget.mode == OrvainOtpMode.numeric
            ? FilteringTextInputFormatter.digitsOnly
            : FilteringTextInputFormatter.allow(RegExp('[a-zA-Z0-9]')),
        const _UpperCaseFormatter(),
        LengthLimitingTextInputFormatter(widget.length),
      ],
      onChanged: widget.onChanged,
      maxLines: 1,
    );

    Widget field = Stack(
      clipBehavior: Clip.none,
      children: [
        Positioned.fill(
          child: ExcludeSemantics(child: IgnorePointer(child: input)),
        ),
        Row(mainAxisSize: MainAxisSize.min, spacing: 8, children: cells),
      ],
    );

    field = AnimatedBuilder(
      animation: _shake,
      builder: (context, child) => Transform.translate(
        offset: Offset(_shake.isAnimating ? _shakeOffset(_shake.value) : 0, 0),
        child: child,
      ),
      child: field,
    );

    field = Semantics(
      textField: true,
      label: widget.semanticLabel,
      value: code,
      enabled: enabled,
      readOnly: _locked,
      focused: focused,
      onTap: enabled ? _focus.requestFocus : null,
      child: MouseRegion(
        cursor: enabled && !_locked
            ? SystemMouseCursors.text
            : SystemMouseCursors.basic,
        onEnter: (_) => setState(() => _hovered = true),
        onExit: (_) => setState(() => _hovered = false),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          excludeFromSemantics: true,
          onTap: enabled ? _focus.requestFocus : null,
          child: field,
        ),
      ),
    );

    final hasMessage = widget.message != null && widget.message!.isNotEmpty;
    if (widget.label == null && !hasMessage) return field;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space1,
      children: [
        if (widget.label != null)
          Padding(
            padding: const EdgeInsets.only(bottom: 2),
            child: OrvainFieldLabel(
              label: widget.label!,
              hint: widget.hint,
              enabled: enabled,
            ),
          ),
        field,
        if (hasMessage)
          OrvainFieldHintText(
            state: !enabled
                ? OrvainHintState.disabled
                : error
                    ? OrvainHintState.error
                    : valid
                        ? OrvainHintState.success
                        : OrvainHintState.neutral,
            hint: widget.message,
          ),
      ],
    );
  }
}

class _UpperCaseFormatter extends TextInputFormatter {
  const _UpperCaseFormatter();

  @override
  TextEditingValue formatEditUpdate(
    TextEditingValue oldValue,
    TextEditingValue newValue,
  ) =>
      newValue.copyWith(text: newValue.text.toUpperCase());
}
