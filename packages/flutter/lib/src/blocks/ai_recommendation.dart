import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'ai_block_parts.dart';

/// Where an [OrvainAiRecommendation] is.
enum OrvainAiRecommendationStatus {
  /// The suggestion.
  open,

  /// The action is being done: its label shimmers.
  busy,

  /// Done: the receipt.
  done,

  /// Snoozed: a quiet receipt, it comes back later.
  snoozed,
}

/// A label under a bar of the chart.
@immutable
class OrvainAiRecommendationTick {
  /// A tick label.
  const OrvainAiRecommendationTick({required this.at, required this.label});

  /// The bar's index.
  final int at;

  /// Its words ("15th").
  final String label;
}

/// The evidence: one bar per period, the ones that matter lit.
@immutable
class OrvainAiRecommendationChart {
  /// A chart.
  const OrvainAiRecommendationChart({
    required this.data,
    required this.lit,
    required this.caption,
    this.ticks = const [],
    this.reads,
  });

  /// One value per bar.
  final List<double> data;

  /// The bars lit in ink.
  final List<int> lit;

  /// Labels under the bars.
  final List<OrvainAiRecommendationTick> ticks;

  /// Under the chart, what the bars are.
  final String caption;

  /// What each bar says when pointed at; `**` marks bold.
  final List<String>? reads;
}

/// Where the idea comes from and how steady it is.
@immutable
class OrvainAiRecommendationBasis {
  /// A basis line.
  const OrvainAiRecommendationBasis(
      {required this.text, this.months, this.pattern});

  /// "From 412 failed payments since June".
  final String text;

  /// Tiny bars, one per month.
  final List<double>? months;

  /// After them; `**` marks bold.
  final String? pattern;
}

/// Another way to do it.
@immutable
class OrvainAiRecommendationWay {
  /// A way.
  const OrvainAiRecommendationWay({
    required this.key,
    required this.title,
    required this.value,
    required this.schedule,
    this.detail,
    this.valueLabel,
    this.lit,
    this.headline,
    this.actionLabel,
    this.suggested = false,
  });

  /// A unique key.
  final String key;

  /// "Every 3 days".
  final String title;

  /// "Up to 4 tries over 12 days".
  final String? detail;

  /// Its estimate, in the big number's unit.
  final double value;

  /// Under its value ("£720 less").
  final String? valueLabel;

  /// The periods it acts on (chart indices).
  final List<int> schedule;

  /// The bars it lights once picked. Default [schedule].
  final List<int>? lit;

  /// The card's title once picked.
  final String? headline;

  /// The action once picked.
  final String? actionLabel;

  /// The way the card suggests.
  final bool suggested;
}

/// A week later: how it went.
@immutable
class OrvainAiRecommendationOutcome {
  /// An outcome.
  const OrvainAiRecommendationOutcome(
      {required this.done, required this.total});

  /// How many went through.
  final int done;

  /// Out of how many.
  final int total;
}

/// What the card folds to once answered.
@immutable
class OrvainAiSuggestionReceipt {
  /// A receipt.
  const OrvainAiSuggestionReceipt({
    required this.title,
    this.snoozed = false,
    this.kicker,
    this.tag,
    this.detail,
  });

  /// It comes back later (a minus) rather than done (a tick).
  final bool snoozed;

  /// The small line above.
  final String? kicker;

  /// What is now true ("Payday retries").
  final String title;

  /// A pill after the title ("On").
  final String? tag;

  /// The line under it.
  final String? detail;
}

const List<double> _retries = [
  92, 70, 34, 28, 26, 27, 25, 22, 24, 26, 23, 24, 26, 30, 90, 62, //
  34, 30, 27, 29, 26, 27, 30, 32, 36, 41, 46, 48, 46, 52, 54,
];

