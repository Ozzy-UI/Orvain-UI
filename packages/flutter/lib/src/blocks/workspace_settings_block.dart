import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// What a row of an [OrvainWorkspaceSettingsBlock] does.
enum OrvainSettingsRowKind {
  /// Shows the current value and a chevron and opens its page. The default.
  link,

  /// The whole row is a switch.
  toggle,

  /// A red row that opens an inline confirmation; nothing is removed on the
  /// first tap and Undo follows.
  danger,
}

/// The colour of a settings row's icon square.
enum OrvainSettingsTone {
  /// A soft grey circle. The default.
  grey,

  /// A solid brand square.
  brand,

  /// A solid red square.
  danger,
}

/// The glyphs the demo settings rows use. Pass any widget as
/// [OrvainSettingsRowData.icon] for others.
enum OrvainSettingsGlyph {
  /// A cog.
  settings,

  /// A person in a circle.
  user,

  /// A bell.
  bell,

  /// A globe.
  globe,

  /// A plug.
  plug,

  /// A bin.
  trash,
}

/// Draws an [OrvainSettingsGlyph] in a 20 × 20 box, in [color] (default:
/// the surrounding icon colour).
class OrvainSettingsGlyphIcon extends StatelessWidget {
  /// Creates the glyph.
  const OrvainSettingsGlyphIcon(this.glyph, {super.key, this.color});

  /// Which glyph.
  final OrvainSettingsGlyph glyph;

  /// The line colour.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final color = this.color ??
        IconTheme.of(context).color ??
        context.orvain.colors.contentPrimary;
    return SizedBox.square(
      dimension: IconTheme.of(context).size ?? 20,
      child: CustomPaint(painter: _GlyphPainter(glyph, color)),
    );
  }
}

/// One row of an [OrvainWorkspaceSettingsBlock].
@immutable
class OrvainSettingsRowData {
  /// Creates a row.
  const OrvainSettingsRowData({
    required this.id,
    required this.title,
    this.icon,
    this.tone = OrvainSettingsTone.grey,
    this.description,
    this.value,
    this.kind = OrvainSettingsRowKind.link,
    this.defaultChecked = false,
    this.descriptionOn,
    this.descriptionOff,
    this.confirmText,
    this.confirmLabel,
    this.doneDescription,
    this.doneMessage,
  });

  /// A stable id, passed back in the callbacks.
  final String id;

  /// The row's name.
  final String title;

  /// The glyph in the row's square, drawn at 20px.
  final Widget? icon;

  /// The colour of the square.
  final OrvainSettingsTone tone;

  /// The line under the title.
  final String? description;

  /// Link rows: the current value, muted on the trailing edge.
  final String? value;

  /// What the row does.
  final OrvainSettingsRowKind kind;

  /// Switch rows: the starting state.
  final bool defaultChecked;

  /// Switch rows: the line while on.
  final String? descriptionOn;

  /// Switch rows: the line while off.
  final String? descriptionOff;

  /// Danger rows: what the confirmation says.
  final String? confirmText;

  /// Danger rows: the confirm button's label (default: [title]).
  final String? confirmLabel;

  /// Danger rows: the line after confirming.
  final String? doneDescription;

  /// Danger rows: the toast after confirming (default: [title]).
  final String? doneMessage;
}

/// A labelled group of settings rows.
@immutable
class OrvainSettingsGroupData {
  /// Creates a group.
  const OrvainSettingsGroupData({required this.label, required this.items});

  /// The small label over the rows ("General").
  final String label;

  /// The rows.
  final List<OrvainSettingsRowData> items;
}

