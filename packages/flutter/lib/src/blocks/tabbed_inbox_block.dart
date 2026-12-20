import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// Which tab of an [OrvainTabbedInboxBlock] a notification counts under
/// (besides All).
enum OrvainInboxTopic {
  /// Mentions and replies.
  mentions,

  /// New followers.
  following,

  /// Only under All.
  other,
}

/// A mention in a grey quote card: [mention] in brand ink, then [text].
@immutable
class OrvainInboxQuote {
  /// Creates a quote.
  const OrvainInboxQuote({required this.mention, required this.text});

  /// "@Ana".
  final String mention;

  /// The rest of the message.
  final String text;
}

/// An emoji reaction chip under a notification.
@immutable
class OrvainInboxReaction {
  /// Creates a reaction.
  const OrvainInboxReaction(
      {required this.emoji, required this.count, this.mine = false});

  /// The emoji ("❤️").
  final String emoji;

  /// How many reacted with it.
  final int count;

  /// Your reaction is counted in.
  final bool mine;
}

/// A file attached to a notification.
@immutable
class OrvainInboxFile {
  /// Creates a file.
  const OrvainInboxFile({required this.name, required this.type, this.meta});

  /// "Brand guidelines.fig".
  final String name;

  /// A type or extension for the icon ("fig").
  final String type;

  /// "Figma · 4 MB".
  final String? meta;
}

/// One notification of an [OrvainTabbedInboxBlock].
@immutable
class OrvainInboxItem {
  /// Creates a notification.
  const OrvainInboxItem({
    required this.id,
    required this.lead,
    required this.sentence,
    required this.at,
    this.line,
    this.quote,
    this.reactions = const [],
    this.follow = false,
    this.file,
    this.unread = false,
    this.topic = OrvainInboxTopic.other,
  });

  /// A stable id, passed back in the callbacks.
  final String id;

  /// A face, two faces or a glyph square.
  final OrvainFeedLead lead;

  /// The first line: bold names, a channel, an object.
  final List<OrvainFeedSpan> sentence;

  /// A quiet second line.
  final List<OrvainFeedSpan>? line;

  /// A mention in a grey quote card.
  final OrvainInboxQuote? quote;

  /// Emoji chips you can add yours to.
  final List<OrvainInboxReaction> reactions;

  /// Shows a Follow back button.
  final bool follow;

  /// A file card.
  final OrvainInboxFile? file;

  /// When it happened.
  final DateTime at;

  /// Unread at the start.
  final bool unread;

  /// The tab it counts under.
  final OrvainInboxTopic topic;
}

/// Tabbed inbox: the notification panel with its counts. "3 new" in the
/// header, each tab (All, Mentions, Following) with its unread count.
///
/// ```dart
/// OrvainTabbedInboxBlock() // the demo
/// OrvainTabbedInboxBlock(
///   items: myItems,
///   onOpen: (id) => open(id),
///   onArchive: (id) => archive(id),
/// )
/// ```
///
/// The dot is the control (tap to mark read, tap a read row's dot to mark
/// it unread); opening a row selects it and reads it. Reactions are chips
/// you can add yours to; a mention sits in a grey quote card. Snooze and
/// Archive appear in a small pill on hover, focus or selection; both hide
/// the row and offer Undo. Keys on a focused row: U toggles read, E
/// archives, H snoozes.
class OrvainTabbedInboxBlock extends StatefulWidget {
  /// Creates the block. Without [items] it shows the demo notifications.
  OrvainTabbedInboxBlock({
    super.key,
    List<OrvainInboxItem>? items,
    DateTime? now,
    this.title = 'Notifications',
    this.subtitle = 'Everything that happened while you were away.',
    this.state = OrvainFeedState.ready,
    this.onOpen,
    this.onReadChange,
    this.onMarkAllRead,
    this.onArchive,
    this.onSnooze,
    this.onReact,
    this.onFollow,
    this.onFileOpen,
    this.onRetry,
  })  : items = items ?? demoItems(),
        now = now ?? (items == null ? demoNow : null);

