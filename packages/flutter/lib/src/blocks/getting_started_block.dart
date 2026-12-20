import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// One step of an [OrvainGettingStartedBlock].
@immutable
class OrvainGettingStartedStepData {
  /// Creates a step.
  const OrvainGettingStartedStepData({
    required this.id,
    required this.title,
    required this.minutes,
    required this.description,
    required this.actionLabel,
  });

  /// A stable id, passed back in the callbacks.
  final String id;

  /// The step's name.
  final String title;

  /// How long it takes; shown on the step and summed in the header.
  final int minutes;

  /// A sentence shown while the step is open.
  final String description;

  /// The step's own button ("Invite people").
  final String actionLabel;
}

/// Getting-started checklist: a ring that fills, and only the next step
/// open.
///
/// ```dart
/// OrvainGettingStartedBlock() // the demo
/// OrvainGettingStartedBlock(
///   title: 'Set up your shop',
///   steps: mySteps,
///   onStepAction: (id) => go(id),
///   onDoneChange: (id, done) => save(id, done),
/// )
/// ```
///
/// Any step opens; a done step reopens to be undone. Marking the open step
/// done closes it while the next undone one opens. Each step says how long
/// it takes and the header says how long is left.
class OrvainGettingStartedBlock extends StatefulWidget {
  /// Creates the block. With no arguments it shows the demo checklist.
  const OrvainGettingStartedBlock({
    super.key,
    this.title = 'Get started with Orvain',
    this.steps = demoSteps,
    this.defaultDone = const ['workspace'],
    this.defaultOpen,
    this.doneLine = 'You’re all set. Nice work.',
    this.onStepAction,
    this.onDoneChange,
    this.markDoneLabel = 'Mark as done',
    this.markNotDoneLabel = 'Mark as not done',
  });

  /// The demo content the web block ships with.
  static const List<OrvainGettingStartedStepData> demoSteps = [
    OrvainGettingStartedStepData(
      id: 'workspace',
      title: 'Create your workspace',
      minutes: 1,
      description: 'Name it and pick its address.',
      actionLabel: 'Open settings',
    ),
    OrvainGettingStartedStepData(
      id: 'team',
      title: 'Invite your team',
      minutes: 2,
      description:
          'Bring in the people you work with. They get an email with a link.',
      actionLabel: 'Invite people',
    ),
    OrvainGettingStartedStepData(
      id: 'slack',
      title: 'Connect Slack',
      minutes: 2,
      description: 'Get updates in the channels you already use.',
      actionLabel: 'Connect Slack',
    ),
    OrvainGettingStartedStepData(
      id: 'project',
      title: 'Create your first project',
      minutes: 3,
      description: 'Start from a template or a blank board.',
      actionLabel: 'New project',
    ),
  ];

  /// The heading.
  final String title;

  /// The steps.
  final List<OrvainGettingStartedStepData> steps;

  /// Step ids that are done at first.
  final List<String> defaultDone;

  /// The step open first. Default: the first one that is not done.
  final String? defaultOpen;

  /// The line under the heading once everything is done.
  final String doneLine;

  /// A step's own button was pressed.
  final ValueChanged<String>? onStepAction;

  /// A step was marked done or not done.
  final void Function(String id, bool done)? onDoneChange;

  /// The label of the button that marks a step done.
  final String markDoneLabel;

  /// The label of the button that marks a done step not done.
  final String markNotDoneLabel;

  @override
  State<OrvainGettingStartedBlock> createState() =>
      _OrvainGettingStartedBlockState();
}

