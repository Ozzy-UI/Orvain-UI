import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'ai_block_parts.dart';

/// One step of the plan.
@immutable
class OrvainAgentPlanLiteStep {
  /// A step.
  const OrvainAgentPlanLiteStep({
    required this.key,
    required this.title,
    this.tool,
    this.glyph,
    this.status = OrvainAiRunStatus.pending,
  });

  /// A unique key.
  final String key;

  /// What the step does.
  final String title;

  /// The tool it calls and on what, in code type ("repo.search ·
  /// src/billing"). Shows under the step while it runs.
  final String? tool;

  /// A glyph before the tool.
  final OrvainAiGlyph? glyph;

  /// Pending, running, done or failed.
  final OrvainAiRunStatus status;
}

/// The sample plan, not started.
const List<OrvainAgentPlanLiteStep> kOrvainAgentPlanLiteSampleSteps = [
  OrvainAgentPlanLiteStep(
    key: 'read',
    title: 'Read the billing code and find every place we charge a card',
    tool: 'repo.search · src/billing',
    glyph: OrvainAiGlyph.search,
  ),
  OrvainAgentPlanLiteStep(
    key: 'stripe',
    title: 'Create the matching products and prices in Stripe',
    tool: 'stripe.products.create',
    glyph: OrvainAiGlyph.creditCard,
  ),
  OrvainAgentPlanLiteStep(
    key: 'flag',
    title: 'Switch the charge calls to Stripe behind a flag',
    tool: 'flag billing.stripe · 3 files',
    glyph: OrvainAiGlyph.flag,
  ),
  OrvainAgentPlanLiteStep(
    key: 'tests',
    title: 'Run the billing tests against Stripe test mode',
    tool: 'pnpm test billing',
    glyph: OrvainAiGlyph.flask,
  ),
  OrvainAgentPlanLiteStep(
    key: 'post',
    title: 'Post a summary of the change to #billing',
    tool: 'slack · #billing',
    glyph: OrvainAiGlyph.hashtag,
  ),
];

/// AgentPlanLite: the goal in an ink header with "Step n of N" and a
/// progress bar, and the plan as a checklist that ticks itself off. The step
/// at work opens in place to show the tool it is using. With [onRemoveStep],
/// [onAddStep] or [onRun], the draft plan can be edited and started.
class OrvainAgentPlanLite extends StatelessWidget {
  /// The plan. With no arguments it shows the sample draft.
  const OrvainAgentPlanLite({
    super.key,
    this.title = 'Move billing to Stripe',
    this.subtitle,
    this.steps = kOrvainAgentPlanLiteSampleSteps,
    this.elapsed,
    this.onRemoveStep,
    this.onAddStep,
    this.onRun,
  });

  /// The goal.
  final String title;

  /// Under the title. Defaults to "Step n of N · running", "Done · N steps"
  /// or "N steps".
  final String? subtitle;

  /// The steps.
  final List<OrvainAgentPlanLiteStep> steps;

  /// Seconds since it started; a clock pill in the header.
  final int? elapsed;

  /// Shows a × on each step not started.
  final ValueChanged<String>? onRemoveStep;

  /// Shows "Add a step" under the card.
  final VoidCallback? onAddStep;

  /// Shows "Run plan" under the card.
  final VoidCallback? onRun;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final current =
        steps.indexWhere((s) => s.status == OrvainAiRunStatus.running);
    final allDone = steps.isNotEmpty &&
        steps.every((s) => s.status == OrvainAiRunStatus.done);
    final sub = subtitle ??
        (current >= 0
            ? 'Step ${current + 1} of ${steps.length} · running'
            : allDone
                ? 'Done · ${steps.length} steps'
                : '${steps.length} steps');

    final header = OrvainAgentHeader(
      title: title,
      subtitle: sub,
      star: current >= 0
          ? OrvainAiStarState.thinking
          : allDone
              ? OrvainAiStarState.done
              : OrvainAiStarState.idle,
      pillLabel: elapsed == null ? null : orvainRunClock(elapsed!),
      pillTone: OrvainAgentPillTone.clock,
      strip: OrvainAgentStrip(
        segments: [for (final s in steps) s.status],
        weighted: false,
        label: 'Plan',
      ),
    );