  /// The demo's "now", so the times stay put.
  static final DateTime demoNow = DateTime(2026, 11, 9, 11, 2);

  /// The demo content the web block ships with.
  static List<OrvainInboxItem> demoItems() {
    DateTime ago(int m) => demoNow.subtract(Duration(minutes: m));
    return [
      OrvainInboxItem(
        id: 'rx',
        lead: const OrvainFeedLead.duo('Alex Rivera', 'Sam Doyle'),
        sentence: const [
          OrvainFeedSpan.strong('Alex Rivera'),
          OrvainFeedSpan(', '),
          OrvainFeedSpan.strong('Sam Doyle'),
          OrvainFeedSpan(' and 4 others reacted to '),
          OrvainFeedSpan.strong('Q3 product roadmap'),
        ],
        reactions: const [
          OrvainInboxReaction(emoji: '❤️', count: 4),
          OrvainInboxReaction(emoji: '😄', count: 2),
        ],
        at: ago(8),
        unread: true,
      ),
      OrvainInboxItem(
        id: 'men',
        lead: const OrvainFeedLead.face('Noah Reed'),
        sentence: const [
          OrvainFeedSpan.strong('Noah Reed'),
          OrvainFeedSpan(' mentioned you in '),
          OrvainFeedSpan.channel('#design'),
        ],
        quote: const OrvainInboxQuote(
            mention: '@Ana',
            text:
                'can you review the launch checklist before tomorrow’s standup?'),
        at: ago(47),
        unread: true,
        topic: OrvainInboxTopic.mentions,
      ),
      OrvainInboxItem(
        id: 'fol',
        lead: const OrvainFeedLead.face('Ava West',
            tone: OrvainAvatarTone.warning),
        sentence: const [
          OrvainFeedSpan.strong('Ava West'),
          OrvainFeedSpan(' started following you'),
        ],
        line: const [OrvainFeedSpan('Product designer · 12 mutual')],
        follow: true,
        at: ago(128),
        unread: true,
        topic: OrvainInboxTopic.following,
      ),
      OrvainInboxItem(
        id: 'dig',
        lead: const OrvainFeedLead.glyph(OrvainFeedGlyph.book,
            tone: OrvainFeedTone.purple),
        sentence: const [
          OrvainFeedSpan.strong('Your weekly digest'),
          OrvainFeedSpan(' is ready'),
        ],
        line: const [OrvainFeedSpan('23 updates across 3 projects')],
        at: ago(60 * 20),
      ),
      OrvainInboxItem(
        id: 'file',
        lead: const OrvainFeedLead.face('Leo Bryn',
            tone: OrvainAvatarTone.success),
        sentence: const [
          OrvainFeedSpan.strong('Leo Bryn'),
          OrvainFeedSpan(' shared a file with you'),
        ],
        file: const OrvainInboxFile(
            name: 'Brand guidelines.fig', type: 'fig', meta: 'Figma · 4 MB'),
        at: ago(60 * 22),
      ),
      OrvainInboxItem(
        id: 'rep',
        lead: const OrvainFeedLead.face('Shima Atel',
            tone: OrvainAvatarTone.brand),
        sentence: const [
          OrvainFeedSpan.strong('Shima Atel'),
          OrvainFeedSpan(' replied to your comment in '),
          OrvainFeedSpan.channel('#launch'),
        ],
        quote: const OrvainInboxQuote(
            mention: '@Ana', text: 'agreed, let’s keep the dot.'),
        at: ago(60 * 26),
        topic: OrvainInboxTopic.mentions,
      ),
    ];
  }

  /// The notifications.
  final List<OrvainInboxItem> items;

  /// What "now" is. Defaults to the real clock.
  final DateTime? now;

  /// The heading.
  final String title;

  /// The line under the heading.
  final String? subtitle;

  /// Rows, placeholders, the empty look or the error look.
  final OrvainFeedState state;

  /// A row was opened (tap, or Enter on it).
  final ValueChanged<String>? onOpen;

  /// A row was read or marked unread.
  final void Function(String id, bool read)? onReadChange;

  /// Mark all read was pressed.
  final VoidCallback? onMarkAllRead;

