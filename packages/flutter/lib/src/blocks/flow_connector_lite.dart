import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../components/icons.dart';
import '../components/interactive.dart';
import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'data_parts.dart';

/// Where a step of an [OrvainFlowConnectorLite] is.
enum OrvainFlowStepStatus {
  /// Not started: waits for the step before.
  pending,

  /// Working now.
  running,

  /// Finished.
  done,

  /// Stopped with an error.
  failed,
}

/// One step card of an [OrvainFlowConnectorLite].
@immutable
class OrvainFlowStep {
  /// Creates a step.
  const OrvainFlowStep({
    required this.key,
    required this.title,
    this.app = 'agent',
    this.subtitle,
    this.body,
    this.status = OrvainFlowStepStatus.pending,
    this.label,
  });

  /// A stable id.
  final String key;

  /// The app the step runs in (its tile shows the first letter), or
  /// `agent` for the agent mark.
  final String app;

  /// The step's name ("Write the recap").
  final String title;

  /// Under the name ("Slack", "Figma · Launch v2").
  final String? subtitle;

  /// What the step holds or made, in the well ("Waits for the recap").
  final String? body;

  /// Where the step is.
  final OrvainFlowStepStatus status;

  /// The line under the well ("Reading", "0.9s"). Defaults to the status
  /// word.
  final String? label;
}

/// Up to four step cards joined by wires. A wire is dashed while data is on
/// its way and turns solid once the step before it is done; each card ticks
/// when its step is done and spins while it runs. Side by side when there
/// is room, stacked on a phone.
///
/// ```dart
/// OrvainFlowConnectorLite(
///   steps: [
///     OrvainFlowStep(key: 'a', app: 'Figma', title: 'Hero frame',
///         status: OrvainFlowStepStatus.done),
///     OrvainFlowStep(key: 'b', title: 'Write the recap',
///         status: OrvainFlowStepStatus.running),
///   ],
/// )
/// ```
class OrvainFlowConnectorLite extends StatelessWidget {
  /// Creates the flow. With no arguments it shows the demo launch recap.
  const OrvainFlowConnectorLite({
    super.key,
    this.steps = demoSteps,
    this.label = 'Flow steps',
    this.state,
    this.onRetry,
    this.onStepPressed,
  });

  /// The steps in order (three reads best).
  final List<OrvainFlowStep> steps;

  /// Names the list of steps for screen readers.
  final String label;

  /// Swaps the cards for a loading, empty or error state. No steps shows the
  /// empty one.
  final OrvainDataBlockState? state;

  /// The error state's Retry.
  final VoidCallback? onRetry;

  /// A step card was pressed. Without it the cards are not tappable.
  final ValueChanged<OrvainFlowStep>? onStepPressed;

  /// The demo: a Figma frame, the agent writing a recap and a Slack post.
  static const List<OrvainFlowStep> demoSteps = [
    OrvainFlowStep(
      key: 'figma',
      app: 'Figma',
      title: 'Hero frame',
      subtitle: 'Figma · Launch v2',
      body: 'Faster checkout. Dark mode. CSV export.',
      status: OrvainFlowStepStatus.done,
      label: '0.9s',
    ),
    OrvainFlowStep(
      key: 'recap',
      title: 'Write the recap',
      subtitle: 'Orvain agent',
      body: 'Launch v2 is live: faster checkout, dark mode and CSV export.',
      status: OrvainFlowStepStatus.running,
      label: 'Writing',
    ),
    OrvainFlowStep(
      key: 'slack',
      app: 'Slack',
      title: 'Post to #launch',
      subtitle: 'Slack',
      body: 'Waits for the recap',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final view = state ?? (steps.isEmpty ? OrvainDataBlockState.empty : null);
    return Container(
      constraints: const BoxConstraints(maxWidth: 980),
      padding: const EdgeInsets.all(OrvainSpacing.space4),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        border: Border.all(color: c.borderSubtle, width: 1),
      ),
      child: view != null
          ? OrvainDataStateView(
              state: view,
              title: view == OrvainDataBlockState.empty ? 'No steps yet' : null,
              description: view == OrvainDataBlockState.empty
                  ? 'Add a step to start the flow.'
                  : null,
              onAction: onRetry,
              height: 220,
            )
          : LayoutBuilder(builder: (context, box) {
              final row = box.maxWidth > 620;
              final gap = row ? OrvainSpacing.space16 : OrvainSpacing.space10;
              final cards = <Widget>[];
              for (var i = 0; i < steps.length; i++) {
                final card = _StepCard(
                  step: steps[i],
                  fill: row,
                  onPressed: onStepPressed == null
                      ? null
                      : () => onStepPressed!(steps[i]),
                );
                if (i > 0) {
                  final solid =
                      steps[i - 1].status == OrvainFlowStepStatus.done;
                  cards.add(SizedBox(
                    width: row ? gap : null,
                    height: row ? null : gap,
                    child: ExcludeSemantics(
                      child: CustomPaint(
                        painter: _WirePainter(
                          solid: solid,
                          horizontal: row,
                          color: solid ? c.contentPrimary : c.contentFaint,
                          port: c.contentPrimary,
                        ),
                      ),
                    ),
                  ));
                }
                cards.add(row ? Expanded(child: card) : card);
              }
              return Semantics(
                label: label,
                container: true,
                child: row
                    ? IntrinsicHeight(
                        child: Row(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: cards,
                        ),
                      )
                    : Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: cards,
                      ),
              );
            }),
    );
  }
}

