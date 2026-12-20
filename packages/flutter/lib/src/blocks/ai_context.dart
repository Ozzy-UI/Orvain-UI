import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'ai_block_parts.dart';

/// How [OrvainAiContext] lays out.
enum OrvainAiContextAppearance {
  /// The full card with its footer.
  standard,

  /// Tighter, with no footer (inside a popover).
  compact,
}

/// The rows of [OrvainAiContext] that open.
enum OrvainAiContextRow {
  /// The files you added.
  files,

  /// The conversation.
  conversation,
}

/// A person (you, or someone a summary line is about).
@immutable
class OrvainAiContextPerson {
  /// A person.
  const OrvainAiContextPerson({required this.name, this.initials});

  /// Their name; the avatar shows its initials.
  final String name;

  /// Initials, when they differ from the name's.
  final String? initials;
}

/// A part of the set-up (instructions, tools, memory).
@immutable
class OrvainAiContextPart {
  /// A part.
  const OrvainAiContextPart({
    required this.key,
    required this.name,
    required this.tokens,
    this.description,
    this.apps = const [],
    this.person,
  });

  /// A unique key.
  final String key;

  /// Its name ("Tools").
  final String name;

  /// One quiet line under it.
  final String? description;

  /// Its size in tokens.
  final int tokens;

  /// Led by these app tiles ([OrvainAppTile] names).
  final List<String> apps;

  /// Led by this face. Without apps or a person, the AI star leads.
  final OrvainAiContextPerson? person;
}

/// A file you gave it.
@immutable
class OrvainAiContextFile {
  /// A file.
  const OrvainAiContextFile({
    required this.key,
    required this.app,
    required this.name,
    required this.tokens,
    this.meta,
  });

  /// A unique key.
  final String key;

  /// Where it came from, as an [OrvainAppTile] name.
  final String app;

  /// Its name.
  final String name;

  /// A quiet line ("Notion page · added 9:14").
  final String? meta;

  /// Its size in tokens.
  final int tokens;
}

/// A group of turns on one topic.
@immutable
class OrvainAiContextTurns {
  /// A group of turns.
  const OrvainAiContextTurns({
    required this.key,
    required this.at,
    required this.title,
    required this.turns,
    required this.tokens,
    this.live = false,
  });

  /// A unique key.
  final String key;

  /// When it started ("9:12").
  final String at;

  /// What it was about.
  final String title;

  /// How many turns.
  final int turns;

  /// Its size in tokens.
  final int tokens;

  /// The group being written now: shown as Now, never summarised.
  final bool live;
}

/// One thing a summary kept.
@immutable
class OrvainAiContextSummaryLine {
  /// A summary line.
  const OrvainAiContextSummaryLine(
      {required this.key, required this.text, this.app, this.person});

  /// A unique key.
  final String key;

  /// What was kept.
  final String text;

  /// Led by this app tile.
  final String? app;

  /// Or by this face.
  final OrvainAiContextPerson? person;
}

/// Older turns folded into one summary.
@immutable
class OrvainAiContextSummary {
  /// A summary.
  const OrvainAiContextSummary({
    required this.at,
    required this.turns,
    required this.tokens,
    required this.freed,
    this.lines = const [],
  });

  /// The span it covers ("9:12 – 12:05").
  final String at;

  /// How many turns it folds.
  final int turns;

  /// Its size in tokens.
  final int tokens;

  /// What it gave back.
  final int freed;

  /// What was kept.
  final List<OrvainAiContextSummaryLine> lines;
}

/// Sample set-up parts.
const List<OrvainAiContextPart> kOrvainAiContextSampleParts = [
  OrvainAiContextPart(
    key: 'instructions',
    name: 'Instructions',
    description: 'How I’m set up, plus your project rules',
    tokens: 4200,
  ),
  OrvainAiContextPart(
    key: 'tools',
    name: 'Tools',
    description: '9 tools from Stripe, Zendesk, Notion and Linear',
    tokens: 12800,
    apps: ['stripe', 'zendesk', 'notion', 'linear'],
  ),
  OrvainAiContextPart(
    key: 'memory',
    name: 'Memory',
    description: '8 things I remember about you',
    tokens: 3900,
    person: OrvainAiContextPerson(name: 'Noah Reed'),
  ),
];

/// Sample files.
const List<OrvainAiContextFile> kOrvainAiContextSampleFiles = [
  OrvainAiContextFile(
    key: 'refund',
    app: 'notion',
    name: 'Refund policy',
    meta: 'Notion page · added 9:14',
    tokens: 18200,
  ),
  OrvainAiContextFile(
    key: 'q3',
    app: 'google-docs',
    name: 'Q3 support report',
    meta: 'Google Doc · added 10:02',
    tokens: 21400,
  ),
  OrvainAiContextFile(
    key: 'csv',
    app: 'stripe',
    name: 'refunds-october.csv',
    meta: 'Stripe export · added 10:41',
    tokens: 6500,
  ),
];

