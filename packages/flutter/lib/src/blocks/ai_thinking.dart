import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'ai_block_parts.dart';

/// Where the assistant is: still reasoning, done, or stopped by an error.
enum OrvainAiThinkingStatus {
  /// Reasoning: the live line shimmers.
  working,

  /// Finished: "Thought for N seconds".
  done,

  /// Stopped with an error.
  error,
}

/// The state of one reasoning step.
enum OrvainAiThinkingStepState {
  /// Finished (a tick).
  done,

  /// At work (an hourglass, or a spinner inline).
  active,

  /// Not reached yet (an empty dashed node).
  pending,

  /// Failed (a cross).
  error,

  /// The run is held at this step (two bars).
  paused,

  /// The run stopped at this step (a small square).
  stopped,
}

/// How [OrvainAiThinking] lays out.
enum OrvainAiThinkingAppearance {
  /// A toggle ("Thought for 6 seconds") over the compact step list.
  standard,

  /// The same step rows, always shown, with no toggle.
  timeline,

  /// One short line for an answer header, with the steps folded under it.
  inline,
}

/// A source a step reads (inline only), shown as a chip with its app tile.
@immutable
class OrvainAiThinkingSource {
  /// A source.
  const OrvainAiThinkingSource({
    required this.key,
    required this.name,
    this.app,
    this.meta,
    this.monogram,
    this.glyph,
    this.pending = false,
  });

  /// A unique key.
  final String key;

  /// Its name ("Seat limits").
  final String name;

  /// The app it comes from, as an [OrvainAppTile] name (`notion`).
  final String? app;

  /// After the name ("1,284 events").
  final String? meta;

  /// A letter tile for a source without an app.
  final String? monogram;

  /// Or a quiet glyph in place of a tile.
  final OrvainAiGlyph? glyph;

  /// Not reached yet: it stays grey.
  final bool pending;
}

/// The person on a steer step (inline only).
@immutable
class OrvainAiThinkingPerson {
  /// A person.
  const OrvainAiThinkingPerson({required this.name, this.initials});

  /// Their name; the avatar shows its initials.
  final String name;

  /// Initials, when they differ from the name's.
  final String? initials;
}

/// One reasoning step.
@immutable
class OrvainAiThinkingStep {
  /// A step.
  const OrvainAiThinkingStep({
    required this.key,
    required this.text,
    this.state = OrvainAiThinkingStepState.done,
    this.detail,
    this.tag,
    this.sources = const [],
    this.person,
  });

  /// A unique key.
  final String key;

  /// What it did ("Read the Project Breeze memo").
  final String text;

  /// Where it is. Default done.
  final OrvainAiThinkingStepState state;

  /// A quieter line under it ("Section 4.2, approvals").
  final String? detail;

  /// A small chip after the text ("Drive").
  final String? tag;

  /// Inline only: the sources it reads.
  final List<OrvainAiThinkingSource> sources;

  /// Inline only: a steer step. [text] is their words, [detail] where it
  /// landed.
  final OrvainAiThinkingPerson? person;
}

/// The sample steps [OrvainAiThinking] shows by default.
const List<OrvainAiThinkingStep> kOrvainAiThinkingSampleSteps = [
  OrvainAiThinkingStep(
    key: 'read',
    text: 'Read the Project Breeze memo',
    detail: 'Section 4.2, approvals',
  ),
  OrvainAiThinkingStep(
      key: 'policy', text: 'Checked the finance policy', tag: 'Drive'),
  OrvainAiThinkingStep(
    key: 'thresholds',
    text: 'Compared the approval thresholds',
    state: OrvainAiThinkingStepState.active,
  ),
  OrvainAiThinkingStep(
    key: 'answer',
    text: 'Write the answer',
    state: OrvainAiThinkingStepState.pending,
  ),
];