/// The sample chart.
const OrvainAiRecommendationChart kOrvainAiRecommendationSampleChart =
    OrvainAiRecommendationChart(
  data: _retries,
  lit: [0, 14],
  ticks: [
    OrvainAiRecommendationTick(at: 0, label: '1st'),
    OrvainAiRecommendationTick(at: 14, label: '15th'),
    OrvainAiRecommendationTick(at: 30, label: '31st'),
  ],
  caption: 'Retries that went through, by day of the month',
);

/// The sample ways.
const List<OrvainAiRecommendationWay> kOrvainAiRecommendationSampleWays = [
  OrvainAiRecommendationWay(
    key: 'payday',
    title: 'On payday',
    detail: '1st and 15th, up to 2 tries',
    value: 1840,
    valueLabel: 'a month',
    schedule: [0, 14],
    suggested: true,
  ),
  OrvainAiRecommendationWay(
    key: 'every3',
    title: 'Every 3 days',
    detail: 'Up to 4 tries over 12 days',
    value: 1120,
    valueLabel: '£720 less',
    schedule: [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30],
    headline: 'Retry failed cards every 3 days',
    actionLabel: 'Turn on 3-day retries',
  ),
  OrvainAiRecommendationWay(
    key: 'stripe',
    title: 'Stripe decides',
    detail: 'Smart Retries, up to 8 tries',
    value: 1460,
    valueLabel: '£380 less',
    schedule: [0, 1, 14, 15, 24, 27, 28],
    headline: 'Let Stripe pick when to retry',
    actionLabel: 'Turn on Smart Retries',
  ),
];

/// The Not now answers.
const List<OrvainAiFeedbackReason> kOrvainAiRecommendationAnswers = [
  OrvainAiFeedbackReason(
      key: 'remind', label: 'Remind me next week', glyph: OrvainAiGlyph.clock),
  OrvainAiFeedbackReason(
      key: 'notForUs', label: 'Not for us', glyph: OrvainAiGlyph.closeCircle),
  OrvainAiFeedbackReason(
      key: 'handled',
      label: 'We do this already',
      glyph: OrvainAiGlyph.checkCircle),
];

String _thousands(double n) {
  final s = n.round().abs().toString();
  final out = StringBuffer(n < 0 ? '-' : '');
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) out.write(',');
    out.write(s[i]);
  }
  return out.toString();
}

/// AiRecommendation: the agent notices something in your data and suggests
/// one thing to do, with the evidence. An evidence well (the estimate in
/// large numerals, bars with the deciding ones lit; pointing at a bar reads
/// it out), the basis, then Not now, Other ways and the ink action. Other
/// ways opens a list; picking one rewrites the card. Not now opens three
/// one-press answers. Answered, it folds to a receipt.
class OrvainAiRecommendation extends StatefulWidget {
  /// The recommendation card. With no arguments it shows the sample.
  const OrvainAiRecommendation({
    super.key,
    this.app = 'stripe',
    this.source = 'Stripe',
    this.index = 1,
    this.total = 3,
    this.onPrev,
    this.onNext,
    this.title = 'Retry failed cards on payday',
    this.reason =
        'Twenty-three card payments failed in October. Retries that landed on the 1st or the 15th went through **3× as often** as the rest, right after people get paid.',
    this.value = 1840,
    this.unit = '£',
    this.valueCaption = 'a month back, estimated',
    this.chart = kOrvainAiRecommendationSampleChart,
    this.basis = const OrvainAiRecommendationBasis(
      text: 'From 412 failed payments since June',
      months: [3, 3, 2.6, 3, 2.8],
      pattern: '**3×** in each of the last 5 months',
    ),
    this.actionLabel = 'Turn on payday retries',
    this.ways = kOrvainAiRecommendationSampleWays,
    this.way,
    this.defaultWay,
    this.onWayChange,
    this.status = OrvainAiRecommendationStatus.open,
    this.receipt,
    this.outcome,
    this.answers = kOrvainAiRecommendationAnswers,
    this.notNowOpen,
    this.defaultNotNowOpen = false,
    this.defaultWaysOpen = false,
    this.onNotNowOpenChange,
    this.onAccept,
    this.onAnswer,
    this.onUndo,
    this.onOpen,
    this.error,
  });