/// Sample conversation, nearly full.
const List<OrvainAiContextTurns> kOrvainAiContextSampleTurns = [
  OrvainAiContextTurns(
    key: 'c1',
    at: '9:12',
    title: 'Refund policy questions',
    turns: 12,
    tokens: 24600,
  ),
  OrvainAiContextTurns(
    key: 'c2',
    at: '10:05',
    title: 'Reading the Q3 report',
    turns: 14,
    tokens: 30200,
  ),
  OrvainAiContextTurns(
    key: 'c3',
    at: '11:20',
    title: 'Refund exceptions for Marta',
    turns: 16,
    tokens: 33600,
  ),
  OrvainAiContextTurns(
    key: 'now',
    at: '12:05',
    title: 'Draft for finance',
    turns: 8,
    tokens: 20600,
    live: true,
  ),
];

/// "176.0k": one decimal on thousands.
String orvainAiTokens(int n) {
  if (n >= 1000000) return '${(n / 1000000).toStringAsFixed(1)}M';
  if (n >= 1000) return '${(n / 1000).toStringAsFixed(1)}k';
  return '$n';
}

String _compact(int n) {
  if (n >= 1000 && n % 1000 == 0) return '${n ~/ 1000}k';
  return orvainAiTokens(n);
}

/// AiContext: what the assistant holds for a chat, and how much room is
/// left. The AI star and the count, a ruler of fine ticks (set-up, files,
/// the conversation, then the free room as dots), then the parts as rows led
/// by where they came from. Files and the conversation open in place; a file
/// can be removed (with Undo); near the limit it offers to summarise.
class OrvainAiContext extends StatefulWidget {
  /// The context card. With no arguments it shows the nearly-full sample.
  const OrvainAiContext({
    super.key,
    this.window = 200000,
    this.parts = kOrvainAiContextSampleParts,
    this.files = kOrvainAiContextSampleFiles,
    this.turns = kOrvainAiContextSampleTurns,
    this.summary,
    this.you = const OrvainAiContextPerson(name: 'Noah Reed'),
    this.since = '9:12',
    this.removedFiles,
    this.onRemovedFilesChange,
    this.onRemoveFile,
    this.onUndoRemove,
    this.summarizing = false,
    this.replying = false,
    this.onSummarize,
    this.onUndoSummary,
    this.autoSummarizeAt = 0.95,
    this.autoSummarize,
    this.defaultAutoSummarize = true,
    this.onAutoSummarizeChange,
    this.nearAt = 0.85,
    this.tokensPerTurn = 1400,
    this.open,
    this.defaultOpen,
    this.onOpenChange,
    this.onNewChat,
    this.error,
    this.appearance = OrvainAiContextAppearance.standard,
    this.format = orvainAiTokens,
  });

  /// The model's window, in tokens.
  final int window;

  /// The set-up, in order.
  final List<OrvainAiContextPart> parts;

  /// The files.
  final List<OrvainAiContextFile> files;

  /// The conversation, oldest first.
  final List<OrvainAiContextTurns> turns;

  /// Older turns, folded.
  final OrvainAiContextSummary? summary;

  /// You, leading the conversation row.
  final OrvainAiContextPerson? you;

  /// When the chat started.
  final String? since;

  /// Files taken out (controlled). Null keeps its own list.
  final List<String>? removedFiles;

  /// Called when the removed files change.
  final ValueChanged<List<String>>? onRemovedFilesChange;

  /// Called when a file's × is pressed.
  final ValueChanged<String>? onRemoveFile;

  /// Called when a removed file is put back.
  final ValueChanged<String>? onUndoRemove;

  /// Summarising the older turns: the star thinks, they shimmer.
  final bool summarizing;

  /// Replying: the star writes.
  final bool replying;

  /// Summarise now / Summarise.
  final VoidCallback? onSummarize;

  /// Undo on the summary row.
  final VoidCallback? onUndoSummary;

  /// Summarises older turns on its own at this share.
  final double autoSummarizeAt;

  /// The auto-summarise switch (controlled). Null keeps its own state.
  final bool? autoSummarize;

  /// The switch's first state when not controlled.
  final bool defaultAutoSummarize;

  /// Called when the switch changes.
  final ValueChanged<bool>? onAutoSummarizeChange;

  /// Past this share it says Nearly full.
  final double nearAt;

  /// For "about N turns left".
  final int tokensPerTurn;

  /// The open row (controlled). Use with [onOpenChange].
  final OrvainAiContextRow? open;