/// AiThinking: the assistant's reasoning steps behind a toggle. A shimmering
/// live line while it works, "Thought for N seconds" once done, and the
/// steps (a compact timeline) when opened.
///
/// ```dart
/// OrvainAiThinking(
///   status: OrvainAiThinkingStatus.done,
///   seconds: 6,
///   steps: mySteps,
/// )
/// ```
class OrvainAiThinking extends StatefulWidget {
  /// The reasoning block. With no arguments it shows the sample.
  const OrvainAiThinking({
    super.key,
    this.status = OrvainAiThinkingStatus.done,
    this.appearance = OrvainAiThinkingAppearance.standard,
    this.label = 'Checking approval thresholds…',
    this.summary,
    this.seconds = 6,
    this.steps = kOrvainAiThinkingSampleSteps,
    this.open,
    this.defaultOpen = true,
    this.onOpenChange,
    this.doneText = 'Done thinking',
    this.after,
  });

  /// Working, done or error.
  final OrvainAiThinkingStatus status;

  /// Toggle, timeline or inline.
  final OrvainAiThinkingAppearance appearance;

  /// The live line while working. Null reads "Thinking…".
  final String? label;

  /// The heading once done. Defaults to "Thought for N seconds".
  final String? summary;

  /// How long it took (and, inline, the seconds after the phase).
  final int? seconds;

  /// The steps.
  final List<OrvainAiThinkingStep> steps;

  /// Whether the steps show (controlled). Null keeps its own state.
  final bool? open;

  /// The first open state when [open] is null.
  final bool defaultOpen;

  /// Called when the toggle is pressed.
  final ValueChanged<bool>? onOpenChange;

  /// Announced to screen readers once it is done.
  final String doneText;

  /// Inline only: after the seconds (decorative), e.g. a stack of tiles.
  final Widget? after;

  @override
  State<OrvainAiThinking> createState() => _OrvainAiThinkingState();
}

class _OrvainAiThinkingState extends State<OrvainAiThinking> {
  late bool _open = widget.defaultOpen;

  bool get _isOpen => widget.open ?? _open;

  void _toggle() {
    final next = !_isOpen;
    if (widget.open == null) setState(() => _open = next);
    widget.onOpenChange?.call(next);
  }

  bool get _working => widget.status == OrvainAiThinkingStatus.working;

  String get _heading {
    if (_working) return widget.label ?? 'Thinking…';
    if (widget.summary != null) return widget.summary!;
    final s = widget.seconds;
    if (s == null) return 'Thought';
    return s == 1 ? 'Thought for 1 second' : 'Thought for $s seconds';
  }

