import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// How a piece of a feed sentence is set.
enum OrvainFeedSpanStyle {
  /// Muted body text (the verbs).
  plain,

  /// Ink, semibold (the actor and the objects).
  strong,

  /// A channel ("#design"), set like [strong].
  channel,

  /// A quote, in the body colour.
  quote,

  /// A new name, set like [strong].
  renamed,

  /// An old name, struck through.
  deleted,
}

/// A piece of a feed sentence.
///
/// ```dart
/// const [OrvainFeedSpan.strong('Ava Rios'), OrvainFeedSpan(' renamed it')]
/// ```
@immutable
class OrvainFeedSpan {
  /// Plain text.
  const OrvainFeedSpan(this.text, {this.style = OrvainFeedSpanStyle.plain});

  /// Ink, semibold text.
  const OrvainFeedSpan.strong(this.text) : style = OrvainFeedSpanStyle.strong;

  /// A channel name.
  const OrvainFeedSpan.channel(this.text) : style = OrvainFeedSpanStyle.channel;

  /// A quote.
  const OrvainFeedSpan.quote(this.text) : style = OrvainFeedSpanStyle.quote;

  /// The text.
  final String text;

  /// How it is set.
  final OrvainFeedSpanStyle style;

  /// The spans as one plain string, for labels.
  static String plainText(List<OrvainFeedSpan> spans) =>
      spans.map((s) => s.text).join();

  /// The spans as a [TextSpan] in the feed's colours.
  static TextSpan build(BuildContext context, List<OrvainFeedSpan> spans,
      {Color? plainColor}) {
    final c = context.orvain.colors;
    return TextSpan(children: [
      for (final s in spans)
        TextSpan(
          text: s.text,
          style: switch (s.style) {
            OrvainFeedSpanStyle.plain =>
              TextStyle(color: plainColor ?? c.contentSecondary),
            OrvainFeedSpanStyle.quote => TextStyle(color: c.contentSecondary),
            OrvainFeedSpanStyle.deleted => TextStyle(
                color: c.contentMuted,
                decoration: TextDecoration.lineThrough,
                decorationColor: c.contentMuted),
            _ =>
              TextStyle(color: c.contentPrimary, fontWeight: FontWeight.w600),
          },
        ),
    ]);
  }
}

/// The glyphs a feed lead square can show.
enum OrvainFeedGlyph {
  /// A pencil.
  edit,

  /// A person with a plus.
  userAdd,

  /// A pin.
  pin,

  /// A calendar.
  calendar,

  /// A bell.
  bell,

  /// A flag.
  flag,

  /// An open book.
  book,

  /// A rocket.
  rocket,
}

/// The colour of a feed lead square.
enum OrvainFeedTone {
  /// Brand blue on a blue tint.
  brand,

  /// Ink on a grey disc.
  ink,

  /// Green on a green tint.
  success,

  /// Grey on a grey disc.
  grey,

  /// Purple on a purple tint.
  purple,
}

/// Draws an [OrvainFeedGlyph] in a 20 × 20 box.
class OrvainFeedGlyphIcon extends StatelessWidget {
  /// Creates the glyph.
  const OrvainFeedGlyphIcon(this.glyph, {super.key, this.color, this.size});

  /// Which glyph.
  final OrvainFeedGlyph glyph;

  /// The line colour (default: the surrounding icon colour).
  final Color? color;

  /// Width and height (default: the surrounding icon size, or 20).
  final double? size;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    return SizedBox.square(
      dimension: size ?? icons.size ?? 20,
      child: CustomPaint(
        painter: _FeedGlyphPainter(glyph,
            color ?? icons.color ?? context.orvain.colors.contentPrimary),
      ),
    );
  }
}

/// The leading picture of a feed row: a person's face (initials, or
/// [image]) or a glyph in a round tinted square. A square never reads as a
/// person.
@immutable
class OrvainFeedLead {
  /// A person.
  const OrvainFeedLead.face(this.name,
      {this.image, this.tone = OrvainAvatarTone.neutral})
      : glyph = null,
        icon = null,
        feedTone = OrvainFeedTone.grey,
        secondName = null;

  /// Two people folded into a duo.
  const OrvainFeedLead.duo(this.name, String this.secondName)
      : image = null,
        tone = OrvainAvatarTone.neutral,
        glyph = null,
        icon = null,
        feedTone = OrvainFeedTone.grey;

  /// A glyph in a tinted circle.
  const OrvainFeedLead.glyph(OrvainFeedGlyph this.glyph,
      {OrvainFeedTone tone = OrvainFeedTone.grey})
      : feedTone = tone,
        name = null,
        image = null,
        tone = OrvainAvatarTone.neutral,
        icon = null,
        secondName = null;

