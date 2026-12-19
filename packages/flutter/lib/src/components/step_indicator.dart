import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// Where a step is in an [OrvainStepIndicator].
enum OrvainStepState {
  /// Not reached yet: a hairline ring with the number in grey.
  upcoming,

  /// The step being done now: a brand number.
  current,

  /// Finished: a brand fill with a check.
  done,

  /// Has a problem: a red ring with an alert glyph.
  error,
}

/// The bullet size of an [OrvainStepIndicator].
enum OrvainStepSize {
  /// 28px bullets. The default.
  md(28, 14, 12),

  /// 24px bullets.
  sm(24, 12, 10);

  const OrvainStepSize(this.diameter, this.glyph, this.check);

  /// Bullet width and height.
  final double diameter;

  /// Size of an icon or the alert glyph.
  final double glyph;

  /// Size of the check.
  final double check;
}

/// Which way an [OrvainStepIndicator] runs.
enum OrvainStepOrientation {
  /// Bullets in a row, each label under its bullet. The default.
  horizontal,

  /// Bullets in a column, each label beside its bullet.
  vertical,
}

/// One step of an [OrvainStepIndicator].
class OrvainStep {
  /// A step called [label].
  const OrvainStep({required this.label, this.description, this.icon});

  /// The step name.
  final String label;

  /// A line under the name.
  final String? description;

  /// Shown in the bullet instead of the number while the step is not done.
  final Widget? icon;
}

/// The round bullet of a step track: the number (or an icon), a brand
/// number while current, a brand fill and a check once done, a red alert
/// glyph on error.
class OrvainStepBullet extends StatelessWidget {
  /// A bullet showing [number].
  const OrvainStepBullet({
    super.key,
    required this.number,
    this.state = OrvainStepState.upcoming,
    this.size = OrvainStepSize.md,
    this.icon,
    this.onPressed,
    this.semanticLabel,
  });

  /// The step number.
  final int number;

  /// Where the step is.
  final OrvainStepState state;

  /// The bullet size.
  final OrvainStepSize size;

  /// Shown instead of the number while the step is not done or in error.
  final Widget? icon;

  /// Makes the bullet a button.
  final VoidCallback? onPressed;

  /// Screen reader name. Start it with the number the bullet shows.
  final String? semanticLabel;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final duration = still ? Duration.zero : OrvainMotion.durationBase;

    Widget face(bool hovered, bool focused) {
      final done = state == OrvainStepState.done;
      final error = state == OrvainStepState.error;
      final border = done
          ? c.brandSurfaceBase
          : error
              ? c.errorBorderFocused
              : c.borderSubtle;
      final bg = done
          ? c.brandSurfaceBase
          : hovered
              ? c.surfaceSofter
              : c.surfaceLight;
      final ink = switch (state) {
        OrvainStepState.upcoming => c.contentSecondary,
        OrvainStepState.current => c.brandContentDefault,
        OrvainStepState.done => c.brandContentOnSolid,
        OrvainStepState.error => c.errorContentDefault,
      };
      final swapped = done || error;
      final d = size.diameter;
      return OrvainFocusRing(
        visible: focused,
        color: c.focusRing,
        radius: d / 2,
        child: AnimatedContainer(
          duration: duration,
          curve: OrvainMotion.standard,
          width: d,
          height: d,
          decoration: BoxDecoration(
            color: bg,
            shape: BoxShape.circle,
            border: Border.all(color: border),
          ),
          child: Stack(
            alignment: Alignment.center,
            children: [
              AnimatedOpacity(
                opacity: swapped ? 0 : 1,
                duration: duration,
                child: IconTheme.merge(
                  data: IconThemeData(color: ink, size: size.glyph),
                  child: icon ??
                      Text(
                        '$number',
                        style: theme.text.labelSmSemiBold.copyWith(
                          fontSize: 12,
                          fontWeight: FontWeight.w600,
                          height: 1,
                          color: ink,
                          fontFeatures: const [FontFeature.tabularFigures()],
                        ),
                      ),
                ),
              ),
              AnimatedOpacity(
                opacity: done ? 1 : 0,
                duration: duration,
                child: SizedBox.square(
                  dimension: size.check,
                  child: CustomPaint(painter: _CheckPainter(ink)),
                ),
              ),
              AnimatedOpacity(
                opacity: error ? 1 : 0,
                duration: duration,
                child: SizedBox.square(
                  dimension: size.glyph,
                  child: CustomPaint(painter: _AlertPainter(ink)),
                ),
              ),
            ],
          ),
        ),
      );
    }

    if (onPressed == null) {
      return Semantics(
        label: semanticLabel ?? '$number',
        excludeSemantics: true,
        child: face(false, false),
      );
    }
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: semanticLabel ?? '$number',
      builder: (context, states) => face(
        states.contains(WidgetState.hovered) && state != OrvainStepState.done,
        states.contains(WidgetState.focused),
      ),
    );
  }
}

/// A track of steps: round bullets joined by grey hairlines, each with its
/// label.
///
/// ```dart
/// OrvainStepIndicator(
///   activeStep: 1,
///   completedSteps: const {0},
///   steps: const [
///     OrvainStep(label: 'Account'),
///     OrvainStep(label: 'Workspace'),
///     OrvainStep(label: 'Invite'),
///   ],
/// )
/// ```
///
/// Give [onStepClick] to make the bullets buttons, so people can go back to
/// a step. Error steps win over completed ones, completed over current.
class OrvainStepIndicator extends StatelessWidget {
  /// A track of [steps], with [activeStep] current.
  const OrvainStepIndicator({
    super.key,
    required this.steps,
    this.activeStep = 0,
    this.completedSteps = const {},
    this.errorSteps = const {},
    this.orientation = OrvainStepOrientation.horizontal,
    this.size = OrvainStepSize.md,
    this.onStepClick,
    this.semanticLabel = 'Progress',
  });