  @override
  Widget build(BuildContext context) {
    final live = Semantics(
      liveRegion: true,
      label: _working
          ? (widget.label ?? 'Thinking…')
          : widget.status == OrvainAiThinkingStatus.done
              ? widget.doneText
              : '',
      child: const SizedBox.shrink(),
    );
    final Widget body = switch (widget.appearance) {
      OrvainAiThinkingAppearance.inline => _inline(context),
      OrvainAiThinkingAppearance.timeline => _timeline(context),
      OrvainAiThinkingAppearance.standard => _standard(context),
    };
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [body, live],
    );
  }

  // ── default: the toggle over the steps ──
  Widget _standard(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final style = theme.text.labelLMedium.copyWith(color: c.contentPrimary);
    final mark = switch (widget.status) {
      OrvainAiThinkingStatus.working =>
        OrvainSpinner(size: 18, color: c.contentPrimary),
      OrvainAiThinkingStatus.done => _FilledMark(
          glyph: OrvainAiGlyph.check, bg: c.surfaceDark, fg: c.contentOnDark),
      OrvainAiThinkingStatus.error => _FilledMark(
          glyph: OrvainAiGlyph.close,
          bg: c.errorSurfaceSolid,
          fg: c.contentOnDark),
    };
    final toggle = OrvainInteractive(
      onPressed: _toggle,
      semanticLabel: _heading,
      builder: (context, states) {
        final hover = states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 16,
          child: AnimatedContainer(
            duration: OrvainMotion.durationFast,
            height: 32,
            padding: const EdgeInsets.symmetric(horizontal: 8),
            decoration: BoxDecoration(
              color: hover ? c.surfaceSofter : const Color(0x00000000),
              borderRadius: BorderRadius.circular(OrvainRadius.full),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                SizedBox.square(dimension: 20, child: Center(child: mark)),
                const SizedBox(width: 6),
                Flexible(
                  child: _working
                      ? OrvainAiShimmerText(_heading,
                          style: style,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis)
                      : Text(_heading,
                          style: style,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis),
                ),
                const SizedBox(width: 6),
                OrvainAiGlyphIcon(
                  _isOpen ? OrvainAiGlyph.chevronUp : OrvainAiGlyph.chevronDown,
                  size: 16,
                  color: c.contentPrimary,
                ),
              ],
            ),
          ),
        );
      },
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Transform.translate(offset: const Offset(-8, 0), child: toggle),
        OrvainAiFold(
          open: _isOpen && widget.steps.isNotEmpty,
          child: Padding(
            padding: const EdgeInsets.only(top: OrvainSpacing.space2),
            child: _StepList(steps: widget.steps, shimmerActive: false),
          ),
        ),
      ],
    );
  }

  // ── timeline: the rows, always shown ──
  Widget _timeline(BuildContext context) {
    final rows = widget.steps.isNotEmpty
        ? widget.steps
        : [
            OrvainAiThinkingStep(
              key: 'status',
              text: _heading,
              state: _working
                  ? OrvainAiThinkingStepState.active
                  : widget.status == OrvainAiThinkingStatus.error
                      ? OrvainAiThinkingStepState.error
                      : OrvainAiThinkingStepState.done,
            ),
          ];
    return _StepList(steps: rows, shimmerActive: widget.steps.isNotEmpty);
  }

  // ── inline: one line, the steps folded under it ──
  Widget _inline(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final canOpen = widget.steps.isNotEmpty;
    String phase = _heading;
    if (_working && widget.label == null) {
      for (final s in widget.steps) {
        if (s.state == OrvainAiThinkingStepState.active) {
          phase = s.text;
          break;
        }
      }
    }
    final style = theme.text.bodySm.copyWith(color: c.contentSecondary);
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final line = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Flexible(
          child: AnimatedSwitcher(
            duration: still ? Duration.zero : OrvainMotion.durationBase,
            child: _working
                ? OrvainAiShimmerText(phase,
                    key: ValueKey(phase),
                    style: style,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis)
                : Text(phase,
                    key: ValueKey(phase),
                    style: style,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis),
          ),
        ),
        if (_working && widget.seconds != null) ...[
          const SizedBox(width: 6),
          Text('${widget.seconds}s',
              style: theme.text.captionSm.copyWith(
                color: c.contentMuted,
                fontFeatures: const [FontFeature.tabularFigures()],
              )),
        ],
        if (widget.after != null) ...[
          const SizedBox(width: 6),
          ExcludeSemantics(child: widget.after!),
        ],
        if (canOpen && (!_working || _isOpen)) ...[
          const SizedBox(width: 4),
          OrvainAiGlyphIcon(
            _isOpen ? OrvainAiGlyph.chevronUp : OrvainAiGlyph.chevronDown,
            size: 14,
            color: c.contentSecondary,
          ),
        ],
      ],
    );
    final button = OrvainInteractive(
      onPressed: canOpen ? _toggle : null,
      semanticLabel: phase,
      cursor: canOpen ? SystemMouseCursors.click : SystemMouseCursors.basic,
      builder: (context, states) => OrvainFocusRing(
        visible: states.contains(WidgetState.focused),
        color: c.focusRing,
        radius: 12,
        child: Container(
          height: 24,
          padding: const EdgeInsets.symmetric(horizontal: 6),
          decoration: BoxDecoration(
            color: states.contains(WidgetState.hovered)
                ? c.surfaceSofter
                : const Color(0x00000000),
            borderRadius: BorderRadius.circular(OrvainRadius.full),
          ),
          child: line,
        ),
      ),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Transform.translate(offset: const Offset(-6, 0), child: button),
        if (canOpen)
          OrvainAiFold(
            open: _isOpen,
            child: Padding(
              padding: const EdgeInsets.only(top: 10, bottom: 4),
              child: _InlineList(steps: widget.steps),
            ),
          ),
      ],
    );
  }
}