  /// Any 20px widget in a tinted circle.
  const OrvainFeedLead.icon(Widget this.icon,
      {OrvainFeedTone tone = OrvainFeedTone.grey})
      : feedTone = tone,
        name = null,
        image = null,
        tone = OrvainAvatarTone.neutral,
        glyph = null,
        secondName = null;

  /// The person's name (face and duo).
  final String? name;

  /// The second person's name (duo).
  final String? secondName;

  /// The person's picture (face).
  final ImageProvider? image;

  /// The initials colour (face).
  final OrvainAvatarTone tone;

  /// The glyph (glyph).
  final OrvainFeedGlyph? glyph;

  /// A custom icon (icon).
  final Widget? icon;

  /// The circle's colour (glyph and icon).
  final OrvainFeedTone feedTone;
}

/// Draws an [OrvainFeedLead] at 36px.
class OrvainFeedLeadView extends StatelessWidget {
  /// Draws [lead].
  const OrvainFeedLeadView(this.lead, {super.key, this.size = 36});

  /// What to draw.
  final OrvainFeedLead lead;

  /// The diameter.
  final double size;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    if (lead.secondName != null) {
      final d = size * 0.72;
      return ExcludeSemantics(
        child: SizedBox(
          width: size * 1.3,
          height: size,
          child: Stack(children: [
            Positioned(
                left: 0, top: 0, child: OrvainAvatar(name: lead.name, size: d)),
            Positioned(
              right: 0,
              bottom: 0,
              child: Container(
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: c.surfaceLight, width: 2),
                ),
                child: OrvainAvatar(
                    name: lead.secondName,
                    size: d,
                    tone: OrvainAvatarTone.brand),
              ),
            ),
          ]),
        ),
      );
    }
    if (lead.name != null) {
      return ExcludeSemantics(
        child: OrvainAvatar(
            name: lead.name, image: lead.image, size: size, tone: lead.tone),
      );
    }
    final (Color bg, Color fg) = switch (lead.feedTone) {
      OrvainFeedTone.brand => (c.brandSurfaceTint, c.brandContentDefault),
      OrvainFeedTone.ink => (c.surfaceMuted, c.contentPrimary),
      OrvainFeedTone.success => (c.successSurfaceSoft, c.successContentDefault),
      OrvainFeedTone.grey => (c.surfaceMuted, c.contentSecondary),
      OrvainFeedTone.purple => (c.surfacePurpleClear, c.contentPurple),
    };
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        alignment: Alignment.center,
        decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
        child: IconTheme(
          data: IconThemeData(color: fg, size: size * 0.52),
          child: lead.icon ??
              (lead.glyph == null
                  ? const SizedBox.shrink()
                  : OrvainFeedGlyphIcon(lead.glyph!)),
        ),
      ),
    );
  }
}

/// "4 min", "2 h", "3 d" from [at] to [now].
String orvainFeedRelativeTime(DateTime at, DateTime now) {
  final m = now.difference(at).inMinutes;
  if (m < 1) return 'now';
  if (m < 60) return '$m min';
  if (m < 60 * 24) return '${m ~/ 60} h';
  return '${m ~/ (60 * 24)} d';
}

/// "Monday, Nov 9, 2026 at 10:54 AM": the full date for tooltips.
String orvainFeedFullTime(DateTime at) {
  const days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday'
  ];
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec'
  ];
  return '${days[at.weekday - 1]}, ${months[at.month - 1]} ${at.day}, '
      '${at.year} at ${orvainFeedClock(at)}';
}

/// "3:02 PM".
String orvainFeedClock(DateTime at) {
  final h = at.hour % 12 == 0 ? 12 : at.hour % 12;
  final m = at.minute.toString().padLeft(2, '0');
  return '$h:$m ${at.hour < 12 ? 'AM' : 'PM'}';
}

/// One thing that happened in a thread.
@immutable
class OrvainFeedEvent {
  /// Creates an event.
  const OrvainFeedEvent({
    required this.id,
    required this.lead,
    required this.sentence,
    required this.at,
    this.line,
    this.unread = false,
    this.channel,
    this.link,
  });

  /// A stable id, passed back in the callbacks.
  final String id;

  /// A face or a glyph square.
  final OrvainFeedLead lead;

  /// The sentence: the actor and the objects in ink, the verbs muted.
  final List<OrvainFeedSpan> sentence;

  /// A second line (a quote, "Was …", a time span).
  final List<OrvainFeedSpan>? line;

