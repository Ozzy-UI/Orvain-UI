import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

/// A row of an [OrvainDropdownFieldBlock]'s list.
@immutable
class OrvainDropdownOption {
  /// An option picked by [key].
  const OrvainDropdownOption({
    required this.key,
    required this.title,
    required this.description,
    this.tag,
    this.icon,
  });

  /// The value [OrvainDropdownFieldBlock.onChanged] reports.
  final String key;

  /// The row title.
  final String title;

  /// A small pill after the title, such as "New tab".
  final String? tag;

  /// The grey line under the title.
  final String description;

  /// A 20px icon before the title.
  final Widget? icon;
}

/// The words around an [OrvainDropdownFieldBlock]'s box.
@immutable
class OrvainDropdownFieldContent {
  /// Words for the field; each defaults to the demo's.
  const OrvainDropdownFieldContent({
    this.label = 'Default action',
    this.hint = 'What the shortcut on this row runs when you press it.',
    this.tip = 'Runs when you press the row’s letter with',
    this.footer = 'You can change this later in settings.',
    this.error = 'Pick an action to continue.',
    this.placeholder = 'Pick an action',
  });

  /// The label over the box.
  final String label;

  /// The line under the label.
  final String hint;

  /// The tooltip of the info button.
  final String tip;

  /// The footer line while nothing is wrong.
  final String footer;

  /// The footer line after the list closed with nothing picked.
  final String error;

  /// The box text while nothing is picked.
  final String placeholder;
}

/// The demo list of [OrvainDropdownFieldBlock].
const List<OrvainDropdownOption> orvainDropdownFieldDemo = [
  OrvainDropdownOption(
    key: 'share',
    title: 'Share screen',
    description: 'Hand this tab to everyone on the call.',
    icon: _DdIcon(_Dd.share),
  ),
  OrvainDropdownOption(
    key: 'link',
    title: 'Open link',
    tag: 'New tab',
    description: 'Open the address in a new tab.',
    icon: _DdIcon(_Dd.link),
  ),
  OrvainDropdownOption(
    key: 'find',
    title: 'Find file',
    description: 'Search this workspace by name.',
    icon: _DdIcon(_Dd.search),
  ),
  OrvainDropdownOption(
    key: 'task',
    title: 'Add to task list',
    description: 'Send it to today’s list.',
    icon: _DdIcon(_Dd.task),
  ),
  OrvainDropdownOption(
    key: 'download',
    title: 'Download file',
    description: 'Save a copy to this device.',
    icon: _DdIcon(_Dd.download),
  ),
];

/// A labelled, required dropdown field that opens its list in a card under
/// the box. Focus stays on the box: the arrows, Home and End move, Enter
/// picks, Escape closes, and a letter jumps to the next row starting with
/// it. Closing with nothing picked turns the box and footer red.
///
/// ```dart
/// OrvainDropdownFieldBlock(
///   onChanged: (key) => setState(() => action = key),
/// )
/// ```
class OrvainDropdownFieldBlock extends StatefulWidget {
  /// A dropdown field showing the demo list unless [options] is given.
  const OrvainDropdownFieldBlock({
    super.key,
    this.content = const OrvainDropdownFieldContent(),
    this.options = orvainDropdownFieldDemo,
    this.value,
    this.initialValue,
    this.initiallyOpen = true,
    this.onChanged,
    this.onOpenChanged,
  });

  /// The words around the box.
  final OrvainDropdownFieldContent content;

  /// The rows.
  final List<OrvainDropdownOption> options;

  /// The picked key, when the parent keeps it.
  final String? value;

  /// The key picked at the start. Nothing by default.
  final String? initialValue;

  /// Starts with the list open. A block narrower than 560 starts closed.
  final bool initiallyOpen;

  /// Called with the key of the picked row.
  final ValueChanged<String>? onChanged;

  /// Called when the list opens or closes.
  final ValueChanged<bool>? onOpenChanged;

  @override
  State<OrvainDropdownFieldBlock> createState() =>
      _OrvainDropdownFieldBlockState();
}

class _OrvainDropdownFieldBlockState extends State<OrvainDropdownFieldBlock> {
  late String? _picked = widget.initialValue;
  bool? _open;
  bool _touched = false;
  int _active = -1;
  bool _focused = false;
  bool _hovered = false;
  final _box = FocusNode(debugLabel: 'dropdown field');

