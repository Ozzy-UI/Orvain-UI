import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'ai_block_parts.dart';

/// Where an [OrvainAiToolCalls] turn is.
enum OrvainAiToolCallsStatus {
  /// Calls are running; the header works.
  working,

  /// A call asks you first.
  waiting,

  /// A call stopped.
  failed,

  /// The answer streams in.
  writing,

  /// Finished.
  done,
}

/// The actions under a finished answer.
enum OrvainAiMessageAction {
  /// Copy the answer.
  copy,

  /// Answer again.
  retry,

  /// Thumb up.
  good,

  /// Thumb down.
  bad,
}

/// The coloured dot before a field's value.
enum OrvainAiToolCallDot {
  /// Green.
  ok,

  /// Blue.
  open,

  /// Amber.
  wait,

  /// Red.
  bad,
}

/// One field a call sent or got back.
@immutable
class OrvainAiToolCallField {
  /// A field.
  const OrvainAiToolCallField({
    required this.key,
    required this.label,
    required this.value,
    this.mono = false,
    this.aside,
    this.person,
    this.dot,
  });

  /// A unique key.
  final String key;

  /// Its name ("Amount").
  final String label;

  /// Its value ("$240.00").
  final String value;

  /// Shows the value in code type.
  final bool mono;

  /// A quieter note after the value.
  final String? aside;

  /// A person's name: their initials lead the value.
  final String? person;

  /// A status dot before the value.
  final OrvainAiToolCallDot? dot;
}

/// One try of a call, or a wait between tries.
@immutable
class OrvainAiToolCallTry {
  /// A try.
  const OrvainAiToolCallTry({
    required this.key,
    this.wait = false,
    this.status,
    this.code,
    this.codeLabel,
    this.time,
    this.seconds,
    this.remaining,
  });

  /// A unique key.
  final String key;

  /// A wait between tries rather than a try.
  final bool wait;

  /// Running while it is under way.
  final OrvainAiRunStatus? status;

  /// The answer's code (429, 200).
  final int? code;

  /// The code's words ("Too many requests").
  final String? codeLabel;

  /// How long it took.
  final String? time;

  /// A wait's length in seconds.
  final int? seconds;

  /// Seconds still to wait.
  final int? remaining;
}

/// How a call failed.
@immutable
class OrvainAiToolCallError {
  /// An error.
  const OrvainAiToolCallError(
      {required this.code,
      required this.label,
      required this.message,
      this.name});

  /// Its code ("429").
  final String code;

  /// Its words ("Too many requests").
  final String label;

  /// Its name in the API ("rate_limit").
  final String? name;

  /// What the API said.
  final String message;
}

/// What a call asks before it runs.
@immutable
class OrvainAiToolCallsApproval {
  /// An approval.
  const OrvainAiToolCallsApproval({required this.text, this.allowLabel});

  /// What it will do, in one sentence.
  final String text;

  /// The Allow button's words.
  final String? allowLabel;
}

/// What a failed call says.
@immutable
class OrvainAiToolCallsFailure {
  /// A failure.
  const OrvainAiToolCallsFailure({required this.text, this.skipLabel});

  /// What did and did not happen.
  final String text;

  /// The Skip button's words.
  final String? skipLabel;
}

/// One tool call in the list.
@immutable
class OrvainAiToolCallsCall {
  /// A call.
  const OrvainAiToolCallsCall({
    required this.key,
    required this.app,
    required this.appName,
    required this.title,
    this.method,
    this.receipt,
    this.receiptCode = false,
    this.status = OrvainAiRunStatus.pending,
    this.time,
    this.timeNote,
    this.asksFirst = false,
    this.sent = const [],
    this.sentCount,
    this.tries = const [],
    this.got = const [],
    this.gotFrom,
    this.error,
    this.approval,
    this.failure,
  });

  /// A unique key.
  final String key;

  /// The app it calls, as an [OrvainAppTile] name.
  final String app;

  /// The app's name ("Stripe").
  final String appName;

  /// What it does ("Refunded $240.00").
  final String title;

  /// The API method ("refunds.create").
  final String? method;