  /// When it happened.
  final DateTime at;

  /// Unread at the start.
  final bool unread;

  /// The channel it happened in: adds "Open in channel".
  final String? channel;

  /// What Copy link copies.
  final String? link;
}

/// A day of events under a small label.
@immutable
class OrvainFeedDay {
  /// Creates a day.
  const OrvainFeedDay({required this.label, required this.events});

  /// "Today".
  final String label;

  /// The events, newest first.
  final List<OrvainFeedEvent> events;
}

/// What a feed block shows.
enum OrvainFeedState {
  /// The rows.
  ready,

  /// Placeholder rows.
  loading,

  /// The empty look.
  empty,

  /// The could-not-load look with Try again.
  error,
}

/// Event rows: what the system writes into a thread, as inbox rows with a
/// time, a day and a voice.
///
/// ```dart
/// OrvainEventRowsBlock() // the demo
/// OrvainEventRowsBlock(
///   subtitle: 'Launch · #design',
///   days: myDays,
///   onReadChange: (id, read) => save(id, read),
/// )
/// ```
///
/// A face or an icon square, one sentence, the time (with the full date in
/// a tooltip) and a dot that settles once the row is read. Open in the
/// channel and Copy link sit in a small pill over the row on hover, focus
/// or tap. Keys on a focused row: Enter opens the channel, U marks it
/// unread.
class OrvainEventRowsBlock extends StatefulWidget {
  /// Creates the block. Without [days] it shows the demo thread.
  OrvainEventRowsBlock({
    super.key,
    this.title = 'Activity',
    String? subtitle,
    List<OrvainFeedDay>? days,
    DateTime? now,
    this.state = OrvainFeedState.ready,
    this.onReadChange,
    this.onMarkAllRead,
    this.onOpenChannel,
    this.onCopyLink,
    this.onRetry,
  })  : days = days ?? demoDays(),
        subtitle = subtitle ?? (days == null ? demoSubtitle : null),
        now = now ?? (days == null ? demoNow : null);

  /// The demo's "now", so the relative times stay put.
  static final DateTime demoNow = DateTime(2026, 11, 9, 10, 58);

  /// The demo's subtitle.
  static const String demoSubtitle =
      'Command menu keyboard navigation · #f-insights';

  /// The demo content the web block ships with.
  static List<OrvainFeedDay> demoDays() {
    DateTime ago(int m) => demoNow.subtract(Duration(minutes: m));
    return [
      OrvainFeedDay(label: 'Today', events: [
        OrvainFeedEvent(
          id: 'e1',
          lead: const OrvainFeedLead.glyph(OrvainFeedGlyph.edit,
              tone: OrvainFeedTone.brand),
          sentence: const [
            OrvainFeedSpan.strong('Ava Rios'),
            OrvainFeedSpan(' renamed this thread to '),
            OrvainFeedSpan('“Command menu keyboard navigation”',
                style: OrvainFeedSpanStyle.renamed),
          ],
          line: const [OrvainFeedSpan('Was “Command menu polish”')],
          at: ago(4),
          unread: true,
          link: 'https://orvain.dev/t/f-insights#e1',
        ),
        OrvainFeedEvent(
          id: 'e2',
          lead: const OrvainFeedLead.face('Mia Kwan'),
          sentence: const [
            OrvainFeedSpan.strong('Mia Kwan'),
            OrvainFeedSpan(' sent a message in '),
            OrvainFeedSpan.channel('#f-insights'),
          ],
          line: const [
            OrvainFeedSpan.quote(
                '“Can someone check the focus ring on the chips?”')
          ],
          at: ago(12),
          unread: true,
          channel: '#f-insights',
          link: 'https://orvain.dev/t/f-insights#e2',
        ),
        OrvainFeedEvent(
          id: 'e3',
          lead: const OrvainFeedLead.glyph(OrvainFeedGlyph.userAdd,
              tone: OrvainFeedTone.brand),
          sentence: const [
            OrvainFeedSpan.strong('Tom Beck'),
            OrvainFeedSpan(' added '),
            OrvainFeedSpan.strong('Priya Shah'),
            OrvainFeedSpan(' and '),
            OrvainFeedSpan.strong('Sam Reid'),
            OrvainFeedSpan(' to the thread'),
          ],
          line: const [OrvainFeedSpan('9 people in this thread')],
          at: ago(38),
          link: 'https://orvain.dev/t/f-insights#e3',
        ),
        OrvainFeedEvent(
          id: 'e4',
          lead: const OrvainFeedLead.glyph(OrvainFeedGlyph.pin,
              tone: OrvainFeedTone.ink),
          sentence: const [
            OrvainFeedSpan.strong('Jon Park'),
            OrvainFeedSpan(' pinned a message from '),
            OrvainFeedSpan.strong('Mia Kwan'),
          ],
          line: const [
            OrvainFeedSpan.quote('“Chip states are final for review.”')
          ],
          at: ago(64),
          link: 'https://orvain.dev/t/f-insights#e4',
        ),
      ]),
      OrvainFeedDay(label: 'Yesterday', events: [
        OrvainFeedEvent(
          id: 'e5',
          lead: const OrvainFeedLead.glyph(OrvainFeedGlyph.calendar,
              tone: OrvainFeedTone.success),
          sentence: const [
            OrvainFeedSpan.strong('Lena Ortiz'),
            OrvainFeedSpan(' scheduled '),
            OrvainFeedSpan.strong('Keyboard review'),
          ],
          line: const [OrvainFeedSpan('Monday, Nov 9 · 10:30 – 11:00 AM')],
          at: ago(60 * 22),
          link: 'https://orvain.dev/t/f-insights#e5',
        ),
      ]),
    ];
  }

