import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

/// The disclosure mark at the end of an [OrvainAccordionItemsBlock] header.
enum OrvainAccordionItemsMark {
  /// A chevron that turns over while the item is open. The default.
  chevron,

  /// A plus whose upright folds away into a minus while the item is open.
  plus,
}

/// One item of an [OrvainAccordionItemsBlock].
@immutable
class OrvainAccordionItemData {
  /// Creates an item.
  const OrvainAccordionItemData({
    required this.id,
    required this.title,
    this.body = const [],
    this.subtitle,
    this.info = false,
    this.disabled = false,
    this.note,
  });

  /// A stable id, used for the open state.
  final String id;

  /// The question or heading on the header.
  final String title;

  /// The answer, one string per paragraph.
  final List<String> body;

  /// A second line under the title in the header.
  final String? subtitle;

  /// Shows an "i" mark before the title.
  final bool info;

  /// Stays closed, shows a lock in place of the mark and says why in [note].
  final bool disabled;

  /// Why a disabled item is closed ("Enterprise plan · ask your account
  /// manager"), under the title.
  final String? note;
}

/// Accordion items (refined, bordered): one card per item, the header is
/// the only button and the answer folds open under it.
///
/// ```dart
/// OrvainAccordionItemsBlock() // the demo FAQ
/// OrvainAccordionItemsBlock(
///   items: const [
///     OrvainAccordionItemData(id: 'a', title: 'How do I invite?',
///         body: ['Open Members in settings.']),
///   ],
///   onChanged: (open) => print(open),
/// )
/// ```
///
/// Cards have no outline and a resting lift; hovering a header tints the
/// face. Disabled items keep a hairline, stay closed and show a lock.
class OrvainAccordionItemsBlock extends StatefulWidget {
  /// Creates the block. With no arguments it shows the demo items.
  const OrvainAccordionItemsBlock({
    super.key,
    this.items = demoItems,
    this.defaultOpen = const ['invite'],
    this.open,
    this.multiple = true,
    this.mark = OrvainAccordionItemsMark.chevron,
    this.onChanged,
  });

  /// The demo content the web block ships with.
  static const List<OrvainAccordionItemData> demoItems = [
    OrvainAccordionItemData(
      id: 'invite',
      info: true,
      title: 'How do I invite a teammate?',
      body: [
        'Open Members in workspace settings, add their email and pick a '
            'role. The invite stays valid for seven days.',
      ],
    ),
    OrvainAccordionItemData(
      id: 'roles',
      info: true,
      title: 'Can I change a role later?',
      body: [
        'Roles are editable at any time, and the change applies to every '
            'workspace that person belongs to.',
      ],
    ),
    OrvainAccordionItemData(
      id: 'remove',
      title: 'What happens when I remove someone?',
      body: [
        'Their seat frees up straight away, and anything they own is handed '
            'back to the workspace owner.',
      ],
    ),
    OrvainAccordionItemData(
      id: 'sso',
      title: 'Can invites be sent from SSO?',
      disabled: true,
      note: 'Enterprise plan · ask your account manager',
      body: ['Directory sync is on the Enterprise plan.'],
    ),
  ];

  /// The items.
  final List<OrvainAccordionItemData> items;

  /// The ids open at the start (ignored when [open] is set).
  final List<String> defaultOpen;

  /// Controlled: the ids that are open. Pair it with [onChanged].
  final List<String>? open;

  /// Whether any number of items may stay open; false closes the others.
  final bool multiple;

  /// The disclosure mark.
  final OrvainAccordionItemsMark mark;

  /// Called with the open ids after an item toggles.
  final ValueChanged<List<String>>? onChanged;

  @override
  State<OrvainAccordionItemsBlock> createState() =>
      _OrvainAccordionItemsBlockState();
}

class _OrvainAccordionItemsBlockState extends State<OrvainAccordionItemsBlock> {
  late List<String> _open = List.of(widget.defaultOpen);

  List<String> get _current => widget.open ?? _open;

  void _toggle(String id) {
    final now = _current;
    final List<String> next;
    if (now.contains(id)) {
      next = now.where((x) => x != id).toList();
    } else {
      next = widget.multiple ? [...now, id] : [id];
    }
    if (widget.open == null) setState(() => _open = next);
    widget.onChanged?.call(next);
  }

  @override
  Widget build(BuildContext context) {
    final open = _current;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space3,
      children: [
        for (final item in widget.items)
          _Item(
            item: item,
            open: !item.disabled && open.contains(item.id),
            mark: widget.mark,
            onToggle: item.disabled ? null : () => _toggle(item.id),
          ),
      ],
    );
  }
}

class _Item extends StatefulWidget {
  const _Item({
    required this.item,
    required this.open,
    required this.mark,
    required this.onToggle,
  });

  final OrvainAccordionItemData item;
  final bool open;
  final OrvainAccordionItemsMark mark;
  final VoidCallback? onToggle;

  @override
  State<_Item> createState() => _ItemState();
}

class _ItemState extends State<_Item> {
  bool _hover = false;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final item = widget.item;
    final open = widget.open;
    final off = item.disabled;
    final lead = item.info;
    const leadW = 20.0 + OrvainSpacing.space3;