  String? get _value => widget.value ?? _picked;
  int get _sel => widget.options.indexWhere((o) => o.key == _value);

  @override
  void dispose() {
    _box.dispose();
    super.dispose();
  }

  void _setOpen(bool open, {bool refocus = false}) {
    if (_open == open) return;
    setState(() {
      _open = open;
      if (open) {
        _active = _sel >= 0 ? _sel : 0;
      } else {
        _touched = true;
      }
    });
    if (refocus) _box.requestFocus();
    widget.onOpenChanged?.call(open);
  }

  void _commit(int i) {
    final o = widget.options[i];
    setState(() => _picked = o.key);
    widget.onChanged?.call(o.key);
    _setOpen(false, refocus: true);
  }

  KeyEventResult _key(FocusNode node, KeyEvent e) {
    if (e is! KeyDownEvent && e is! KeyRepeatEvent) {
      return KeyEventResult.ignored;
    }
    final n = widget.options.length;
    final open = _open ?? false;
    final k = e.logicalKey;
    if (n == 0) return KeyEventResult.ignored;
    if (!open) {
      if (k == LogicalKeyboardKey.arrowDown ||
          k == LogicalKeyboardKey.arrowUp ||
          k == LogicalKeyboardKey.enter ||
          k == LogicalKeyboardKey.space) {
        _setOpen(true);
        return KeyEventResult.handled;
      }
      return KeyEventResult.ignored;
    }
    if (k == LogicalKeyboardKey.escape) {
      _setOpen(false);
      return KeyEventResult.handled;
    }
    if (k == LogicalKeyboardKey.arrowDown) {
      setState(() => _active = (_active + 1).clamp(0, n - 1));
    } else if (k == LogicalKeyboardKey.arrowUp) {
      setState(() => _active = (_active - 1).clamp(0, n - 1));
    } else if (k == LogicalKeyboardKey.home) {
      setState(() => _active = 0);
    } else if (k == LogicalKeyboardKey.end) {
      setState(() => _active = n - 1);
    } else if (k == LogicalKeyboardKey.enter ||
        k == LogicalKeyboardKey.space ||
        k == LogicalKeyboardKey.tab) {
      if (_active >= 0) _commit(_active);
      return k == LogicalKeyboardKey.tab
          ? KeyEventResult.ignored
          : KeyEventResult.handled;
    } else {
      final ch = e.character?.toLowerCase();
      if (ch == null || ch.trim().isEmpty) return KeyEventResult.ignored;
      for (var step = 1; step <= n; step++) {
        final i = (_active + step) % n;
        if (widget.options[i].title.toLowerCase().startsWith(ch)) {
          setState(() => _active = i);
          break;
        }
      }
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final content = widget.content;
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 560;
      _open ??= widget.initiallyOpen && !narrow;
      final open = _open!;
      final sel = _sel;
      final err = _touched && sel < 0 && !open;
      final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
      final muted = theme.text.bodySm.copyWith(
        fontSize: 14,
        fontWeight: FontWeight.w500,
        color: c.contentSecondary,
      );

      final field = _boxWidget(theme, sel, open, err, still);

      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          OrvainFieldLabel(
            label: content.label,
            required: true,
            action: OrvainTooltip(
              message: content.tip,
              dark: true,
              child: Semantics(
                label: 'About this field',
                child: const OrvainGlyphIcon(OrvainGlyph.info, size: 16),
              ),
            ),
          ),
          const SizedBox(height: OrvainSpacing.space1),
          Text(content.hint, style: muted),
          const SizedBox(height: OrvainSpacing.space3),
          field,
          AnimatedSize(
            duration: still ? Duration.zero : OrvainMotion.durationBase,
            curve: OrvainMotion.standard,
            alignment: Alignment.topCenter,
            child: open
                ? Padding(
                    padding: const EdgeInsets.only(top: OrvainSpacing.space2),
                    child: _panel(theme, narrow),
                  )
                : const SizedBox(width: double.infinity),
          ),
          const SizedBox(height: OrvainSpacing.space2),
          Semantics(
            liveRegion: err,
            child: Row(
              spacing: OrvainSpacing.space2,
              children: [
                OrvainGlyphIcon(
                  err ? OrvainGlyph.warning : OrvainGlyph.info,
                  size: 16,
                  color: err ? c.errorContentDefault : c.contentMuted,
                ),
                Expanded(
                  child: Text(
                    err ? content.error : content.footer,
                    style: muted.copyWith(
                      fontSize: 13,
                      color: err ? c.errorContentDefault : c.contentMuted,
                    ),
                  ),
                ),
                Text(
                  err ? 'Required' : '${widget.options.length} actions',
                  style: muted.copyWith(
                    fontSize: 13,
                    color: err ? c.errorContentDefault : c.contentMuted,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
              ],
            ),
          ),
        ],
      );
    });
  }

  Widget _boxWidget(
      OrvainThemeData theme, int sel, bool open, bool err, bool still) {
    final c = theme.colors;
    final o = sel >= 0 ? widget.options[sel] : null;
    final style = theme.text.labelMdMedium.copyWith(
      fontSize: 16,
      fontWeight: FontWeight.w500,
      color: o == null ? c.contentMutedOnFill : c.contentPrimary,
    );
    return Semantics(
      button: true,
      expanded: open,
      label: widget.content.label,
      value: o?.title ?? widget.content.placeholder,
      hint: err ? widget.content.error : widget.content.hint,
      onTap: () => _setOpen(!open),
      child: Focus(
        focusNode: _box,
        onKeyEvent: _key,
        onFocusChange: (f) {
          setState(() => _focused = f);
        },
        child: MouseRegion(
          cursor: SystemMouseCursors.click,
          onEnter: (_) => setState(() => _hovered = true),
          onExit: (_) => setState(() => _hovered = false),
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: () {
              _box.requestFocus();
              _setOpen(!open);
            },
            child: OrvainFocusRing(
              visible: _focused && !open,
              color: err ? c.focusError : c.focusRing,
              radius: OrvainRadius.lg,
              child: AnimatedContainer(
                duration: still ? Duration.zero : OrvainMotion.durationFast,
                curve: OrvainMotion.standard,
                height: 52,
                padding: const EdgeInsetsDirectional.only(start: 16, end: 14),
                decoration: BoxDecoration(
                  color: c.surfaceLight,
                  borderRadius: BorderRadius.circular(OrvainRadius.lg),
                  border: Border.all(
                    color: err
                        ? c.errorBorderFocused
                        : open || _hovered || _focused
                            ? c.borderSoft
                            : c.borderSubtle,
                  ),
                ),
                child: ExcludeSemantics(
                  child: Row(
                    spacing: OrvainSpacing.space3,
                    children: [
                      if (o?.icon != null)
                        IconTheme.merge(
                          data:
                              IconThemeData(color: c.contentPrimary, size: 20),
                          child: o!.icon!,
                        ),
                      Expanded(
                        child: Text(
                          o?.title ?? widget.content.placeholder,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: style,
                        ),
                      ),
                      AnimatedRotation(
                        turns: open ? 0.5 : 0,
                        duration:
                            still ? Duration.zero : OrvainMotion.durationFast,
                        curve: OrvainMotion.standard,
                        child: _DdIcon(_Dd.chevron,
                            size: 16, color: c.contentSecondary),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _panel(OrvainThemeData theme, bool narrow) {
    final c = theme.colors;
    final hint = theme.text.labelMdMedium.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: c.contentSecondary,
    );
    Widget keyHint(List<Widget> keys, String word) => Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space1,
          children: [
            ...keys,
            const SizedBox(width: 2),
            Text(word, style: hint),
          ],
        );
    return Container(
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
        border: Border.all(color: c.borderSubtle, width: OrvainBorderWidth.sm),
        boxShadow: theme.shadows.soft,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Padding(
            padding: const EdgeInsets.all(OrvainSpacing.space2),
            child: Semantics(
              label: widget.content.label,
              explicitChildNodes: true,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [
                  for (var i = 0; i < widget.options.length; i++)
                    MouseRegion(
                      onHover: (_) {
                        if (_active != i) setState(() => _active = i);
                      },
                      child: ExcludeFocus(
                        child: OrvainSelectOption(
                          label: widget.options[i].title,
                          description: widget.options[i].description,
                          badge: widget.options[i].tag,
                          icon: widget.options[i].icon,
                          selected: i == _sel,
                          active: i == _active,
                          onPressed: () => _commit(i),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
          if (!narrow) ...[
            Container(height: OrvainBorderWidth.sm, color: c.borderSubtle),
            ExcludeSemantics(
              child: Padding(
                padding: const EdgeInsets.symmetric(
                    horizontal: OrvainSpacing.space4,
                    vertical: OrvainSpacing.space3),
                child: Wrap(
                  spacing: OrvainSpacing.space5,
                  runSpacing: OrvainSpacing.space2,
                  children: [
                    keyHint(const [
                      OrvainKbdKey(
                          arrow: OrvainKbdArrow.up,
                          size: OrvainKbdKeySize.xs,
                          quiet: true),
                      OrvainKbdKey(
                          arrow: OrvainKbdArrow.down,
                          size: OrvainKbdKeySize.xs,
                          quiet: true),
                    ], 'move'),
                    keyHint(const [
                      OrvainKbdKey(
                          label: '↵', size: OrvainKbdKeySize.xs, quiet: true),
                    ], 'pick'),
                    keyHint(const [
                      OrvainKbdKey(
                          label: 'esc', size: OrvainKbdKeySize.xs, quiet: true),
                    ], 'close'),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

enum _Dd { share, link, search, task, download, chevron }

class _DdIcon extends StatelessWidget {
  const _DdIcon(this.glyph, {this.size, this.color});
  final _Dd glyph;
  final double? size;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    final color =
        this.color ?? icons.color ?? context.orvain.colors.contentPrimary;
    return SizedBox.square(
      dimension: size ?? icons.size ?? 20,
      child: CustomPaint(painter: _DdPainter(glyph, color)),
    );
  }
}

class _DdPainter extends CustomPainter {
  _DdPainter(this.glyph, this.color);
  final _Dd glyph;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (glyph) {
      case _Dd.share:
        canvas.drawRRect(
            RRect.fromLTRBR(2.5, 3.5, 17.5, 13.5, const Radius.circular(2)), p);
        canvas.drawLine(const Offset(10, 13.5), const Offset(10, 16.5), p);
        canvas.drawLine(const Offset(6.5, 16.5), const Offset(13.5, 16.5), p);
        canvas.drawPath(
            Path()
              ..moveTo(7, 10.5)
              ..quadraticBezierTo(7.5, 7.5, 12, 7.5)
              ..moveTo(10.5, 6)
              ..lineTo(12, 7.5)
              ..lineTo(10.5, 9),
            p);
      case _Dd.link:
        canvas.drawPath(
            Path()
              ..moveTo(8.5, 11.5)
              ..lineTo(11.5, 8.5)
              ..moveTo(9.5, 5.5)
              ..lineTo(11, 4)
              ..arcToPoint(const Offset(16, 9),
                  radius: const Radius.circular(3.5))
              ..lineTo(14.5, 10.5)
              ..moveTo(10.5, 14.5)
              ..lineTo(9, 16)
              ..arcToPoint(const Offset(4, 11),
                  radius: const Radius.circular(3.5))
              ..lineTo(5.5, 9.5),
            p);
      case _Dd.search:
        canvas.drawCircle(const Offset(9, 9), 5.5, p);
        canvas.drawLine(const Offset(13, 13), const Offset(16.5, 16.5), p);
      case _Dd.task:
        canvas.drawRRect(
            RRect.fromLTRBR(4.5, 4, 15.5, 17.5, const Radius.circular(2)), p);
        canvas.drawRRect(
            RRect.fromLTRBR(7.5, 2.5, 12.5, 5.5, const Radius.circular(1)), p);
        canvas.drawLine(const Offset(10, 8.5), const Offset(10, 13.5), p);
        canvas.drawLine(const Offset(7.5, 11), const Offset(12.5, 11), p);
      case _Dd.download:
        canvas.drawLine(const Offset(10, 3), const Offset(10, 12.5), p);
        canvas.drawPath(
            Path()
              ..moveTo(6.5, 9)
              ..lineTo(10, 12.5)
              ..lineTo(13.5, 9),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(3.5, 13)
              ..lineTo(3.5, 15.5)
              ..quadraticBezierTo(3.5, 17, 5, 17)
              ..lineTo(15, 17)
              ..quadraticBezierTo(16.5, 17, 16.5, 15.5)
              ..lineTo(16.5, 13),
            p);
      case _Dd.chevron:
        canvas.drawPath(
            Path()
              ..moveTo(5.5, 8)
              ..lineTo(10, 12.5)
              ..lineTo(14.5, 8),
            p);
    }
  }

  @override
  bool shouldRepaint(_DdPainter old) =>
      old.glyph != glyph || old.color != color;
}