  /// The heading.
  final String title;

  /// The line under it (the thread and its channel).
  final String? subtitle;

  /// The events, grouped by day, newest first.
  final List<OrvainFeedDay> days;

  /// What "now" is for the relative times. Defaults to the real clock.
  final DateTime? now;

  /// Rows, placeholders, the empty look or the error look.
  final OrvainFeedState state;

  /// An event was read (tap or focus) or marked unread (U).
  final void Function(String id, bool read)? onReadChange;

  /// Mark all read was pressed.
  final VoidCallback? onMarkAllRead;

  /// Open in channel was pressed (or Enter on the row).
  final ValueChanged<OrvainFeedEvent>? onOpenChannel;

  /// Copy link was pressed. The link is also put on the clipboard.
  final ValueChanged<OrvainFeedEvent>? onCopyLink;

  /// Try again was pressed in the error look.
  final VoidCallback? onRetry;

  @override
  State<OrvainEventRowsBlock> createState() => _OrvainEventRowsBlockState();
}

class _OrvainEventRowsBlockState extends State<OrvainEventRowsBlock> {
  late Set<String> _unread = _initial();
  String? _selected;
  String? _copied;

  Set<String> _initial() => {
        for (final d in widget.days)
          for (final e in d.events)
            if (e.unread) e.id,
      };

  @override
  void didUpdateWidget(OrvainEventRowsBlock old) {
    super.didUpdateWidget(old);
    if (!identical(old.days, widget.days)) _unread = _initial();
  }

  void _read(String id, bool read) {
    if (_unread.contains(id) != read) return;
    setState(() => read ? _unread.remove(id) : _unread.add(id));
    widget.onReadChange?.call(id, read);
  }

