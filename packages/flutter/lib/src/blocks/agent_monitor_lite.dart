import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'ai_block_parts.dart';

/// Where a whole agent run is.
enum OrvainAgentMonitorLiteStatus {
  /// At work.
  running,

  /// Finished.
  done,

  /// Stopped with an error.
  failed,
}

/// One step of the run.
@immutable
class OrvainAgentMonitorLiteStep {
  /// A step.
  const OrvainAgentMonitorLiteStep({
    required this.key,
    required this.app,
    required this.title,
    this.meta,
    this.time,
    this.status = OrvainAiRunStatus.done,
  });

  /// A unique key.
  final String key;

  /// The app it works in, as an [OrvainAppTile] name.
  final String app;

  /// Present tense while it runs, past tense once done.
  final String title;

  /// What it touched ("Releases / v3.2.0 · 412 words").
  final String? meta;

  /// Its time on the right ("11.4s").
  final String? time;

  /// Running, waiting (for your OK), done or failed.
  final OrvainAiRunStatus status;
}

/// The sample run, in the order the steps ran.
const List<OrvainAgentMonitorLiteStep> kOrvainAgentMonitorLiteSampleSteps = [
  OrvainAgentMonitorLiteStep(
    key: 'compare',
    app: 'github',
    title: 'Compared 38 commits since v3.1',
    meta: 'orvain/web-app · 38 commits, 6 authors',
    time: '6.2s',
  ),
  OrvainAgentMonitorLiteStep(
    key: 'issues',
    app: 'linear',
    title: 'Collected 14 closed issues',
    meta: 'Cycle 32 · 14 issues, 9 linked to commits',
    time: '4.1s',
  ),
  OrvainAgentMonitorLiteStep(
    key: 'notes',
    app: 'notion',
    title: 'Drafted the release notes',
    meta: 'Releases / v3.2.0 · 4 sections, 412 words',
    time: '11.4s',
  ),
  OrvainAgentMonitorLiteStep(
    key: 'publish',
    app: 'github',
    title: 'Publish v3.2.0 on GitHub?',
    meta: 'GitHub · waiting for your OK',
    time: '0:01',
    status: OrvainAiRunStatus.waiting,
  ),
];

/// "0:42", "12:05", "1:02:03".
String orvainRunClock(int seconds) {
  final s = seconds < 0 ? 0 : seconds;
  final h = s ~/ 3600;
  final m = (s % 3600) ~/ 60;
  final sec = (s % 60).toString().padLeft(2, '0');
  if (h > 0) return '$h:${m.toString().padLeft(2, '0')}:$sec';
  return '$m:$sec';
}

String _cost(double v) =>
    '\$${v < 0.1 ? v.toStringAsFixed(3) : v.toStringAsFixed(2)}';

/// AgentMonitorLite: one agent at work in an ink header (its clock, what it
/// has spent, steps done and a progress bar) and the last few steps under
/// it, newest on top.
class OrvainAgentMonitorLite extends StatelessWidget {
  /// The monitor. With no arguments it shows the Release agent sample.
  const OrvainAgentMonitorLite({
    super.key,
    this.title = 'Release agent',
    this.subtitle = 'Claude · web-app v3.2',
    this.status = OrvainAgentMonitorLiteStatus.running,
    this.elapsed = 42,
    this.spent = 0.018,
    this.formatSpent = _cost,
    this.steps = kOrvainAgentMonitorLiteSampleSteps,
    this.totalSteps = 7,
    this.shown = 4,
    this.workingIn = const ['github'],
    this.next = 'Tag the release',
    this.nextApp = 'github',
    this.onPause,
    this.onStop,
  });

  /// The agent's name.
  final String title;

  /// Under the name.
  final String? subtitle;

  /// Running, done or failed.
  final OrvainAgentMonitorLiteStatus status;

  /// Seconds since it started.
  final int elapsed;

  /// Money spent so far.
  final double spent;

  /// Format of [spent]. Default "$0.018".
  final String Function(double value) formatSpent;

  /// Steps in the order they ran.
  final List<OrvainAgentMonitorLiteStep> steps;

  /// Steps in the whole run. Default `steps.length`.
  final int? totalSteps;

  /// How many recent steps the card shows.
  final int shown;

  /// The apps at work, under "Working in".
  final List<String> workingIn;

  /// The step that comes next, in the footer.
  final String? next;

  /// The next step's app.
  final String? nextApp;

  /// Shows Pause in the footer.
  final VoidCallback? onPause;

  /// Shows Stop in the footer.
  final VoidCallback? onStop;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final done = steps.where((s) => s.status == OrvainAiRunStatus.done).length;
    final total = (totalSteps ?? steps.length) < steps.length
        ? steps.length
        : (totalSteps ?? steps.length);
    final segments = [
      for (final s in steps) s.status,
      for (var i = steps.length; i < total; i++) OrvainAiRunStatus.pending,
    ];
    final count = shown < 1 ? 1 : shown;
    final recent = steps.length > count
        ? steps.sublist(steps.length - count).reversed.toList()
        : steps.reversed.toList();

