import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/colors.g.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// What the five options of an [OrvainRatingBar] show.
enum OrvainRatingBarType {
  /// Five faces from angry to delighted. The default.
  emoji,

  /// The numbers 1 to 5.
  number,

  /// Five stars; every star up to the value fills.
  star,

  /// Five hearts; every heart up to the value fills.
  heart,
}

/// The look of an emoji [OrvainRatingBar]. The other types always use
/// [grid].
enum OrvainRatingBarLook {
  /// A soft tray of five 52px cells with 30px faces and a light thumb that
  /// slides to the pick. The default.
  tray,

  /// A 320 × 44 soft track of five cells with 20px faces.
  grid,

  /// Five 44px round cells with 26px faces and no tray.
  round,
}

/// A five-option rating picker: faces, numbers, stars or hearts.
///
/// ```dart
/// OrvainRatingBar(
///   type: OrvainRatingBarType.star,
///   value: stars,
///   onChanged: (v) => setState(() => stars = v),
/// )
/// ```
///
/// Screen readers hear a group of five radio options. The arrow keys, Home
/// and End move and pick; Enter and Space pick the focused option. A null
/// [onChanged] (or [readOnly]) shows the value without changing it.
class OrvainRatingBar extends StatefulWidget {
  /// A rating bar showing [value] (0 is nothing picked, else 1 to 5).
  const OrvainRatingBar({
    super.key,
    required this.value,
    required this.onChanged,
    this.type = OrvainRatingBarType.emoji,
    this.look = OrvainRatingBarLook.tray,
    this.emojis,
    this.readOnly = false,
    this.optionLabel,
    this.semanticLabel = 'Rating',
  }) : assert(value >= 0 && value <= 5);

  /// The picked option, 1 to 5, or 0 for none.
  final int value;

  /// Called with the newly picked value.
  final ValueChanged<int>? onChanged;

  /// What the options show.
  final OrvainRatingBarType type;

  /// The emoji look. Ignored by the other types.
  final OrvainRatingBarLook look;

  /// Five widgets to draw instead of the built-in faces (emoji type only).
  final List<Widget>? emojis;

  /// Shows the value but does not change it.
  final bool readOnly;

  /// The screen reader name of each option, 1 to 5. Defaults to
  /// "Rating 1 of 5", or "1 star" / "1 heart".
  final String Function(int value)? optionLabel;

  /// The screen reader name of the whole group.
  final String semanticLabel;

  @override
  State<OrvainRatingBar> createState() => _OrvainRatingBarState();
}

class _OrvainRatingBarState extends State<OrvainRatingBar> {
  final List<FocusNode> _nodes =
      List.generate(5, (i) => FocusNode(debugLabel: 'rating ${i + 1}'));
  int _hovered = 0;

  static const List<String> _faces = ['😠', '🙁', '😐', '🙂', '😄'];

  bool get _editable => !widget.readOnly && widget.onChanged != null;

  bool get _tray =>
      widget.type == OrvainRatingBarType.emoji &&
      widget.look != OrvainRatingBarLook.grid;

  bool get _round =>
      widget.type == OrvainRatingBarType.emoji &&
      widget.look == OrvainRatingBarLook.round;