  /// A short receipt chip after the title ("#4821").
  final String? receipt;

  /// Shows the receipt in code type.
  final bool receiptCode;

  /// Where it is.
  final OrvainAiRunStatus status;

  /// How long it took ("0.4s").
  final String? time;

  /// Before the time ("2 tries").
  final String? timeNote;

  /// It moves money or posts: it asks first.
  final bool asksFirst;

  /// What it sent.
  final List<OrvainAiToolCallField> sent;

  /// How many sent fields are filled in so far.
  final int? sentCount;

  /// Its tries.
  final List<OrvainAiToolCallTry> tries;

  /// What it got back.
  final List<OrvainAiToolCallField> got;

  /// Which try the answer came from ("Try 2").
  final String? gotFrom;

  /// The error it hit.
  final OrvainAiToolCallError? error;

  /// While waiting: what it asks.
  final OrvainAiToolCallsApproval? approval;

  /// Once failed: what it says.
  final OrvainAiToolCallsFailure? failure;
}

/// What you asked.
@immutable
class OrvainAiToolCallsAsk {
  /// An ask.
  const OrvainAiToolCallsAsk({required this.text, this.name, this.initials});

  /// Your words.
  final String text;

  /// Your name; the avatar shows its initials.
  final String? name;

  /// Initials, when they differ from the name's.
  final String? initials;
}

/// The sample ask.
const OrvainAiToolCallsAsk kOrvainAiToolCallsSampleAsk = OrvainAiToolCallsAsk(
  text:
      'Cara Brook was charged twice for May. Refund the duplicate and let her know.',
  name: 'Noah Reed',
);

/// The sample calls, all done.
const List<OrvainAiToolCallsCall> kOrvainAiToolCallsSampleCalls = [
  OrvainAiToolCallsCall(
    key: 'read',
    app: 'zendesk',
    appName: 'Zendesk',
    method: 'tickets.show',
    title: 'Read ticket',
    receipt: '#4821',
    receiptCode: true,
    status: OrvainAiRunStatus.done,
    time: '0.4s',
    sent: [
      OrvainAiToolCallField(
          key: 'ticket', label: 'Ticket', value: '#4821', mono: true),
    ],
    got: [
      OrvainAiToolCallField(
          key: 'from',
          label: 'From',
          value: 'Cara Brook',
          person: 'Cara Brook'),
      OrvainAiToolCallField(
          key: 'subject', label: 'Subject', value: 'Charged twice for May'),
      OrvainAiToolCallField(
          key: 'status',
          label: 'Status',
          value: 'Open',
          dot: OrvainAiToolCallDot.open),
    ],
  ),
  OrvainAiToolCallsCall(
    key: 'find',
    app: 'stripe',
    appName: 'Stripe',
    method: 'charges.list',
    title: 'Found 2 charges',
    receipt: r'$240.00 × 2',
    status: OrvainAiRunStatus.done,
    time: '0.6s',
    sent: [
      OrvainAiToolCallField(
          key: 'customer',
          label: 'Customer',
          value: 'cus_Q8fT…a2Lx',
          mono: true),
      OrvainAiToolCallField(
          key: 'created', label: 'Created', value: 'May 1 – 31'),
    ],
    got: [
      OrvainAiToolCallField(
          key: 'charges', label: 'Charges', value: r'2 · $240.00 each'),
      OrvainAiToolCallField(
          key: 'dates', label: 'Dates', value: 'May 3 · 9:12 and 9:13'),
    ],
  ),
  OrvainAiToolCallsCall(
    key: 'refund',
    app: 'stripe',
    appName: 'Stripe',
    method: 'refunds.create',
    title: r'Refunded $240.00',
    receipt: 're_3QH7…2Lm',
    receiptCode: true,
    status: OrvainAiRunStatus.done,
    time: '1.6s',
    timeNote: '2 tries',
    asksFirst: true,
    sent: [
      OrvainAiToolCallField(
          key: 'charge',
          label: 'Charge',
          value: 'ch_3QH7…r8Kd',
          mono: true,
          aside: 'May 3 · 9:13'),
      OrvainAiToolCallField(key: 'amount', label: 'Amount', value: r'$240.00'),
      OrvainAiToolCallField(key: 'reason', label: 'Reason', value: 'Duplicate'),
      OrvainAiToolCallField(
          key: 'customer',
          label: 'Customer',
          value: 'Cara Brook',
          person: 'Cara Brook'),
      OrvainAiToolCallField(
          key: 'key',
          label: 'Key',
          value: 'rf_4821_may',
          mono: true,
          aside: 'Same on every try'),
    ],
    tries: [
      OrvainAiToolCallTry(
          key: 't1', code: 429, codeLabel: 'Too many requests', time: '0.3s'),
      OrvainAiToolCallTry(key: 'w1', wait: true, seconds: 2),
      OrvainAiToolCallTry(key: 't2', code: 200, codeLabel: 'OK', time: '0.9s'),
    ],
    got: [
      OrvainAiToolCallField(
          key: 'refund', label: 'Refund', value: 're_3QH7…2Lm', mono: true),
      OrvainAiToolCallField(
          key: 'status',
          label: 'Status',
          value: 'Succeeded',
          dot: OrvainAiToolCallDot.ok),
      OrvainAiToolCallField(
          key: 'arrives', label: 'Arrives', value: 'In 5–10 business days'),
      OrvainAiToolCallField(
          key: 'balance', label: 'Balance', value: r'−$240.00'),
    ],
    gotFrom: 'Try 2',
  ),
  OrvainAiToolCallsCall(
    key: 'reply',
    app: 'zendesk',
    appName: 'Zendesk',
    method: 'tickets.update',
    title: 'Replied on #4821',
    receipt: 'Public reply',
    status: OrvainAiRunStatus.done,
    time: '0.5s',
    sent: [
      OrvainAiToolCallField(
          key: 'ticket', label: 'Ticket', value: '#4821', mono: true),
      OrvainAiToolCallField(
          key: 'reply',
          label: 'Reply',
          value: 'Hi Cara, I refunded the duplicate May charge…'),
    ],
    got: [
      OrvainAiToolCallField(
          key: 'status',
          label: 'Status',
          value: 'Pending',
          dot: OrvainAiToolCallDot.wait),
      OrvainAiToolCallField(
          key: 'updated', label: 'Updated', value: 'Just now'),
    ],
  ),
];