  /// A row was archived (undone archives call [onArchive] with false).
  final void Function(String id, bool archived)? onArchive;

  /// A row was snoozed (or unsnoozed with Undo).
  final void Function(String id, bool snoozed)? onSnooze;

  /// A reaction was added or removed.
  final void Function(String id, String emoji, bool mine)? onReact;

  /// Follow back was pressed (or undone).
  final void Function(String id, bool following)? onFollow;

  /// A file card was pressed.
  final ValueChanged<String>? onFileOpen;

  /// Try again was pressed in the error look.
  final VoidCallback? onRetry;

  @override
  State<OrvainTabbedInboxBlock> createState() => _OrvainTabbedInboxBlockState();
}

class _OrvainTabbedInboxBlockState extends State<OrvainTabbedInboxBlock> {
  late Set<String> _unread;
  final Set<String> _gone = {};
  final Set<String> _following = {};
  final Map<String, Map<String, bool>> _mine = {};
  OrvainInboxTopic? _tab; // null = All
  String? _selected;

  @override
  void initState() {
    super.initState();
    _reset();
  }

  void _reset() {
    _unread = {
      for (final i in widget.items)
        if (i.unread) i.id
    };
    _gone.clear();
    _mine
      ..clear()
      ..addAll({
        for (final i in widget.items)
          i.id: {for (final r in i.reactions) r.emoji: r.mine}
      });
  }

  @override
  void didUpdateWidget(OrvainTabbedInboxBlock old) {
    super.didUpdateWidget(old);
    if (!identical(old.items, widget.items)) _reset();
  }

  List<OrvainInboxItem> get _live =>
      widget.items.where((i) => !_gone.contains(i.id)).toList();

  int _count(OrvainInboxTopic? tab) => _live
      .where((i) => _unread.contains(i.id) && (tab == null || i.topic == tab))
      .length;

  void _setRead(String id, bool read) {
    if (_unread.contains(id) != read) return;
    setState(() => read ? _unread.remove(id) : _unread.add(id));
    widget.onReadChange?.call(id, read);
  }