class _FilledMark extends StatelessWidget {
  const _FilledMark({required this.glyph, required this.bg, required this.fg});

  final OrvainAiGlyph glyph;
  final Color bg, fg;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 18,
      height: 18,
      decoration: BoxDecoration(shape: BoxShape.circle, color: bg),
      alignment: Alignment.center,
      child: OrvainAiGlyphIcon(glyph, size: 13, color: fg, strokeWidth: 2.2),
    );
  }
}

OrvainAiGlyph? _glyphOf(OrvainAiThinkingStepState s) => switch (s) {
      OrvainAiThinkingStepState.done => OrvainAiGlyph.check,
      OrvainAiThinkingStepState.active => OrvainAiGlyph.hourglass,
      OrvainAiThinkingStepState.pending => null,
      OrvainAiThinkingStepState.error => OrvainAiGlyph.close,
      OrvainAiThinkingStepState.paused => OrvainAiGlyph.pause,
      OrvainAiThinkingStepState.stopped => OrvainAiGlyph.stop,
    };

String _statusWord(OrvainAiThinkingStepState s) => switch (s) {
      OrvainAiThinkingStepState.done => 'Done',
      OrvainAiThinkingStepState.active => 'Working',
      OrvainAiThinkingStepState.pending => 'Up next',
      OrvainAiThinkingStepState.error => 'Failed',
      OrvainAiThinkingStepState.paused => 'Paused',
      OrvainAiThinkingStepState.stopped => 'Stopped',
    };

/// The timeline node: a light ring with the state's glyph; an empty dashed
/// ring for a step not reached.
class _StepNode extends StatelessWidget {
  const _StepNode({required this.state, this.size = 24, this.child});

  final OrvainAiThinkingStepState state;
  final double size;
  final Widget? child;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final glyph = _glyphOf(state);
    if (state == OrvainAiThinkingStepState.pending && child == null) {
      return SizedBox.square(
        dimension: size,
        child: CustomPaint(painter: _DashedRing(c.contentFaint)),
      );
    }
    return Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: c.surfaceLight,
        border: Border.all(color: c.borderSoft),
      ),
      child: child ??
          (glyph == null
              ? null
              : OrvainAiGlyphIcon(
                  glyph,
                  size: size * 0.55,
                  color: state == OrvainAiThinkingStepState.error
                      ? c.errorContentDefault
                      : c.contentSecondary,
                )),
    );
  }
}

class _DashedRing extends CustomPainter {
  _DashedRing(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final r = size.width / 2 - 0.75;
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2
      ..strokeCap = StrokeCap.round;
    const n = 10;
    for (var i = 0; i < n; i++) {
      final a = i * 2 * math.pi / n;
      canvas.drawArc(
        Rect.fromCircle(center: size.center(Offset.zero), radius: r),
        a,
        math.pi / n,
        false,
        p,
      );
    }
  }

  @override
  bool shouldRepaint(_DashedRing old) => old.color != color;
}

class _StepList extends StatelessWidget {
  const _StepList({required this.steps, required this.shimmerActive});

  final List<OrvainAiThinkingStep> steps;
  final bool shimmerActive;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        for (var i = 0; i < steps.length; i++)
          Semantics(
            container: true,
            label: '${_statusWord(steps[i].state)}: ${steps[i].text}',
            excludeSemantics: true,
            child: OrvainAiRailRow(
              lead: _StepNode(state: steps[i].state),
              leadWidth: 24,
              last: i == steps.length - 1,
              gap: OrvainSpacing.space3,
              bottomPadding: OrvainSpacing.space3,
              child: _StepCopy(
                step: steps[i],
                shimmer: shimmerActive &&
                    steps[i].state == OrvainAiThinkingStepState.active,
                titleStyle: theme.text.bodySm.copyWith(
                  color: steps[i].state == OrvainAiThinkingStepState.pending
                      ? c.contentMuted
                      : c.contentPrimary,
                ),
                detailStyle: theme.text.bodySm.copyWith(color: c.contentMuted),
              ),
            ),
          ),
      ],
    );
  }
}

