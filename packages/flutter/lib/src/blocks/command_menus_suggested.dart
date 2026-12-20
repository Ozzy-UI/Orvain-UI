import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// How a command menu row draws the thing it opens.
enum OrvainCommandLeadKind {
  /// A document: a blue tile with lines.
  page,

  /// A calendar app tile.
  calendar,

  /// An ink square with a plus.
  create,

  /// A person: initials on a circle, with presence.
  person,

  /// A green square with a map.
  roadmap,

  /// A blue square with a person and a plus.
  invite,
}

/// One row of an [OrvainCommandMenusSuggestedBlock].
@immutable
class OrvainCommandMenuItem {
  /// A row keyed [key] in [group].
  const OrvainCommandMenuItem({
    required this.key,
    required this.group,
    required this.title,
    required this.lead,
    this.subtitle,
    this.initials,
    this.presence,
    this.doneMessage,
  });

  /// Identifies the row for [OrvainCommandMenusSuggestedBlock.onRun].
  final String key;

  /// The group heading the row sits under ("Suggested").
  final String group;

  /// The row's name.
  final String title;

  /// The quiet second line.
  final String? subtitle;

  /// The picture before the title.
  final OrvainCommandLeadKind lead;

  /// The initials of a [OrvainCommandLeadKind.person].
  final String? initials;

  /// The presence dot of a [OrvainCommandLeadKind.person].
  final OrvainPresence? presence;

  /// The toast after the row runs. Defaults to "Opened “title”".
  final String? doneMessage;

  /// The demo rows: Suggested, People and Actions.
  static const List<OrvainCommandMenuItem> demo = [
    OrvainCommandMenuItem(
      key: 's1',
      group: 'Suggested',
      title: 'Q3 product budget',
      subtitle: 'Page · Edited 2h ago by Ava',
      lead: OrvainCommandLeadKind.page,
      doneMessage: 'Opened “Q3 product budget”',
    ),
    OrvainCommandMenuItem(
      key: 's2',
      group: 'Suggested',
      title: 'Team calendar',
      subtitle: 'This week · 4 events',
      lead: OrvainCommandLeadKind.calendar,
      doneMessage: 'Opened Team calendar',
    ),
    OrvainCommandMenuItem(
      key: 's3',
      group: 'Suggested',
      title: 'Create a new doc',
      subtitle: 'Start from a blank page',
      lead: OrvainCommandLeadKind.create,
      doneMessage: 'Created “Untitled doc”',
    ),
    OrvainCommandMenuItem(
      key: 'p1',
      group: 'People',
      title: 'Ethan Cole',
      subtitle: 'ethan@studio.co · Design',
      lead: OrvainCommandLeadKind.person,
      initials: 'EC',
      presence: OrvainPresence.online,
      doneMessage: 'Opened your chat with Ethan',
    ),
    OrvainCommandMenuItem(
      key: 'p2',
      group: 'People',
      title: 'Ava Martinez',
      subtitle: 'ava@studio.co · Engineering',
      lead: OrvainCommandLeadKind.person,
      initials: 'AM',
      presence: OrvainPresence.away,
      doneMessage: 'Opened your chat with Ava',
    ),
    OrvainCommandMenuItem(
      key: 'a1',
      group: 'Actions',
      title: 'Check the roadmap',
      subtitle: 'See what ships this quarter',
      lead: OrvainCommandLeadKind.roadmap,
      doneMessage: 'Opened the roadmap',
    ),
    OrvainCommandMenuItem(
      key: 'a2',
      group: 'Actions',
      title: 'Invite teammates',
      subtitle: 'Add people to your workspace',
      lead: OrvainCommandLeadKind.invite,
      doneMessage: 'Invite link copied',
    ),
  ];
}

/// The interface words of an [OrvainCommandMenusSuggestedBlock].
@immutable
class OrvainCommandMenuLabels {
  /// English words unless given.
  const OrvainCommandMenuLabels({
    this.appTitle = 'Checkout redesign',
    this.appSubtitle = 'Orvain · Design team',
    this.placeholder = 'Search or jump to',
    this.navigate = 'Navigate',
    this.open = 'Open',
    this.close = 'Close',
    this.undo = 'Undo',
    this.undone = 'Undone',
    this.dialogLabel = 'Command menu',
    this.emptyTitle = 'No results for “{q}”',
    this.emptyHelp = 'Try a page, a person or an action.',
  });