  void _hide(OrvainInboxItem item, {required bool snooze}) {
    setState(() => _gone.add(item.id));
    if (snooze) {
      widget.onSnooze?.call(item.id, true);
    } else {
      widget.onArchive?.call(item.id, true);
    }
    OrvainToast.show(
      context,
      title: snooze ? 'Snoozed until tomorrow' : 'Archived',
      duration: const Duration(seconds: 5),
      action: OrvainToastAction(
        label: 'Undo',
        onPressed: () {
          if (!mounted) return;
          setState(() => _gone.remove(item.id));
          if (snooze) {
            widget.onSnooze?.call(item.id, false);
          } else {
            widget.onArchive?.call(item.id, false);
          }
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final now = widget.now ?? DateTime.now();
    final ready = widget.state == OrvainFeedState.ready;
    final n = _count(null);
    final rows = _live.where((i) => _tab == null || i.topic == _tab).toList();
    final today = DateTime(now.year, now.month, now.day);
    final groups = <String, List<OrvainInboxItem>>{};
    for (final r in rows) {
      final d = DateTime(r.at.year, r.at.month, r.at.day);
      final diff = today.difference(d).inDays;
      final label = diff <= 0
          ? 'Today'
          : diff == 1
              ? 'Yesterday'
              : 'Earlier';
      (groups[label] ??= []).add(r);
    }

    final markAll = OrvainButton(
      label: 'Mark all read',
      variant: OrvainButtonVariant.tertiary,
      intent: OrvainButtonIntent.neutral,
      size: OrvainButtonSize.xs,
      pill: true,
      onPressed: ready && n > 0
          ? () {
              setState(() => _unread.clear());
              widget.onMarkAllRead?.call();
            }
          : null,
    );
    final narrow = MediaQuery.sizeOf(context).width < 480;
    final header = Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      spacing: OrvainSpacing.space3,
      children: [
        const OrvainFeedLeadView(OrvainFeedLead.glyph(OrvainFeedGlyph.bell),
            size: 40),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Wrap(
                spacing: OrvainSpacing.space2,
                runSpacing: OrvainSpacing.space1,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Semantics(
                    header: true,
                    child: Text(widget.title,
                        style: theme.text.h5.copyWith(color: c.contentPrimary)),
                  ),
                  if (ready)
                    OrvainBadge(
                      label: n > 0 ? '$n new' : 'All read',
                      intent: n > 0
                          ? OrvainBadgeIntent.brand
                          : OrvainBadgeIntent.neutral,
                      size: OrvainBadgeSize.sm,
                      appearance: OrvainBadgeAppearance.lighter,
                    ),
                ],
              ),
              if (widget.subtitle != null)
                Text(widget.subtitle!,
                    style: theme.text.bodySm.copyWith(color: c.contentMuted)),
            ],
          ),
        ),
        if (!narrow) markAll,
      ],
    );

    String tabLabel(String name, OrvainInboxTopic? t) =>
        ready ? '$name ${_count(t)}' : name;

    final tabs = OrvainSegmentedControl<int>(
      expand: true,
      pill: false,
      value: _tab == null ? 0 : (_tab == OrvainInboxTopic.mentions ? 1 : 2),
      onChanged: (v) => setState(() => _tab = switch (v) {
            1 => OrvainInboxTopic.mentions,
            2 => OrvainInboxTopic.following,
            _ => null,
          }),
      segments: [
        OrvainSegment(value: 0, label: tabLabel('All', null)),
        OrvainSegment(
            value: 1, label: tabLabel('Mentions', OrvainInboxTopic.mentions)),
        OrvainSegment(
            value: 2, label: tabLabel('Following', OrvainInboxTopic.following)),
      ],
    );

    final Widget body = switch (widget.state) {
      OrvainFeedState.loading => const OrvainFeedSkeleton(),
      OrvainFeedState.empty => const OrvainFeedMessage(
          title: 'You’re all caught up',
          text: 'New notifications will show up here.'),
      OrvainFeedState.error => OrvainFeedMessage(
          title: 'Couldn’t load notifications',
          text: 'Check your connection and try again.',
          onRetry: widget.onRetry),
      OrvainFeedState.ready => rows.isEmpty
          ? OrvainFeedMessage(
              title: _tab == null ? 'You’re all caught up' : 'Nothing here',
              text: 'New notifications will show up here.')
          : Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              mainAxisSize: MainAxisSize.min,
              children: [
                for (final g in groups.entries) ...[
                  Padding(
                    padding: const EdgeInsets.fromLTRB(
                        OrvainSpacing.space1,
                        OrvainSpacing.space4,
                        OrvainSpacing.space1,
                        OrvainSpacing.space1),
                    child: Semantics(
                      header: true,
                      child: Text(g.key,
                          style: theme.text.labelMdMedium
                              .copyWith(color: c.contentMuted)),
                    ),
                  ),
                  for (final r in g.value)
                    _InboxRow(
                      key: ValueKey(r.id),
                      item: r,
                      now: now,
                      today: g.key == 'Today',
                      unread: _unread.contains(r.id),
                      selected: _selected == r.id,
                      following: _following.contains(r.id),
                      mine: _mine[r.id] ?? const {},
                      onOpen: () {
                        setState(() => _selected = r.id);
                        _setRead(r.id, true);
                        widget.onOpen?.call(r.id);
                      },
                      onDot: () => _setRead(r.id, !_unread.contains(r.id)),
                      onArchive: () => _hide(r, snooze: false),
                      onSnooze: () => _hide(r, snooze: true),
                      onReact: (emoji) {
                        final m = _mine[r.id] ??= {};
                        final next = !(m[emoji] ?? false);
                        setState(() => m[emoji] = next);
                        widget.onReact?.call(r.id, emoji, next);
                      },
                      onFollow: () {
                        final next = !_following.contains(r.id);
                        setState(() => next
                            ? _following.add(r.id)
                            : _following.remove(r.id));
                        widget.onFollow?.call(r.id, next);
                      },
                      onFile: () => widget.onFileOpen?.call(r.id),
                    ),
                ],
              ],
            ),
    };

    return Container(
      padding: const EdgeInsets.all(OrvainSpacing.space4),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        boxShadow: theme.shadows.soft,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          header,
          if (narrow)
            Align(alignment: AlignmentDirectional.centerEnd, child: markAll),
          const SizedBox(height: OrvainSpacing.space4),
          tabs,
          body,
        ],
      ),
    );
  }
}