/// The sample answer.
const String kOrvainAiToolCallsSampleAnswer =
    r'Done. I refunded the duplicate $240.00 charge from May 3 and replied to Cara on ticket #4821. Stripe was busy on the first try, so I waited two seconds and tried again with the same key: she is refunded once, and the money reaches her card in 5–10 business days.';

/// AiToolCalls: an agent's tool calls, worked in the open in one light card.
/// Your ask on the right; the header beside the AI star with a stack of the
/// apps it called; the calls on one rail (done calls are one line with a
/// receipt, the call at work opens into its well, a call that moves money
/// asks first, a failed call offers Try again or Skip); then the answer and
/// its actions.
class OrvainAiToolCalls extends StatefulWidget {
  /// The tool-calls turn. With no arguments it shows the finished sample.
  const OrvainAiToolCalls({
    super.key,
    this.ask = kOrvainAiToolCallsSampleAsk,
    this.status = OrvainAiToolCallsStatus.done,
    this.phase,
    this.seconds,
    this.calls = kOrvainAiToolCallsSampleCalls,
    this.openCall,
    this.defaultOpenCall,
    this.onOpenCallChange,
    this.callsOpen,
    this.defaultCallsOpen = true,
    this.onCallsOpenChange,
    this.answer = kOrvainAiToolCallsSampleAnswer,
    this.summary = '4 tools · 2.9s',
    this.onMessageAction,
    this.feedback,
    this.onFeedbackChange,
    this.onAllow,
    this.onDecline,
    this.onRetry,
    this.onSkip,
    this.feedbackPanel,
  });

  /// What you asked.
  final OrvainAiToolCallsAsk ask;

  /// Working, waiting, failed, writing or done.
  final OrvainAiToolCallsStatus status;