  /// The app bar's title behind the palette.
  final String appTitle;

  /// The app bar's second line.
  final String appSubtitle;

  /// The search field's hint and the app bar's search button.
  final String placeholder;

  /// The ↑ ↓ hint.
  final String navigate;

  /// The ↵ hint.
  final String open;

  /// The esc hint.
  final String close;

  /// The toast's Undo.
  final String undo;

  /// The toast after Undo.
  final String undone;

  /// Names the palette for screen readers.
  final String dialogLabel;

  /// The empty state; `{q}` is the search.
  final String emptyTitle;

  /// The line under the empty state.
  final String emptyHelp;
}

/// Command menu · Suggested: a palette over an app screen with a search
/// field and three groups (Suggested, People, Actions), each thing drawn as
/// what it is. The arrow keys move the highlight, Enter runs it, Escape
/// closes; every run confirms with a toast offering Undo. On a phone-width
/// block it starts closed behind the app's search button.
///
/// ```dart
/// OrvainCommandMenusSuggestedBlock(
///   onRun: (key) => open(key),
/// )
/// ```
class OrvainCommandMenusSuggestedBlock extends StatefulWidget {
  /// The block with the demo rows unless given.
  const OrvainCommandMenusSuggestedBlock({
    super.key,
    this.items = OrvainCommandMenuItem.demo,
    this.onRun,
    this.onUndo,
    this.onOpenChange,
    this.defaultOpen = true,
    this.height = 640,
    this.labels = const OrvainCommandMenuLabels(),
  });

  /// The rows, in group order.
  final List<OrvainCommandMenuItem> items;

  /// A row ran, with its key.
  final ValueChanged<String>? onRun;

  /// The toast's Undo was pressed, with the row's key.
  final ValueChanged<String>? onUndo;

  /// The palette opened or closed.
  final ValueChanged<bool>? onOpenChange;

  /// Starts with the palette open (phone-width blocks start closed).
  final bool defaultOpen;

  /// The height of the app screen on wide layouts.
  final double height;

  /// The interface words.
  final OrvainCommandMenuLabels labels;

  @override
  State<OrvainCommandMenusSuggestedBlock> createState() =>
      _OrvainCommandMenusSuggestedBlockState();
}