  @override
  void dispose() {
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  void _pick(int n) {
    if (_editable && n != widget.value) widget.onChanged!(n);
  }

  KeyEventResult _onKey(FocusNode node, KeyEvent event) {
    if (!_editable || event is KeyUpEvent) return KeyEventResult.ignored;
    final key = event.logicalKey;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final focused = _nodes.indexWhere((n) => n.hasFocus);
    final current = focused >= 0 ? focused + 1 : widget.value;
    int? next;
    if (key == LogicalKeyboardKey.arrowDown ||
        key ==
            (rtl
                ? LogicalKeyboardKey.arrowLeft
                : LogicalKeyboardKey.arrowRight)) {
      next = current >= 5 ? 1 : current + 1;
    } else if (key == LogicalKeyboardKey.arrowUp ||
        key ==
            (rtl
                ? LogicalKeyboardKey.arrowRight
                : LogicalKeyboardKey.arrowLeft)) {
      next = current <= 1 ? 5 : current - 1;
    } else if (key == LogicalKeyboardKey.home) {
      next = 1;
    } else if (key == LogicalKeyboardKey.end) {
      next = 5;
    }
    if (next == null) return KeyEventResult.ignored;
    _nodes[next - 1].requestFocus();
    _pick(next);
    return KeyEventResult.handled;
  }

  String _label(int n) {
    final custom = widget.optionLabel;
    if (custom != null) return custom(n);
    return switch (widget.type) {
      OrvainRatingBarType.star => n > 1 ? '$n stars' : '$n star',
      OrvainRatingBarType.heart => n > 1 ? '$n hearts' : '$n heart',
      _ => 'Rating $n of 5',
    };
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final value = widget.value;
    final tabStop = value >= 1 ? value : 1;

    Widget cell(int n) {
      final checked = n == value;
      final fills = widget.type == OrvainRatingBarType.star ||
          widget.type == OrvainRatingBarType.heart;
      final on = fills ? n <= value : checked;
      Widget option = OrvainInteractive(
        onPressed: _editable ? () => _pick(n) : null,
        focusNode: _nodes[n - 1],
        semanticLabel: _label(n),
        isButton: false,
        checked: checked,
        cursor: _editable ? SystemMouseCursors.click : SystemMouseCursors.basic,
        builder: (context, states) {
          final hovered = states.contains(WidgetState.hovered);
          final focused = states.contains(WidgetState.focused);
          return MouseRegion(
            onEnter: (_) {
              if (widget.type == OrvainRatingBarType.star && _editable) {
                setState(() => _hovered = n);
              }
            },
            child: _tray
                ? _trayCell(c, n, checked, hovered, focused, still)
                : _gridCell(theme, c, n, on, checked, hovered, focused, still),
          );
        },
      );
      if (n != tabStop) option = ExcludeFocusTraversal(child: option);
      return option;
    }

    Widget body;
    if (_tray && !_round) {
      body = LayoutBuilder(builder: (context, constraints) {
        final width = constraints.hasBoundedWidth
            ? constraints.maxWidth.clamp(0.0, 440.0)
            : 438.0;
        final cellWidth = (width - 8) / 5;
        return Container(
          width: width,
          padding: const EdgeInsets.all(OrvainSpacing.space1),
          decoration: BoxDecoration(
            color: c.surfaceSofter,
            borderRadius: BorderRadius.circular(OrvainRadius.xl),
          ),
          child: Stack(
            children: [
              AnimatedPositionedDirectional(
                duration: still ? Duration.zero : OrvainMotion.durationSlow,
                curve: OrvainMotion.standard,
                start: (value >= 1 ? value - 1 : 0) * cellWidth,
                top: 0,
                bottom: 0,
                width: cellWidth,
                child: AnimatedOpacity(
                  opacity: value >= 1 ? 1 : 0,
                  duration: still ? Duration.zero : OrvainMotion.durationBase,
                  curve: OrvainMotion.standard,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: c.surfaceLight,
                      borderRadius: BorderRadius.circular(OrvainRadius.lg),
                    ),
                  ),
                ),
              ),
              Row(children: [
                for (var n = 1; n <= 5; n++) Expanded(child: cell(n))
              ]),
            ],
          ),
        );
      });
    } else if (_round) {
      body = Row(
        mainAxisSize: MainAxisSize.min,
        spacing: OrvainSpacing.space0p5,
        children: [for (var n = 1; n <= 5; n++) cell(n)],
      );
    } else {
      body = LayoutBuilder(builder: (context, constraints) {
        final width = constraints.hasBoundedWidth
            ? constraints.maxWidth.clamp(0.0, 320.0)
            : 320.0;
        return Container(
          width: width,
          height: 44,
          padding: const EdgeInsets.all(OrvainSpacing.space1),
          decoration: BoxDecoration(
            color: c.surfaceSofter,
            borderRadius: BorderRadius.circular(OrvainRadius.xl),
          ),
          child: Row(
            spacing: OrvainSpacing.space0p5,
            children: [for (var n = 1; n <= 5; n++) Expanded(child: cell(n))],
          ),
        );
      });
    }

