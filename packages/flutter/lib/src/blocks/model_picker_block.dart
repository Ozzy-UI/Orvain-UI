import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// The logo tile of an [OrvainModelOption].
enum OrvainModelMark {
  /// The Orvain router: a soft brand face.
  auto,

  /// GPT: a knot on an ink tile.
  gpt,

  /// Claude: an asterisk on a light tile.
  claude,

  /// Gemini: a four-point star on a light tile.
  gemini,

  /// Any other model: its initial on a grey tile.
  other,
}

/// The tint of an [OrvainModelOption]'s tag.
enum OrvainModelTagTone {
  /// Blue ("Recommended").
  brand,

  /// Green ("Fast").
  success,

  /// Amber ("Deep").
  warning,

  /// Grey ("Cheap").
  neutral,
}

/// One model of an [OrvainModelPickerBlock].
@immutable
class OrvainModelOption {
  /// Creates a model.
  const OrvainModelOption({
    required this.key,
    required this.name,
    required this.description,
    required this.credits,
    this.maxCredits,
    this.mark = OrvainModelMark.other,
    this.tag,
    this.tagTone = OrvainModelTagTone.neutral,
  });

  /// A stable id. The key `auto` is the "let us pick" choice.
  final String key;

  /// The name ("GPT-5.3").
  final String name;

  /// One line about it.
  final String description;

  /// Credits a message costs (the low end of a range).
  final int credits;

  /// The high end of a range of credits ("1–4"), if any.
  final int? maxCredits;

  /// The logo tile.
  final OrvainModelMark mark;

  /// A small tag after the name ("Fast").
  final String? tag;

  /// The tag's tint.
  final OrvainModelTagTone tagTone;
}

/// Model picker: a chip with the marks of what is on opens a panel that
/// says what each model does.
///
/// ```dart
/// OrvainModelPickerBlock() // the demo
/// OrvainModelPickerBlock(
///   models: myModels,
///   onSelectedChange: (keys) => save(keys),
/// )
/// ```
///
/// Auto is the other choice, not one of the ticks: ticking a model clears
/// Auto, and clearing the last model falls back to Auto. The footer shows
/// what a message costs and an ink Done. Escape closes the panel.
class OrvainModelPickerBlock extends StatefulWidget {
  /// Creates the block. With no arguments it shows the demo models.
  const OrvainModelPickerBlock({
    super.key,
    this.models = demoModels,
    this.title = 'Use multiple models',
    this.subtitle = 'Each one answers; replies arrive side by side.',
    this.defaultSelected = const ['auto'],
    this.onSelectedChange,
    this.onOpenChange,
    this.creditUnit = 1,
    this.defaultOpen = true,
    this.doneLabel = 'Done',
  });

  /// The demo content the web block ships with.
  static const List<OrvainModelOption> demoModels = [
    OrvainModelOption(
      key: 'auto',
      name: 'Auto',
      mark: OrvainModelMark.auto,
      tag: 'Recommended',
      tagTone: OrvainModelTagTone.brand,
      description: 'Picks the best model for each message',
      credits: 1,
      maxCredits: 4,
    ),
    OrvainModelOption(
      key: 'gpt',
      name: 'GPT-5.3',
      mark: OrvainModelMark.gpt,
      tag: 'Fast',
      tagTone: OrvainModelTagTone.success,
      description: 'Quick general reasoning, long context',
      credits: 2,
    ),
    OrvainModelOption(
      key: 'opus',
      name: 'Opus 4.8',
      mark: OrvainModelMark.claude,
      tag: 'Deep',
      tagTone: OrvainModelTagTone.warning,
      description: 'Deepest reasoning; slower, worth it on hard problems',
      credits: 4,
    ),
    OrvainModelOption(
      key: 'gem',
      name: 'Gemini Flash',
      mark: OrvainModelMark.gemini,
      tag: 'Cheap',
      description: 'Cheapest and fastest for short calls',
      credits: 1,
    ),
  ];

  /// The models.
  final List<OrvainModelOption> models;

  /// The panel's title.
  final String title;

  /// The line under the title.
  final String subtitle;

  /// The keys on at the start.
  final List<String> defaultSelected;

  /// What is on changed.
  final ValueChanged<List<String>>? onSelectedChange;

  /// The panel opened or closed.
  final ValueChanged<bool>? onOpenChange;

  /// Credits are shown times this unit.
  final int creditUnit;

  /// Starts with the panel open.
  final bool defaultOpen;

  /// The label of the button that closes the panel.
  final String doneLabel;

  @override
  State<OrvainModelPickerBlock> createState() => _OrvainModelPickerBlockState();
}