  /// The first open row when not controlled.
  final OrvainAiContextRow? defaultOpen;

  /// Called when a row opens or closes. Passing it makes [open] controlled.
  final ValueChanged<OrvainAiContextRow?>? onOpenChange;

  /// New chat in the footer.
  final VoidCallback? onNewChat;

  /// Summarising failed: shown in an error alert.
  final String? error;

  /// Standard or compact.
  final OrvainAiContextAppearance appearance;

  /// Token counts ("142.4k").
  final String Function(int tokens) format;

  @override
  State<OrvainAiContext> createState() => _OrvainAiContextState();
}

class _OrvainAiContextState extends State<OrvainAiContext> {
  late List<String> _removed = const [];
  late bool _auto = widget.defaultAutoSummarize;
  late OrvainAiContextRow? _open = widget.defaultOpen;
  String? _going;
  String? _focus;
  bool _read = false;
  Timer? _goTimer;

  List<String> get _removedNow => widget.removedFiles ?? _removed;
  bool get _autoNow => widget.autoSummarize ?? _auto;
  OrvainAiContextRow? get _openNow =>
      widget.onOpenChange != null ? widget.open : _open;

  @override
  void dispose() {
    _goTimer?.cancel();
    super.dispose();
  }

  void _setRemoved(List<String> next) {
    if (widget.removedFiles == null) setState(() => _removed = next);
    widget.onRemovedFilesChange?.call(next);
  }

  void _remove(String key) {
    widget.onRemoveFile?.call(key);
    setState(() {
      _focus = null;
      _going = key;
    });
    _goTimer?.cancel();
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    _goTimer = Timer(still ? Duration.zero : OrvainMotion.durationSlowest, () {
      if (!mounted) return;
      setState(() => _going = null);
      _setRemoved([..._removedNow.where((x) => x != key), key]);
    });
  }

  void _undoRemove(String key) {
    _setRemoved(_removedNow.where((x) => x != key).toList());
    widget.onUndoRemove?.call(key);
  }

  void _toggle(OrvainAiContextRow row) {
    final next = _openNow == row ? null : row;
    if (widget.onOpenChange == null) setState(() => _open = next);
    widget.onOpenChange?.call(next);
  }

  void _setAuto(bool v) {
    if (widget.autoSummarize == null) setState(() => _auto = v);
    widget.onAutoSummarizeChange?.call(v);
  }

  void _hover(String? key) {
    if (_focus != key) setState(() => _focus = key);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final w = widget;
    final fmt = w.format;
    final compact = w.appearance == OrvainAiContextAppearance.compact;
    final removed = _removedNow;
    final kept = w.files.where((f) => !removed.contains(f.key)).toList();
    final older = w.turns.where((t) => !t.live).toList();
    final setupK = w.parts.fold<int>(0, (a, p) => a + p.tokens);
    final filesK = kept.fold<int>(0, (a, f) => a + f.tokens);
    final chatK =
        (w.summary?.tokens ?? 0) + w.turns.fold<int>(0, (a, t) => a + t.tokens);
    final used = setupK + filesK + chatK;
    final share = w.window > 0 ? used / w.window : 0.0;
    final toAuto = w.autoSummarizeAt * w.window - used;
    final left = math.max(0, (toAuto / w.tokensPerTurn).round());
    final near = share > w.nearAt && !w.summarizing;
    final turnCount = w.turns.fold<int>(0, (a, t) => a + t.turns);
    final star = w.summarizing
        ? OrvainAiStarState.thinking
        : w.replying
            ? OrvainAiStarState.responding
            : OrvainAiStarState.idle;
    final sub = w.summarizing
        ? 'Summarising ${older.fold<int>(0, (a, t) => a + t.turns)} older turns'
        : w.replying
            ? 'Replying, adding to the conversation'
            : near && w.summary == null
                ? 'Nearly full'
                : 'What I’m holding for this chat';
    final turnsLeft = toAuto <= 0
        ? 'summarising'
        : 'about ${share > w.nearAt ? left : math.max(1, (left / 5).round() * 5)} turns left';

    final muted = theme.text.captionSm.copyWith(color: c.contentMuted);

    Widget head = Row(
      children: [
        OrvainAiStar(size: compact ? 32 : 40, state: star),
        const SizedBox(width: OrvainSpacing.space3),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Context',
                  style: theme.text.labelMdBold
                      .copyWith(color: c.contentPrimary, height: 20 / 14)),
              const SizedBox(height: 1),
              OrvainAiShimmerText(
                sub,
                active: w.summarizing || w.replying,
                style: muted.copyWith(height: 18 / 12),
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ),
      ],
    );

