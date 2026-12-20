import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'ai_block_parts.dart';

/// Which thumb was pressed on an answer.
enum OrvainAiFeedbackRating {
  /// Thumb up: "What worked?" One press sends.
  good,

  /// Thumb down: "What went wrong?" A reason, a note, then Send.
  bad,
}

/// Where an [OrvainAiFeedback] is.
enum OrvainAiFeedbackStatus {
  /// The question and its reasons.
  open,

  /// Send is working.
  sending,

  /// Folded to its receipt.
  sent,
}

/// A reason pill.
@immutable
class OrvainAiFeedbackReason {
  /// A reason.
  const OrvainAiFeedbackReason({
    required this.key,
    required this.label,
    this.glyph,
    this.prompt,
  });

  /// A unique key.
  final String key;

  /// The pill's words.
  final String label;

  /// A quiet glyph at the start; a check takes its place once picked.
  final OrvainAiGlyph? glyph;

  /// The note's placeholder once this reason is picked.
  final String? prompt;
}

/// What Send hands over.
@immutable
class OrvainAiFeedbackValue {
  /// A feedback value.
  const OrvainAiFeedbackValue({
    required this.rating,
    required this.reason,
    required this.note,
    this.quote,
  });

  /// The thumb.
  final OrvainAiFeedbackRating rating;

  /// The picked reason's key.
  final String reason;

  /// The note (empty for Good).
  final String note;

  /// The passage marked as wrong.
  final String? quote;
}

/// The three reasons for a Good answer.
const List<OrvainAiFeedbackReason> kOrvainAiFeedbackGoodReasons = [
  OrvainAiFeedbackReason(
      key: 'steps', label: 'Clear steps', glyph: OrvainAiGlyph.listBullet),
  OrvainAiFeedbackReason(
      key: 'sources', label: 'Right sources', glyph: OrvainAiGlyph.link),
  OrvainAiFeedbackReason(
      key: 'time', label: 'Saved me time', glyph: OrvainAiGlyph.clock),
];

/// The six reasons for a Bad answer.
const List<OrvainAiFeedbackReason> kOrvainAiFeedbackBadReasons = [
  OrvainAiFeedbackReason(
    key: 'inaccurate',
    label: 'Not accurate',
    glyph: OrvainAiGlyph.closeCircle,
    prompt: 'What is wrong in it?',
  ),
  OrvainAiFeedbackReason(
    key: 'outdated',
    label: 'Out of date',
    glyph: OrvainAiGlyph.clock,
    prompt: 'What has changed since?',
  ),
  OrvainAiFeedbackReason(
    key: 'source',
    label: 'Missing a source',
    glyph: OrvainAiGlyph.link,
    prompt: 'Which source should it use?',
  ),
  OrvainAiFeedbackReason(
    key: 'offTopic',
    label: 'Not what I asked',
    glyph: OrvainAiGlyph.target,
    prompt: 'What did you want to know?',
  ),
  OrvainAiFeedbackReason(
    key: 'long',
    label: 'Too long',
    glyph: OrvainAiGlyph.text,
    prompt: 'What could it leave out?',
  ),
  OrvainAiFeedbackReason(
    key: 'other',
    label: 'Something else',
    glyph: OrvainAiGlyph.more,
    prompt: 'Tell us a little more',
  ),
];

/// AiFeedback: the well under an answer once a thumb is pressed. One short
/// question with reason pills (a quiet glyph that turns into a check). Good
/// sends on one press. Bad opens a note once a reason is picked, with the
/// marked passage and a Send pill. Sent, it folds to a receipt with Undo.
///
/// ```dart
/// OrvainAiFeedback(
///   rating: OrvainAiFeedbackRating.bad,
///   onSubmit: (v) => send(v),
///   onClose: close,
/// )
/// ```
class OrvainAiFeedback extends StatefulWidget {
  /// The feedback well. With no arguments it shows the Bad question.
  const OrvainAiFeedback({
    super.key,
    this.rating = OrvainAiFeedbackRating.bad,
    this.status = OrvainAiFeedbackStatus.open,
    this.reasons,
    this.question,
    this.value,
    this.defaultValue,
    this.onValueChange,
    this.note,
    this.onNoteChange,
    this.quote,
    this.onQuoteRemove,
    this.markable = false,
    this.privacy = 'The team sees this answer and your note.',
    this.onSubmit,
    this.onClose,
    this.error,
    this.receipt = 'Thanks, the team will see it',
    this.receiptMeta,
    this.onUndo,
    this.action,
  });

  /// The thumb that was pressed.
  final OrvainAiFeedbackRating rating;

  /// Open, sending or sent.
  final OrvainAiFeedbackStatus status;