  /// The app it is about, as an [OrvainAppTile] name.
  final String? app;

  /// The app's name.
  final String? source;

  /// With [total]: the stepper ("1 of 3").
  final int? index;

  /// The number of suggestions.
  final int? total;

  /// The previous suggestion.
  final VoidCallback? onPrev;

  /// The next suggestion.
  final VoidCallback? onNext;

  /// The action, named.
  final String title;

  /// One sentence of why; `**` marks the deciding fact.
  final String? reason;

  /// The estimate.
  final double value;

  /// Before the number, quieter ("£").
  final String? unit;

  /// Under the number.
  final String? valueCaption;

  /// The evidence.
  final OrvainAiRecommendationChart chart;

  /// Where it comes from.
  final OrvainAiRecommendationBasis? basis;

  /// The ink action's words.
  final String actionLabel;

  /// Other ways to do it. The first suggested one (or the first) is the
  /// card's own.
  final List<OrvainAiRecommendationWay>? ways;

  /// The picked way (controlled, with [onWayChange]).
  final String? way;

  /// The first picked way when not controlled.
  final String? defaultWay;

  /// Called when a way is picked. Passing it makes [way] controlled.
  final ValueChanged<String>? onWayChange;

  /// Open, busy, done or snoozed.
  final OrvainAiRecommendationStatus status;

  /// Done or snoozed: what the card folds to.
  final OrvainAiSuggestionReceipt? receipt;

  /// Done, later: one tick per item.
  final OrvainAiRecommendationOutcome? outcome;

  /// The Not now answers.
  final List<OrvainAiFeedbackReason> answers;

  /// Not now's answers are open (controlled). Null keeps its own state.
  final bool? notNowOpen;

  /// Their first state when not controlled.
  final bool defaultNotNowOpen;

  /// Other ways starts open.
  final bool defaultWaysOpen;

  /// Called when Not now opens or closes.
  final ValueChanged<bool>? onNotNowOpenChange;

  /// The ink action, with the picked way.
  final ValueChanged<String?>? onAccept;

  /// A Not now answer.
  final ValueChanged<String>? onAnswer;

  /// The receipt's Undo.
  final VoidCallback? onUndo;

  /// Done: Open in the app.
  final VoidCallback? onOpen;

  /// The action failed: an error alert above the buttons.
  final String? error;

  @override
  State<OrvainAiRecommendation> createState() => _OrvainAiRecommendationState();
}

class _OrvainAiRecommendationState extends State<OrvainAiRecommendation> {
  late String? _way = widget.defaultWay ?? _own?.key;
  late bool _notNow = widget.defaultNotNowOpen;
  late bool _waysOpen = widget.defaultWaysOpen;
  int? _active;

  OrvainAiRecommendationWay? get _own {
    final ways = widget.ways;
    if (ways == null || ways.isEmpty) return null;
    for (final w in ways) {
      if (w.suggested) return w;
    }
    return ways.first;
  }

  String? get _wayNow => widget.onWayChange != null ? widget.way : _way;
  bool get _notNowNow => widget.notNowOpen ?? _notNow;

  void _setWay(String key) {
    if (widget.onWayChange == null) setState(() => _way = key);
    widget.onWayChange?.call(key);
  }