  /// The header's words while it works ("Preparing the refund").
  final String? phase;

  /// Seconds at work, after the phase.
  final int? seconds;

  /// The calls.
  final List<OrvainAiToolCallsCall> calls;

  /// The call whose well is open (controlled, with [onOpenCallChange]).
  final String? openCall;

  /// The first open call when not controlled. Default the one at work.
  final String? defaultOpenCall;

  /// Called when a call opens or closes. Passing it makes [openCall]
  /// controlled.
  final ValueChanged<String?>? onOpenCallChange;

  /// The list under the header (controlled). Null keeps its own state.
  final bool? callsOpen;

  /// The list's first state.
  final bool defaultCallsOpen;

  /// Called when the header toggles the list.
  final ValueChanged<bool>? onCallsOpenChange;

  /// The answer.
  final String? answer;

  /// Under the answer, quieter ("4 tools · 2.9s").
  final String? summary;

  /// Copy, retry, good or bad pressed.
  final ValueChanged<OrvainAiMessageAction>? onMessageAction;

  /// The pressed thumb.
  final OrvainAiFeedbackRating? feedback;

  /// Called when a thumb is pressed (null when it is pressed again).
  final ValueChanged<OrvainAiFeedbackRating?>? onFeedbackChange;

  /// Allow on the call that asks.
  final ValueChanged<String>? onAllow;

  /// Decline on the call that asks.
  final ValueChanged<String>? onDecline;

  /// Try again on a failed call.
  final ValueChanged<String>? onRetry;

  /// Skip on a failed call.
  final ValueChanged<String>? onSkip;

  /// Under the actions, e.g. an [OrvainAiFeedback]-style well.
  final Widget? feedbackPanel;

  @override
  State<OrvainAiToolCalls> createState() => _OrvainAiToolCallsState();
}

class _OrvainAiToolCallsState extends State<OrvainAiToolCalls> {
  late String? _picked = widget.defaultOpenCall;
  late bool _pickedSet = widget.defaultOpenCall != null;
  late bool _listOpen = widget.defaultCallsOpen;
  OrvainAiFeedbackRating? _feedback;

  String? get _atWork {
    for (final c in widget.calls) {
      if (c.status == OrvainAiRunStatus.running ||
          c.status == OrvainAiRunStatus.waiting ||
          c.status == OrvainAiRunStatus.failed) {
        return c.key;
      }
    }
    return null;
  }

  String? get _open => widget.onOpenCallChange != null
      ? widget.openCall
      : (_pickedSet ? _picked : _atWork);

  bool get _list => widget.callsOpen ?? _listOpen;

  OrvainAiFeedbackRating? get _rating =>
      widget.onFeedbackChange != null ? widget.feedback : _feedback;

  void _setOpen(String? key) {
    if (widget.onOpenCallChange == null) {
      setState(() {
        _picked = key;
        _pickedSet = true;
      });
    }
    widget.onOpenCallChange?.call(key);
  }

  void _toggleList() {
    final next = !_list;
    if (widget.callsOpen == null) setState(() => _listOpen = next);
    widget.onCallsOpenChange?.call(next);
  }