  void _copy(OrvainFeedEvent e) {
    final link = e.link;
    if (link != null) Clipboard.setData(ClipboardData(text: link));
    setState(() => _copied = e.id);
    widget.onCopyLink?.call(e);
    OrvainToast.show(context, title: 'Link copied');
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final now = widget.now ?? DateTime.now();
    final n = _unread.length;
    final ready = widget.state == OrvainFeedState.ready;

    final header = Wrap(
      alignment: WrapAlignment.spaceBetween,
      crossAxisAlignment: WrapCrossAlignment.center,
      spacing: OrvainSpacing.space3,
      runSpacing: OrvainSpacing.space2,
      children: [
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Semantics(
              header: true,
              child: Text(widget.title,
                  style: theme.text.h5.copyWith(color: c.contentPrimary)),
            ),
            if (widget.subtitle != null)
              Text(widget.subtitle!,
                  style: theme.text.bodySm.copyWith(color: c.contentMuted)),
          ],
        ),
        Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space2,
          children: [
            if (ready && n > 0)
              OrvainBadge(
                  label: '$n new',
                  size: OrvainBadgeSize.sm,
                  appearance: OrvainBadgeAppearance.lighter),
            OrvainButton(
              label: 'Mark all read',
              variant: OrvainButtonVariant.tertiary,
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.xs,
              pill: true,
              leading: const _DoubleCheck(),
              onPressed: ready && n > 0
                  ? () {
                      setState(() => _unread.clear());
                      widget.onMarkAllRead?.call();
                    }
                  : null,
            ),
          ],
        ),
      ],
    );

    final Widget body = switch (widget.state) {
      OrvainFeedState.loading => const OrvainFeedSkeleton(),
      OrvainFeedState.empty => OrvainFeedMessage(
          title: 'Nothing here yet',
          text: 'Changes to this thread will show up here.'),
      OrvainFeedState.error => OrvainFeedMessage(
          title: 'Couldn’t load the activity',
          text: 'Check your connection and try again.',
          onRetry: widget.onRetry),
      OrvainFeedState.ready => Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            for (final d in widget.days) ...[
              Padding(
                padding: const EdgeInsets.fromLTRB(
                    OrvainSpacing.space2,
                    OrvainSpacing.space4,
                    OrvainSpacing.space2,
                    OrvainSpacing.space1),
                child: Semantics(
                  header: true,
                  child: Text(d.label,
                      style: theme.text.labelMdMedium
                          .copyWith(color: c.contentMuted)),
                ),
              ),
              for (final e in d.events)
                _EventRow(
                  event: e,
                  now: now,
                  unread: _unread.contains(e.id),
                  selected: _selected == e.id,
                  copied: _copied == e.id,
                  onTap: () {
                    setState(() => _selected = e.id);
                    _read(e.id, true);
                  },
                  onUnread: () => _read(e.id, false),
                  onOpen: e.channel == null
                      ? null
                      : () => widget.onOpenChannel?.call(e),
                  onCopy: () => _copy(e),
                ),
            ],
          ],
        ),
    };

    return Container(
      padding: const EdgeInsets.fromLTRB(OrvainSpacing.space3,
          OrvainSpacing.space4, OrvainSpacing.space3, OrvainSpacing.space3),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        boxShadow: theme.shadows.soft,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Padding(
            padding:
                const EdgeInsets.symmetric(horizontal: OrvainSpacing.space2),
            child: header,
          ),
          body,
        ],
      ),
    );
  }
}

class _EventRow extends StatefulWidget {
  const _EventRow({
    required this.event,
    required this.now,
    required this.unread,
    required this.selected,
    required this.copied,
    required this.onTap,
    required this.onUnread,
    required this.onOpen,
    required this.onCopy,
  });

  final OrvainFeedEvent event;
  final DateTime now;
  final bool unread;
  final bool selected;
  final bool copied;
  final VoidCallback onTap;
  final VoidCallback onUnread;
  final VoidCallback? onOpen;
  final VoidCallback onCopy;

  @override
  State<_EventRow> createState() => _EventRowState();
}

class _EventRowState extends State<_EventRow> {
  bool _hover = false;
  bool _focus = false;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final e = widget.event;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final showActions = _hover || _focus || widget.selected;
    final label = [
      if (widget.unread) 'Unread.',
      OrvainFeedSpan.plainText(e.sentence),
      orvainFeedRelativeTime(e.at, widget.now),
    ].join(' ');