class _InboxRow extends StatefulWidget {
  const _InboxRow({
    super.key,
    required this.item,
    required this.now,
    required this.today,
    required this.unread,
    required this.selected,
    required this.following,
    required this.mine,
    required this.onOpen,
    required this.onDot,
    required this.onArchive,
    required this.onSnooze,
    required this.onReact,
    required this.onFollow,
    required this.onFile,
  });

  final OrvainInboxItem item;
  final DateTime now;
  final bool today;
  final bool unread;
  final bool selected;
  final bool following;
  final Map<String, bool> mine;
  final VoidCallback onOpen;
  final VoidCallback onDot;
  final VoidCallback onArchive;
  final VoidCallback onSnooze;
  final ValueChanged<String> onReact;
  final VoidCallback onFollow;
  final VoidCallback onFile;

  @override
  State<_InboxRow> createState() => _InboxRowState();
}

class _InboxRowState extends State<_InboxRow> {
  bool _hover = false;
  bool _focus = false;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final r = widget.item;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final showActions = _hover || _focus || widget.selected;
    final time = widget.today
        ? orvainFeedRelativeTime(r.at, widget.now)
        : orvainFeedClock(r.at);

    final extras = <Widget>[
      if (r.line != null)
        Text.rich(
            OrvainFeedSpan.build(context, r.line!, plainColor: c.contentMuted),
            style: theme.text.bodyMd),
      if (r.reactions.isNotEmpty)
        Wrap(
          spacing: OrvainSpacing.space1p5,
          runSpacing: OrvainSpacing.space1p5,
          children: [
            for (final x in r.reactions)
              _Reaction(
                emoji: x.emoji,
                count: x.count -
                    (x.mine ? 1 : 0) +
                    ((widget.mine[x.emoji] ?? false) ? 1 : 0),
                mine: widget.mine[x.emoji] ?? false,
                onPressed: () => widget.onReact(x.emoji),
              ),
          ],
        ),
      if (r.quote != null)
        Container(
          padding: const EdgeInsets.symmetric(
              horizontal: OrvainSpacing.space3, vertical: OrvainSpacing.space2),
          decoration: BoxDecoration(
            color: c.surfaceSofter,
            borderRadius: BorderRadius.circular(OrvainRadius.lg),
          ),
          child: Text.rich(
            TextSpan(children: [
              WidgetSpan(
                alignment: PlaceholderAlignment.middle,
                child: Container(
                  margin: const EdgeInsets.only(right: OrvainSpacing.space1p5),
                  padding: const EdgeInsets.symmetric(
                      horizontal: OrvainSpacing.space1p5, vertical: 1),
                  decoration: BoxDecoration(
                    color: c.surfaceLight,
                    borderRadius: BorderRadius.circular(OrvainRadius.tag),
                  ),
                  child: Text(r.quote!.mention,
                      style: theme.text.labelLMedium
                          .copyWith(color: c.brandContentDefault)),
                ),
              ),
              TextSpan(text: r.quote!.text),
            ]),
            style: theme.text.bodyMd.copyWith(color: c.contentSecondary),
          ),
        ),
      if (r.follow)
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: OrvainButton(
            label: widget.following ? 'Following' : 'Follow back',
            variant: widget.following
                ? OrvainButtonVariant.white
                : OrvainButtonVariant.primary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: widget.onFollow,
          ),
        ),
      if (r.file != null)
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: OrvainInteractive(
            onPressed: widget.onFile,
            semanticLabel: 'Open ${r.file!.name}',
            builder: (context, states) => OrvainFocusRing(
              visible: states.contains(WidgetState.focused),
              color: c.focusRing,
              radius: OrvainRadius.lg,
              child: AnimatedContainer(
                duration: still ? Duration.zero : OrvainMotion.durationFast,
                padding: const EdgeInsets.all(OrvainSpacing.space2),
                constraints: const BoxConstraints(maxWidth: 300),
                decoration: BoxDecoration(
                  color: states.contains(WidgetState.hovered)
                      ? c.surfaceMuted
                      : c.surfaceSofter,
                  borderRadius: BorderRadius.circular(OrvainRadius.lg),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: OrvainSpacing.space3,
                  children: [
                    OrvainFileTypeIcon(type: r.file!.type, size: 40),
                    Flexible(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(r.file!.name,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: theme.text.labelLMedium
                                  .copyWith(color: c.contentPrimary)),
                          if (r.file!.meta != null)
                            Text(r.file!.meta!,
                                style: theme.text.bodySm
                                    .copyWith(color: c.contentMuted)),
                        ],
                      ),
                    ),
                    const SizedBox(width: OrvainSpacing.space2),
                  ],
                ),
              ),
            ),
          ),
        ),
    ];

    return MouseRegion(
      onEnter: (_) => setState(() => _hover = true),
      onExit: (_) => setState(() => _hover = false),
      child: Focus(
        onFocusChange: (v) => setState(() => _focus = v),
        onKeyEvent: (node, event) {
          if (event is! KeyDownEvent) return KeyEventResult.ignored;
          final k = event.logicalKey;
          if (k == LogicalKeyboardKey.enter) {
            widget.onOpen();
          } else if (k == LogicalKeyboardKey.keyU) {
            widget.onDot();
          } else if (k == LogicalKeyboardKey.keyE) {
            widget.onArchive();
          } else if (k == LogicalKeyboardKey.keyH) {
            widget.onSnooze();
          } else {
            return KeyEventResult.ignored;
          }
          return KeyEventResult.handled;
        },
        child: Semantics(
          container: true,
          label: [
            if (widget.unread) 'Unread.',
            OrvainFeedSpan.plainText(r.sentence),
            time,
          ].join(' '),
          onTap: widget.onOpen,
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: widget.onOpen,
            child: OrvainFocusRing(
              visible: _focus,
              color: c.focusRing,
              radius: OrvainRadius.lg,
              offset: -2,
              child: AnimatedContainer(
                duration: still ? Duration.zero : OrvainMotion.durationFast,
                padding: const EdgeInsets.symmetric(
                    horizontal: OrvainSpacing.space1,
                    vertical: OrvainSpacing.space3),
                decoration: BoxDecoration(
                  color: widget.selected
                      ? c.surfaceSofter
                      : _hover
                          ? c.surfaceSofter
                          : null,
                  borderRadius: BorderRadius.circular(OrvainRadius.lg),
                ),
                child: Stack(
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      spacing: OrvainSpacing.space3,
                      children: [
                        OrvainFeedLeadView(r.lead, size: 40),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisSize: MainAxisSize.min,
                            spacing: OrvainSpacing.space2,
                            children: [
                              ExcludeSemantics(
                                child: Text.rich(
                                  OrvainFeedSpan.build(context, r.sentence),
                                  style: theme.text.bodyMd,
                                ),
                              ),
                              ...extras,
                            ],
                          ),
                        ),
                        Padding(
                          padding: const EdgeInsets.only(top: 2),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            spacing: OrvainSpacing.space1,
                            children: [
                              OrvainTooltip(
                                message: orvainFeedFullTime(r.at),
                                child: Text(time,
                                    style: theme.text.bodySm
                                        .copyWith(color: c.contentMuted)),
                              ),
                              OrvainUnreadDot(
                                  unread: widget.unread,
                                  onPressed: widget.onDot),
                            ],
                          ),
                        ),
                      ],
                    ),
                    PositionedDirectional(
                      end: 0,
                      top: 24,
                      child: IgnorePointer(
                        ignoring: !showActions,
                        child: AnimatedOpacity(
                          opacity: showActions ? 1 : 0,
                          duration:
                              still ? Duration.zero : OrvainMotion.durationFast,
                          child: _Gutter(
                              onSnooze: widget.onSnooze,
                              onArchive: widget.onArchive),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _Reaction extends StatelessWidget {
  const _Reaction({
    required this.emoji,
    required this.count,
    required this.mine,
    required this.onPressed,
  });

  final String emoji;
  final int count;
  final bool mine;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      toggled: mine,
      semanticLabel: '$emoji $count',
      builder: (context, states) => OrvainFocusRing(
        visible: states.contains(WidgetState.focused),
        color: c.focusRing,
        radius: OrvainRadius.full,
        child: Container(
          height: 28,
          padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space2),
          decoration: BoxDecoration(
            color: mine
                ? c.brandSurfaceTint
                : states.contains(WidgetState.hovered)
                    ? c.surfaceMuted
                    : c.surfaceLight,
            borderRadius: BorderRadius.circular(OrvainRadius.full),
            border:
                Border.all(color: mine ? c.brandBorderSoft : c.borderSubtle),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            spacing: OrvainSpacing.space1,
            children: [
              Text(emoji, style: const TextStyle(fontSize: 14, height: 1)),
              Text('$count',
                  style: theme.text.labelMdMedium.copyWith(
                      color:
                          mine ? c.brandContentDefault : c.contentSecondary)),
            ],
          ),
        ),
      ),
    );
  }
}

class _Gutter extends StatelessWidget {
  const _Gutter({required this.onSnooze, required this.onArchive});

  final VoidCallback onSnooze;
  final VoidCallback onArchive;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Container(
      padding: const EdgeInsets.all(2),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.full),
        border: Border.all(color: c.borderSubtle),
        boxShadow: theme.shadows.soft,
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          OrvainTooltip(
            message: 'Snooze',
            child: OrvainButton.icon(
              icon: const _GutterIcon(clock: true),
              semanticLabel: 'Snooze',
              variant: OrvainButtonVariant.quiet,
              size: OrvainButtonSize.xxs,
              pill: true,
              onPressed: onSnooze,
            ),
          ),
          OrvainTooltip(
            message: 'Archive',
            child: OrvainButton.icon(
              icon: const _GutterIcon(clock: false),
              semanticLabel: 'Archive',
              variant: OrvainButtonVariant.quiet,
              size: OrvainButtonSize.xxs,
              pill: true,
              onPressed: onArchive,
            ),
          ),
        ],
      ),
    );
  }
}