  /// The pills. Defaults to three for Good, six for Bad.
  final List<OrvainAiFeedbackReason>? reasons;

  /// The question. Defaults per rating.
  final String? question;

  /// The picked reason (controlled). Use with [onValueChange].
  final String? value;

  /// The first picked reason when [value] is not controlled.
  final String? defaultValue;

  /// Called when a reason is picked or unpicked.
  final ValueChanged<String?>? onValueChange;

  /// The note (controlled). Null keeps its own text.
  final String? note;

  /// Called as the note changes.
  final ValueChanged<String>? onNoteChange;

  /// The passage marked as wrong, shown as a tag beside Send.
  final String? quote;

  /// Shows the quote's ×.
  final VoidCallback? onQuoteRemove;

  /// Without a quote, a hint to select the wrong part of the answer.
  final bool markable;

  /// Under the note.
  final String privacy;

  /// Send (Bad) or a pill pressed (Good).
  final ValueChanged<OrvainAiFeedbackValue>? onSubmit;

  /// Shows the ×.
  final VoidCallback? onClose;

  /// Send failed: an error line under the note.
  final String? error;

  /// Sent: the receipt's words.
  final String receipt;

  /// Sent: after the receipt. Defaults to the picked reason.
  final String? receiptMeta;

  /// Sent: shows Undo.
  final VoidCallback? onUndo;

  /// Sent: one next step after Undo.
  final Widget? action;

  @override
  State<OrvainAiFeedback> createState() => _OrvainAiFeedbackState();
}

class _OrvainAiFeedbackState extends State<OrvainAiFeedback> {
  late String? _value = widget.defaultValue;
  late final TextEditingController _note =
      TextEditingController(text: widget.note ?? '');

  bool get _controlled => widget.onValueChange != null || widget.value != null;
  String? get _picked => _controlled ? widget.value : _value;
  bool get _good => widget.rating == OrvainAiFeedbackRating.good;
  bool get _sending => widget.status == OrvainAiFeedbackStatus.sending;

  List<OrvainAiFeedbackReason> get _reasons =>
      widget.reasons ??
      (_good ? kOrvainAiFeedbackGoodReasons : kOrvainAiFeedbackBadReasons);

  OrvainAiFeedbackReason? get _pickedReason {
    for (final r in _reasons) {
      if (r.key == _picked) return r;
    }
    return null;
  }