class _OrvainCommandMenusSuggestedBlockState
    extends State<OrvainCommandMenusSuggestedBlock> {
  final _query = TextEditingController();
  final _field = FocusNode(debugLabel: 'Command menu search');
  final _scroll = ScrollController();
  bool? _open;
  int _active = 0;

  @override
  void initState() {
    super.initState();
    _query.addListener(() => setState(() => _active = 0));
  }

  @override
  void dispose() {
    _query.dispose();
    _field.dispose();
    _scroll.dispose();
    super.dispose();
  }

  List<OrvainCommandMenuItem> get _rows {
    final q = _query.text.trim().toLowerCase();
    if (q.isEmpty) return widget.items;
    return [
      for (final it in widget.items)
        if (it.title.toLowerCase().contains(q) ||
            (it.subtitle ?? '').toLowerCase().contains(q))
          it,
    ];
  }

  void _setOpen(bool open) {
    setState(() => _open = open);
    widget.onOpenChange?.call(open);
    if (open) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted) _field.requestFocus();
      });
    } else {
      _query.clear();
    }
  }

  void _move(int by) {
    final n = _rows.length;
    if (n == 0) return;
    setState(() => _active = (_active + by) % n);
    if (_active < 0) _active += n;
  }

  void _runActive() {
    final n = _rows.length;
    if (n > 0) _run(_active.clamp(0, n - 1));
  }

  void _run(int i) {
    final rows = _rows;
    if (i < 0 || i >= rows.length) return;
    final row = rows[i];
    widget.onRun?.call(row.key);
    _setOpen(false);
    if (Overlay.maybeOf(context, rootOverlay: true) == null) return;
    OrvainToast.show(
      context,
      title: row.doneMessage ?? 'Opened “${row.title}”',
      intent: OrvainToastIntent.success,
      action: OrvainToastAction(
        label: widget.labels.undo,
        onPressed: () {
          widget.onUndo?.call(row.key);
          OrvainToast.show(context, title: widget.labels.undone);
        },
      ),
    );
  }

  TextStyle _text(double size, FontWeight weight, Color color,
          [double height = 1.3]) =>
      context.orvain.text.labelMdMedium.copyWith(
        fontSize: size,
        fontWeight: weight,
        height: height,
        letterSpacing: 0,
        color: color,
      );

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 560;
      final open = _open ?? (widget.defaultOpen && !narrow);
      final height = narrow ? 560.0 : widget.height;
      return Container(
        height: height,
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          border: Border.all(color: c.borderSubtle, width: 0.5),
          boxShadow: context.orvain.shadows.soft,
        ),
        clipBehavior: Clip.antiAlias,
        child: Stack(
          children: [
            Positioned.fill(child: _app(narrow)),
            if (open) ...[
              Positioned.fill(
                child: GestureDetector(
                  behavior: HitTestBehavior.opaque,
                  onTap: () => _setOpen(false),
                  child: ColoredBox(color: c.overlayMedium),
                ),
              ),
              Positioned(
                top: narrow ? 8 : 64,
                left: 0,
                right: 0,
                bottom: narrow ? 8 : 48,
                child: Align(
                  alignment: Alignment.topCenter,
                  child: Padding(
                    padding: EdgeInsets.symmetric(horizontal: narrow ? 8 : 24),
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 680),
                      child: _palette(),
                    ),
                  ),
                ),
              ),
            ],
          ],
        ),
      );
    });
  }

  Widget _app(bool narrow) {
    final c = context.orvain.colors;
    final l = widget.labels;
    Widget ghost(double h) => Container(
          height: h,
          decoration: BoxDecoration(
            color: c.surfaceSofter,
            borderRadius: BorderRadius.circular(OrvainRadius.xl),
          ),
        );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Container(
          padding: const EdgeInsets.fromLTRB(20, 14, 14, 14),
          decoration: BoxDecoration(
            border:
                Border(bottom: BorderSide(color: c.borderSubtle, width: 0.5)),
          ),
          child: Row(
            spacing: OrvainSpacing.space3,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(l.appTitle,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: _text(16, FontWeight.w700, c.contentPrimary)),
                    Text(l.appSubtitle,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: _text(13, FontWeight.w500, c.contentSecondary)),
                  ],
                ),
              ),
              OrvainInteractive(
                onPressed: () => _setOpen(true),
                semanticLabel: l.placeholder,
                builder: (context, states) => OrvainFocusRing(
                  visible: states.contains(WidgetState.focused),
                  color: c.focusRing,
                  radius: OrvainRadius.lg,
                  child: Container(
                    height: 40,
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    decoration: BoxDecoration(
                      color: states.contains(WidgetState.hovered)
                          ? c.surfaceSofter
                          : c.surfaceLight,
                      borderRadius: BorderRadius.circular(OrvainRadius.lg),
                      border: Border.all(color: c.borderMuted, width: 0.5),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      spacing: OrvainSpacing.space2,
                      children: [
                        SizedBox.square(
                          dimension: 16,
                          child: CustomPaint(
                              painter: _Glyph(_G.search, c.contentSecondary)),
                        ),
                        if (!narrow) ...[
                          Text(l.placeholder,
                              style: _text(
                                  14, FontWeight.w500, c.contentSecondary)),
                          const ExcludeSemantics(
                            child: OrvainKbdShortcutGroup(
                              size: OrvainKbdKeySize.xs,
                              quiet: true,
                              items: [
                                OrvainKbdShortcut(keys: [
                                  OrvainKbdShortcutKey(label: '⌘'),
                                  OrvainKbdShortcutKey(label: 'K'),
                                ]),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: 16,
              children: [
                ghost(130),
                Expanded(child: ghost(220)),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _palette() {
    final theme = context.orvain;
    final c = theme.colors;
    final l = widget.labels;
    final rows = _rows;
    final q = _query.text.trim();
    final active = rows.isEmpty ? -1 : _active.clamp(0, rows.length - 1);

    final list = <Widget>[];
    String? group;
    for (var i = 0; i < rows.length; i++) {
      final r = rows[i];
      if (r.group != group) {
        group = r.group;
        list.add(Padding(
          padding: EdgeInsets.fromLTRB(12, list.isEmpty ? 6 : 14, 12, 6),
          child: Semantics(
            header: true,
            child: Text(r.group,
                style: _text(14, FontWeight.w500, c.contentMuted)),
          ),
        ));
      }
      list.add(_Row(
        item: r,
        active: i == active,
        query: q,
        onPressed: () => _run(i),
        onHover: () {
          if (_active != i) setState(() => _active = i);
        },
      ));
    }

    final body = rows.isEmpty
        ? Padding(
            padding: const EdgeInsets.symmetric(vertical: 40, horizontal: 16),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              spacing: 4,
              children: [
                Text(l.emptyTitle.replaceAll('{q}', q),
                    textAlign: TextAlign.center,
                    style: _text(15, FontWeight.w600, c.contentPrimary)),
                Text(l.emptyHelp,
                    textAlign: TextAlign.center,
                    style: _text(13, FontWeight.w500, c.contentMuted)),
              ],
            ),
          )
        : ListView(
            controller: _scroll,
            shrinkWrap: true,
            padding: const EdgeInsets.fromLTRB(8, 10, 8, 10),
            children: list,
          );

    return Semantics(
      container: true,
      scopesRoute: true,
      namesRoute: true,
      explicitChildNodes: true,
      label: l.dialogLabel,
      child: CallbackShortcuts(
        bindings: {
          const SingleActivator(LogicalKeyboardKey.arrowDown): () => _move(1),
          const SingleActivator(LogicalKeyboardKey.arrowUp): () => _move(-1),
          const SingleActivator(LogicalKeyboardKey.enter): _runActive,
          const SingleActivator(LogicalKeyboardKey.escape): () =>
              _setOpen(false),
        },
        child: Container(
          decoration: BoxDecoration(
            color: c.surfaceRaised,
            borderRadius: BorderRadius.circular(OrvainRadius.xxl),
            boxShadow: theme.shadows.soft,
          ),
          foregroundDecoration: BoxDecoration(
            borderRadius: BorderRadius.circular(OrvainRadius.xxl),
            border: Border.all(color: c.borderSubtle, width: 0.5),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Container(
                height: 64,
                padding: const EdgeInsets.symmetric(horizontal: 22),
                decoration: BoxDecoration(
                  border: Border(
                      bottom: BorderSide(color: c.borderSubtle, width: 0.5)),
                ),
                child: Row(
                  spacing: 12,
                  children: [
                    SizedBox.square(
                      dimension: 20,
                      child: CustomPaint(
                          painter: _Glyph(_G.search, c.contentSecondary)),
                    ),
                    Expanded(child: _searchField()),
                  ],
                ),
              ),
              Flexible(child: body),
              Container(
                padding: const EdgeInsets.fromLTRB(16, 10, 16, 10),
                decoration: BoxDecoration(
                  border: Border(
                      top: BorderSide(color: c.borderSubtle, width: 0.5)),
                ),
                child: ExcludeSemantics(
                  child: Row(
                    children: [
                      Flexible(
                        child: FittedBox(
                          fit: BoxFit.scaleDown,
                          alignment: AlignmentDirectional.centerStart,
                          child: OrvainKbdShortcutGroup(
                            size: OrvainKbdKeySize.xs,
                            quiet: true,
                            items: [
                              OrvainKbdShortcut(
                                keys: const [
                                  OrvainKbdShortcutKey(
                                      arrow: OrvainKbdArrow.up),
                                  OrvainKbdShortcutKey(
                                      arrow: OrvainKbdArrow.down),
                                ],
                                label: l.navigate,
                              ),
                              OrvainKbdShortcut(
                                keys: const [OrvainKbdShortcutKey(label: '↵')],
                                label: l.open,
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(width: 12),
                      OrvainKbdShortcutGroup(
                        size: OrvainKbdKeySize.xs,
                        quiet: true,
                        items: [
                          OrvainKbdShortcut(
                            keys: const [OrvainKbdShortcutKey(label: 'esc')],
                            label: l.close,
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _searchField() {
    final theme = context.orvain;
    final c = theme.colors;
    final style = _text(18, FontWeight.w500, c.contentPrimary, 1.3);
    return Semantics(
      textField: true,
      label: widget.labels.placeholder,
      child: Stack(
        alignment: AlignmentDirectional.centerStart,
        children: [
          if (_query.text.isEmpty)
            ExcludeSemantics(
              child: Text(widget.labels.placeholder,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: style.copyWith(color: c.contentMuted)),
            ),
          EditableText(
            controller: _query,
            focusNode: _field,
            autofocus: true,
            style: style,
            cursorColor: c.contentPrimary,
            backgroundCursorColor: c.contentMuted,
            selectionColor: c.brandSurfaceTint,
            textInputAction: TextInputAction.search,
            onSubmitted: (_) => _runActive(),
          ),
        ],
      ),
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({
    required this.item,
    required this.active,
    required this.query,
    required this.onPressed,
    required this.onHover,
  });

  final OrvainCommandMenuItem item;
  final bool active;
  final String query;
  final VoidCallback onPressed;
  final VoidCallback onHover;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    TextStyle text(double size, FontWeight w, Color color) =>
        theme.text.labelMdMedium.copyWith(
          fontSize: size,
          fontWeight: w,
          height: 1.3,
          letterSpacing: 0,
          color: color,
        );
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return MouseRegion(
      onEnter: (_) => onHover(),
      child: OrvainInteractive(
        onPressed: onPressed,
        selected: active,
        semanticLabel:
            [item.title, if (item.subtitle != null) item.subtitle].join(', '),
        builder: (context, states) {
          final on = active || states.contains(WidgetState.focused);
          return AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationInstant,
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
            decoration: BoxDecoration(
              color:
                  on ? c.surfaceSofter : c.surfaceRaised.withValues(alpha: 0),
              borderRadius: BorderRadius.circular(OrvainRadius.lgPlus),
              border: states.contains(WidgetState.focused)
                  ? Border.all(color: c.focusRing, width: 2)
                  : null,
            ),
            child: ExcludeSemantics(
              child: Row(
                spacing: 12,
                children: [
                  _Lead(item: item),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      spacing: 2,
                      children: [
                        _highlight(item.title, query,
                            text(16, FontWeight.w500, c.contentPrimary)),
                        if (item.subtitle != null)
                          Text(item.subtitle!,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: text(
                                  13, FontWeight.w500, c.contentSecondary)),
                      ],
                    ),
                  ),
                  AnimatedOpacity(
                    opacity: on ? 1 : 0,
                    duration: still ? Duration.zero : OrvainMotion.durationFast,
                    child: SizedBox.square(
                      dimension: 16,
                      child: CustomPaint(
                          painter: _Glyph(_G.chevron, c.contentMuted)),
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  /// The title with the typed part in a heavier weight.
  Widget _highlight(String title, String query, TextStyle style) {
    final at =
        query.isEmpty ? -1 : title.toLowerCase().indexOf(query.toLowerCase());
    if (at < 0) {
      return Text(title,
          maxLines: 1, overflow: TextOverflow.ellipsis, style: style);
    }
    return Text.rich(
      TextSpan(children: [
        TextSpan(text: title.substring(0, at)),
        TextSpan(
          text: title.substring(at, at + query.length),
          style: const TextStyle(fontWeight: FontWeight.w700),
        ),
        TextSpan(text: title.substring(at + query.length)),
      ]),
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      style: style,
    );
  }
}

class _Lead extends StatelessWidget {
  const _Lead({required this.item});

  final OrvainCommandMenuItem item;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    if (item.lead == OrvainCommandLeadKind.person) {
      return OrvainAvatar(
        name: item.title,
        initials: item.initials,
        size: 36,
        presence: item.presence,
      );
    }
    final (Color bg, Color fg, _G glyph, bool line) = switch (item.lead) {
      OrvainCommandLeadKind.page => (
          c.brandSurfaceSolid,
          c.contentOnSolid,
          _G.doc,
          false,
        ),
      OrvainCommandLeadKind.calendar => (
          c.surfaceLight,
          c.contentPrimary,
          _G.calendar,
          true,
        ),
      OrvainCommandLeadKind.create => (
          c.surfaceDark,
          c.contentInverted,
          _G.plus,
          false,
        ),
      OrvainCommandLeadKind.roadmap => (
          c.successSurfaceSolid,
          c.contentOnSolid,
          _G.map,
          false,
        ),
      OrvainCommandLeadKind.invite || OrvainCommandLeadKind.person => (
          c.brandSurfaceTintStrong,
          c.brandContentDefault,
          _G.userAdd,
          false,
        ),
    };
    return Container(
      width: 36,
      height: 36,
      padding: const EdgeInsets.all(8),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(OrvainRadius.md),
        border: line ? Border.all(color: c.borderMuted, width: 0.5) : null,
      ),
      child: CustomPaint(painter: _Glyph(glyph, fg)),
    );
  }
}

enum _G { search, chevron, doc, calendar, plus, map, userAdd }

/// Line glyphs on a 20 × 20 grid.
class _Glyph extends CustomPainter {
  _Glyph(this.glyph, this.color);

  final _G glyph;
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
    final fill = Paint()..color = color;
    switch (glyph) {
      case _G.search:
        canvas.drawCircle(const Offset(9, 9), 5.8, p);
        canvas.drawLine(const Offset(13.3, 13.3), const Offset(17, 17), p);
      case _G.chevron:
        canvas.drawPath(
          Path()
            ..moveTo(8, 5)
            ..lineTo(13, 10)
            ..lineTo(8, 15),
          p,
        );
      case _G.doc:
        for (final y in const [4.0, 9.0, 14.0]) {
          canvas.drawRRect(
            RRect.fromLTRBR(
                2, y, y == 14 ? 11 : 18, y + 3, const Radius.circular(1.5)),
            fill,
          );
        }
      case _G.calendar:
        canvas.drawRRect(
            RRect.fromLTRBR(3, 3.5, 17, 17, const Radius.circular(2.5)), p);
        canvas.drawLine(const Offset(3, 7.5), const Offset(17, 7.5), p);
        final tp = TextPainter(
          text: TextSpan(
            text: '31',
            style: TextStyle(
              fontSize: 6.5,
              height: 1,
              fontWeight: FontWeight.w800,
              color: color,
            ),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
        tp.paint(canvas, Offset(10 - tp.width / 2, 12.3 - tp.height / 2));
        tp.dispose();
      case _G.plus:
        canvas.drawLine(const Offset(10, 4), const Offset(10, 16), p);
        canvas.drawLine(const Offset(4, 10), const Offset(16, 10), p);
      case _G.map:
        canvas.drawPath(
          Path()
            ..moveTo(2.5, 5)
            ..lineTo(7, 3.5)
            ..lineTo(13, 5.5)
            ..lineTo(17.5, 4)
            ..lineTo(17.5, 15)
            ..lineTo(13, 16.5)
            ..lineTo(7, 14.5)
            ..lineTo(2.5, 16)
            ..close()
            ..moveTo(7, 3.5)
            ..lineTo(7, 14.5)
            ..moveTo(13, 5.5)
            ..lineTo(13, 16.5),
          p,
        );
      case _G.userAdd:
        canvas.drawCircle(const Offset(8, 7), 3, p);
        canvas.drawPath(
          Path()
            ..moveTo(2.5, 16.5)
            ..cubicTo(2.5, 12.5, 13.5, 12.5, 13.5, 16.5),
          p,
        );
        canvas.drawLine(const Offset(16, 6), const Offset(16, 11), p);
        canvas.drawLine(const Offset(13.5, 8.5), const Offset(18.5, 8.5), p);
    }
  }

  @override
  bool shouldRepaint(_Glyph old) => old.glyph != glyph || old.color != color;
}