    return Semantics(
      container: true,
      label: widget.semanticLabel,
      readOnly: widget.readOnly,
      child: MouseRegion(
        onExit: (_) {
          if (_hovered != 0) setState(() => _hovered = 0);
        },
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onKeyEvent: _onKey,
          child: body,
        ),
      ),
    );
  }

  Widget _face(int n, double size) {
    final custom = widget.emojis;
    if (custom != null && custom.length >= n) {
      return SizedBox.square(
          dimension: size, child: FittedBox(child: custom[n - 1]));
    }
    return SizedBox.square(
      dimension: size,
      child: FittedBox(
        child: Text(
          _faces[n - 1],
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: size, height: 1),
        ),
      ),
    );
  }

  Widget _trayCell(
    OrvainColors c,
    int n,
    bool checked,
    bool hovered,
    bool focused,
    bool still,
  ) {
    final value = widget.value;
    final dim = value >= 1 && !checked && !(hovered && _editable) && !focused;
    Widget face = _face(n, _round ? 26 : 30);
    face = AnimatedSwitcher(
      duration: still ? Duration.zero : OrvainMotion.durationBase,
      child: dim
          ? ColorFiltered(
              key: const ValueKey('grey'),
              colorFilter: const ColorFilter.matrix(_greyscale),
              child: face,
            )
          : KeyedSubtree(key: const ValueKey('colour'), child: face),
    );
    final tint = still ? Duration.zero : OrvainMotion.durationFast;
    if (_round) {
      return AnimatedContainer(
        duration: tint,
        curve: OrvainMotion.standard,
        width: 44,
        height: 44,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: checked
              ? c.surfaceLight
              : hovered && _editable
                  ? c.surfaceSofter
                  : c.surfaceSofter.withAlpha(0),
          border: Border.all(
            width: OrvainBorderWidth.hair,
            color: checked ? c.borderSubtle : c.borderSubtle.withAlpha(0),
          ),
        ),
        foregroundDecoration: focused
            ? BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(color: c.focusRing, width: 2),
              )
            : null,
        child: face,
      );
    }
    return AnimatedContainer(
      duration: tint,
      curve: OrvainMotion.standard,
      height: 52,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(OrvainRadius.lg),
        color: !checked && hovered && _editable
            ? c.surfaceSofter
            : c.surfaceSofter.withAlpha(0),
      ),
      foregroundDecoration: focused
          ? BoxDecoration(
              borderRadius: BorderRadius.circular(OrvainRadius.lg),
              border: Border.all(color: c.focusRing, width: 2),
            )
          : null,
      child: face,
    );
  }

  Widget _gridCell(
    OrvainThemeData theme,
    OrvainColors c,
    int n,
    bool on,
    bool checked,
    bool hovered,
    bool focused,
    bool still,
  ) {
    final type = widget.type;
    final pickTile =
        type == OrvainRatingBarType.number || type == OrvainRatingBarType.emoji;
    final live = hovered && _editable;
    final preview =
        type == OrvainRatingBarType.star && _editable && !on && _hovered >= n;

    Color bg;
    if (pickTile && checked) {
      bg = c.surfaceLight;
    } else if (live && !checked) {
      bg = c.surfaceMuted;
    } else {
      bg = c.surfaceMuted.withAlpha(0);
    }

    Widget content;
    switch (type) {
      case OrvainRatingBarType.emoji:
        content = _face(n, 20);
      case OrvainRatingBarType.number:
        content = Text(
          '$n',
          style: theme.text.labelMdBold.copyWith(
            fontSize: 14,
            fontWeight: FontWeight.w700,
            height: 1.4,
            color: checked || live ? c.contentPrimary : c.contentSubtle,
          ),
        );
      case OrvainRatingBarType.star:
      case OrvainRatingBarType.heart:
        final star = type == OrvainRatingBarType.star;
        final onColor = star
            ? Color.lerp(c.warningSurfaceBase, c.contentPrimary, 0.14)!
            : c.errorSurfaceBase;
        final solid = on || preview || (live && !on);
        content = _RatingGlyph(
          star: star,
          solid: solid,
          color: on
              ? onColor
              : solid
                  ? c.contentFaint
                  : c.contentMuted,
        );
    }

    return AnimatedContainer(
      duration: still ? Duration.zero : OrvainMotion.durationFast,
      curve: OrvainMotion.standard,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(OrvainRadius.lg),
      ),
      foregroundDecoration: focused
          ? BoxDecoration(
              borderRadius: BorderRadius.circular(OrvainRadius.lg),
              border: Border.all(color: c.focusRing, width: 2),
            )
          : null,
      child: content,
    );
  }
}