  void _thumb(OrvainAiFeedbackRating r) {
    final next = _rating == r ? null : r;
    if (widget.onFeedbackChange == null) setState(() => _feedback = next);
    widget.onFeedbackChange?.call(next);
    widget.onMessageAction?.call(r == OrvainAiFeedbackRating.good
        ? OrvainAiMessageAction.good
        : OrvainAiMessageAction.bad);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final w = widget;
    final working = w.status == OrvainAiToolCallsStatus.working ||
        w.status == OrvainAiToolCallsStatus.waiting ||
        w.status == OrvainAiToolCallsStatus.failed;
    final done =
        w.calls.where((x) => x.status == OrvainAiRunStatus.done).length;
    final label = (w.status != OrvainAiToolCallsStatus.done &&
                w.status != OrvainAiToolCallsStatus.writing
            ? w.phase
            : null) ??
        (done == 1 ? 'Used 1 tool' : 'Used $done tools');
    final started = [
      for (final x in w.calls)
        if (x.status != OrvainAiRunStatus.pending) x.app
    ];
    final canToggle = w.status != OrvainAiToolCallsStatus.working;

    final ask = Align(
      alignment: AlignmentDirectional.centerEnd,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Flexible(
            child: Semantics(
              label: 'You: ${w.ask.text}',
              excludeSemantics: true,
              child: Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                decoration: BoxDecoration(
                  color: c.surfaceMuted,
                  borderRadius: BorderRadius.circular(OrvainRadius.xl),
                ),
                child: Text(w.ask.text,
                    style: theme.text.bodySm.copyWith(color: c.contentPrimary)),
              ),
            ),
          ),
          const SizedBox(width: 10),
          OrvainAvatar(
              name: w.ask.name ?? 'You', initials: w.ask.initials, size: 32),
        ],
      ),
    );

    final headStyle = theme.text.bodyMd.copyWith(color: c.contentSecondary);
    final headInner = Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Flexible(
          child: w.status == OrvainAiToolCallsStatus.working
              ? OrvainAiShimmerText(label,
                  style: headStyle,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis)
              : Text(label,
                  style: headStyle,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis),
        ),
        if (w.status == OrvainAiToolCallsStatus.working &&
            w.seconds != null) ...[
          const SizedBox(width: 6),
          Text('${w.seconds}s',
              style: theme.text.captionSm.copyWith(color: c.contentMuted)),
        ],
        if (w.status == OrvainAiToolCallsStatus.waiting) ...[
          const SizedBox(width: 6),
          const OrvainBadge(
              label: 'Asks first',
              intent: OrvainBadgeIntent.warning,
              size: OrvainBadgeSize.xs),
        ],
        if (w.status == OrvainAiToolCallsStatus.failed) ...[
          const SizedBox(width: 6),
          const OrvainBadge(
              label: 'Failed',
              intent: OrvainBadgeIntent.error,
              size: OrvainBadgeSize.xs),
        ],
        if (started.isNotEmpty) ...[
          const SizedBox(width: 8),
          OrvainAppTileStack(apps: started, size: 20, overlap: -2),
        ],
        if (canToggle) ...[
          const SizedBox(width: 6),
          OrvainAiGlyphIcon(
            _list ? OrvainAiGlyph.chevronUp : OrvainAiGlyph.chevronDown,
            size: 16,
            color: c.contentPrimary,
          ),
        ],
      ],
    );
    final head = Row(
      children: [
        OrvainAiStar(
          size: 32,
          state: w.status == OrvainAiToolCallsStatus.working
              ? OrvainAiStarState.thinking
              : w.status == OrvainAiToolCallsStatus.writing
                  ? OrvainAiStarState.responding
                  : OrvainAiStarState.idle,
        ),
        const SizedBox(width: 12),
        Flexible(
          child: canToggle
              ? OrvainInteractive(
                  onPressed: _toggleList,
                  semanticLabel: label,
                  builder: (context, states) => OrvainFocusRing(
                    visible: states.contains(WidgetState.focused),
                    color: c.focusRing,
                    radius: 8,
                    child: Semantics(expanded: _list, child: headInner),
                  ),
                )
              : headInner,
        ),
      ],
    );

    final list = LayoutBuilder(builder: (context, box) {
      final indent = box.maxWidth < 440 ? 0.0 : 32.0;
      return Padding(
        padding: EdgeInsetsDirectional.only(start: indent, top: 8),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            for (var i = 0; i < w.calls.length; i++)
              _CallRow(
                call: w.calls[i],
                last: i == w.calls.length - 1,
                open: _open == w.calls[i].key,
                onToggle: w.calls[i].status == OrvainAiRunStatus.done ||
                        w.calls[i].status == OrvainAiRunStatus.failed
                    ? () => _setOpen(
                        _open == w.calls[i].key ? null : w.calls[i].key)
                    : null,
                panel: _panelOf(context, w.calls[i]),
              ),
          ],
        ),
      );
    });

    final answer = w.answer;
    final foot = Row(
      children: [
        _action(OrvainAiGlyph.copy, 'Copy', () {
          w.onMessageAction?.call(OrvainAiMessageAction.copy);
        }),
        _action(OrvainAiGlyph.retry, 'Answer again', () {
          w.onMessageAction?.call(OrvainAiMessageAction.retry);
        }),
        _action(OrvainAiGlyph.thumbUp, 'Good answer',
            () => _thumb(OrvainAiFeedbackRating.good),
            on: _rating == OrvainAiFeedbackRating.good),
        _action(OrvainAiGlyph.thumbDown, 'Bad answer',
            () => _thumb(OrvainAiFeedbackRating.bad),
            on: _rating == OrvainAiFeedbackRating.bad),
        const Spacer(),
        if (w.summary != null)
          Flexible(
            flex: 3,
            child: Text(
              w.summary!,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.end,
              style: theme.text.captionSm.copyWith(
                color: c.contentMuted,
                fontFeatures: const [FontFeature.tabularFigures()],
              ),
            ),
          ),
      ],
    );

    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 768;
      return Container(
        width: double.infinity,
        constraints: const BoxConstraints(maxWidth: 600),
        padding:
            EdgeInsets.symmetric(horizontal: narrow ? 16 : 20, vertical: 16),
        decoration: BoxDecoration(
          color: c.surfaceDefault,
          borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
          border: Border.all(color: c.borderSubtle),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            ask,
            const SizedBox(height: 12),
            head,
            OrvainAiFold(open: _list || working, child: list),
            if (answer != null && answer.isNotEmpty) ...[
              const SizedBox(height: 8),
              Semantics(
                label: 'Answer',
                child: Text(answer,
                    style: theme.text.bodyMd.copyWith(color: c.contentPrimary)),
              ),
            ],
            if (w.status == OrvainAiToolCallsStatus.done) ...[
              const SizedBox(height: 12),
              foot,
              if (w.feedbackPanel != null) ...[
                const SizedBox(height: 8),
                w.feedbackPanel!,
              ],
            ],
          ],
        ),
      );
    });
  }

  Widget _action(OrvainAiGlyph glyph, String label, VoidCallback onPressed,
      {bool on = false}) {
    return Padding(
      padding: const EdgeInsetsDirectional.only(end: 2),
      child: OrvainButton.icon(
        icon: OrvainAiGlyphIcon(glyph),
        semanticLabel: label,
        onPressed: onPressed,
        variant: on ? OrvainButtonVariant.soft : OrvainButtonVariant.quiet,
        size: OrvainButtonSize.xxs,
        pill: true,
      ),
    );
  }

  Widget? _panelOf(BuildContext context, OrvainAiToolCallsCall call) {
    final w = widget;
    final theme = context.orvain;
    final c = theme.colors;
    if (call.status == OrvainAiRunStatus.waiting && call.approval != null) {
      return _Panel(
        text: call.approval!.text,
        tone: c.warningSurfaceSubtle,
        actions: [
          OrvainButton(
            label: 'Decline',
            onPressed:
                w.onDecline == null ? null : () => w.onDecline!(call.key),
            variant: OrvainButtonVariant.secondary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.xs,
            pill: true,
            trailing:
                const OrvainKbdKey(label: 'Esc', size: OrvainKbdKeySize.xs),
          ),
          OrvainButton(
            label: call.approval!.allowLabel ?? 'Allow',
            onPressed: w.onAllow == null ? null : () => w.onAllow!(call.key),
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.xs,
            pill: true,
            trailing: const OrvainAiGlyphIcon(OrvainAiGlyph.enter),
          ),
        ],
      );
    }
    if (call.status == OrvainAiRunStatus.failed && call.failure != null) {
      return _Panel(
        text: call.failure!.text,
        tone: c.errorSurfaceSubtle,
        actions: [
          if (w.onRetry != null)
            OrvainButton(
              label: 'Try again',
              onPressed: () => w.onRetry!(call.key),
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.xs,
              pill: true,
              leading: const OrvainAiGlyphIcon(OrvainAiGlyph.retry),
            ),
          if (w.onSkip != null)
            OrvainButton(
              label: call.failure!.skipLabel ?? 'Skip',
              onPressed: () => w.onSkip!(call.key),
              variant: OrvainButtonVariant.secondary,
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.xs,
              pill: true,
            ),
        ],
      );
    }
    return null;
  }
}