    return LayoutBuilder(builder: (context, box) {
      final px =
          box.maxWidth < 420 ? OrvainSpacing.space3p5 : OrvainSpacing.space4;
      final header = OrvainInteractive(
        onPressed: widget.onToggle,
        builder: (context, states) {
          final focused = states.contains(WidgetState.focused);
          return Semantics(
            expanded: off ? null : open,
            child: OrvainFocusRing(
              visible: focused,
              color: c.focusRing,
              radius: OrvainRadius.xl,
              offset: -2,
              child: Padding(
                padding: EdgeInsets.fromLTRB(px, OrvainSpacing.space4, px,
                    open ? OrvainSpacing.space2 : OrvainSpacing.space4),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (lead) ...[
                      Padding(
                        padding: const EdgeInsets.only(top: 2),
                        child: OrvainGlyphIcon(OrvainGlyph.info,
                            size: 20,
                            color: off ? c.contentFaint : c.contentMuted),
                      ),
                      const SizedBox(width: OrvainSpacing.space3),
                    ],
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Text(item.title,
                              style: theme.text.labelLRegular.copyWith(
                                  color:
                                      off ? c.contentMuted : c.contentPrimary)),
                          if (item.subtitle != null)
                            Text(item.subtitle!,
                                style: theme.text.bodySm
                                    .copyWith(color: c.contentMuted)),
                          if (off && item.note != null)
                            Padding(
                              padding: const EdgeInsets.only(top: 2),
                              child: Text(item.note!,
                                  style: theme.text.labelLRegular
                                      .copyWith(color: c.contentMuted)),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(width: OrvainSpacing.space3),
                    Padding(
                      padding: const EdgeInsets.only(top: 2),
                      child: off
                          ? _LockIcon(color: c.contentFaint)
                          : _Mark(
                              open: open,
                              plus:
                                  widget.mark == OrvainAccordionItemsMark.plus,
                              color: c.contentSecondary,
                              still: still),
                    ),
                  ],
                ),
              ),
            ),
          );
        },
      );
      final body = Padding(
        padding: EdgeInsets.fromLTRB(
            lead ? px + leadW : px, 0, px + 32, OrvainSpacing.space4),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space3p5,
          children: [
            for (final p in item.body)
              Text(p, style: theme.text.bodySm.copyWith(color: c.contentMuted)),
          ],
        ),
      );
      return MouseRegion(
        onEnter: (_) => setState(() => _hover = true),
        onExit: (_) => setState(() => _hover = false),
        child: AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationExit,
          curve: OrvainMotion.standard,
          decoration: BoxDecoration(
            color: off
                ? null
                : _hover
                    ? c.surfaceSofter
                    : c.surfaceLight,
            borderRadius: BorderRadius.circular(OrvainRadius.xl),
            border: off ? Border.all(color: c.borderDefault) : null,
            boxShadow: off ? null : theme.shadows.soft,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              header,
              _Fold(open: open, still: still, child: body),
            ],
          ),
        ),
      );
    });
  }
}

class _Fold extends StatelessWidget {
  const _Fold({required this.open, required this.still, required this.child});

  final bool open;
  final bool still;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return ClipRect(
      child: AnimatedSize(
        duration: still ? Duration.zero : OrvainMotion.durationSlow,
        curve: OrvainMotion.standard,
        alignment: Alignment.topCenter,
        child: AnimatedOpacity(
          opacity: open ? 1 : 0,
          duration: still ? Duration.zero : OrvainMotion.durationBase,
          child: open ? child : const SizedBox(width: double.infinity),
        ),
      ),
    );
  }
}

class _Mark extends StatelessWidget {
  const _Mark({
    required this.open,
    required this.plus,
    required this.color,
    required this.still,
  });

  final bool open;
  final bool plus;
  final Color color;
  final bool still;

  @override
  Widget build(BuildContext context) {
    return TweenAnimationBuilder<double>(
      tween: Tween(end: open ? 1 : 0),
      duration: still ? Duration.zero : OrvainMotion.durationBase,
      curve: OrvainMotion.standard,
      builder: (context, t, _) => SizedBox.square(
        dimension: 20,
        child: CustomPaint(painter: _MarkPainter(t, plus, color)),
      ),
    );
  }
}

class _MarkPainter extends CustomPainter {
  _MarkPainter(this.t, this.plus, this.color);

  final double t;
  final bool plus;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    if (plus) {
      canvas.drawLine(const Offset(5, 10), const Offset(15, 10), p);
      final h = 5 * (1 - t);
      if (h > 0.05) {
        canvas.drawLine(Offset(10, 10 - h), Offset(10, 10 + h), p);
      }
      return;
    }
    // A chevron that turns over: the tip moves from below to above.
    final dy = 2.5 - 5 * t;
    canvas.drawPath(
      Path()
        ..moveTo(5, 10 - dy)
        ..lineTo(10, 10 + dy)
        ..lineTo(15, 10 - dy),
      p,
    );
  }

  @override
  bool shouldRepaint(_MarkPainter old) =>
      old.t != t || old.plus != plus || old.color != color;
}

class _LockIcon extends StatelessWidget {
  const _LockIcon({required this.color});

  final Color color;

  @override
  Widget build(BuildContext context) {
    return SizedBox.square(
        dimension: 20, child: CustomPaint(painter: _LockPainter(color)));
  }
}

class _LockPainter extends CustomPainter {
  _LockPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round;
    canvas.drawRRect(
        RRect.fromRectAndRadius(
            const Rect.fromLTWH(4.5, 9, 11, 8), const Radius.circular(2)),
        p);
    canvas.drawPath(
      Path()
        ..moveTo(7, 9)
        ..lineTo(7, 6.5)
        ..arcToPoint(const Offset(13, 6.5), radius: const Radius.circular(3))
        ..lineTo(13, 9),
      p,
    );
  }

  @override
  bool shouldRepaint(_LockPainter old) => old.color != color;
}