const List<double> _greyscale = <double>[
  0.2126, 0.7152, 0.0722, 0, 0, //
  0.2126, 0.7152, 0.0722, 0, 0, //
  0.2126, 0.7152, 0.0722, 0, 0, //
  0, 0, 0, 1, 0, //
];

/// A 20px star or heart, as an outline or solid.
class _RatingGlyph extends StatelessWidget {
  const _RatingGlyph({
    required this.star,
    required this.solid,
    required this.color,
  });

  final bool star;
  final bool solid;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return SizedBox.square(
      dimension: 20,
      child: CustomPaint(painter: _RatingGlyphPainter(star, solid, color)),
    );
  }
}

class _RatingGlyphPainter extends CustomPainter {
  _RatingGlyphPainter(this.star, this.solid, this.color);

  final bool star;
  final bool solid;
  final Color color;

  static final Path _star = _parse(
      'M11.44 2.87L12.91 5.83C13.11 6.24 13.64 6.63 14.09 6.71L16.75 7.15'
      'C18.45 7.44 18.85 8.68 17.62 9.91L15.56 11.99C15.21 12.35 15.01 13.03 '
      '15.12 13.51L15.71 16.09C16.18 18.14 15.11 18.93 13.31 17.86L10.82 16.37'
      'C10.37 16.1 9.63 16.1 9.17 16.37L6.68 17.86C4.9 18.93 3.82 18.13 4.28 '
      '16.09L4.87 13.51C4.98 13.03 4.79 12.35 4.44 11.99L2.37 9.91C1.16 8.68 '
      '1.55 7.44 3.25 7.15L5.91 6.71C6.35 6.63 6.88 6.24 7.08 5.83L8.55 2.87'
      'C9.35 1.27 10.65 1.27 11.44 2.87Z');

  static final Path _heart = _parse(
      'M10 17.08C10 17.08 1.67 12.08 1.67 7.25C1.67 4.85 3.42 2.92 5.83 2.92'
      'C7.08 2.92 8.33 3.33 10 5C11.67 3.33 12.92 2.92 14.17 2.92C16.58 2.92 '
      '18.33 4.85 18.33 7.25C18.33 12.08 10 17.08 10 17.08Z');

  // Reads the absolute M, L, C and Z commands of an SVG path.
  static Path _parse(String d) {
    final path = Path();
    final tokens = RegExp(r'[MLCZ]|-?\d*\.?\d+')
        .allMatches(d)
        .map((m) => m.group(0)!)
        .toList();
    var i = 0;
    var cmd = '';
    double next() => double.parse(tokens[i++]);
    while (i < tokens.length) {
      final t = tokens[i];
      if (RegExp(r'[MLCZ]').hasMatch(t)) {
        cmd = t;
        i++;
        if (cmd == 'Z') path.close();
        continue;
      }
      switch (cmd) {
        case 'M':
          path.moveTo(next(), next());
          cmd = 'L';
        case 'L':
          path.lineTo(next(), next());
        case 'C':
          path.cubicTo(next(), next(), next(), next(), next(), next());
        default:
          i++;
      }
    }
    return path;
  }

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    final path = star ? _star : _heart;
    if (solid) canvas.drawPath(path, Paint()..color = color);
    canvas.drawPath(
      path,
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = star ? 1 : 1.5
        ..strokeJoin = star ? StrokeJoin.round : StrokeJoin.miter,
    );
  }

  @override
  bool shouldRepaint(_RatingGlyphPainter old) =>
      old.star != star || old.solid != solid || old.color != color;
}