class _Panel extends StatelessWidget {
  const _Panel({required this.text, required this.tone, required this.actions});

  final String text;
  final Color tone;
  final List<Widget> actions;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: tone,
        borderRadius: BorderRadius.circular(OrvainRadius.lg),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(text,
              style: theme.text.bodySm
                  .copyWith(color: theme.colors.contentPrimary)),
          if (actions.isNotEmpty) ...[
            const SizedBox(height: 10),
            Wrap(spacing: 6, runSpacing: 6, children: actions),
          ],
        ],
      ),
    );
  }
}

class _CallRow extends StatelessWidget {
  const _CallRow({
    required this.call,
    required this.last,
    required this.open,
    required this.onToggle,
    required this.panel,
  });

  final OrvainAiToolCallsCall call;
  final bool last;
  final bool open;
  final VoidCallback? onToggle;
  final Widget? panel;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final running = call.status == OrvainAiRunStatus.running;
    final titleStyle = theme.text.bodyMd.copyWith(
      color: call.status == OrvainAiRunStatus.pending
          ? c.contentMuted
          : c.contentPrimary,
    );
    final meta = theme.text.captionSm.copyWith(
      color: c.contentMuted,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
    final line = Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Expanded(
          child: Wrap(
            spacing: 8,
            runSpacing: 4,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              running
                  ? OrvainAiShimmerText(call.title, style: titleStyle)
                  : Text(call.title, style: titleStyle),
              if (call.receipt != null)
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  decoration: BoxDecoration(
                    color: c.surfaceMuted,
                    borderRadius: BorderRadius.circular(OrvainRadius.md),
                  ),
                  child: Text(
                    call.receipt!,
                    style: theme.text.captionMd.copyWith(
                      color: c.contentPrimary,
                      fontFamily: call.receiptCode ? OrvainFonts.mono : null,
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                ),
              if (call.asksFirst && call.status == OrvainAiRunStatus.pending)
                const OrvainBadge(
                    label: 'Asks first',
                    intent: OrvainBadgeIntent.warning,
                    size: OrvainBadgeSize.xs),
            ],
          ),
        ),
        if (call.timeNote != null) ...[
          const SizedBox(width: 8),
          Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(call.timeNote!, style: meta),
          ),
        ],
        if (call.time != null) ...[
          const SizedBox(width: 12),
          Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(call.time!, style: meta),
          ),
        ],
      ],
    );
    Widget top = line;
    if (onToggle != null) {
      top = OrvainInteractive(
        onPressed: onToggle,
        semanticLabel: '${call.appName}: ${call.title}',
        builder: (context, states) => OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 6,
          child: Semantics(expanded: open, child: line),
        ),
      );
    }
    final showWell = open || running;
    return OrvainAiRailRow(
      lead: OrvainAiTileWithStatus(
        tile: OrvainAppTile(app: call.app, size: 28),
        status: call.status,
      ),
      leadWidth: 28,
      last: last,
      gap: 12,
      lineGap: 6,
      bottomPadding: 14,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          top,
          OrvainAiFold(open: showWell, child: _Well(call: call)),
          if (panel != null) panel!,
        ],
      ),
    );
  }
}