/// Settings list: grouped rows (icon square, title, one line, the current
/// value at the end) under an ink-square header.
///
/// ```dart
/// OrvainWorkspaceSettingsBlock() // the demo
/// OrvainWorkspaceSettingsBlock(
///   title: 'Settings',
///   groups: myGroups,
///   onOpen: (id) => open(id),
///   onSwitchChange: (id, on) => save(id, on),
/// )
/// ```
///
/// A link row opens its page and is marked as current with a soft fill. A
/// switch row is the switch as a whole. A danger row opens an inline
/// confirmation under it; confirming shows a toast with Undo.
class OrvainWorkspaceSettingsBlock extends StatefulWidget {
  /// Creates the block. With no arguments it shows the demo settings.
  const OrvainWorkspaceSettingsBlock({
    super.key,
    this.title = 'Workspace settings',
    this.description = 'Manage your profile, team and preferences',
    this.icon = const OrvainSettingsGlyphIcon(OrvainSettingsGlyph.settings),
    this.groups = demoGroups,
    this.onOpen,
    this.onSwitchChange,
    this.onDelete,
    this.onUndoDelete,
    this.cancelLabel = 'Cancel',
    this.undoLabel = 'Undo',
  });

  /// The demo content the web block ships with.
  static const List<OrvainSettingsGroupData> demoGroups = [
    OrvainSettingsGroupData(label: 'General', items: [
      OrvainSettingsRowData(
        id: 'profile',
        icon: OrvainSettingsGlyphIcon(OrvainSettingsGlyph.user),
        title: 'Profile',
        description: 'Name, photo and public details',
        value: 'Ana Ruiz',
      ),
      OrvainSettingsRowData(
        id: 'notifications',
        icon: OrvainSettingsGlyphIcon(OrvainSettingsGlyph.bell),
        title: 'Notifications',
        kind: OrvainSettingsRowKind.toggle,
        defaultChecked: true,
        descriptionOn: 'Email, push and in-app',
        descriptionOff: 'Paused, except security alerts',
      ),
      OrvainSettingsRowData(
        id: 'language',
        icon: OrvainSettingsGlyphIcon(OrvainSettingsGlyph.globe),
        title: 'Language & region',
        description: 'Dates, numbers and emails',
        value: 'English (US)',
      ),
    ]),
    OrvainSettingsGroupData(label: 'Advanced', items: [
      OrvainSettingsRowData(
        id: 'integrations',
        icon: OrvainSettingsGlyphIcon(OrvainSettingsGlyph.plug),
        tone: OrvainSettingsTone.brand,
        title: 'Integrations',
        description: 'Slack, GitHub and 4 more',
        value: '6 connected',
      ),
      OrvainSettingsRowData(
        id: 'delete',
        icon: OrvainSettingsGlyphIcon(OrvainSettingsGlyph.trash),
        kind: OrvainSettingsRowKind.danger,
        title: 'Delete workspace',
        description: 'Permanently remove all data',
        confirmText: 'This removes 4 projects, 12 members and every file. '
            'It cannot be undone after 30 days.',
        confirmLabel: 'Delete workspace',
        doneDescription: 'Scheduled for deletion in 30 days',
        doneMessage: 'Workspace scheduled for deletion',
      ),
    ]),
  ];

  /// The card's heading.
  final String title;

  /// The line under the heading.
  final String? description;

  /// The glyph in the header's ink square.
  final Widget? icon;

  /// The groups of rows.
  final List<OrvainSettingsGroupData> groups;

  /// A link row was opened.
  final ValueChanged<String>? onOpen;

  /// A switch row was toggled.
  final void Function(String id, bool checked)? onSwitchChange;

  /// A danger row was confirmed.
  final ValueChanged<String>? onDelete;

  /// Undo was pressed after a confirmed danger row.
  final ValueChanged<String>? onUndoDelete;

  /// The confirmation's cancel label.
  final String cancelLabel;

  /// The toast's undo label.
  final String undoLabel;

  @override
  State<OrvainWorkspaceSettingsBlock> createState() =>
      _OrvainWorkspaceSettingsBlockState();
}