class _StepCopy extends StatelessWidget {
  const _StepCopy({
    required this.step,
    required this.shimmer,
    required this.titleStyle,
    required this.detailStyle,
  });

  final OrvainAiThinkingStep step;
  final bool shimmer;
  final TextStyle titleStyle;
  final TextStyle detailStyle;

  @override
  Widget build(BuildContext context) {
    final title = shimmer
        ? OrvainAiShimmerText(step.text, style: titleStyle)
        : Text(step.text, style: titleStyle);
    return Padding(
      padding: const EdgeInsets.only(top: 2),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Wrap(
            spacing: OrvainSpacing.space2,
            runSpacing: OrvainSpacing.space1,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              title,
              if (step.tag != null)
                OrvainTag(label: step.tag!, size: OrvainTagSize.sm),
            ],
          ),
          if (step.detail != null)
            Padding(
              padding: const EdgeInsets.only(top: 6),
              child: Text(step.detail!, style: detailStyle),
            ),
        ],
      ),
    );
  }
}

class _InlineList extends StatelessWidget {
  const _InlineList({required this.steps});

  final List<OrvainAiThinkingStep> steps;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final base = theme.text.bodyXs;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        for (var i = 0; i < steps.length; i++)
          _inlineItem(context, steps[i], i == steps.length - 1, base, c),
      ],
    );
  }

  Widget _inlineItem(BuildContext context, OrvainAiThinkingStep step, bool last,
      TextStyle base, OrvainColors c) {
    final who = step.person;
    if (who != null) {
      return Semantics(
        container: true,
        label: 'Steer: ${step.text}',
        excludeSemantics: true,
        child: OrvainAiRailRow(
          lead: OrvainAvatar(name: who.name, initials: who.initials, size: 24),
          leadWidth: 24,
          last: last,
          gap: 10,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text('“${step.text}”',
                  style: base.copyWith(color: c.contentPrimary)),
              if (step.detail != null)
                Padding(
                  padding: const EdgeInsets.only(top: 2),
                  child: Text(step.detail!,
                      style: base.copyWith(color: c.contentMuted)),
                ),
            ],
          ),
        ),
      );
    }
    final state = step.state;
    final color = switch (state) {
      OrvainAiThinkingStepState.pending => c.contentMuted,
      OrvainAiThinkingStepState.done ||
      OrvainAiThinkingStepState.error =>
        c.contentSecondary,
      _ => c.contentPrimary,
    };
    final style = base.copyWith(color: color);
    return Semantics(
      container: true,
      label: '${_statusWord(state)}: ${step.text}',
      child: OrvainAiRailRow(
        lead: Padding(
          padding: const EdgeInsets.only(top: 2),
          child: _StepNode(
            state: state,
            size: 20,
            child: state == OrvainAiThinkingStepState.active
                ? OrvainSpinner(size: 12, color: c.brandContentDefault)
                : null,
          ),
        ),
        leadWidth: 24,
        last: last,
        gap: 10,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            ExcludeSemantics(
              child: state == OrvainAiThinkingStepState.active
                  ? OrvainAiShimmerText(step.text, style: style)
                  : Text(step.text, style: style),
            ),
            if (step.sources.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    for (final s in step.sources)
                      Opacity(
                        opacity: s.pending ? 0.5 : 1,
                        child: OrvainTag(
                          label: s.name,
                          size: OrvainTagSize.sm,
                          count: s.meta,
                          avatar: s.app != null || s.monogram != null
                              ? OrvainAppTile(
                                  app: s.app ?? s.monogram!,
                                  monogram: s.monogram,
                                  size: 16,
                                )
                              : null,
                          leading: s.app == null &&
                                  s.monogram == null &&
                                  s.glyph != null
                              ? OrvainAiGlyphIcon(s.glyph!)
                              : null,
                        ),
                      ),
                  ],
                ),
              ),
            if (step.detail != null)
              Padding(
                padding: const EdgeInsets.only(top: 6),
                child: Text(step.detail!, style: style),
              ),
          ],
        ),
      ),
    );
  }
}