    final figure = Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.baseline,
      textBaseline: TextBaseline.alphabetic,
      children: [
        Text(
          fmt(used),
          style: theme.text.h4.copyWith(
            fontSize: compact ? 20 : 24,
            height: 1,
            color: c.contentPrimary,
            fontFeatures: const [FontFeature.tabularFigures()],
          ),
        ),
        const SizedBox(width: OrvainSpacing.space2),
        Flexible(
          child: Text('of ${_compact(w.window)} tokens',
              style: muted, maxLines: 1, overflow: TextOverflow.ellipsis),
        ),
      ],
    );
    final leftText = Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.baseline,
      textBaseline: TextBaseline.alphabetic,
      children: [
        Text('${(share * 100).round()}%',
            style: muted.copyWith(
                color: c.contentPrimary, fontWeight: FontWeight.w700)),
        const SizedBox(width: 6),
        Text(turnsLeft, style: muted),
      ],
    );

    final number = LayoutBuilder(builder: (context, box) {
      if (box.maxWidth < 380) {
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [figure, const SizedBox(height: 2), leftText],
        );
      }
      return Row(
        crossAxisAlignment: CrossAxisAlignment.baseline,
        textBaseline: TextBaseline.alphabetic,
        children: [
          Expanded(child: figure),
          const SizedBox(width: OrvainSpacing.space3),
          leftText,
        ],
      );
    });

    // the ruler
    String? focusGroup;
    if (_focus != null) {
      if (_focus!.startsWith('p:')) focusGroup = 'setup';
      if (_focus!.startsWith('f:') || _focus == 'files') focusGroup = 'files';
      if (_focus!.startsWith('t:') ||
          _focus!.startsWith('s:') ||
          _focus == 'conversation') {
        focusGroup = 'conversation';
      }
    }
    final ruler = Semantics(
      label: 'Context used: ${fmt(used)} of ${_compact(w.window)}',
      child: ExcludeSemantics(
        child: _Ruler(
          window: w.window,
          setup: setupK,
          files: filesK,
          chat: chatK,
          threshold: w.autoSummarizeAt,
          warm: near,
          lit: focusGroup,
          going: _going == null
              ? 0
              : (w.files
                  .firstWhere((f) => f.key == _going,
                      orElse: () => const OrvainAiContextFile(
                          key: '', app: '', name: '', tokens: 0))
                  .tokens),
          freeLabel: '${fmt(math.max(0, w.window - used))} free',
        ),
      ),
    );

    final rows = <Widget>[];
    if (near && w.summary == null && w.error == null) {
      rows.add(_ContextRow(
        tile: SizedBox.square(
          dimension: 32,
          child: Center(
            child: _Ring(
                value: share.clamp(0, 1).toDouble(),
                color: c.warningContentDefault),
          ),
        ),
        title: 'Nearly full',
        meta: 'About $left turns before I summarise older ones.',
        aside: _pillButton('Summarise now', w.onSummarize),
      ));
    }
    for (final p in w.parts) {
      rows.add(_ContextRow(
        tile: p.apps.isNotEmpty
            ? OrvainAppTileStack(apps: p.apps, size: 20)
            : p.person != null
                ? OrvainAvatar(
                    name: p.person!.name,
                    initials: p.person!.initials,
                    size: 24)
                : const OrvainAiStar(size: 24),
        title: p.name,
        meta: p.description,
        aside: _size(context, fmt(p.tokens)),
        lit: _focus == 'p:${p.key}',
        onHover: (on) => _hover(on ? 'p:${p.key}' : null),
      ));
    }
    if (w.files.isNotEmpty) {
      final open = _openNow == OrvainAiContextRow.files;
      rows.add(_ContextRow(
        tile: OrvainAppTileStack(apps: [for (final f in kept) f.app], size: 20),
        title: 'Files',
        meta: kept.length == 1
            ? '1 file you added'
            : '${kept.length} files you added',
        aside: _size(context, fmt(filesK)),
        lit: _focus == 'files' || focusGroup == 'files',
        onHover: (on) => _hover(on ? 'files' : null),
        expanded: open,
        onPressed: () => _toggle(OrvainAiContextRow.files),
      ));
      rows.add(OrvainAiFold(
        open: open,
        child: Padding(
          padding: const EdgeInsets.only(top: 4, bottom: 6),
          child: Column(
            children: [
              for (final f in w.files)
                removed.contains(f.key)
                    ? _SubRow(
                        lead: OrvainAppTile(app: f.app, size: 24, muted: true),
                        title: f.name,
                        strike: true,
                        description: 'Removed · I won’t read it again',
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            OrvainBadge(
                              label: 'Freed ${fmt(f.tokens)}',
                              intent: OrvainBadgeIntent.success,
                              size: OrvainBadgeSize.xs,
                            ),
                            const SizedBox(width: 6),
                            _textButton('Undo', () => _undoRemove(f.key)),
                          ],
                        ),
                      )
                    : AnimatedOpacity(
                        duration: OrvainMotion.durationSlow,
                        opacity: _going == f.key ? 0.45 : 1,
                        child: _SubRow(
                          lead: OrvainAppTile(app: f.app, size: 24),
                          title: f.name,
                          description: f.meta,
                          meta: fmt(f.tokens),
                          lit: _focus == 'f:${f.key}',
                          onHover: (on) => _hover(on ? 'f:${f.key}' : null),
                          trailing: OrvainButton.icon(
                            icon: const OrvainAiGlyphIcon(OrvainAiGlyph.close),
                            semanticLabel: 'Remove ${f.name} from context',
                            onPressed: () => _remove(f.key),
                            variant: OrvainButtonVariant.quiet,
                            size: OrvainButtonSize.xxs,
                            pill: true,
                          ),
                        ),
                      ),
            ],
          ),
        ),
      ));
    }
    if (w.turns.isNotEmpty || w.summary != null) {
      final open = _openNow == OrvainAiContextRow.conversation;
      final starState =
          w.replying ? OrvainAiStarState.responding : OrvainAiStarState.idle;
      rows.add(LayoutBuilder(builder: (context, box) {
        final roomy = box.maxWidth >= 420;
        return _ContextRow(
          tile: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (w.you != null) ...[
                OrvainAvatar(
                    name: w.you!.name, initials: w.you!.initials, size: 24),
                const SizedBox(width: 4),
              ],
              OrvainAiStar(size: 24, state: starState),
            ],
          ),
          title: 'Conversation',
          meta: w.summary != null
              ? '$turnCount turns, after a summary'
              : w.since != null
                  ? '$turnCount turns since ${w.since}'
                  : '$turnCount turns',
          aside: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              if (roomy && !compact && w.summary == null && !w.summarizing) ...[
                _pillButton('Summarise', w.onSummarize),
                const SizedBox(width: 10),
              ],
              _size(context, fmt(chatK)),
            ],
          ),
          lit: _focus == 'conversation' || focusGroup == 'conversation',
          onHover: (on) => _hover(on ? 'conversation' : null),
          expanded: open,
          onPressed: () => _toggle(OrvainAiContextRow.conversation),
        );
      }));
      rows.add(OrvainAiFold(
        open: open,
        child: Padding(
          padding: const EdgeInsets.only(top: 4, bottom: 6),
          child: Column(
            children: [
              if (w.summary != null) _summaryRow(context, w.summary!),
              for (final t in w.turns)
                _SubRow(
                  lead: SizedBox(
                    width: 40,
                    child: Align(
                      alignment: AlignmentDirectional.centerStart,
                      child: t.live
                          ? const OrvainBadge(
                              label: 'Now',
                              intent: OrvainBadgeIntent.neutral,
                              size: OrvainBadgeSize.xs,
                            )
                          : Text(t.at, style: muted),
                    ),
                  ),
                  title: t.title,
                  shimmer: w.summarizing && !t.live,
                  description:
                      '${t.turns} turns${t.live && w.replying ? ' · writing' : ''}',
                  meta: fmt(t.tokens),
                  lit: _focus == 't:${t.key}',
                  onHover: (on) => _hover(on ? 't:${t.key}' : null),
                ),
            ],
          ),
        ),
      ));
    }

    final card = Container(
      width: double.infinity,
      constraints: const BoxConstraints(maxWidth: 600),
      padding: compact
          ? const EdgeInsets.fromLTRB(8, 16, 8, 8)
          : const EdgeInsets.fromLTRB(10, 20, 10, 14),
      decoration: BoxDecoration(
        color: c.surfaceDefault,
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        border: Border.all(color: c.borderSubtle),
        boxShadow: compact ? theme.shadows.soft : null,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          _inset(head),
          SizedBox(height: compact ? 14 : 16),
          _inset(number),
          const SizedBox(height: 12),
          _inset(ruler),
          if (w.error != null)
            Padding(
              padding: const EdgeInsets.fromLTRB(10, 12, 10, 0),
              child: OrvainAlert(
                title: w.error!,
                intent: OrvainAlertIntent.error,
                actions: [
                  if (w.onSummarize != null)
                    _pillButton('Summarise now', w.onSummarize),
                ],
              ),
            ),
          const SizedBox(height: 10),
          ...rows,
          if (!compact)
            _inset(
              Container(
                margin: const EdgeInsets.only(top: 8),
                padding: const EdgeInsets.only(top: 12),
                decoration: BoxDecoration(
                  border: Border(top: BorderSide(color: c.borderSubtle)),
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Align(
                        alignment: AlignmentDirectional.centerStart,
                        child: OrvainSwitch(
                          value: _autoNow,
                          onChanged: _setAuto,
                          size: OrvainSwitchSize.sm,
                          label:
                              'Summarise older turns at ${(w.autoSummarizeAt * 100).round()}%',
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    OrvainLink(
                      label: 'New chat',
                      onPressed: w.onNewChat ?? () {},
                      variant: OrvainLinkVariant.standalone,
                      tone: OrvainLinkTone.ink,
                      fontSize: 12,
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
    return MouseRegion(onExit: (_) => _hover(null), child: card);
  }

  Widget _inset(Widget child) => Padding(
      padding: const EdgeInsets.symmetric(horizontal: 10), child: child);

  Widget _pillButton(String label, VoidCallback? onPressed) => OrvainButton(
        label: label,
        onPressed: onPressed ?? () {},
        variant: OrvainButtonVariant.white,
        size: OrvainButtonSize.xs,
        pill: true,
      );

  Widget _textButton(String label, VoidCallback onPressed) => OrvainButton(
        label: label,
        onPressed: onPressed,
        variant: OrvainButtonVariant.tertiary,
        intent: OrvainButtonIntent.neutral,
        size: OrvainButtonSize.xxs,
        pill: true,
      );

  Widget _size(BuildContext context, String text) {
    final theme = context.orvain;
    return Text(
      text,
      style: theme.text.labelMdMedium.copyWith(
        color: theme.colors.contentPrimary,
        fontFeatures: const [FontFeature.tabularFigures()],
      ),
    );
  }

  Widget _summaryRow(BuildContext context, OrvainAiContextSummary s) {
    final theme = context.orvain;
    final c = theme.colors;
    final w = widget;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        _SubRow(
          lead: SizedBox(
            width: 40,
            child: Text(s.at.split(' ').first,
                style: theme.text.captionSm.copyWith(color: c.contentMuted)),
          ),
          title: 'Summary of ${s.turns} turns',
          description: s.at,
          lit: _focus == 's:summary',
          onHover: (on) => _hover(on ? 's:summary' : null),
          trailing: Wrap(
            spacing: 6,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              OrvainBadge(
                label: 'Freed ${w.format(s.freed)}',
                intent: OrvainBadgeIntent.success,
                size: OrvainBadgeSize.xs,
              ),
              if (s.lines.isNotEmpty)
                _textButton(_read ? 'Hide' : 'Read',
                    () => setState(() => _read = !_read)),
              if (w.onUndoSummary != null)
                _textButton('Undo', w.onUndoSummary!),
            ],
          ),
        ),
        if (_read && s.lines.isNotEmpty)
          Container(
            margin: const EdgeInsetsDirectional.fromSTEB(40, 6, 8, 4),
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: c.surfaceSofter,
              borderRadius: BorderRadius.circular(OrvainRadius.lg),
            ),
            child: Column(
              children: [
                for (final l in s.lines)
                  Padding(
                    padding: const EdgeInsets.all(6),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        if (l.app != null)
                          OrvainAppTile(app: l.app!, size: 16)
                        else if (l.person != null)
                          OrvainAvatar(
                              name: l.person!.name,
                              initials: l.person!.initials,
                              size: 16)
                        else
                          const OrvainAiStar(size: 16),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(l.text,
                              style: theme.text.bodyXs
                                  .copyWith(color: c.contentPrimary)),
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
      ],
    );
  }
}

/// A part row: tile column, title and meta, an aside on the right.
class _ContextRow extends StatelessWidget {
  const _ContextRow({
    required this.tile,
    required this.title,
    this.meta,
    this.aside,
    this.lit = false,
    this.onHover,
    this.expanded,
    this.onPressed,
  });

  final Widget tile;
  final String title;
  final String? meta;
  final Widget? aside;
  final bool lit;
  final ValueChanged<bool>? onHover;
  final bool? expanded;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    Widget body(bool hot) => AnimatedContainer(
          duration: OrvainMotion.durationBase,
          curve: OrvainMotion.standard,
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
          decoration: BoxDecoration(
            color: hot ? c.surfaceSofter : const Color(0x00000000),
            borderRadius: BorderRadius.circular(OrvainRadius.mdPlus),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 64,
                child: Align(
                  alignment: AlignmentDirectional.topStart,
                  child: Padding(
                    padding: const EdgeInsets.only(top: 2),
                    child: tile,
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.text.labelLRegular
                            .copyWith(color: c.contentPrimary)),
                    if (meta != null)
                      Text(meta!,
                          style: theme.text.captionMd
                              .copyWith(color: c.contentSecondary)),
                  ],
                ),
              ),
              if (aside != null) ...[
                const SizedBox(width: 10),
                aside!,
              ],
            ],
          ),
        );
    Widget row;
    if (onPressed != null) {
      row = OrvainInteractive(
        onPressed: onPressed,
        semanticLabel: [title, if (meta != null) meta!].join(', '),
        selected: null,
        builder: (context, states) => Semantics(
          expanded: expanded,
          child: OrvainFocusRing(
            visible: states.contains(WidgetState.focused),
            color: c.focusRing,
            radius: OrvainRadius.mdPlus,
            child: body(lit || states.contains(WidgetState.hovered)),
          ),
        ),
      );
    } else {
      row = body(lit);
    }
    if (onHover != null) {
      row = MouseRegion(
        onEnter: (_) => onHover!(true),
        child: row,
      );
    }
    return Padding(padding: const EdgeInsets.only(bottom: 2), child: row);
  }
}

/// A file or turn row inside an opened row.
class _SubRow extends StatelessWidget {
  const _SubRow({
    required this.lead,
    required this.title,
    this.description,
    this.meta,
    this.trailing,
    this.lit = false,
    this.strike = false,
    this.shimmer = false,
    this.onHover,
  });

  final Widget lead;
  final String title;
  final String? description;
  final String? meta;
  final Widget? trailing;
  final bool lit;
  final bool strike;
  final bool shimmer;
  final ValueChanged<bool>? onHover;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final titleStyle = theme.text.labelMdRegular.copyWith(
      color: strike ? c.contentMuted : c.contentPrimary,
      decoration: strike ? TextDecoration.lineThrough : null,
    );
    Widget row = AnimatedContainer(
      duration: OrvainMotion.durationBase,
      margin: const EdgeInsetsDirectional.only(start: 76),
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
      decoration: BoxDecoration(
        color: lit ? c.surfaceSofter : const Color(0x00000000),
        borderRadius: BorderRadius.circular(OrvainRadius.mdPlus),
      ),
      child: Row(
        children: [
          lead,
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                shimmer
                    ? OrvainAiShimmerText(title,
                        style: titleStyle,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis)
                    : Text(title,
                        style: titleStyle,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis),
                if (description != null)
                  Text(description!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style:
                          theme.text.captionSm.copyWith(color: c.contentMuted)),
              ],
            ),
          ),
          if (meta != null) ...[
            const SizedBox(width: 8),
            Text(meta!,
                style: theme.text.captionSm.copyWith(
                  color: c.contentSecondary,
                  fontFeatures: const [FontFeature.tabularFigures()],
                )),
          ],
          if (trailing != null) ...[
            const SizedBox(width: 6),
            Flexible(flex: 0, child: trailing!),
          ],
        ],
      ),
    );
    if (onHover != null) {
      row = MouseRegion(onEnter: (_) => onHover!(true), child: row);
    }
    return row;
  }
}