String _statusWord(OrvainFlowStepStatus s) => switch (s) {
      OrvainFlowStepStatus.pending => 'Waiting',
      OrvainFlowStepStatus.running => 'Running',
      OrvainFlowStepStatus.done => 'Done',
      OrvainFlowStepStatus.failed => 'Failed',
    };

class _StepCard extends StatelessWidget {
  const _StepCard({
    required this.step,
    required this.onPressed,
    required this.fill,
  });

  final OrvainFlowStep step;

  /// Stretch to the row's height (the label sits at the bottom).
  final bool fill;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final failed = step.status == OrvainFlowStepStatus.failed;
    final running = step.status == OrvainFlowStepStatus.running;

    Widget surface(Set<WidgetState> states) {
      final hovered = states.contains(WidgetState.hovered);
      return Container(
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xl),
          border: Border.all(
            color: failed
                ? c.errorBorderSoft
                : running
                    ? c.brandBorderSoft
                    : hovered
                        ? c.borderSoft
                        : c.borderMuted,
            width: 1,
          ),
          boxShadow: theme.shadows.soft,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                  OrvainSpacing.space3,
                  OrvainSpacing.space3,
                  OrvainSpacing.space3,
                  OrvainSpacing.space2),
              child: Row(children: [
                step.app == 'agent'
                    ? _AgentMark(thinking: running)
                    : OrvainDataAppTile(name: step.app, size: 36, brand: false),
                const SizedBox(width: OrvainSpacing.space3),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(step.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: theme.text.labelMdMedium
                              .copyWith(color: c.contentPrimary)),
                      if (step.subtitle != null)
                        Text(step.subtitle!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: theme.text.bodyXs
                                .copyWith(color: c.contentMuted)),
                    ],
                  ),
                ),
                const SizedBox(width: OrvainSpacing.space2),
                _StatusMark(status: step.status),
              ]),
            ),
            if (step.body != null)
              Container(
                margin: const EdgeInsets.symmetric(
                    horizontal: OrvainSpacing.space2),
                constraints: const BoxConstraints(minHeight: 48),
                padding: const EdgeInsets.symmetric(
                    horizontal: OrvainSpacing.space3,
                    vertical: OrvainSpacing.space2p5),
                decoration: BoxDecoration(
                  color: c.surfaceSofter,
                  borderRadius: BorderRadius.circular(OrvainRadius.lg),
                ),
                child: Text(step.body!,
                    style:
                        theme.text.bodyXs.copyWith(color: c.contentSecondary)),
              ),
            if (fill) const Spacer() else const SizedBox(height: 4),
            Padding(
              padding: const EdgeInsets.fromLTRB(14, 4, 14, 12),
              child: Semantics(
                liveRegion: true,
                child: Text(step.label ?? _statusWord(step.status),
                    style: theme.text.bodyXs.copyWith(
                        color: failed ? c.errorContentDefault : c.contentMuted,
                        fontFeatures: const [FontFeature.tabularFigures()])),
              ),
            ),
          ],
        ),
      );
    }

    final name =
        '${step.title}${step.subtitle == null ? '' : ', ${step.subtitle}'}, ${_statusWord(step.status)}';
    if (onPressed == null) {
      return Semantics(
        container: true,
        label: name,
        child: surface(const {}),
      );
    }
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: name,
      builder: (context, states) => OrvainFocusRing(
        visible: states.contains(WidgetState.focused),
        color: c.focusRing,
        radius: OrvainRadius.xl,
        child: surface(states),
      ),
    );
  }
}