    return MouseRegion(
      onEnter: (_) => setState(() => _hover = true),
      onExit: (_) => setState(() => _hover = false),
      child: Focus(
        onFocusChange: (v) {
          setState(() => _focus = v);
          if (v) widget.onTap();
        },
        onKeyEvent: (node, event) {
          if (event is! KeyDownEvent) return KeyEventResult.ignored;
          if (event.logicalKey == LogicalKeyboardKey.keyU) {
            widget.onUnread();
            return KeyEventResult.handled;
          }
          if (event.logicalKey == LogicalKeyboardKey.enter &&
              widget.onOpen != null) {
            widget.onOpen!();
            return KeyEventResult.handled;
          }
          return KeyEventResult.ignored;
        },
        child: Semantics(
          container: true,
          label: label,
          onTap: widget.onTap,
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: widget.onTap,
            child: OrvainFocusRing(
              visible: _focus,
              color: c.focusRing,
              radius: OrvainRadius.lg,
              offset: -2,
              child: AnimatedContainer(
                duration: still ? Duration.zero : OrvainMotion.durationFast,
                padding: const EdgeInsets.symmetric(
                    horizontal: OrvainSpacing.space2,
                    vertical: OrvainSpacing.space3),
                decoration: BoxDecoration(
                  color: _hover ? c.surfaceSofter : null,
                  borderRadius: BorderRadius.circular(OrvainRadius.lg),
                ),
                child: Stack(
                  clipBehavior: Clip.none,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      spacing: OrvainSpacing.space3,
                      children: [
                        OrvainFeedLeadView(e.lead),
                        Expanded(
                          child: ExcludeSemantics(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              spacing: OrvainSpacing.space1,
                              children: [
                                Text.rich(
                                  OrvainFeedSpan.build(context, e.sentence),
                                  style: theme.text.bodyMd,
                                ),
                                if (e.line != null)
                                  Text.rich(
                                    OrvainFeedSpan.build(context, e.line!),
                                    style: theme.text.bodyMd,
                                  ),
                              ],
                            ),
                          ),
                        ),
                        Padding(
                          padding: const EdgeInsets.only(top: 2),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            spacing: OrvainSpacing.space2,
                            children: [
                              OrvainTooltip(
                                message: orvainFeedFullTime(e.at),
                                child: Text(
                                  orvainFeedRelativeTime(e.at, widget.now),
                                  style: theme.text.bodySm
                                      .copyWith(color: c.contentMuted),
                                ),
                              ),
                              OrvainUnreadDot(
                                  unread: widget.unread,
                                  onPressed: widget.unread
                                      ? widget.onTap
                                      : widget.onUnread),
                            ],
                          ),
                        ),
                      ],
                    ),
                    Positioned(
                      right: 0,
                      top: -OrvainSpacing.space1,
                      child: IgnorePointer(
                        ignoring: !showActions,
                        child: AnimatedOpacity(
                          opacity: showActions ? 1 : 0,
                          duration:
                              still ? Duration.zero : OrvainMotion.durationFast,
                          child: _ActionPill(
                            onOpen: widget.onOpen,
                            onCopy: widget.onCopy,
                            copied: widget.copied,
                            channel: e.channel,
                          ),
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

/// The unread dot of a feed row: a brand dot while unread, a hollow ring on
/// hover while read. Pressing it toggles.
class OrvainUnreadDot extends StatefulWidget {
  /// Creates the dot.
  const OrvainUnreadDot({super.key, required this.unread, this.onPressed});

  /// Whether the row is unread.
  final bool unread;

  /// Toggles read and unread. Null makes the dot decorative.
  final VoidCallback? onPressed;

  @override
  State<OrvainUnreadDot> createState() => _OrvainUnreadDotState();
}

class _OrvainUnreadDotState extends State<OrvainUnreadDot> {
  bool _hover = false;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return Semantics(
      button: widget.onPressed != null,
      label: widget.unread ? 'Mark as read' : 'Mark as unread',
      child: MouseRegion(
        cursor: widget.onPressed == null
            ? MouseCursor.defer
            : SystemMouseCursors.click,
        onEnter: (_) => setState(() => _hover = true),
        onExit: (_) => setState(() => _hover = false),
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: widget.onPressed,
          child: SizedBox.square(
            dimension: 16,
            child: Center(
              child: Container(
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: widget.unread ? c.brandSurfaceBase : null,
                  border: !widget.unread && _hover
                      ? Border.all(color: c.contentFaint, width: 1.5)
                      : null,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _ActionPill extends StatelessWidget {
  const _ActionPill({
    required this.onOpen,
    required this.onCopy,
    required this.copied,
    required this.channel,
  });

  final VoidCallback? onOpen;
  final VoidCallback onCopy;
  final bool copied;
  final String? channel;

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
          if (onOpen != null)
            OrvainTooltip(
              message: 'Open in $channel',
              child: OrvainButton.icon(
                icon: const _ArrowOut(),
                semanticLabel: 'Open in $channel',
                variant: OrvainButtonVariant.quiet,
                size: OrvainButtonSize.xxs,
                pill: true,
                onPressed: onOpen,
              ),
            ),
          OrvainTooltip(
            message: copied ? 'Copied' : 'Copy link',
            child: OrvainButton.icon(
              icon: copied
                  ? const OrvainGlyphIcon(OrvainGlyph.check)
                  : const _LinkIcon(),
              semanticLabel: copied ? 'Link copied' : 'Copy link',
              variant: OrvainButtonVariant.quiet,
              size: OrvainButtonSize.xxs,
              pill: true,
              onPressed: onCopy,
            ),
          ),
        ],
      ),
    );
  }
}

/// Grey placeholder rows while a feed loads.
class OrvainFeedSkeleton extends StatelessWidget {
  /// Creates the placeholder.
  const OrvainFeedSkeleton({super.key, this.rows = 4});

  /// How many rows.
  final int rows;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    Widget bar(double w) => Container(
          height: 10,
          width: w,
          decoration: BoxDecoration(
            color: c.surfaceMuted,
            borderRadius: BorderRadius.circular(OrvainRadius.full),
          ),
        );
    return Semantics(
      label: 'Loading',
      child: Padding(
        padding: const EdgeInsets.only(top: OrvainSpacing.space4),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (var i = 0; i < rows; i++)
              Padding(
                padding: const EdgeInsets.all(OrvainSpacing.space2),
                child: Row(
                  spacing: OrvainSpacing.space3,
                  children: [
                    Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                          color: c.surfaceMuted, shape: BoxShape.circle),
                    ),
                    Expanded(
                      child: LayoutBuilder(
                        builder: (context, box) => Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          spacing: OrvainSpacing.space2,
                          children: [
                            bar(box.maxWidth * (0.9 - i * 0.1)),
                            bar(box.maxWidth * 0.45),
                          ],
                        ),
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
}

/// The empty or error look of a feed: a title, a line and an optional Try
/// again button.
class OrvainFeedMessage extends StatelessWidget {
  /// Creates the message.
  const OrvainFeedMessage({
    super.key,
    required this.title,
    required this.text,
    this.onRetry,
    this.retryLabel = 'Try again',
  });

  /// The headline.
  final String title;

  /// The line under it.
  final String text;

  /// Shows Try again and calls this.
  final VoidCallback? onRetry;

  /// The retry label.
  final String retryLabel;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Padding(
      padding: const EdgeInsets.symmetric(
          vertical: OrvainSpacing.space8, horizontal: OrvainSpacing.space4),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        spacing: OrvainSpacing.space1,
        children: [
          Text(title,
              textAlign: TextAlign.center,
              style: theme.text.labelLMedium.copyWith(color: c.contentPrimary)),
          Text(text,
              textAlign: TextAlign.center,
              style: theme.text.bodySm.copyWith(color: c.contentMuted)),
          if (onRetry != null)
            Padding(
              padding: const EdgeInsets.only(top: OrvainSpacing.space3),
              child: OrvainButton(
                label: retryLabel,
                variant: OrvainButtonVariant.white,
                size: OrvainButtonSize.xs,
                pill: true,
                onPressed: onRetry,
              ),
            ),
        ],
      ),
    );
  }
}

class _DoubleCheck extends StatelessWidget {
  const _DoubleCheck();

  @override
  Widget build(BuildContext context) => const _Painted(_Shape.doubleCheck);
}

class _ArrowOut extends StatelessWidget {
  const _ArrowOut();

  @override
  Widget build(BuildContext context) => const _Painted(_Shape.arrowOut);
}

class _LinkIcon extends StatelessWidget {
  const _LinkIcon();

  @override
  Widget build(BuildContext context) => const _Painted(_Shape.link);
}

enum _Shape { doubleCheck, arrowOut, link }

class _Painted extends StatelessWidget {
  const _Painted(this.shape);

  final _Shape shape;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    return SizedBox.square(
      dimension: icons.size ?? 16,
      child: CustomPaint(
        painter: _ShapePainter(
            shape, icons.color ?? context.orvain.colors.contentPrimary),
      ),
    );
  }
}

class _ShapePainter extends CustomPainter {
  _ShapePainter(this.shape, this.color);

  final _Shape shape;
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
    switch (shape) {
      case _Shape.doubleCheck:
        canvas.drawPath(
            Path()
              ..moveTo(2.5, 10.5)
              ..lineTo(6, 14)
              ..lineTo(12.5, 6.5)
              ..moveTo(9.5, 13.5)
              ..lineTo(10, 14)
              ..lineTo(17.5, 6.5),
            p);
      case _Shape.arrowOut:
        canvas.drawPath(
            Path()
              ..moveTo(8, 4.5)
              ..lineTo(4.5, 4.5)
              ..lineTo(4.5, 15.5)
              ..lineTo(15.5, 15.5)
              ..lineTo(15.5, 12)
              ..moveTo(10, 10)
              ..lineTo(15.5, 4.5)
              ..moveTo(11.5, 4.5)
              ..lineTo(15.5, 4.5)
              ..lineTo(15.5, 8.5),
            p);
      case _Shape.link:
        canvas.drawPath(
            Path()
              ..moveTo(8.5, 11.5)
              ..lineTo(11.5, 8.5)
              ..moveTo(9, 6)
              ..lineTo(11, 4)
              ..arcToPoint(const Offset(16, 9),
                  radius: const Radius.circular(3.5))
              ..lineTo(14, 11)
              ..moveTo(11, 14)
              ..lineTo(9, 16)
              ..arcToPoint(const Offset(4, 11),
                  radius: const Radius.circular(3.5))
              ..lineTo(6, 9),
            p);
    }
  }

  @override
  bool shouldRepaint(_ShapePainter old) =>
      old.shape != shape || old.color != color;
}

class _FeedGlyphPainter extends CustomPainter {
  _FeedGlyphPainter(this.glyph, this.color);

  final OrvainFeedGlyph glyph;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (glyph) {
      case OrvainFeedGlyph.edit:
        canvas.drawPath(
            Path()
              ..moveTo(4, 16)
              ..lineTo(4.5, 12.5)
              ..lineTo(13, 4)
              ..quadraticBezierTo(14.5, 2.8, 16, 4)
              ..quadraticBezierTo(17.2, 5.5, 16, 7)
              ..lineTo(7.5, 15.5)
              ..close()
              ..moveTo(11.5, 5.5)
              ..lineTo(14.5, 8.5),
            p);
      case OrvainFeedGlyph.userAdd:
        canvas.drawCircle(const Offset(10, 10), 7.5, p);
        canvas.drawCircle(const Offset(9, 8.5), 2.4, p);
        canvas.drawPath(
            Path()
              ..moveTo(4.8, 15.2)
              ..quadraticBezierTo(9, 10.8, 13, 14.2),
            p);
        canvas.drawLine(const Offset(15, 2.5), const Offset(15, 6.5), p);
        canvas.drawLine(const Offset(13, 4.5), const Offset(17, 4.5), p);
      case OrvainFeedGlyph.pin:
        canvas.drawPath(
            Path()
              ..moveTo(11.5, 3)
              ..lineTo(17, 8.5)
              ..lineTo(14.5, 9.5)
              ..lineTo(11.5, 12.5)
              ..lineTo(11.5, 15)
              ..lineTo(5, 8.5)
              ..lineTo(7.5, 8.5)
              ..lineTo(10.5, 5.5)
              ..close()
              ..moveTo(8, 12)
              ..lineTo(3.5, 16.5),
            p);
      case OrvainFeedGlyph.calendar:
        canvas.drawRRect(
            RRect.fromRectAndRadius(const Rect.fromLTWH(3.5, 4.5, 13, 12),
                const Radius.circular(3)),
            p);
        canvas.drawLine(const Offset(3.5, 8.5), const Offset(16.5, 8.5), p);
        canvas.drawLine(const Offset(7, 3), const Offset(7, 6), p);
        canvas.drawLine(const Offset(13, 3), const Offset(13, 6), p);
      case OrvainFeedGlyph.bell:
        canvas.drawPath(
            Path()
              ..moveTo(4.5, 14)
              ..lineTo(15.5, 14)
              ..quadraticBezierTo(14.5, 12.5, 14.5, 10)
              ..lineTo(14.5, 8.5)
              ..arcToPoint(const Offset(5.5, 8.5),
                  radius: const Radius.circular(4.5), clockwise: false)
              ..lineTo(5.5, 10)
              ..quadraticBezierTo(5.5, 12.5, 4.5, 14)
              ..close(),
            p);
        canvas.drawLine(const Offset(8.5, 16.5), const Offset(11.5, 16.5), p);
      case OrvainFeedGlyph.flag:
        canvas.drawPath(
            Path()
              ..moveTo(5, 17)
              ..lineTo(5, 3.5)
              ..lineTo(15, 3.5)
              ..lineTo(12.5, 7.25)
              ..lineTo(15, 11)
              ..lineTo(5, 11),
            p);
      case OrvainFeedGlyph.book:
        canvas.drawPath(
            Path()
              ..moveTo(10, 5.5)
              ..quadraticBezierTo(6.5, 3.5, 2.5, 4.5)
              ..lineTo(2.5, 15)
              ..quadraticBezierTo(6.5, 14, 10, 16)
              ..quadraticBezierTo(13.5, 14, 17.5, 15)
              ..lineTo(17.5, 4.5)
              ..quadraticBezierTo(13.5, 3.5, 10, 5.5)
              ..lineTo(10, 16),
            p);
      case OrvainFeedGlyph.rocket:
        canvas.drawPath(
            Path()
              ..moveTo(10, 2.5)
              ..quadraticBezierTo(14, 6, 13, 12.5)
              ..lineTo(7, 12.5)
              ..quadraticBezierTo(6, 6, 10, 2.5)
              ..close()
              ..moveTo(7, 10)
              ..lineTo(4.5, 13)
              ..lineTo(7, 14)
              ..moveTo(13, 10)
              ..lineTo(15.5, 13)
              ..lineTo(13, 14)
              ..moveTo(9, 15)
              ..lineTo(10, 17.5)
              ..lineTo(11, 15),
            p);
        canvas.drawCircle(const Offset(10, 7.5), 1.3, p);
    }
  }

  @override
  bool shouldRepaint(_FeedGlyphPainter old) =>
      old.glyph != glyph || old.color != color;
}