/// The fine-tick ruler: one tick per hundredth of the window.
class _Ruler extends StatelessWidget {
  const _Ruler({
    required this.window,
    required this.setup,
    required this.files,
    required this.chat,
    required this.threshold,
    required this.warm,
    required this.lit,
    required this.going,
    required this.freeLabel,
  });

  final int window, setup, files, chat, going;
  final double threshold;
  final bool warm;
  final String? lit;
  final String freeLabel;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    const ticks = 100;
    final per = window / ticks;
    int at(num t) => (t / per).round().clamp(0, ticks);
    final setupEnd = at(setup);
    final filesEnd = at(setup + files);
    final chatEnd = at(setup + files + chat);
    final goingTicks = at(going);
    final label = theme.text.captionSm.copyWith(color: c.contentMuted);
    return LayoutBuilder(builder: (context, box) {
      final w = box.maxWidth;
      double x(int tick) => tick * w / ticks;
      Widget place(String text, int start, double maxW, {bool lit = false}) {
        return PositionedDirectional(
          start: x(start),
          top: 0,
          child: ConstrainedBox(
            constraints: BoxConstraints(maxWidth: math.max(0, maxW)),
            child: Text(
              text,
              maxLines: 1,
              softWrap: false,
              overflow: TextOverflow.ellipsis,
              style: lit ? label.copyWith(color: c.contentPrimary) : label,
            ),
          ),
        );
      }

      return Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            height: 40,
            child: CustomPaint(
              painter: _RulerPainter(
                setupEnd: setupEnd,
                filesEnd: filesEnd,
                chatEnd: chatEnd,
                goingTicks: goingTicks,
                threshold: (threshold * ticks).round(),
                lit: lit,
                setupColor: c.surfaceSoft,
                filesColor: c.contentPrimary,
                chatColor: c.brandSurfaceBase.withValues(alpha: 0.72),
                freeColor: c.contentFaint,
                lineColor: warm ? c.errorContentDefault : c.contentMuted,
              ),
            ),
          ),
          const SizedBox(height: 6),
          SizedBox(
            height: 18,
            child: Stack(
              clipBehavior: Clip.hardEdge,
              children: [
                if (setupEnd > 0)
                  place('Set-up', 0,
                      x(filesEnd > setupEnd ? setupEnd : chatEnd) - 4,
                      lit: lit == 'setup'),
                if (filesEnd > setupEnd)
                  place('Files', setupEnd, x(filesEnd) - x(setupEnd) - 4,
                      lit: lit == 'files'),
                if (chatEnd > filesEnd)
                  place('Conversation', filesEnd, w * 0.72 - x(filesEnd) - 4,
                      lit: lit == 'conversation'),
                PositionedDirectional(
                  end: 0,
                  top: 0,
                  child: ConstrainedBox(
                    constraints: BoxConstraints(maxWidth: w * 0.28),
                    child: Text(freeLabel,
                        maxLines: 1,
                        softWrap: false,
                        overflow: TextOverflow.ellipsis,
                        style: label),
                  ),
                ),
              ],
            ),
          ),
        ],
      );
    });
  }
}