class _Well extends StatelessWidget {
  const _Well({required this.call});

  final OrvainAiToolCallsCall call;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final head = theme.text.overlineSm.copyWith(color: c.contentMuted);
    final sent = call.sentCount == null
        ? call.sent
        : call.sent.take(call.sentCount!).toList();
    final sections = <Widget>[
      if (call.method != null)
        Text('${call.appName} · ${call.method}',
            style: theme.text.captionSm
                .copyWith(color: c.contentMuted, fontFamily: OrvainFonts.mono)),
      if (sent.isNotEmpty) ...[
        Text('SENT', style: head),
        for (final f in sent) _FieldRow(field: f),
      ],
      if (call.tries.isNotEmpty) ...[
        Text('TRIES', style: head),
        for (final t in call.tries) _TryRow(item: t),
      ],
      if (call.error != null)
        Container(
          padding: const EdgeInsets.all(8),
          decoration: BoxDecoration(
            color: c.errorSurfaceSubtle,
            borderRadius: BorderRadius.circular(OrvainRadius.md),
          ),
          child: Text(
            '${call.error!.code} ${call.error!.label}'
            '${call.error!.name != null ? ' · ${call.error!.name}' : ''}\n'
            '${call.error!.message}',
            style: theme.text.captionSm.copyWith(color: c.errorContentDefault),
          ),
        ),
      if (call.got.isNotEmpty) ...[
        Text(call.gotFrom != null ? 'GOT BACK · ${call.gotFrom}' : 'GOT BACK',
            style: head),
        for (final f in call.got) _FieldRow(field: f),
      ],
    ];
    if (sections.isEmpty) return const SizedBox(width: double.infinity);
    return Container(
      margin: const EdgeInsets.only(top: 8),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.lg),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          for (var i = 0; i < sections.length; i++) ...[
            if (i > 0) const SizedBox(height: 6),
            sections[i],
          ],
        ],
      ),
    );
  }
}