    final Widget card;
    if (steps.isEmpty) {
      card = Padding(
        padding: const EdgeInsets.all(16),
        child: Text(
          'No steps yet. Add the first one, or ask the agent to draft the plan.',
          style: theme.text.bodySm.copyWith(color: c.contentMuted),
        ),
      );
    } else {
      card = Padding(
        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 4),
        child: Semantics(
          label: 'Plan',
          container: true,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              for (var i = 0; i < steps.length; i++)
                _PlanRow(
                  step: steps[i],
                  number: i + 1,
                  first: i == 0,
                  onRemove: onRemoveStep == null ||
                          steps[i].status != OrvainAiRunStatus.pending
                      ? null
                      : () => onRemoveStep!(steps[i].key),
                ),
            ],
          ),
        ),
      );
    }

    Widget? footer;
    if (onAddStep != null || onRun != null) {
      footer = Wrap(
        alignment: WrapAlignment.spaceBetween,
        crossAxisAlignment: WrapCrossAlignment.center,
        spacing: 8,
        runSpacing: 8,
        children: [
          if (onAddStep != null)
            OrvainButton(
              label: 'Add a step',
              onPressed: onAddStep,
              variant: OrvainButtonVariant.tertiary,
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.sm,
              pill: true,
              leading: const OrvainAiGlyphIcon(OrvainAiGlyph.plus),
            ),
          if (onRun != null)
            OrvainButton(
              label: 'Run plan',
              onPressed: onRun,
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.sm,
              leading: const OrvainAiGlyphIcon(OrvainAiGlyph.play),
              trailing: const ExcludeSemantics(
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: 4,
                  children: [
                    OrvainKbdKey(
                        label: 'Ctrl', size: OrvainKbdKeySize.xs, onInk: true),
                    OrvainKbdKey(
                        label: '↵', size: OrvainKbdKeySize.xs, onInk: true),
                  ],
                ),
              ),
            ),
        ],
      );
    }
    return OrvainAgentTray(header: header, card: card, footer: footer);
  }
}

class _PlanRow extends StatelessWidget {
  const _PlanRow({
    required this.step,
    required this.number,
    required this.first,
    required this.onRemove,
  });

  final OrvainAgentPlanLiteStep step;
  final int number;
  final bool first;
  final VoidCallback? onRemove;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final status = step.status;
    final running = status == OrvainAiRunStatus.running;
    final textColor = switch (status) {
      OrvainAiRunStatus.done => c.contentSecondary,
      OrvainAiRunStatus.pending || OrvainAiRunStatus.failed => c.contentMuted,
      _ => c.contentPrimary,
    };
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final textStyle = theme.text.bodySm.copyWith(color: textColor);
    Widget marker;
    if (status == OrvainAiRunStatus.done) {
      marker = Container(
        width: 16,
        height: 16,
        decoration: BoxDecoration(shape: BoxShape.circle, color: c.surfaceDark),
        alignment: Alignment.center,
        child: OrvainAiGlyphIcon(OrvainAiGlyph.check,
            size: 12, color: c.contentOnDark, strokeWidth: 2.2),
      );
    } else if (status == OrvainAiRunStatus.failed) {
      marker = OrvainGlyphIcon(OrvainGlyph.error,
          size: 16, color: c.errorContentDefault);
    } else {
      marker = Text(
        number.toString().padLeft(2, '0'),
        style: theme.text.captionSm.copyWith(
          color: c.contentMuted,
          fontWeight: FontWeight.w500,
          height: 1,
          fontFeatures: const [FontFeature.tabularFigures()],
        ),
      );
    }
    final word = switch (status) {
      OrvainAiRunStatus.done => 'Done',
      OrvainAiRunStatus.failed => 'Failed',
      OrvainAiRunStatus.running => 'Running',
      _ => 'Step $number',
    };
    return Semantics(
      container: true,
      label: '$word: ${step.title}',
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 14),
        decoration: BoxDecoration(
          border: first ? null : Border(top: BorderSide(color: c.borderSubtle)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            SizedBox(
              width: 24,
              height: 20,
              child: Align(
                  alignment: AlignmentDirectional.centerStart, child: marker),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: ExcludeSemantics(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    AnimatedDefaultTextStyle(
                      duration:
                          still ? Duration.zero : OrvainMotion.durationSlow,
                      style: textStyle,
                      child: OrvainAiShimmerText(step.title,
                          active: running, style: textStyle),
                    ),
                    if (step.tool != null)
                      OrvainAiFold(
                        open: running,
                        child: Padding(
                          padding: const EdgeInsets.only(top: 6),
                          child: Row(
                            children: [
                              if (step.glyph != null) ...[
                                OrvainAiGlyphIcon(step.glyph!,
                                    size: 14, color: c.contentMuted),
                                const SizedBox(width: 6),
                              ],
                              Expanded(
                                child: Text(
                                  step.tool!,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: theme.text.captionSm.copyWith(
                                    color: c.contentMuted,
                                    fontFamily: OrvainFonts.mono,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
            if (onRemove != null) ...[
              const SizedBox(width: 8),
              OrvainButton.icon(
                icon: const OrvainAiGlyphIcon(OrvainAiGlyph.close),
                semanticLabel: 'Remove step $number',
                onPressed: onRemove,
                variant: OrvainButtonVariant.quiet,
                size: OrvainButtonSize.xxs,
                pill: true,
              ),
            ],
          ],
        ),
      ),
    );
  }
}