class _GutterIcon extends StatelessWidget {
  const _GutterIcon({required this.clock});

  final bool clock;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    return SizedBox.square(
      dimension: icons.size ?? 14,
      child: CustomPaint(
        painter: _GutterPainter(
            clock, icons.color ?? context.orvain.colors.contentPrimary),
      ),
    );
  }
}

class _GutterPainter extends CustomPainter {
  _GutterPainter(this.clock, this.color);

  final bool clock;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    if (clock) {
      canvas.drawCircle(const Offset(10, 10.5), 6.5, p);
      canvas.drawPath(
          Path()
            ..moveTo(10, 7.5)
            ..lineTo(10, 10.5)
            ..lineTo(12, 12),
          p);
      canvas.drawLine(const Offset(3, 4.5), const Offset(5, 2.5), p);
      canvas.drawLine(const Offset(17, 4.5), const Offset(15, 2.5), p);
    } else {
      canvas.drawRRect(
          RRect.fromRectAndRadius(
              const Rect.fromLTWH(3, 4, 14, 4), const Radius.circular(1.2)),
          p);
      canvas.drawPath(
          Path()
            ..moveTo(4.5, 8)
            ..lineTo(4.5, 15)
            ..quadraticBezierTo(4.5, 16.5, 6, 16.5)
            ..lineTo(14, 16.5)
            ..quadraticBezierTo(15.5, 16.5, 15.5, 15)
            ..lineTo(15.5, 8)
            ..moveTo(8.5, 11)
            ..lineTo(11.5, 11),
          p);
    }
  }

  @override
  bool shouldRepaint(_GutterPainter old) =>
      old.clock != clock || old.color != color;
}