  @override
  void didUpdateWidget(OrvainAiFeedback oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.note != null && widget.note != _note.text) {
      _note.value = TextEditingValue(
        text: widget.note!,
        selection: TextSelection.collapsed(offset: widget.note!.length),
      );
    }
  }

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  void _pick(String key) {
    if (_sending) return;
    final next = _picked == key && !_good ? null : key;
    if (!_controlled) setState(() => _value = next);
    widget.onValueChange?.call(next);
    if (_good && next != null) {
      widget.onSubmit?.call(
          OrvainAiFeedbackValue(rating: widget.rating, reason: next, note: ''));
    }
  }

  void _send() {
    final picked = _pickedReason;
    if (picked == null || _sending) return;
    widget.onSubmit?.call(OrvainAiFeedbackValue(
      rating: widget.rating,
      reason: picked.key,
      note: _note.text,
      quote: widget.quote,
    ));
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    if (widget.status == OrvainAiFeedbackStatus.sent) {
      return _receipt(context);
    }
    final picked = _pickedReason;
    final question = widget.question ??
        (_good ? 'Glad it helped. What worked?' : 'What went wrong?');

    return Semantics(
      container: true,
      label: question,
      child: Container(
        width: double.infinity,
        padding: const EdgeInsets.symmetric(
          horizontal: OrvainSpacing.space3p5,
          vertical: OrvainSpacing.space3,
        ),
        decoration: BoxDecoration(
          color: c.surfaceSofter,
          borderRadius: BorderRadius.circular(OrvainRadius.lgPlus),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    question,
                    style: theme.text.labelMdMedium
                        .copyWith(color: c.contentPrimary),
                  ),
                ),
                if (widget.onClose != null)
                  OrvainButton.icon(
                    icon: const OrvainAiGlyphIcon(OrvainAiGlyph.close),
                    semanticLabel: 'Close feedback',
                    onPressed: widget.onClose,
                    variant: OrvainButtonVariant.quiet,
                    size: OrvainButtonSize.xxs,
                    pill: true,
                  ),
              ],
            ),
            const SizedBox(height: OrvainSpacing.space2p5),
            Wrap(
              spacing: OrvainSpacing.space1p5,
              runSpacing: OrvainSpacing.space1p5,
              children: [
                for (final r in _reasons)
                  OrvainTag(
                    label: r.label,
                    size: OrvainTagSize.md,
                    selected: _picked == r.key,
                    selectedTone: OrvainTagSelectedTone.neutral,
                    showCheck: true,
                    disabled: _sending,
                    leading:
                        r.glyph == null ? null : OrvainAiGlyphIcon(r.glyph!),
                    onSelectedChange: (_) => _pick(r.key),
                  ),
              ],
            ),
            if (!_good)
              OrvainAiFold(
                open: picked != null,
                child: _noteArea(context, picked),
              ),
            if (widget.error != null && widget.error!.isNotEmpty)
              Padding(
                padding: const EdgeInsets.only(top: OrvainSpacing.space2),
                child: Row(
                  children: [
                    OrvainGlyphIcon(OrvainGlyph.error,
                        size: 16, color: c.errorContentDefault),
                    const SizedBox(width: 6),
                    Expanded(
                      child: Text(
                        widget.error!,
                        style: theme.text.captionSm
                            .copyWith(color: c.errorContentDefault),
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _noteArea(BuildContext context, OrvainAiFeedbackReason? picked) {
    final theme = context.orvain;
    final c = theme.colors;
    final placeholder =
        picked?.prompt != null ? '${picked!.prompt} (optional)' : 'Your note';
    Widget lead;
    if (widget.quote != null) {
      lead = Flexible(
        child: OrvainTag(
          label: '“${widget.quote}”',
          size: OrvainTagSize.sm,
          leading: const OrvainAiGlyphIcon(OrvainAiGlyph.flag),
          onDismiss: widget.onQuoteRemove,
          dismissLabel: 'Remove the marked passage',
        ),
      );
    } else if (widget.markable) {
      lead = Expanded(
        child: Row(
          children: [
            OrvainAiGlyphIcon(OrvainAiGlyph.flag,
                size: 14, color: c.contentMuted),
            const SizedBox(width: 6),
            Expanded(
              child: Text(
                'Select the part that is wrong',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: theme.text.captionSm.copyWith(color: c.contentMuted),
              ),
            ),
          ],
        ),
      );
    } else {
      lead = const Spacer();
    }
    if (widget.quote != null) {
      lead = Expanded(
          child:
              Align(alignment: AlignmentDirectional.centerStart, child: lead));
    }
    final toolbar = Row(
      children: [
        lead,
        const SizedBox(width: OrvainSpacing.space2),
        OrvainButton(
          label: 'Send',
          onPressed: picked == null ? null : _send,
          loading: _sending,
          variant: OrvainButtonVariant.primary,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.xs,
          pill: true,
        ),
      ],
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        const SizedBox(height: OrvainSpacing.space2p5),
        CallbackShortcuts(
          bindings: {
            const SingleActivator(LogicalKeyboardKey.enter, control: true):
                _send,
            const SingleActivator(LogicalKeyboardKey.enter, meta: true): _send,
          },
          child: OrvainTextArea(
            controller: _note,
            placeholder: placeholder,
            compact: true,
            minRows: 1,
            maxRows: 5,
            readOnly: _sending,
            toolbar: toolbar,
            onChanged: widget.onNoteChange,
          ),
        ),
        Padding(
          padding: const EdgeInsetsDirectional.only(
              top: OrvainSpacing.space2, start: OrvainSpacing.space0p5),
          child: Text(
            widget.privacy,
            style: theme.text.captionSm.copyWith(color: c.contentMuted),
          ),
        ),
      ],
    );
  }

  Widget _receipt(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final meta = widget.receiptMeta ?? _pickedReason?.label;
    return Container(
      width: double.infinity,
      padding: const EdgeInsetsDirectional.fromSTEB(12, 8, 8, 8),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.lgPlus),
      ),
      child: Semantics(
        liveRegion: true,
        child: Wrap(
          spacing: OrvainSpacing.space2,
          runSpacing: OrvainSpacing.space1,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                OrvainGlyphIcon(OrvainGlyph.success,
                    size: 18, color: c.successContentDefault),
                const SizedBox(width: 6),
                Flexible(
                  child: Text(widget.receipt,
                      style: theme.text.labelMdMedium
                          .copyWith(color: c.contentPrimary)),
                ),
              ],
            ),
            if (meta != null)
              Text(meta,
                  style: theme.text.captionSm.copyWith(color: c.contentMuted)),
            if (widget.onUndo != null)
              OrvainButton(
                label: 'Undo',
                onPressed: widget.onUndo,
                variant: OrvainButtonVariant.tertiary,
                intent: OrvainButtonIntent.neutral,
                size: OrvainButtonSize.xs,
                pill: true,
              ),
            if (widget.action != null) widget.action!,
          ],
        ),
      ),
    );
  }
}