    final header = OrvainAgentHeader(
      title: title,
      subtitle: subtitle,
      star: switch (status) {
        OrvainAgentMonitorLiteStatus.running => OrvainAiStarState.thinking,
        OrvainAgentMonitorLiteStatus.done => OrvainAiStarState.done,
        OrvainAgentMonitorLiteStatus.failed => OrvainAiStarState.idle,
      },
      pillLabel: switch (status) {
        OrvainAgentMonitorLiteStatus.running => 'Running',
        OrvainAgentMonitorLiteStatus.done => 'Finished',
        OrvainAgentMonitorLiteStatus.failed => 'Failed',
      },
      pillTone: switch (status) {
        OrvainAgentMonitorLiteStatus.running => OrvainAgentPillTone.running,
        OrvainAgentMonitorLiteStatus.done => OrvainAgentPillTone.done,
        OrvainAgentMonitorLiteStatus.failed => OrvainAgentPillTone.failed,
      },
      kpis: [
        OrvainAgentKpi(value: orvainRunClock(elapsed), label: 'Elapsed'),
        OrvainAgentKpi(value: formatSpent(spent), label: 'Spent'),
        OrvainAgentKpi(value: '$done', unit: '/$total', label: 'Steps'),
      ],
      workingIn:
          status == OrvainAgentMonitorLiteStatus.running ? workingIn : const [],
      strip: OrvainAgentStrip(segments: segments, label: 'Timeline'),
    );

    final Widget card;
    if (steps.isEmpty) {
      card = Padding(
        padding: const EdgeInsets.all(16),
        child: Text(
          'No steps yet. Each step lands here as the agent works.',
          style: theme.text.bodySm.copyWith(color: c.contentMuted),
        ),
      );
    } else {
      card = Padding(
        padding: const EdgeInsets.fromLTRB(14, 16, 14, 14),
        child: Semantics(
          label: 'Steps',
          container: true,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              for (var i = 0; i < recent.length; i++)
                _StepRow(step: recent[i], last: i == recent.length - 1),
            ],
          ),
        ),
      );
    }

    Widget? footer;
    if (next != null || onPause != null || onStop != null) {
      footer = Row(
        children: [
          Expanded(
            child: next == null
                ? const SizedBox.shrink()
                : Row(
                    children: [
                      Text('Next',
                          style: theme.text.captionSm
                              .copyWith(color: c.contentMuted)),
                      const SizedBox(width: 8),
                      if (nextApp != null) ...[
                        OrvainAppTile(app: nextApp!, size: 20),
                        const SizedBox(width: 8),
                      ],
                      Expanded(
                        child: Text(next!,
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: theme.text.captionSm
                                .copyWith(color: c.contentSecondary)),
                      ),
                    ],
                  ),
          ),
          if (onPause != null) ...[
            const SizedBox(width: 8),
            OrvainButton(
              label: 'Pause',
              onPressed: onPause,
              variant: OrvainButtonVariant.white,
              size: OrvainButtonSize.sm,
              pill: true,
              leading: const OrvainAiGlyphIcon(OrvainAiGlyph.pause),
            ),
          ],
          if (onStop != null) ...[
            const SizedBox(width: 6),
            OrvainButton.icon(
              icon: const OrvainAiGlyphIcon(OrvainAiGlyph.stop),
              semanticLabel: 'Stop',
              onPressed: onStop,
              variant: OrvainButtonVariant.white,
              size: OrvainButtonSize.sm,
              pill: true,
            ),
          ],
        ],
      );
    }

    return OrvainAgentTray(header: header, card: card, footer: footer);
  }
}

class _StepRow extends StatelessWidget {
  const _StepRow({required this.step, required this.last});

  final OrvainAgentMonitorLiteStep step;
  final bool last;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final waiting = step.status == OrvainAiRunStatus.waiting;
    final running = step.status == OrvainAiRunStatus.running;
    final warm = waiting || running;
    final titleStyle = theme.text.bodyMd.copyWith(color: c.contentPrimary);
    final metaStyle = theme.text.captionMd
        .copyWith(color: warm ? c.warningContentDefault : c.contentMuted);
    final word = switch (step.status) {
      OrvainAiRunStatus.done => 'Done',
      OrvainAiRunStatus.failed => 'Failed',
      OrvainAiRunStatus.waiting => 'Waiting',
      OrvainAiRunStatus.running => 'Running',
      OrvainAiRunStatus.pending => 'Up next',
    };
    return Semantics(
      container: true,
      label: '$word: ${step.title}'
          '${step.meta != null ? ', ${step.meta}' : ''}'
          '${step.time != null ? ', ${step.time}' : ''}',
      excludeSemantics: true,
      child: OrvainAiRailRow(
        lead: OrvainAiTileWithStatus(
          tile: OrvainAppTile(app: step.app, size: 32),
          status: step.status,
          size: 32,
        ),
        leadWidth: 32,
        last: last,
        gap: 14,
        lineGap: 6,
        bottomPadding: 18,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  running
                      ? OrvainAiShimmerText(step.title, style: titleStyle)
                      : Text(step.title, style: titleStyle),
                  if (step.meta != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 2),
                      child: Text(step.meta!, style: metaStyle),
                    ),
                ],
              ),
            ),
            if (step.time != null) ...[
              const SizedBox(width: 10),
              Padding(
                padding: const EdgeInsets.only(top: 2),
                child: Text(
                  step.time!,
                  style: theme.text.captionMd.copyWith(
                    color: warm ? c.warningContentDefault : c.contentMuted,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}