  /// The steps, first to last.
  final List<OrvainStep> steps;

  /// Index of the current step.
  final int activeStep;

  /// Indexes of the finished steps.
  final Set<int> completedSteps;

  /// Indexes of the steps with a problem.
  final Set<int> errorSteps;

  /// A row or a column.
  final OrvainStepOrientation orientation;

  /// The bullet size.
  final OrvainStepSize size;

  /// Makes every bullet a button that calls this with its index.
  final ValueChanged<int>? onStepClick;

  /// Screen reader name of the track.
  final String semanticLabel;

  OrvainStepState _state(int i) {
    if (errorSteps.contains(i)) return OrvainStepState.error;
    if (completedSteps.contains(i)) return OrvainStepState.done;
    if (i == activeStep) return OrvainStepState.current;
    return OrvainStepState.upcoming;
  }

  String _name(int i, OrvainStepState s) {
    final base = '${steps[i].label}, step ${i + 1} of ${steps.length}';
    return switch (s) {
      OrvainStepState.done => '$base, completed',
      OrvainStepState.error => '$base, error',
      OrvainStepState.current => '$base, current',
      OrvainStepState.upcoming => base,
    };
  }

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final vertical = orientation == OrvainStepOrientation.vertical;
    final line = ColoredBox(color: c.borderSubtle);

    Widget bullet(int i, OrvainStepState s) => OrvainStepBullet(
          number: i + 1,
          state: s,
          size: size,
          icon: steps[i].icon,
          semanticLabel: _name(i, s),
          onPressed: onStepClick == null ? null : () => onStepClick!(i),
        );

    final children = <Widget>[];
    for (var i = 0; i < steps.length; i++) {
      final s = _state(i);
      final last = i == steps.length - 1;
      final copy = ExcludeSemantics(
        child: _StepCopy(step: steps[i], state: s, center: !vertical),
      );
      if (vertical) {
        children.add(
          IntrinsicHeight(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: OrvainSpacing.space3,
              children: [
                Column(
                  children: [
                    bullet(i, s),
                    if (!last)
                      Expanded(
                        child: Padding(
                          padding: const EdgeInsets.symmetric(
                            vertical: OrvainSpacing.space1,
                          ),
                          child: SizedBox(
                            width: 1,
                            child: ConstrainedBox(
                              constraints: const BoxConstraints(minHeight: 16),
                              child: line,
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
                Expanded(
                  child: Padding(
                    padding: EdgeInsets.only(
                      top: OrvainSpacing.space1,
                      bottom: last ? 0 : OrvainSpacing.space4,
                    ),
                    child: copy,
                  ),
                ),
              ],
            ),
          ),
        );
      } else {
        Widget connector(bool show) => Expanded(
              child: show
                  ? ConstrainedBox(
                      constraints: const BoxConstraints(minWidth: 16),
                      child: SizedBox(height: 1, child: line),
                    )
                  : const SizedBox.shrink(),
            );
        children.add(
          Expanded(
            child: Column(
              spacing: OrvainSpacing.space2,
              children: [
                Row(
                  spacing: OrvainSpacing.space2,
                  children: [
                    connector(i > 0),
                    bullet(i, s),
                    connector(!last),
                  ],
                ),
                copy,
              ],
            ),
          ),
        );
      }
    }

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: semanticLabel,
      child: vertical
          ? Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              children: children,
            )
          : Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: children,
            ),
    );
  }
}

class _StepCopy extends StatelessWidget {
  const _StepCopy({
    required this.step,
    required this.state,
    required this.center,
  });

  final OrvainStep step;
  final OrvainStepState state;
  final bool center;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final align = center ? TextAlign.center : TextAlign.start;
    return Column(
      crossAxisAlignment:
          center ? CrossAxisAlignment.center : CrossAxisAlignment.start,
      spacing: OrvainSpacing.space0p5,
      children: [
        Text(
          step.label,
          textAlign: align,
          style: theme.text.labelMdMedium.copyWith(
            fontSize: 14,
            fontWeight: FontWeight.w600,
            height: 1.3,
            color: switch (state) {
              OrvainStepState.error => c.errorContentDefault,
              OrvainStepState.upcoming => c.contentSecondary,
              _ => c.contentPrimary,
            },
          ),
        ),
        if (step.description != null)
          Text(
            step.description!,
            textAlign: align,
            style: theme.text.bodyXs.copyWith(
              fontSize: 12,
              fontWeight: FontWeight.w400,
              height: 1.5,
              color: c.contentSecondary,
            ),
          ),
      ],
    );
  }
}

class _CheckPainter extends CustomPainter {
  _CheckPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    canvas.drawPath(
      Path()
        ..moveTo(5, 12)
        ..lineTo(10, 17)
        ..lineTo(19, 6),
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 4
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_CheckPainter old) => old.color != color;
}

class _AlertPainter extends CustomPainter {
  _AlertPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    const r = Radius.circular(2);
    canvas.drawPath(
      Path()
        ..moveTo(10.3, 3.9)
        ..lineTo(2, 18)
        ..arcToPoint(const Offset(3.7, 21), radius: r, clockwise: false)
        ..lineTo(20.3, 21)
        ..arcToPoint(const Offset(22, 18), radius: r, clockwise: false)
        ..lineTo(13.7, 3.9)
        ..arcToPoint(const Offset(10.3, 3.9), radius: r, clockwise: false)
        ..close()
        ..moveTo(12, 9)
        ..lineTo(12, 13)
        ..moveTo(12, 17)
        ..lineTo(12.01, 17),
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_AlertPainter old) => old.color != color;
}