class _OrvainGettingStartedBlockState extends State<OrvainGettingStartedBlock> {
  late final Set<String> _done = {...widget.defaultDone};
  late String? _open = widget.defaultOpen ??
      widget.steps
          .where((s) => !_done.contains(s.id))
          .map((s) => s.id)
          .firstOrNull;
  Timer? _timer;

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  void _finish(int i) {
    final id = widget.steps[i].id;
    setState(() {
      _done.add(id);
      _open = null;
    });
    widget.onDoneChange?.call(id, true);
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    _timer?.cancel();
    _timer = Timer(Duration(milliseconds: still ? 0 : 340), () {
      if (!mounted) return;
      final n = widget.steps.length;
      String? next;
      for (var k = 1; k <= n; k++) {
        final s = widget.steps[(i + k) % n];
        if (!_done.contains(s.id)) {
          next = s.id;
          break;
        }
      }
      setState(() => _open = next);
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final total = widget.steps.length;
    final n = widget.steps.where((s) => _done.contains(s.id)).length;
    final percent = total == 0 ? 0 : (n * 100 / total).round();
    final mins = widget.steps
        .where((s) => !_done.contains(s.id))
        .fold<int>(0, (a, s) => a + s.minutes);
    final all = total > 0 && n == total;
    final muted = theme.text.bodySm.copyWith(color: c.contentMuted);

    return Container(
      padding: const EdgeInsets.all(OrvainSpacing.space2),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        boxShadow: theme.shadows.soft,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        spacing: OrvainSpacing.space2,
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(
                OrvainSpacing.space2,
                OrvainSpacing.space2,
                OrvainSpacing.space2,
                OrvainSpacing.space1),
            child: Row(
              spacing: OrvainSpacing.space3,
              children: [
                _Ring(percent: percent, all: all),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Semantics(
                        header: true,
                        child: Text(widget.title,
                            style: theme.text.h6
                                .copyWith(color: c.contentPrimary)),
                      ),
                      Text.rich(
                        all
                            ? TextSpan(text: widget.doneLine)
                            : TextSpan(children: [
                                TextSpan(text: '$n of $total done · about '),
                                TextSpan(
                                  text: '$mins min',
                                  style: TextStyle(
                                      fontWeight: FontWeight.w700,
                                      color: c.contentSecondary),
                                ),
                                const TextSpan(text: ' left'),
                              ]),
                        style: muted,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          for (var i = 0; i < total; i++) _step(i),
        ],
      ),
    );
  }

  Widget _step(int i) {
    final theme = context.orvain;
    final c = theme.colors;
    final s = widget.steps[i];
    final done = _done.contains(s.id);
    final open = _open == s.id;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return Container(
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Semantics(
            expanded: open,
            label: done ? '${s.title}, done' : '${s.title}, ${s.minutes} min',
            excludeSemantics: true,
            child: OrvainInteractive(
              onPressed: () => setState(() => _open = open ? null : s.id),
              builder: (context, states) => OrvainFocusRing(
                visible: states.contains(WidgetState.focused),
                color: c.focusRing,
                radius: OrvainRadius.xl,
                offset: -2,
                child: Padding(
                  padding: const EdgeInsets.symmetric(
                      horizontal: OrvainSpacing.space4,
                      vertical: OrvainSpacing.space3p5),
                  child: Row(
                    spacing: OrvainSpacing.space3,
                    children: [
                      IgnorePointer(
                        child: ExcludeFocus(
                          child: OrvainCheckbox(
                              value: done, brand: true, onChanged: (_) {}),
                        ),
                      ),
                      Expanded(
                        child: Text(
                          s.title,
                          style: theme.text.labelLRegular.copyWith(
                            color: done ? c.contentMuted : c.contentPrimary,
                            decoration:
                                done ? TextDecoration.lineThrough : null,
                            decorationColor: c.contentMuted,
                          ),
                        ),
                      ),
                      Text('${s.minutes} min',
                          style: theme.text.bodySm
                              .copyWith(color: c.contentMuted)),
                      _Chevron(open: open, color: c.contentFaint, still: still),
                    ],
                  ),
                ),
              ),
            ),
          ),
          ClipRect(
            child: AnimatedSize(
              duration: still ? Duration.zero : OrvainMotion.durationSlow,
              curve: OrvainMotion.standard,
              alignment: Alignment.topCenter,
              child: !open
                  ? const SizedBox(width: double.infinity)
                  : Padding(
                      padding: const EdgeInsets.fromLTRB(
                          OrvainSpacing.space4 + 20 + OrvainSpacing.space3 - 8,
                          0,
                          OrvainSpacing.space4,
                          OrvainSpacing.space4),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        spacing: OrvainSpacing.space3,
                        children: [
                          Text(s.description,
                              style: theme.text.bodyMd
                                  .copyWith(color: c.contentSecondary)),
                          Wrap(
                            spacing: OrvainSpacing.space2,
                            runSpacing: OrvainSpacing.space2,
                            children: [
                              OrvainButton(
                                label: s.actionLabel,
                                intent: OrvainButtonIntent.neutral,
                                size: OrvainButtonSize.sm,
                                pill: true,
                                onPressed: () =>
                                    widget.onStepAction?.call(s.id),
                              ),
                              OrvainButton(
                                label: done
                                    ? widget.markNotDoneLabel
                                    : widget.markDoneLabel,
                                variant: OrvainButtonVariant.white,
                                size: OrvainButtonSize.sm,
                                pill: true,
                                onPressed: () {
                                  if (done) {
                                    setState(() => _done.remove(s.id));
                                    widget.onDoneChange?.call(s.id, false);
                                  } else {
                                    _finish(i);
                                  }
                                },
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
            ),
          ),
        ],
      ),
    );
  }
}

class _Ring extends StatelessWidget {
  const _Ring({required this.percent, required this.all});

  final int percent;
  final bool all;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return Semantics(
      label: '$percent% done',
      excludeSemantics: true,
      child: TweenAnimationBuilder<double>(
        tween: Tween(end: percent / 100),
        duration: still ? Duration.zero : OrvainMotion.durationSlower,
        curve: OrvainMotion.standard,
        builder: (context, v, _) => SizedBox.square(
          dimension: 48,
          child: CustomPaint(
            painter: _RingPainter(v, c.surfaceMuted,
                all ? c.successSurfaceBase : c.brandSurfaceBase),
            child: Center(
              child: all
                  ? OrvainGlyphIcon(OrvainGlyph.check,
                      size: 22, color: c.successContentDefault)
                  : Text('$percent%',
                      style: theme.text.labelMdBold
                          .copyWith(color: c.contentPrimary, height: 1)),
            ),
          ),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.value, this.track, this.fill);

  final double value;
  final Color track;
  final Color fill;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Rect.fromCircle(center: size.center(Offset.zero), radius: 22);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(rect, 0, math.pi * 2, false, p..color = track);
    if (value > 0) {
      canvas.drawArc(
          rect, -math.pi / 2, math.pi * 2 * value, false, p..color = fill);
    }
  }

  @override
  bool shouldRepaint(_RingPainter old) =>
      old.value != value || old.track != track || old.fill != fill;
}

class _Chevron extends StatelessWidget {
  const _Chevron(
      {required this.open, required this.color, required this.still});

  final bool open;
  final Color color;
  final bool still;

  @override
  Widget build(BuildContext context) {
    return AnimatedRotation(
      turns: open ? 0.5 : 0,
      duration: still ? Duration.zero : OrvainMotion.durationBase,
      curve: OrvainMotion.standard,
      child: SizedBox.square(
        dimension: 20,
        child: CustomPaint(painter: _ChevronPainter(color)),
      ),
    );
  }
}

class _ChevronPainter extends CustomPainter {
  _ChevronPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    canvas.drawPath(
      Path()
        ..moveTo(5, 7.5)
        ..lineTo(10, 12.5)
        ..lineTo(15, 7.5),
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.6
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_ChevronPainter old) => old.color != color;
}