class _StatusMark extends StatefulWidget {
  const _StatusMark({required this.status});

  final OrvainFlowStepStatus status;

  @override
  State<_StatusMark> createState() => _StatusMarkState();
}

class _StatusMarkState extends State<_StatusMark>
    with SingleTickerProviderStateMixin {
  late final AnimationController _spin =
      AnimationController(vsync: this, duration: OrvainMotion.spinDuration);

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(_StatusMark old) {
    super.didUpdateWidget(old);
    _sync();
  }

  void _sync() {
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    if (widget.status == OrvainFlowStepStatus.running && !still) {
      if (!_spin.isAnimating) _spin.repeat();
    } else {
      _spin.stop();
    }
  }

  @override
  void dispose() {
    _spin.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return SizedBox.square(
      dimension: 18,
      child: switch (widget.status) {
        OrvainFlowStepStatus.done => OrvainGlyphIcon(OrvainGlyph.success,
            size: 18, color: c.successContentDefault),
        OrvainFlowStepStatus.failed => OrvainGlyphIcon(OrvainGlyph.error,
            size: 18, color: c.errorContentDefault),
        OrvainFlowStepStatus.pending => Center(
            child: Container(
              width: 10,
              height: 10,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(color: c.contentFaint, width: 1.5),
              ),
            ),
          ),
        OrvainFlowStepStatus.running => RotationTransition(
            turns: _spin,
            child: CustomPaint(
              painter: _ArcPainter(c.brandContentDefault, c.surfaceMutedStrong),
            ),
          ),
      },
    );
  }
}

class _ArcPainter extends CustomPainter {
  _ArcPainter(this.color, this.track);

  final Color color, track;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(2.5);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(rect, 0, math.pi * 2, false, p..color = track);
    canvas.drawArc(rect, -math.pi / 2, math.pi * 0.6, false, p..color = color);
  }

  @override
  bool shouldRepaint(_ArcPainter old) =>
      old.color != color || old.track != track;
}

class _AgentMark extends StatelessWidget {
  const _AgentMark({required this.thinking});

  final bool thinking;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return Semantics(
      label: 'Agent',
      excludeSemantics: true,
      child: Container(
        width: 36,
        height: 36,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: c.brandSurfaceBase,
          border: Border.all(color: c.brandBorderSoft, width: 3),
        ),
        child: CustomPaint(painter: _FacePainter(c.brandContentOnSolid)),
      ),
    );
  }
}

class _FacePainter extends CustomPainter {
  _FacePainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()..color = color;
    final cx = size.width / 2;
    final cy = size.height / 2;
    canvas.drawCircle(Offset(cx - 4, cy - 1), 1.8, p);
    canvas.drawCircle(Offset(cx + 4, cy - 1), 1.8, p);
    canvas.drawArc(
      Rect.fromCenter(center: Offset(cx, cy + 2), width: 8, height: 5),
      0.2,
      math.pi - 0.4,
      false,
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.4
        ..strokeCap = StrokeCap.round,
    );
  }

  @override
  bool shouldRepaint(_FacePainter old) => old.color != color;
}

class _WirePainter extends CustomPainter {
  _WirePainter({
    required this.solid,
    required this.horizontal,
    required this.color,
    required this.port,
  });

  final bool solid, horizontal;
  final Color color, port;

  @override
  void paint(Canvas canvas, Size size) {
    // a horizontal wire runs at the card header's height
    final a = horizontal ? const Offset(0, 30) : Offset(size.width / 2, 0);
    final b = horizontal
        ? Offset(size.width, 30)
        : Offset(size.width / 2, size.height);
    final p = Paint()
      ..color = color
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round;
    if (solid) {
      canvas.drawLine(a, b, p);
    } else {
      final d = b - a;
      final len = d.distance;
      final u = d / len;
      for (var t = 6.0; t < len - 6; t += 8) {
        canvas.drawLine(a + u * t, a + u * math.min(t + 4, len - 6), p);
      }
    }
    final dot = Paint()..color = port;
    canvas.drawCircle(a, 3.5, dot);
    canvas.drawCircle(b, 3.5, dot);
  }

  @override
  bool shouldRepaint(_WirePainter old) =>
      old.solid != solid ||
      old.horizontal != horizontal ||
      old.color != color ||
      old.port != port;
}