class _OrvainModelPickerBlockState extends State<OrvainModelPickerBlock> {
  late List<String> _sel = List.of(widget.defaultSelected);
  late bool _open = widget.defaultOpen;
  final _chipFocus = FocusNode();

  @override
  void dispose() {
    _chipFocus.dispose();
    super.dispose();
  }

  List<OrvainModelOption> get _selected =>
      widget.models.where((m) => _sel.contains(m.key)).toList();

  void _setOpen(bool open, {bool restore = false}) {
    if (_open == open) return;
    setState(() => _open = open);
    widget.onOpenChange?.call(open);
    if (restore) _chipFocus.requestFocus();
  }

  void _toggle(String k) {
    List<String> sel;
    if (k == 'auto') {
      sel = ['auto'];
    } else if (_sel.contains(k)) {
      sel = _sel.where((x) => x != k).toList();
      if (sel.isEmpty) sel = ['auto'];
    } else {
      sel = [..._sel.where((x) => x != 'auto'), k];
    }
    setState(() => _sel = sel);
    widget.onSelectedChange?.call(sel);
  }

  String _names(List<OrvainModelOption> ms) {
    if (ms.isEmpty) return '';
    if (ms.length == 1) return ms[0].name;
    if (ms.length == 2) return '${ms[0].name} and ${ms[1].name}';
    return '${ms.length} models';
  }

  String _fmt(int n) {
    final s = (n * widget.creditUnit).toString();
    return s.replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (m) => ',');
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final sel = _selected;
    final shown =
        sel.isEmpty && widget.models.isNotEmpty ? [widget.models.first] : sel;