  void _setNotNow(bool v) {
    if (widget.notNowOpen == null) setState(() => _notNow = v);
    widget.onNotNowOpenChange?.call(v);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final w = widget;
    OrvainAiRecommendationWay? picked;
    for (final x in w.ways ?? const <OrvainAiRecommendationWay>[]) {
      if (x.key == _wayNow) picked = x;
    }
    final isOwn = picked == null || picked.key == _own?.key;
    final title = isOwn ? w.title : picked.headline ?? w.title;
    final value = isOwn ? w.value : picked.value;
    final lit = isOwn ? w.chart.lit : picked.lit ?? picked.schedule;
    final action = isOwn ? w.actionLabel : picked.actionLabel ?? w.actionLabel;
    final answered = (w.status == OrvainAiRecommendationStatus.done ||
            w.status == OrvainAiRecommendationStatus.snoozed) &&
        w.receipt != null;
    final busy = w.status == OrvainAiRecommendationStatus.busy;
    final muted = theme.text.captionSm.copyWith(color: c.contentMuted);

    // header
    final stepper = w.index != null && w.total != null && w.total! > 1;
    final head = SizedBox(
      height: 32,
      child: Row(
        children: [
          OrvainAiStar(
            size: 24,
            state: busy
                ? OrvainAiStarState.thinking
                : answered && !w.receipt!.snoozed
                    ? OrvainAiStarState.done
                    : OrvainAiStarState.idle,
          ),
          const SizedBox(width: 8),
          Text('Suggestion',
              style:
                  theme.text.labelSmSemiBold.copyWith(color: c.contentPrimary)),
          if (w.app != null || w.source != null) ...[
            const SizedBox(width: 8),
            const OrvainAiDot(),
            const SizedBox(width: 8),
            if (w.app != null) OrvainAppTile(app: w.app!, size: 20),
            if (w.source != null) ...[
              const SizedBox(width: 6),
              Flexible(
                child: Text(w.source!,
                    maxLines: 1, overflow: TextOverflow.ellipsis, style: muted),
              ),
            ],
          ],
          const Spacer(),
          if (stepper) ...[
            _iconButton(OrvainAiGlyph.chevronLeft, 'Previous suggestion',
                w.onPrev == null || w.index! <= 1 ? null : w.onPrev),
            SizedBox(
              width: 40,
              child: Text('${w.index} of ${w.total}',
                  textAlign: TextAlign.center,
                  maxLines: 1,
                  style: muted.copyWith(
                      fontFeatures: const [FontFeature.tabularFigures()])),
            ),
            _iconButton(OrvainAiGlyph.chevronRight, 'Next suggestion',
                w.onNext == null || w.index! >= w.total! ? null : w.onNext),
          ],
          if (!answered)
            _iconButton(OrvainAiGlyph.close, 'Dismiss', () => _setNotNow(true)),
        ],
      ),
    );

    Widget body;
    if (answered) {
      body = _receipt(context);
    } else {
      final bold = theme.text.bodySm
          .copyWith(color: c.contentPrimary, fontWeight: FontWeight.w700);
      body = Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const SizedBox(height: 12),
          Text(title,
              style: theme.text.h5.copyWith(
                  fontSize: 20,
                  fontWeight: FontWeight.w700,
                  height: 28 / 20,
                  color: c.contentPrimary)),
          if (w.reason != null) ...[
            const SizedBox(height: 6),
            Text.rich(
              TextSpan(children: orvainAiBoldSpans(w.reason!, bold)),
              style: theme.text.bodySm.copyWith(color: c.contentSecondary),
            ),
          ],
          const SizedBox(height: 14),
          _evidence(context, value, lit),
          if (w.basis != null) ...[
            const SizedBox(height: 10),
            _basis(context, w.basis!),
          ],
          if (w.error != null) ...[
            const SizedBox(height: 12),
            OrvainAlert(title: w.error!, intent: OrvainAlertIntent.error),
          ],
          if (_waysOpen && w.ways != null) _waysList(context),
          const SizedBox(height: 14),
          _foot(context, action, busy),
          if (_notNowNow) ...[
            const SizedBox(height: 10),
            OrvainAiFeedback(
              rating: OrvainAiFeedbackRating.good,
              question: 'What should I do with it?',
              reasons: w.answers,
              privacy: 'Your answer shapes what this workspace is shown next.',
              onSubmit: (v) => w.onAnswer?.call(v.reason),
              onClose: () => _setNotNow(false),
            ),
          ],
        ],
      );
    }

    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 768;
      return Container(
        width: double.infinity,
        constraints: const BoxConstraints(maxWidth: 520),
        padding: EdgeInsets.symmetric(
            horizontal: narrow ? 14 : 16, vertical: narrow ? 12 : 14),
        decoration: BoxDecoration(
          color: c.surfaceDefault,
          borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
          border: Border.all(color: c.borderSubtle),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [head, body],
        ),
      );
    });
  }

  Widget _iconButton(
          OrvainAiGlyph glyph, String label, VoidCallback? onPressed) =>
      OrvainButton.icon(
        icon: OrvainAiGlyphIcon(glyph),
        semanticLabel: label,
        onPressed: onPressed,
        variant: OrvainButtonVariant.quiet,
        size: OrvainButtonSize.xxs,
        pill: true,
      );

  Widget _evidence(BuildContext context, double value, List<int> lit) {
    final theme = context.orvain;
    final c = theme.colors;
    final w = widget;
    final n = w.chart.data.length;
    final caption = theme.text.captionSm.copyWith(color: c.contentSecondary);
    final number = Text.rich(
      TextSpan(children: [
        if (w.unit != null)
          TextSpan(
              text: w.unit,
              style: TextStyle(
                  color: c.contentMuted, fontWeight: FontWeight.w300)),
        TextSpan(text: _thousands(value)),
      ]),
      maxLines: 1,
      style: theme.text.h3.copyWith(
        fontSize: 32,
        fontWeight: FontWeight.w400,
        height: 1,
        color: c.contentPrimary,
        fontFeatures: const [FontFeature.tabularFigures()],
      ),
    );
    final chart = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(
          height: 64,
          child: _Bars(
            data: w.chart.data,
            lit: lit,
            on: c.contentPrimary,
            off: c.borderMutedStrong,
            onActive: (i) => setState(() => _active = i),
          ),
        ),
        if (w.chart.ticks.isNotEmpty)
          SizedBox(
            height: 20,
            child: LayoutBuilder(builder: (context, box) {
              return Stack(
                clipBehavior: Clip.none,
                children: [
                  for (final t in w.chart.ticks)
                    t.at >= n - 1
                        ? PositionedDirectional(
                            end: 0,
                            top: 4,
                            child: Text(t.label, style: caption))
                        : PositionedDirectional(
                            start: box.maxWidth * t.at / n,
                            top: 4,
                            child: Text(t.label, style: caption)),
                ],
              );
            }),
          ),
      ],
    );
    final read = _active != null &&
            w.chart.reads != null &&
            _active! < w.chart.reads!.length
        ? w.chart.reads![_active!]
        : w.chart.caption;
    final captionLine = Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.only(top: 8),
      decoration:
          BoxDecoration(border: Border(top: BorderSide(color: c.borderSubtle))),
      child: Semantics(
        liveRegion: true,
        child: Text.rich(
          TextSpan(
            children: orvainAiBoldSpans(
              read,
              TextStyle(color: c.contentPrimary, fontWeight: FontWeight.w500),
            ),
          ),
          style: caption,
        ),
      ),
    );
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 440;
      final figure = narrow
          ? Padding(
              padding: const EdgeInsets.only(bottom: 12),
              child: Wrap(
                spacing: 10,
                crossAxisAlignment: WrapCrossAlignment.end,
                children: [
                  number,
                  if (w.valueCaption != null)
                    Text(w.valueCaption!, style: caption),
                ],
              ),
            )
          : ConstrainedBox(
              constraints: const BoxConstraints(minWidth: 64, maxWidth: 140),
              child: Padding(
                padding: const EdgeInsets.only(bottom: 20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    number,
                    if (w.valueCaption != null) ...[
                      const SizedBox(height: 6),
                      SizedBox(
                          width: 120,
                          child: Text(w.valueCaption!, style: caption)),
                    ],
                  ],
                ),
              ),
            );
      return Container(
        padding: narrow
            ? const EdgeInsets.fromLTRB(14, 12, 12, 10)
            : const EdgeInsets.fromLTRB(16, 14, 14, 10),
        decoration: BoxDecoration(
          color: c.surfaceSofter,
          borderRadius: BorderRadius.circular(OrvainRadius.lg),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            if (narrow) ...[
              figure,
              Padding(padding: const EdgeInsets.only(top: 6), child: chart),
            ] else
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  figure,
                  const SizedBox(width: 20),
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: chart,
                    ),
                  ),
                ],
              ),
            captionLine,
          ],
        ),
      );
    });
  }

  Widget _basis(BuildContext context, OrvainAiRecommendationBasis b) {
    final theme = context.orvain;
    final c = theme.colors;
    final style = theme.text.captionSm.copyWith(color: c.contentMuted);
    return Padding(
      padding: const EdgeInsetsDirectional.only(start: 2),
      child: Wrap(
        spacing: 8,
        runSpacing: 6,
        crossAxisAlignment: WrapCrossAlignment.center,
        children: [
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (widget.app != null) ...[
                OrvainAppTile(app: widget.app!, size: 16),
                const SizedBox(width: 8),
              ],
              Flexible(child: Text(b.text, style: style)),
            ],
          ),
          if (b.months != null || b.pattern != null)
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                const OrvainAiDot(),
                if (b.months != null) ...[
                  const SizedBox(width: 8),
                  ExcludeSemantics(
                    child: SizedBox(
                      width: b.months!.length * 6.0,
                      height: 12,
                      child: _Bars(
                        data: b.months!,
                        lit: const [],
                        on: c.contentSecondary,
                        off: c.contentSecondary,
                        gapRatio: 0.3,
                      ),
                    ),
                  ),
                ],
                if (b.pattern != null) ...[
                  const SizedBox(width: 8),
                  Flexible(
                    child: Text.rich(
                      TextSpan(
                        children: orvainAiBoldSpans(
                          b.pattern!,
                          TextStyle(
                              color: c.contentSecondary,
                              fontWeight: FontWeight.w500),
                        ),
                      ),
                      style: style,
                    ),
                  ),
                ],
              ],
            ),
        ],
      ),
    );
  }

  Widget _waysList(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final w = widget;
    final n = w.chart.data.length;
    return Container(
      margin: const EdgeInsets.only(top: 12),
      padding: const EdgeInsets.all(4),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.lgPlus),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (final way in w.ways!)
            GestureDetector(
              behavior: HitTestBehavior.opaque,
              onTap: () => _setWay(way.key),
              child: Container(
                margin: const EdgeInsets.only(bottom: 2),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: way.key == _wayNow
                      ? c.surfaceLight
                      : const Color(0x00000000),
                  borderRadius: BorderRadius.circular(OrvainRadius.mdPlus),
                ),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    OrvainRadio<String>(
                      value: way.key,
                      groupValue: _wayNow,
                      onChanged: _setWay,
                      semanticLabel: way.title,
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Wrap(
                            spacing: 6,
                            runSpacing: 4,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            children: [
                              Text(way.title,
                                  style: theme.text.labelMdMedium
                                      .copyWith(color: c.contentPrimary)),
                              if (way.suggested)
                                const OrvainBadge(
                                  label: 'Suggested',
                                  intent: OrvainBadgeIntent.neutral,
                                  size: OrvainBadgeSize.xs,
                                ),
                            ],
                          ),
                          if (way.detail != null)
                            Text(way.detail!,
                                style: theme.text.captionSm
                                    .copyWith(color: c.contentMuted)),
                          const SizedBox(height: 8),
                          ExcludeSemantics(
                            child: ConstrainedBox(
                              constraints: const BoxConstraints(maxWidth: 280),
                              child: SizedBox(
                                height: 10,
                                child: _Bars(
                                  data: [
                                    for (var i = 0; i < n; i++)
                                      way.schedule.contains(i) ? 1 : 0.4
                                  ],
                                  lit: way.schedule,
                                  on: way.key == _wayNow
                                      ? c.contentPrimary
                                      : c.contentSecondary,
                                  off: c.borderMutedStrong,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Text('${w.unit ?? ''}${_thousands(way.value)}',
                            style: theme.text.labelMdMedium.copyWith(
                              color: c.contentPrimary,
                              fontFeatures: const [
                                FontFeature.tabularFigures()
                              ],
                            )),
                        if (way.valueLabel != null)
                          Text(way.valueLabel!,
                              style: theme.text.captionSm
                                  .copyWith(color: c.contentMuted)),
                      ],
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _foot(BuildContext context, String action, bool busy) {
    final c = context.orvain.colors;
    final w = widget;
    final notNow = OrvainButton(
      label: 'Not now',
      onPressed: () => _setNotNow(!_notNowNow),
      variant:
          _notNowNow ? OrvainButtonVariant.soft : OrvainButtonVariant.tertiary,
      intent: OrvainButtonIntent.neutral,
      size: OrvainButtonSize.sm,
      pill: true,
    );
    final other = w.ways != null && w.ways!.length > 1
        ? OrvainButton(
            label: 'Other ways',
            onPressed: () => setState(() => _waysOpen = !_waysOpen),
            variant: OrvainButtonVariant.tertiary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            trailing: AnimatedRotation(
              turns: _waysOpen ? 0.5 : 0,
              duration: OrvainMotion.durationSlower,
              child: const OrvainAiGlyphIcon(OrvainAiGlyph.chevronDown),
            ),
          )
        : null;
    final go = busy
        ? Container(
            height: 40,
            padding: const EdgeInsets.symmetric(horizontal: 20),
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: c.surfaceSubtle,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
            ),
            child: OrvainAiShimmerText(action,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: context.orvain.text.labelMdMedium
                    .copyWith(color: c.contentMuted)),
          )
        : OrvainButton(
            label: action,
            onPressed: () => w.onAccept?.call(_wayNow),
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
          );
    return Container(
      padding: const EdgeInsets.only(top: 12),
      decoration:
          BoxDecoration(border: Border(top: BorderSide(color: c.borderSubtle))),
      child: LayoutBuilder(builder: (context, box) {
        if (box.maxWidth < 440) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              go,
              const SizedBox(height: 4),
              Wrap(spacing: 6, children: [notNow, if (other != null) other]),
            ],
          );
        }
        return Wrap(
          alignment: WrapAlignment.spaceBetween,
          crossAxisAlignment: WrapCrossAlignment.center,
          spacing: 6,
          runSpacing: 8,
          children: [
            Wrap(spacing: 6, children: [notNow, if (other != null) other]),
            go,
          ],
        );
      }),
    );
  }

  Widget _receipt(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final w = widget;
    final r = w.receipt!;
    final muted = theme.text.captionSm.copyWith(color: c.contentMuted);
    return Padding(
      padding: const EdgeInsetsDirectional.fromSTEB(2, 14, 0, 2),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          w.app != null
              ? OrvainAppTile(app: w.app!, size: 32)
              : const OrvainAiStar(size: 32),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (r.kicker != null)
                  Text(r.kicker!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: muted),
                const SizedBox(height: 2),
                Wrap(
                  spacing: 8,
                  runSpacing: 4,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        r.snoozed
                            ? OrvainAiGlyphIcon(OrvainAiGlyph.minus,
                                size: 18, color: c.contentMuted)
                            : OrvainGlyphIcon(OrvainGlyph.success,
                                size: 18, color: c.successContentDefault),
                        const SizedBox(width: 6),
                        Flexible(
                          child: Text(r.title,
                              style: theme.text.labelMdMedium
                                  .copyWith(color: c.contentPrimary)),
                        ),
                      ],
                    ),
                    if (r.tag != null)
                      OrvainBadge(
                          label: r.tag!,
                          intent: OrvainBadgeIntent.neutral,
                          size: OrvainBadgeSize.xs),
                  ],
                ),
                if (r.detail != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 2),
                    child: Text(r.detail!, style: muted),
                  ),
                if (w.outcome != null) ...[
                  const SizedBox(height: 8),
                  Semantics(
                    label: '${w.outcome!.done} of ${w.outcome!.total}',
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 260),
                      child: Row(
                        children: [
                          for (var i = 0; i < w.outcome!.total; i++)
                            Expanded(
                              child: Container(
                                height: 6,
                                margin:
                                    const EdgeInsets.symmetric(horizontal: 1),
                                decoration: BoxDecoration(
                                  color: i < w.outcome!.done
                                      ? c.successSurfaceSolid
                                      : c.borderMutedStrong,
                                  borderRadius:
                                      BorderRadius.circular(OrvainRadius.full),
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 8),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: [
                    if (w.onUndo != null) _secondary('Undo', w.onUndo!),
                    if (w.status == OrvainAiRecommendationStatus.done &&
                        w.onOpen != null)
                      _secondary('Open', w.onOpen!),
                    if (w.status == OrvainAiRecommendationStatus.snoozed &&
                        w.onNext != null)
                      _secondary('Next', w.onNext!),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _secondary(String label, VoidCallback onPressed) => OrvainButton(
        label: label,
        onPressed: onPressed,
        variant: OrvainButtonVariant.secondary,
        intent: OrvainButtonIntent.neutral,
        size: OrvainButtonSize.xs,
        pill: true,
      );
}

/// Bars, the lit ones in [on]; reports the bar under the pointer.
class _Bars extends StatelessWidget {
  const _Bars({
    required this.data,
    required this.lit,
    required this.on,
    required this.off,
    this.onActive,
    this.gapRatio = 0.4,
  });

  final List<double> data;
  final List<int> lit;
  final Color on, off;
  final ValueChanged<int?>? onActive;
  final double gapRatio;

  @override
  Widget build(BuildContext context) {
    final paint = CustomPaint(
      size: Size.infinite,
      painter: _BarsPainter(data, lit, on, off, gapRatio),
    );
    if (onActive == null) return paint;
    return LayoutBuilder(builder: (context, box) {
      int? indexAt(Offset p) {
        if (data.isEmpty || box.maxWidth <= 0) return null;
        final i = (p.dx / box.maxWidth * data.length).floor();
        return i.clamp(0, data.length - 1);
      }

      return MouseRegion(
        cursor: SystemMouseCursors.precise,
        onHover: (e) => onActive!(indexAt(e.localPosition)),
        onExit: (_) => onActive!(null),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapDown: (d) => onActive!(indexAt(d.localPosition)),
          onHorizontalDragUpdate: (d) => onActive!(indexAt(d.localPosition)),
          onHorizontalDragEnd: (_) => onActive!(null),
          child: paint,
        ),
      );
    });
  }
}

class _BarsPainter extends CustomPainter {
  _BarsPainter(this.data, this.lit, this.on, this.off, this.gapRatio);

  final List<double> data;
  final List<int> lit;
  final Color on, off;
  final double gapRatio;

  @override
  void paint(Canvas canvas, Size size) {
    if (data.isEmpty) return;
    final top = data.reduce(math.max);
    if (top <= 0) return;
    final slot = size.width / data.length;
    final barW = math.max(1.0, slot * (1 - gapRatio));
    for (var i = 0; i < data.length; i++) {
      final h = math.max(2.0, size.height * data[i] / top);
      final x = i * slot + (slot - barW) / 2;
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(x, size.height - h, barW, h),
          Radius.circular(math.min(3, barW / 2)),
        ),
        Paint()..color = lit.contains(i) ? on : off,
      );
    }
  }

  @override
  bool shouldRepaint(_BarsPainter old) =>
      old.data != data ||
      old.lit != lit ||
      old.on != on ||
      old.off != off ||
      old.gapRatio != gapRatio;
}