class _RulerPainter extends CustomPainter {
  _RulerPainter({
    required this.setupEnd,
    required this.filesEnd,
    required this.chatEnd,
    required this.goingTicks,
    required this.threshold,
    required this.lit,
    required this.setupColor,
    required this.filesColor,
    required this.chatColor,
    required this.freeColor,
    required this.lineColor,
  });

  final int setupEnd, filesEnd, chatEnd, goingTicks, threshold;
  final String? lit;
  final Color setupColor, filesColor, chatColor, freeColor, lineColor;

  @override
  void paint(Canvas canvas, Size size) {
    const ticks = 100;
    final step = size.width / ticks;
    final barW = math.max(1.0, step * 0.55);
    // the ticks of a removed file go first, at the end of the files group
    final shownFilesEnd = filesEnd;
    for (var i = 0; i < ticks; i++) {
      final cx = i * step + step / 2;
      String group;
      Color color;
      if (i < setupEnd) {
        group = 'setup';
        color = setupColor;
      } else if (i < shownFilesEnd) {
        group = 'files';
        color = i >= shownFilesEnd - goingTicks ? freeColor : filesColor;
      } else if (i < chatEnd) {
        group = 'conversation';
        color = chatColor;
      } else {
        // free room: a dot on the baseline
        canvas.drawRRect(
          RRect.fromRectAndRadius(
            Rect.fromCenter(
                center: Offset(cx, size.height - 1.5),
                width: barW,
                height: 1.5),
            const Radius.circular(1),
          ),
          Paint()..color = freeColor,
        );
        continue;
      }
      if (lit != null && lit != group) {
        color = color.withValues(alpha: color.a * 0.35);
      }
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromLTWH(cx - barW / 2, 0, barW, size.height),
          Radius.circular(barW / 2),
        ),
        Paint()..color = color,
      );
    }
    final tx = threshold * step;
    canvas.drawLine(
      Offset(tx, 0),
      Offset(tx, size.height),
      Paint()
        ..color = lineColor
        ..strokeWidth = 1,
    );
  }

  @override
  bool shouldRepaint(_RulerPainter old) =>
      old.setupEnd != setupEnd ||
      old.filesEnd != filesEnd ||
      old.chatEnd != chatEnd ||
      old.goingTicks != goingTicks ||
      old.threshold != threshold ||
      old.lit != lit ||
      old.setupColor != setupColor ||
      old.filesColor != filesColor ||
      old.chatColor != chatColor ||
      old.freeColor != freeColor ||
      old.lineColor != lineColor;
}

/// A small progress ring.
class _Ring extends StatelessWidget {
  const _Ring({required this.value, required this.color});

  final double value;
  final Color color;

  @override
  Widget build(BuildContext context) {
    final track = context.orvain.colors.borderSubtle;
    return Semantics(
      label: '${(value * 100).round()}%',
      child: SizedBox.square(
        dimension: 24,
        child: CustomPaint(painter: _RingPainter(value, color, track)),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.value, this.color, this.track);

  final double value;
  final Color color, track;

  @override
  void paint(Canvas canvas, Size size) {
    const sw = 3.0;
    final rect = (Offset.zero & size).deflate(sw / 2);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = sw
      ..strokeCap = StrokeCap.round;
    canvas.drawOval(rect, p..color = track);
    canvas.drawArc(
        rect, -math.pi / 2, 2 * math.pi * value, false, p..color = color);
  }

  @override
  bool shouldRepaint(_RingPainter old) =>
      old.value != value || old.color != color || old.track != track;
}