class _FieldRow extends StatelessWidget {
  const _FieldRow({required this.field});

  final OrvainAiToolCallField field;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final dot = switch (field.dot) {
      OrvainAiToolCallDot.ok => c.successSurfaceSolid,
      OrvainAiToolCallDot.open => c.brandSurfaceBase,
      OrvainAiToolCallDot.wait => c.warningSurfaceBase,
      OrvainAiToolCallDot.bad => c.errorSurfaceSolid,
      null => null,
    };
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SizedBox(
          width: 80,
          child: Text(field.label,
              style: theme.text.captionSm.copyWith(color: c.contentMuted)),
        ),
        Expanded(
          child: Wrap(
            spacing: 6,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              if (dot != null)
                Container(
                  width: 6,
                  height: 6,
                  decoration: BoxDecoration(shape: BoxShape.circle, color: dot),
                ),
              if (field.person != null)
                OrvainAvatar(name: field.person, size: 16),
              Text(
                field.value,
                style: theme.text.captionSm.copyWith(
                  color: c.contentPrimary,
                  fontFamily: field.mono ? OrvainFonts.mono : null,
                ),
              ),
              if (field.aside != null)
                Text(field.aside!,
                    style:
                        theme.text.captionSm.copyWith(color: c.contentMuted)),
            ],
          ),
        ),
      ],
    );
  }
}

class _TryRow extends StatelessWidget {
  const _TryRow({required this.item});

  final OrvainAiToolCallTry item;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final style = theme.text.captionSm.copyWith(color: c.contentSecondary);
    final running = item.status == OrvainAiRunStatus.running;
    String text;
    if (item.wait) {
      text = running && item.remaining != null
          ? 'Waiting ${item.remaining}s'
          : 'Waited ${item.seconds ?? 0}s';
    } else if (running) {
      text = 'Calling…';
    } else {
      text = [
        if (item.code != null) '${item.code}',
        if (item.codeLabel != null) item.codeLabel!,
        if (item.time != null) item.time!,
      ].join(' · ');
    }
    final bad = item.code != null && item.code! >= 400;
    return Row(
      children: [
        _icon(bad, running, c),
        const SizedBox(width: 6),
        Expanded(
          child: running
              ? OrvainAiShimmerText(text, style: style)
              : Text(text,
                  style: bad
                      ? style.copyWith(color: c.errorContentDefault)
                      : style),
        ),
      ],
    );
  }

  Widget _icon(bool bad, bool running, OrvainColors c) {
    if (running) return OrvainSpinner(size: 12, color: c.contentMuted);
    return OrvainAiGlyphIcon(
      item.wait
          ? OrvainAiGlyph.clock
          : bad
              ? OrvainAiGlyph.closeCircle
              : OrvainAiGlyph.checkCircle,
      size: 14,
      color: bad ? c.errorContentDefault : c.contentMuted,
    );
  }
}