    final chip = OrvainInteractive(
      onPressed: () => _setOpen(!_open),
      focusNode: _chipFocus,
      semanticLabel: 'Models: ${_names(sel)}',
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: OrvainRadius.lg,
          child: AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            height: 40,
            padding: const EdgeInsets.only(
                left: OrvainSpacing.space1, right: OrvainSpacing.space2),
            decoration: BoxDecoration(
              color: hovered ? c.surfaceSofter : c.surfaceLight,
              borderRadius: BorderRadius.circular(OrvainRadius.lg),
              border: Border.all(color: c.borderSoft),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space2,
              children: [
                SizedBox(
                  width: 32 + (shown.length - 1) * 24.0,
                  height: 32,
                  child: Stack(
                    children: [
                      for (var i = 0; i < shown.length; i++)
                        Positioned(
                          left: i * 24.0,
                          top: 0,
                          child: Container(
                            decoration: BoxDecoration(
                              shape: shown[i].mark == OrvainModelMark.auto
                                  ? BoxShape.circle
                                  : BoxShape.rectangle,
                              borderRadius:
                                  shown[i].mark == OrvainModelMark.auto
                                      ? null
                                      : BorderRadius.circular(10),
                              border:
                                  Border.all(color: c.surfaceLight, width: 2),
                            ),
                            child: _MarkTile(model: shown[i], size: 28),
                          ),
                        ),
                    ],
                  ),
                ),
                Flexible(
                  child: Text(
                    _names(sel),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.text.labelLRegular
                        .copyWith(color: c.contentPrimary),
                  ),
                ),
                AnimatedRotation(
                  turns: _open ? 0 : 0.5,
                  duration: still ? Duration.zero : OrvainMotion.durationBase,
                  child: SizedBox.square(
                    dimension: 14,
                    child:
                        CustomPaint(painter: _ChevronPainter(c.contentPrimary)),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );

    final onlyAuto = _sel.length == 1 && _sel.first == 'auto';
    final auto = widget.models.where((m) => m.key == 'auto').firstOrNull;
    final cost = sel.fold<int>(0, (a, m) => a + m.credits);
    final bold =
        TextStyle(color: c.contentPrimary, fontWeight: FontWeight.w600);
    final footText = onlyAuto
        ? TextSpan(children: [
            TextSpan(text: '${auto?.name ?? 'Auto'} · '),
            TextSpan(
                text: auto == null
                    ? '${_fmt(1)}–${_fmt(4)}'
                    : auto.maxCredits == null
                        ? _fmt(auto.credits)
                        : '${_fmt(auto.credits)}–${_fmt(auto.maxCredits!)}',
                style: bold),
            const TextSpan(text: ' credits a message'),
          ])
        : TextSpan(children: [
            TextSpan(text: '${sel.length}', style: bold),
            TextSpan(
                text:
                    sel.length == 1 ? ' reply · ' : ' replies side by side · '),
            TextSpan(text: _fmt(cost), style: bold),
            const TextSpan(text: ' credits a message'),
          ]);

    final panel = CallbackShortcuts(
      bindings: {
        const SingleActivator(LogicalKeyboardKey.escape): () =>
            _setOpen(false, restore: true),
      },
      child: FocusTraversalGroup(
        child: Container(
          margin: const EdgeInsets.only(top: OrvainSpacing.space2),
          padding: const EdgeInsets.all(OrvainSpacing.space2),
          decoration: BoxDecoration(
            color: c.surfaceLight,
            borderRadius: BorderRadius.circular(OrvainRadius.xxl),
            border: Border.all(color: c.borderSubtle),
            boxShadow: theme.shadows.soft,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(
                    OrvainSpacing.space3,
                    OrvainSpacing.space2,
                    OrvainSpacing.space3,
                    OrvainSpacing.space2),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  spacing: OrvainSpacing.space0p5,
                  children: [
                    Semantics(
                      header: true,
                      child: Text(widget.title,
                          style: theme.text.labelLSemiBold
                              .copyWith(color: c.contentPrimary)),
                    ),
                    Text(widget.subtitle,
                        style: theme.text.bodySm
                            .copyWith(color: c.contentMutedOnFill)),
                  ],
                ),
              ),
              for (final m in widget.models)
                _Row(
                  model: m,
                  on: _sel.contains(m.key),
                  onPressed: () => _toggle(m.key),
                ),
              const SizedBox(height: OrvainSpacing.space2),
              Container(height: 1, color: c.borderSubtle),
              Padding(
                padding: const EdgeInsets.fromLTRB(OrvainSpacing.space2,
                    OrvainSpacing.space3, 0, OrvainSpacing.space0p5),
                child: Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  spacing: OrvainSpacing.space3p5,
                  runSpacing: OrvainSpacing.space1p5,
                  children: [
                    Semantics(
                      liveRegion: true,
                      child: Text.rich(footText,
                          style: theme.text.labelMdRegular
                              .copyWith(color: c.contentMutedOnFill)),
                    ),
                    OrvainButton(
                      label: widget.doneLabel,
                      intent: OrvainButtonIntent.neutral,
                      size: OrvainButtonSize.sm,
                      pill: true,
                      onPressed: () => _setOpen(false, restore: true),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Semantics(expanded: _open, child: chip),
        ClipRect(
          child: AnimatedSize(
            duration: still ? Duration.zero : OrvainMotion.durationBase,
            curve: OrvainMotion.standard,
            alignment: Alignment.topLeft,
            child: _open
                ? ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 480),
                    child: Padding(
                      // room for the panel's shadow
                      padding: const EdgeInsets.fromLTRB(
                          1, 0, 1, OrvainSpacing.space3),
                      child: panel,
                    ),
                  )
                : const SizedBox(height: 0, width: 0),
          ),
        ),
      ],
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({required this.model, required this.on, required this.onPressed});

  final OrvainModelOption model;
  final bool on;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return OrvainInteractive(
      onPressed: onPressed,
      isButton: false,
      checked: on,
      semanticLabel: '${model.name}. ${model.description}',
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: OrvainRadius.xl,
          offset: -2,
          child: AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            padding: const EdgeInsets.all(OrvainSpacing.space3),
            decoration: BoxDecoration(
              color: hovered ? c.surfaceSofter : null,
              borderRadius: BorderRadius.circular(OrvainRadius.xl),
            ),
            child: ExcludeSemantics(
              child: Row(
                spacing: OrvainSpacing.space3,
                children: [
                  _MarkTile(model: model, size: 32),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      spacing: OrvainSpacing.space0p5,
                      children: [
                        Wrap(
                          spacing: OrvainSpacing.space1p5,
                          runSpacing: OrvainSpacing.space1,
                          crossAxisAlignment: WrapCrossAlignment.center,
                          children: [
                            Text(model.name,
                                style: theme.text.labelLMedium
                                    .copyWith(color: c.contentPrimary)),
                            if (model.tag != null)
                              OrvainBadge(
                                label: model.tag!,
                                size: OrvainBadgeSize.sm,
                                appearance: OrvainBadgeAppearance.lighter,
                                intent: switch (model.tagTone) {
                                  OrvainModelTagTone.brand =>
                                    OrvainBadgeIntent.brand,
                                  OrvainModelTagTone.success =>
                                    OrvainBadgeIntent.success,
                                  OrvainModelTagTone.warning =>
                                    OrvainBadgeIntent.warning,
                                  OrvainModelTagTone.neutral =>
                                    OrvainBadgeIntent.neutral,
                                },
                              ),
                          ],
                        ),
                        Text(model.description,
                            style: theme.text.bodySm
                                .copyWith(color: c.contentMutedOnFill)),
                      ],
                    ),
                  ),
                  IgnorePointer(
                    child: ExcludeFocus(
                      child: OrvainCheckbox(
                          value: on, brand: true, onChanged: (_) {}),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

class _MarkTile extends StatelessWidget {
  const _MarkTile({required this.model, required this.size});

  final OrvainModelOption model;
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final r = BorderRadius.circular(size * 0.28);
    switch (model.mark) {
      case OrvainModelMark.auto:
        return Container(
          width: size,
          height: size,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            gradient: LinearGradient(
              begin: Alignment.topCenter,
              end: Alignment.bottomCenter,
              colors: [c.brandSurfaceSubtle, c.brandSurfaceBase],
            ),
          ),
          child: CustomPaint(painter: _AutoFace(c.contentOnSolid)),
        );
      case OrvainModelMark.gpt:
        return Container(
          width: size,
          height: size,
          decoration: BoxDecoration(color: c.surfaceInverse, borderRadius: r),
          child: CustomPaint(painter: _Knot(c.contentOnSolid)),
        );
      case OrvainModelMark.claude:
      case OrvainModelMark.gemini:
        return Container(
          width: size,
          height: size,
          decoration: BoxDecoration(
            color: c.surfaceLight,
            borderRadius: r,
            border: Border.all(color: c.borderDefault),
          ),
          child: CustomPaint(
            painter: model.mark == OrvainModelMark.claude
                ? _Asterisk(c.warningSurfaceBase)
                : _Star(c.brandSurfaceBase, c.contentPurple),
          ),
        );
      case OrvainModelMark.other:
        return Container(
          width: size,
          height: size,
          alignment: Alignment.center,
          decoration: BoxDecoration(color: c.surfaceMuted, borderRadius: r),
          child: Text(
            model.name.isEmpty ? '?' : model.name.characters.first,
            style: context.orvain.text.labelMdBold
                .copyWith(color: c.contentPrimary, height: 1),
          ),
        );
    }
  }
}

class _AutoFace extends CustomPainter {
  _AutoFace(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 32;
    canvas.scale(s);
    final p = Paint()..color = color;
    canvas.drawRRect(
        RRect.fromRectAndRadius(
            const Rect.fromLTWH(9, 10, 14, 11), const Radius.circular(5)),
        Paint()..color = color.withValues(alpha: 0.35));
    canvas.drawCircle(const Offset(13.2, 15.2), 1.6, p);
    canvas.drawCircle(const Offset(18.8, 15.2), 1.6, p);
  }

  @override
  bool shouldRepaint(_AutoFace old) => old.color != color;
}

class _Knot extends CustomPainter {
  _Knot(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.width * 0.18;
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = size.width * 0.045;
    for (var i = 0; i < 6; i++) {
      final a = i * math.pi / 3;
      canvas.save();
      canvas.translate(c.dx, c.dy);
      canvas.rotate(a);
      canvas.drawRRect(
          RRect.fromRectAndRadius(
              Rect.fromCenter(
                  center: Offset(0, -r * 0.55),
                  width: r * 1.2,
                  height: r * 2.2),
              Radius.circular(r * 0.6)),
          p);
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_Knot old) => old.color != color;
}

class _Asterisk extends CustomPainter {
  _Asterisk(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.width * 0.27;
    final p = Paint()
      ..color = color
      ..strokeWidth = size.width * 0.06
      ..strokeCap = StrokeCap.round;
    for (var i = 0; i < 12; i++) {
      final a = i * math.pi / 6;
      final len = i.isEven ? r : r * 0.8;
      canvas.drawLine(c, c + Offset(math.cos(a) * len, math.sin(a) * len), p);
    }
  }

  @override
  bool shouldRepaint(_Asterisk old) => old.color != color;
}

class _Star extends CustomPainter {
  _Star(this.a, this.b);

  final Color a;
  final Color b;

  @override
  void paint(Canvas canvas, Size size) {
    final c = size.center(Offset.zero);
    final r = size.width * 0.3;
    final path = Path()
      ..moveTo(c.dx, c.dy - r)
      ..quadraticBezierTo(c.dx, c.dy, c.dx + r, c.dy)
      ..quadraticBezierTo(c.dx, c.dy, c.dx, c.dy + r)
      ..quadraticBezierTo(c.dx, c.dy, c.dx - r, c.dy)
      ..quadraticBezierTo(c.dx, c.dy, c.dx, c.dy - r)
      ..close();
    canvas.drawPath(
      path,
      Paint()
        ..shader = LinearGradient(colors: [a, b])
            .createShader(Rect.fromCircle(center: c, radius: r)),
    );
  }

  @override
  bool shouldRepaint(_Star old) => old.a != a || old.b != b;
}

class _ChevronPainter extends CustomPainter {
  _ChevronPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    canvas.drawPath(
      Path()
        ..moveTo(5, 12.5)
        ..lineTo(10, 7.5)
        ..lineTo(15, 12.5),
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_ChevronPainter old) => old.color != color;
}