class _OrvainWorkspaceSettingsBlockState
    extends State<OrvainWorkspaceSettingsBlock> {
  String? _current;
  String? _confirming;
  final Set<String> _gone = {};
  late final Map<String, bool> _on = {
    for (final g in widget.groups)
      for (final r in g.items)
        if (r.kind == OrvainSettingsRowKind.toggle) r.id: r.defaultChecked,
  };

  void _confirm(OrvainSettingsRowData r) {
    setState(() {
      _confirming = null;
      _gone.add(r.id);
    });
    widget.onDelete?.call(r.id);
    OrvainToast.show(
      context,
      title: r.doneMessage ?? r.title,
      action: OrvainToastAction(
        label: widget.undoLabel,
        onPressed: () {
          if (!mounted) return;
          setState(() => _gone.remove(r.id));
          widget.onUndoDelete?.call(r.id);
        },
      ),
      duration: const Duration(seconds: 6),
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Semantics(
      container: true,
      label: widget.title,
      child: Container(
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
          boxShadow: theme.shadows.soft,
        ),
        clipBehavior: Clip.antiAlias,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(
                  OrvainSpacing.space4,
                  OrvainSpacing.space4,
                  OrvainSpacing.space4,
                  OrvainSpacing.space3),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: OrvainSpacing.space3,
                children: [
                  _Tile(icon: widget.icon, ink: true),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Semantics(
                          header: true,
                          child: Text(widget.title,
                              style: theme.text.h6
                                  .copyWith(color: c.contentPrimary)),
                        ),
                        if (widget.description != null)
                          Text(widget.description!,
                              style: theme.text.bodySm
                                  .copyWith(color: c.contentMuted)),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Container(height: 1, color: c.borderSubtle),
            Padding(
              padding: const EdgeInsets.fromLTRB(
                  OrvainSpacing.space2,
                  OrvainSpacing.space1,
                  OrvainSpacing.space2,
                  OrvainSpacing.space2),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [
                  for (final g in widget.groups) ...[
                    Padding(
                      padding: const EdgeInsets.fromLTRB(
                          OrvainSpacing.space3,
                          OrvainSpacing.space4,
                          OrvainSpacing.space3,
                          OrvainSpacing.space1),
                      child: Text(g.label,
                          style: theme.text.labelMdMedium
                              .copyWith(color: c.contentMuted)),
                    ),
                    for (final r in g.items) _row(r),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _row(OrvainSettingsRowData r) {
    final c = context.orvain.colors;
    switch (r.kind) {
      case OrvainSettingsRowKind.toggle:
        final on = _on[r.id] ?? false;
        return _Row(
          data: r,
          line: on
              ? (r.descriptionOn ?? r.description)
              : (r.descriptionOff ?? r.description),
          toggled: on,
          trailing: IgnorePointer(
            child: ExcludeFocus(
              child: ExcludeSemantics(
                child: OrvainSwitch(
                  value: on,
                  size: OrvainSwitchSize.md,
                  onChanged: (_) {},
                ),
              ),
            ),
          ),
          onPressed: () {
            setState(() => _on[r.id] = !on);
            widget.onSwitchChange?.call(r.id, !on);
          },
        );
      case OrvainSettingsRowKind.danger:
        final open = _confirming == r.id;
        final done = _gone.contains(r.id);
        final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
        return Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          children: [
            _Row(
              data: r,
              line: done ? (r.doneDescription ?? r.description) : r.description,
              danger: true,
              expanded: done ? null : open,
              onPressed: done
                  ? null
                  : () => setState(() => _confirming = open ? null : r.id),
            ),
            ClipRect(
              child: AnimatedSize(
                duration: still ? Duration.zero : OrvainMotion.durationSlow,
                curve: OrvainMotion.standard,
                alignment: Alignment.topCenter,
                child: !open
                    ? const SizedBox(width: double.infinity)
                    : Container(
                        margin: const EdgeInsets.fromLTRB(
                            OrvainSpacing.space2,
                            OrvainSpacing.space1,
                            OrvainSpacing.space2,
                            OrvainSpacing.space2),
                        padding: const EdgeInsets.all(OrvainSpacing.space3p5),
                        decoration: BoxDecoration(
                          color: c.errorSurfaceClear,
                          borderRadius: BorderRadius.circular(OrvainRadius.lg),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisSize: MainAxisSize.min,
                          spacing: OrvainSpacing.space3,
                          children: [
                            if (r.confirmText != null)
                              Text(r.confirmText!,
                                  style: context.orvain.text.bodySm
                                      .copyWith(color: c.contentSecondary)),
                            Wrap(
                              spacing: OrvainSpacing.space2,
                              runSpacing: OrvainSpacing.space2,
                              children: [
                                OrvainButton(
                                  label: widget.cancelLabel,
                                  variant: OrvainButtonVariant.secondary,
                                  intent: OrvainButtonIntent.neutral,
                                  size: OrvainButtonSize.xs,
                                  pill: true,
                                  onPressed: () =>
                                      setState(() => _confirming = null),
                                ),
                                OrvainButton(
                                  label: r.confirmLabel ?? r.title,
                                  intent: OrvainButtonIntent.error,
                                  size: OrvainButtonSize.xs,
                                  pill: true,
                                  onPressed: () => _confirm(r),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
              ),
            ),
          ],
        );
      case OrvainSettingsRowKind.link:
        return _Row(
          data: r,
          line: r.description,
          current: _current == r.id,
          value: r.value,
          chevron: true,
          onPressed: () {
            setState(() => _current = r.id);
            widget.onOpen?.call(r.id);
          },
        );
    }
  }
}

class _Row extends StatelessWidget {
  // phones keep the title and its line; the value waits on the next page
  static bool _wide(BuildContext context) =>
      MediaQuery.sizeOf(context).width >= 420;

  const _Row({
    required this.data,
    required this.line,
    required this.onPressed,
    this.trailing,
    this.value,
    this.chevron = false,
    this.current = false,
    this.danger = false,
    this.toggled,
    this.expanded,
  });

  final OrvainSettingsRowData data;
  final String? line;
  final VoidCallback? onPressed;
  final Widget? trailing;
  final String? value;
  final bool chevron;
  final bool current;
  final bool danger;
  final bool? toggled;
  final bool? expanded;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return Semantics(
      expanded: expanded,
      selected: current,
      child: OrvainInteractive(
        onPressed: onPressed,
        toggled: toggled,
        isButton: toggled == null,
        builder: (context, states) {
          final hovered = states.contains(WidgetState.hovered);
          final pressed = states.contains(WidgetState.pressed);
          final focused = states.contains(WidgetState.focused);
          return OrvainFocusRing(
            visible: focused,
            color: c.focusRing,
            radius: OrvainRadius.lg,
            offset: -2,
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              curve: OrvainMotion.standard,
              padding: const EdgeInsets.symmetric(
                  horizontal: OrvainSpacing.space3,
                  vertical: OrvainSpacing.space2p5),
              decoration: BoxDecoration(
                color: current || pressed
                    ? c.surfaceMuted
                    : hovered
                        ? c.surfaceSofter
                        : null,
                borderRadius: BorderRadius.circular(OrvainRadius.lg),
              ),
              child: Row(
                spacing: OrvainSpacing.space3,
                children: [
                  _Tile(icon: data.icon, tone: data.tone),
                  Expanded(
                    flex: 3,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          data.title,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: theme.text.labelLMedium.copyWith(
                              color: danger
                                  ? c.errorContentDefault
                                  : c.contentPrimary),
                        ),
                        if (line != null)
                          Text(line!,
                              style: theme.text.bodySm
                                  .copyWith(color: c.contentMuted)),
                      ],
                    ),
                  ),
                  if (value != null && _wide(context))
                    Flexible(
                      flex: 2,
                      child: Text(
                        value!,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        textAlign: TextAlign.end,
                        style:
                            theme.text.bodyMd.copyWith(color: c.contentMuted),
                      ),
                    ),
                  if (trailing != null) trailing!,
                  if (chevron)
                    SizedBox.square(
                      dimension: 18,
                      child:
                          CustomPaint(painter: _ChevronPainter(c.contentMuted)),
                    ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

class _Tile extends StatelessWidget {
  const _Tile({
    required this.icon,
    this.tone = OrvainSettingsTone.grey,
    this.ink = false,
  });

  final Widget? icon;
  final OrvainSettingsTone tone;
  final bool ink;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final (Color bg, Color fg) = ink
        ? (c.surfaceInverse, c.contentOnSolid)
        : switch (tone) {
            OrvainSettingsTone.brand => (c.brandSurfaceBase, c.contentOnSolid),
            OrvainSettingsTone.danger => (c.errorSurfaceBase, c.contentOnSolid),
            OrvainSettingsTone.grey => (c.surfaceMuted, c.contentPrimary),
          };
    final round = !ink && tone == OrvainSettingsTone.grey;
    return ExcludeSemantics(
      child: Container(
        width: 40,
        height: 40,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: bg,
          shape: round ? BoxShape.circle : BoxShape.rectangle,
          borderRadius:
              round ? null : BorderRadius.circular(OrvainRadius.mdPlus),
        ),
        child: IconTheme(
          data: IconThemeData(color: fg, size: 20),
          child: icon ?? const SizedBox.shrink(),
        ),
      ),
    );
  }
}

class _ChevronPainter extends CustomPainter {
  _ChevronPainter(this.color);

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
    canvas.drawPath(
        Path()
          ..moveTo(8, 5)
          ..lineTo(13, 10)
          ..lineTo(8, 15),
        p);
  }

  @override
  bool shouldRepaint(_ChevronPainter old) => old.color != color;
}

class _GlyphPainter extends CustomPainter {
  _GlyphPainter(this.glyph, this.color);

  final OrvainSettingsGlyph glyph;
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
      case OrvainSettingsGlyph.settings:
        final path = Path();
        for (var i = 0; i < 16; i++) {
          final a = i * math.pi / 8;
          final r = i.isEven ? 7.6 : 6.0;
          final pt = Offset(10 + r * math.cos(a), 10 + r * math.sin(a));
          if (i == 0) {
            path.moveTo(pt.dx, pt.dy);
          } else {
            path.lineTo(pt.dx, pt.dy);
          }
        }
        path.close();
        canvas.drawPath(path, p);
        canvas.drawCircle(const Offset(10, 10), 2.6, p);
      case OrvainSettingsGlyph.user:
        canvas.drawCircle(const Offset(10, 10), 7.5, p);
        canvas.drawCircle(const Offset(10, 8.2), 2.6, p);
        canvas.drawPath(
            Path()
              ..moveTo(5.4, 15.6)
              ..quadraticBezierTo(10, 10.4, 14.6, 15.6),
            p);
      case OrvainSettingsGlyph.bell:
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
      case OrvainSettingsGlyph.globe:
        canvas.drawCircle(const Offset(10, 10), 7.5, p);
        canvas.drawPath(
            Path()
              ..moveTo(4, 7)
              ..quadraticBezierTo(7, 8, 8, 6)
              ..quadraticBezierTo(9, 4, 8, 2.8)
              ..moveTo(17, 11)
              ..quadraticBezierTo(13, 10, 12, 13)
              ..quadraticBezierTo(11.5, 15, 12.5, 17.2)
              ..moveTo(3, 11.5)
              ..quadraticBezierTo(6, 11, 7, 13.5)
              ..lineTo(7.5, 16.5),
            p);
      case OrvainSettingsGlyph.plug:
        canvas.drawLine(const Offset(7.5, 3), const Offset(7.5, 6.5), p);
        canvas.drawLine(const Offset(12.5, 3), const Offset(12.5, 6.5), p);
        canvas.drawPath(
            Path()
              ..moveTo(5, 6.5)
              ..lineTo(15, 6.5)
              ..lineTo(15, 9.5)
              ..arcToPoint(const Offset(5, 9.5),
                  radius: const Radius.circular(5))
              ..close(),
            p);
        canvas.drawLine(const Offset(10, 14.5), const Offset(10, 17.5), p);
      case OrvainSettingsGlyph.trash:
        canvas.drawLine(const Offset(3.5, 5.5), const Offset(16.5, 5.5), p);
        canvas.drawPath(
            Path()
              ..moveTo(7.5, 5.5)
              ..lineTo(7.5, 3.5)
              ..lineTo(12.5, 3.5)
              ..lineTo(12.5, 5.5),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(5, 5.5)
              ..lineTo(5.8, 16)
              ..quadraticBezierTo(5.9, 17, 7, 17)
              ..lineTo(13, 17)
              ..quadraticBezierTo(14.1, 17, 14.2, 16)
              ..lineTo(15, 5.5),
            p);
        canvas.drawLine(const Offset(8.5, 9), const Offset(8.5, 13.5), p);
        canvas.drawLine(const Offset(11.5, 9), const Offset(11.5, 13.5), p);
    }
  }

  @override
  bool shouldRepaint(_GlyphPainter old) =>
      old.glyph != glyph || old.color != color;
}
