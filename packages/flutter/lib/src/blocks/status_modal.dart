import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// The four notices of an [OrvainStatusModalBlock].
enum OrvainStatusModalStatus {
  /// A problem to fix: a red tile.
  error,

  /// A destructive action to confirm: an orange tile, a red primary.
  warning,

  /// Good news: a green tile.
  success,

  /// Plain information: a grey tile.
  info,
}

/// What sits in front of a row's name on the page behind the notice.
enum OrvainStatusModalRowLead {
  /// A small avatar with initials.
  initials,

  /// A neutral dot.
  dot,

  /// A green dot.
  good,
}

/// The picture of the card on the page behind the notice.
enum OrvainStatusModalSceneIcon {
  /// Two people.
  people,

  /// The component mark.
  component,

  /// A rocket.
  rocket,

  /// A calendar.
  calendar,
}

/// One row of the card on the page behind the notice.
@immutable
class OrvainStatusModalRow {
  /// A row named [name] with [meta] at its end.
  const OrvainStatusModalRow({
    required this.name,
    required this.meta,
    this.lead = OrvainStatusModalRowLead.dot,
    this.initials,
  });

  /// The row's name.
  final String name;

  /// The quiet text at the end.
  final String meta;

  /// What sits before the name.
  final OrvainStatusModalRowLead lead;

  /// The avatar's initials, for [OrvainStatusModalRowLead.initials].
  final String? initials;
}

/// The words and the page of one notice of an [OrvainStatusModalBlock].
@immutable
class OrvainStatusModalContent {
  /// One notice.
  const OrvainStatusModalContent({
    required this.title,
    required this.body,
    required this.cancel,
    required this.ok,
    required this.done,
    required this.crumb,
    required this.sceneTitle,
    required this.sceneMeta,
    required this.trigger,
    required this.eyebrow,
    required this.rows,
    this.restored,
    this.danger = false,
    this.focusCancel = false,
    this.secondaryTrigger = false,
    this.sceneIcon = OrvainStatusModalSceneIcon.component,
  });

  /// The dialog's heading.
  final String title;

  /// The dialog's sentence under the heading.
  final String body;

  /// The safe button ("Dismiss").
  final String cancel;

  /// The primary button ("Manage seats").
  final String ok;

  /// The toast after the primary.
  final String done;

  /// The toast after Undo, for a [danger] notice.
  final String? restored;

  /// The primary destroys something: it is red, and the page offers Undo.
  final bool danger;

  /// Puts first focus on the safe button instead of the primary.
  final bool focusCancel;

  /// The page after the workspace in the app bar.
  final String crumb;

  /// The page card's title.
  final String sceneTitle;

  /// The page card's quiet line.
  final String sceneMeta;

  /// The page button that opens the notice.
  final String trigger;

  /// Draws the page button soft grey instead of ink.
  final bool secondaryTrigger;

  /// The page card's picture.
  final OrvainStatusModalSceneIcon sceneIcon;

  /// The small heading over the rows.
  final String eyebrow;

  /// The rows of the page card.
  final List<OrvainStatusModalRow> rows;

  /// The demo notice for [status].
  static OrvainStatusModalContent demo(OrvainStatusModalStatus status) =>
      switch (status) {
        OrvainStatusModalStatus.error => const OrvainStatusModalContent(
            title: 'This workspace is over its seat limit',
            body: "Two people were added after the plan's twenty seats were "
                'taken. Nobody has lost access yet.',
            cancel: 'Dismiss',
            ok: 'Manage seats',
            done: 'Seat settings opened',
            crumb: 'Members',
            sceneTitle: 'Members',
            sceneMeta: '22 of 20 seats · Team plan',
            trigger: 'Invite people',
            sceneIcon: OrvainStatusModalSceneIcon.people,
            eyebrow: 'People',
            rows: [
              OrvainStatusModalRow(
                  lead: OrvainStatusModalRowLead.initials,
                  initials: 'AR',
                  name: 'Ana Ruiz',
                  meta: 'Admin'),
              OrvainStatusModalRow(
                  lead: OrvainStatusModalRowLead.initials,
                  initials: 'KS',
                  name: 'Kenji Sato',
                  meta: 'Editor'),
              OrvainStatusModalRow(
                  lead: OrvainStatusModalRowLead.initials,
                  initials: 'MH',
                  name: 'Maximilian Hoffmann-Vasquez',
                  meta: 'Added today'),
            ],
          ),
        OrvainStatusModalStatus.warning => const OrvainStatusModalContent(
            title: 'Deleting this component cannot be undone',
            body: 'Forty-one screens still place it. They will fall back to '
                'the unstyled element.',
            cancel: 'Keep it',
            ok: 'Delete',
            done: 'Button · Primary deleted',
            restored: 'Button · Primary restored',
            danger: true,
            focusCancel: true,
            crumb: 'Components',
            sceneTitle: 'Button · Primary',
            sceneMeta: 'Placed in 41 screens · edited 2 days ago',
            trigger: 'Delete',
            secondaryTrigger: true,
            sceneIcon: OrvainStatusModalSceneIcon.component,
            eyebrow: 'Used in',
            rows: [
              OrvainStatusModalRow(name: 'Checkout', meta: '12 places'),
              OrvainStatusModalRow(name: 'Sign in', meta: '6 places'),
              OrvainStatusModalRow(name: 'Account settings', meta: '4 places'),
            ],
          ),
        OrvainStatusModalStatus.success => const OrvainStatusModalContent(
            title: 'Orvain UI 2.4 is published',
            body: 'Every project on the library sees it from now on. Older '
                'versions stay available for a year.',
            cancel: 'Close',
            ok: 'Release notes',
            done: 'Release notes opened',
            crumb: 'Releases',
            sceneTitle: 'Orvain UI 2.4',
            sceneMeta: '12 components and 3 tokens changed',
            trigger: 'Publish 2.4',
            sceneIcon: OrvainStatusModalSceneIcon.rocket,
            eyebrow: 'In this release',
            rows: [
              OrvainStatusModalRow(name: 'Combobox', meta: 'New'),
              OrvainStatusModalRow(name: 'Date picker', meta: 'Updated'),
              OrvainStatusModalRow(name: 'Colour tokens', meta: 'Updated'),
            ],
          ),
        OrvainStatusModalStatus.info => const OrvainStatusModalContent(
            title: 'Maintenance on Sunday at 02:00 UTC',
            body: 'Editing will be read-only for about twenty minutes. '
                'Nothing already saved is affected.',
            cancel: 'Later',
            ok: 'Remind me',
            done: 'Reminder set for Sunday, 01:45 UTC',
            crumb: 'Status',
            sceneTitle: 'Workspace status',
            sceneMeta: 'All systems normal · maintenance on Sunday',
            trigger: 'View notice',
            secondaryTrigger: true,
            sceneIcon: OrvainStatusModalSceneIcon.calendar,
            eyebrow: 'Services',
            rows: [
              OrvainStatusModalRow(
                  lead: OrvainStatusModalRowLead.good,
                  name: 'Editor',
                  meta: 'Operational'),
              OrvainStatusModalRow(
                  lead: OrvainStatusModalRowLead.good,
                  name: 'Exports',
                  meta: 'Operational'),
              OrvainStatusModalRow(
                  lead: OrvainStatusModalRowLead.good,
                  name: 'Sync',
                  meta: 'Operational'),
            ],
          ),
      };
}

/// How an [OrvainStatusModalDialog] was closed.
@immutable
class OrvainStatusModalResult {
  /// A result.
  const OrvainStatusModalResult({
    required this.confirmed,
    required this.dontShowAgain,
  });

  /// The primary was pressed.
  final bool confirmed;

  /// "Don't show this again" was ticked.
  final bool dontShowAgain;
}

/// Opens the notice for [status] with [showOrvainDialog]. Returns how it was
/// closed, or null when the scrim or Escape closed it.
Future<OrvainStatusModalResult?> showOrvainStatusModal({
  required BuildContext context,
  required OrvainStatusModalStatus status,
  OrvainStatusModalContent? content,
  String dontShowLabel = 'Don’t show this again',
}) {
  return showOrvainDialog<OrvainStatusModalResult>(
    context: context,
    builder: (context) => OrvainStatusModalDialog(
      status: status,
      content: content ?? OrvainStatusModalContent.demo(status),
      dontShowLabel: dontShowLabel,
      onClose: (r) => Navigator.of(context).pop(r),
    ),
  );
}

/// The notice card: a status tile, the title and sentence, then "Don't show
/// this again" and the two pill buttons. Open it with
/// [showOrvainStatusModal].
class OrvainStatusModalDialog extends StatefulWidget {
  /// The card for [status], saying [content].
  const OrvainStatusModalDialog({
    super.key,
    required this.status,
    required this.content,
    required this.onClose,
    this.dontShowLabel = 'Don’t show this again',
    this.showDontShow = true,
  });

  /// Picks the tile's colour and glyph.
  final OrvainStatusModalStatus status;

  /// The words.
  final OrvainStatusModalContent content;

  /// Called when a button is pressed.
  final ValueChanged<OrvainStatusModalResult> onClose;

  /// The checkbox's words.
  final String dontShowLabel;

  /// Shows the "Don't show this again" checkbox.
  final bool showDontShow;

  @override
  State<OrvainStatusModalDialog> createState() =>
      _OrvainStatusModalDialogState();
}

class _OrvainStatusModalDialogState extends State<OrvainStatusModalDialog> {
  bool _mute = false;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final content = widget.content;
    final screen = MediaQuery.sizeOf(context);
    final (bg, fg, glyph) = switch (widget.status) {
      OrvainStatusModalStatus.error => (
          c.errorSurfaceNotice,
          c.errorContentOnTint,
          OrvainGlyph.error,
        ),
      OrvainStatusModalStatus.warning => (
          c.warningSurfaceNotice,
          c.warningContentOnTint,
          OrvainGlyph.warning,
        ),
      OrvainStatusModalStatus.success => (
          c.successSurfaceNotice,
          c.successContentOnTint,
          OrvainGlyph.success,
        ),
      OrvainStatusModalStatus.info => (
          c.surfaceSofter,
          c.contentPrimary,
          OrvainGlyph.info,
        ),
    };
    final narrow = screen.width < 480;

    final cancel = OrvainButton(
      label: content.cancel,
      variant: OrvainButtonVariant.secondary,
      intent: OrvainButtonIntent.neutral,
      size: OrvainButtonSize.sm,
      pill: true,
      expand: narrow,
      autofocus: content.focusCancel,
      onPressed: () => widget.onClose(
          OrvainStatusModalResult(confirmed: false, dontShowAgain: _mute)),
    );
    final ok = OrvainButton(
      label: content.ok,
      intent: content.danger
          ? OrvainButtonIntent.error
          : OrvainButtonIntent.neutral,
      size: OrvainButtonSize.sm,
      pill: true,
      expand: narrow,
      autofocus: !content.focusCancel,
      onPressed: () => widget.onClose(
          OrvainStatusModalResult(confirmed: true, dontShowAgain: _mute)),
    );

    return Semantics(
      scopesRoute: true,
      namesRoute: true,
      explicitChildNodes: true,
      label: content.title,
      child: ConstrainedBox(
        constraints: BoxConstraints(
          maxWidth: math.min(440, screen.width - 32),
          maxHeight: screen.height - 32,
        ),
        child: Container(
          decoration: BoxDecoration(
            color: c.surfaceRaised,
            borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
            boxShadow: theme.shadows.soft,
          ),
          foregroundDecoration: BoxDecoration(
            borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
            border: Border.all(color: c.borderSubtle, width: 0.5),
          ),
          clipBehavior: Clip.antiAlias,
          child: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(24, 24, 24, 20),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    spacing: OrvainSpacing.space4,
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: bg,
                          borderRadius: BorderRadius.circular(OrvainRadius.lg),
                        ),
                        child: OrvainGlyphIcon(glyph, size: 22, color: fg),
                      ),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          spacing: 6,
                          children: [
                            Semantics(
                              header: true,
                              child: Text(
                                content.title,
                                style: theme.text.labelMdMedium.copyWith(
                                  fontSize: 18,
                                  fontWeight: FontWeight.w700,
                                  height: 1.3,
                                  letterSpacing: 0,
                                  color: c.contentPrimary,
                                ),
                              ),
                            ),
                            Text(
                              content.body,
                              style: theme.text.labelMdMedium.copyWith(
                                fontSize: 14,
                                height: 1.5,
                                letterSpacing: 0,
                                color: c.contentMuted,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                Container(
                  padding: const EdgeInsets.fromLTRB(24, 14, 24, 18),
                  decoration: BoxDecoration(
                    border: Border(
                      top: BorderSide(color: c.borderSubtle, width: 0.5),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    spacing: OrvainSpacing.space3,
                    children: [
                      if (widget.showDontShow)
                        Align(
                          alignment: AlignmentDirectional.centerStart,
                          child: OrvainCheckbox(
                            value: _mute,
                            label: widget.dontShowLabel,
                            onChanged: (v) => setState(() => _mute = v),
                          ),
                        ),
                      if (narrow)
                        Column(
                          spacing: OrvainSpacing.space2,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [ok, cancel],
                        )
                      else
                        Row(
                          mainAxisAlignment: MainAxisAlignment.end,
                          spacing: OrvainSpacing.space2,
                          children: [cancel, ok],
                        ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

/// Status modal (refined): an app page with one card whose button opens a
/// notice of one status (error, warning, success or information). The
/// notice opens with [showOrvainDialog] on a dimmed page; Escape, the scrim
/// or the safe button close it. "Don't show this again" is remembered per
/// status (the page then offers "Turn on"), and the primary answers with a
/// toast, with Undo after a delete.
///
/// ```dart
/// OrvainStatusModalBlock(
///   status: OrvainStatusModalStatus.warning,
///   onConfirm: (status) => deleteComponent(),
///   onUndo: (status) => restoreComponent(),
/// )
/// ```
class OrvainStatusModalBlock extends StatefulWidget {
  /// The block on [status].
  const OrvainStatusModalBlock({
    super.key,
    this.status = OrvainStatusModalStatus.error,
    this.showStatusSwitch = false,
    this.content,
    this.workspace = 'Northwind design',
    this.person = 'Ana Ruiz',
    this.personInitials = 'AR',
    this.onStatusChange,
    this.onConfirm,
    this.onCancel,
    this.onUndo,
    this.statusNames = const {
      OrvainStatusModalStatus.error: 'Error',
      OrvainStatusModalStatus.warning: 'Warning',
      OrvainStatusModalStatus.success: 'Success',
      OrvainStatusModalStatus.info: 'Info',
    },
    this.hint = 'Press the button on the page to open it',
    this.dontShowLabel = 'Don’t show this again',
    this.askingOffLabel = 'Asking first is off',
    this.turnOnLabel = 'Turn on',
    this.undoLabel = 'Undo',
    this.deletedLabel = 'Deleted just now',
    this.publishedLabel = 'Published just now',
  });

  /// The notice shown.
  final OrvainStatusModalStatus status;

  /// Draws a switch of the four statuses above the page.
  final bool showStatusSwitch;

  /// Replaces the demo notice per status.
  final Map<OrvainStatusModalStatus, OrvainStatusModalContent>? content;

  /// The workspace in the app bar.
  final String workspace;

  /// The signed-in person (screen readers).
  final String person;

  /// The initials on the app bar's avatar.
  final String personInitials;

  /// The status switch picked another status.
  final ValueChanged<OrvainStatusModalStatus>? onStatusChange;

  /// The primary was confirmed.
  final ValueChanged<OrvainStatusModalStatus>? onConfirm;

  /// The safe button, Escape or the scrim closed the notice.
  final ValueChanged<OrvainStatusModalStatus>? onCancel;

  /// Undo restored what was deleted.
  final ValueChanged<OrvainStatusModalStatus>? onUndo;

  /// The status switch's words.
  final Map<OrvainStatusModalStatus, String> statusNames;

  /// The note beside the status switch.
  final String hint;

  /// The dialog's checkbox words.
  final String dontShowLabel;

  /// The note under the page button once asking is off.
  final String askingOffLabel;

  /// The link that turns asking back on.
  final String turnOnLabel;

  /// The Undo words.
  final String undoLabel;

  /// The page card's line after a delete.
  final String deletedLabel;

  /// The page card's line after a publish.
  final String publishedLabel;

  @override
  State<OrvainStatusModalBlock> createState() => _OrvainStatusModalBlockState();
}

class _OrvainStatusModalBlockState extends State<OrvainStatusModalBlock> {
  late OrvainStatusModalStatus _status = widget.status;
  final Set<OrvainStatusModalStatus> _muted = {};
  bool _deleted = false;
  bool _published = false;
  bool _open = false;

  @override
  void didUpdateWidget(OrvainStatusModalBlock old) {
    super.didUpdateWidget(old);
    if (old.status != widget.status) {
      _status = widget.status;
      _deleted = false;
    }
  }

  OrvainStatusModalContent get _content =>
      widget.content?[_status] ?? OrvainStatusModalContent.demo(_status);

  void _toast(String text, {bool undo = false, bool success = true}) {
    if (Overlay.maybeOf(context, rootOverlay: true) == null) return;
    OrvainToast.show(
      context,
      title: text,
      intent: success ? OrvainToastIntent.success : OrvainToastIntent.info,
      action: undo
          ? OrvainToastAction(label: widget.undoLabel, onPressed: _undo)
          : null,
    );
  }

  void _act() {
    final content = _content;
    final status = _status;
    setState(() {
      if (content.danger) _deleted = true;
      if (status == OrvainStatusModalStatus.success) _published = true;
    });
    widget.onConfirm?.call(status);
    _toast(content.done, undo: content.danger);
  }

  void _undo() {
    if (!_deleted) return;
    setState(() => _deleted = false);
    widget.onUndo?.call(_status);
    final restored = _content.restored;
    if (restored != null) _toast(restored);
  }

  Future<void> _press() async {
    if (_open) return;
    if (_deleted) return _undo();
    if (_muted.contains(_status)) return _act();
    final status = _status;
    _open = true;
    final result = await showOrvainStatusModal(
      context: context,
      status: status,
      content: _content,
      dontShowLabel: widget.dontShowLabel,
    );
    _open = false;
    if (!mounted) return;
    if (result?.dontShowAgain ?? false) setState(() => _muted.add(status));
    if (result?.confirmed ?? false) {
      _act();
    } else {
      widget.onCancel?.call(status);
    }
  }

  TextStyle _text(double size, FontWeight weight, Color color,
          [double height = 1.4]) =>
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
      return Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: OrvainSpacing.space4,
        children: [
          if (widget.showStatusSwitch)
            Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: OrvainSpacing.space3,
              runSpacing: OrvainSpacing.space2,
              children: [
                ConstrainedBox(
                  constraints: BoxConstraints(maxWidth: box.maxWidth),
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: AlignmentDirectional.centerStart,
                    child: OrvainSegmentedControl<OrvainStatusModalStatus>(
                      value: _status,
                      onChanged: (s) {
                        setState(() {
                          _status = s;
                          _deleted = false;
                        });
                        widget.onStatusChange?.call(s);
                      },
                      segments: [
                        for (final s in OrvainStatusModalStatus.values)
                          OrvainSegment(
                            value: s,
                            label: widget.statusNames[s] ?? s.name,
                          ),
                      ],
                    ),
                  ),
                ),
                Text(widget.hint,
                    style: _text(12, FontWeight.w500, c.contentMuted)),
              ],
            ),
          Container(
            decoration: BoxDecoration(
              color: c.surfaceLight,
              borderRadius: BorderRadius.circular(OrvainRadius.xxl),
              border: Border.all(color: c.borderSubtle, width: 0.5),
              boxShadow: context.orvain.shadows.soft,
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _appBar(),
                Padding(
                  padding: EdgeInsets.symmetric(
                    horizontal:
                        narrow ? OrvainSpacing.space3 : OrvainSpacing.space16,
                    vertical:
                        narrow ? OrvainSpacing.space4 : OrvainSpacing.space10,
                  ),
                  child: Center(
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 560),
                      child: _scene(narrow),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ],
      );
    });
  }

  Widget _appBar() {
    final c = context.orvain.colors;
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 14, 16, 14),
      decoration: BoxDecoration(
        border: Border(bottom: BorderSide(color: c.borderSubtle, width: 0.5)),
      ),
      child: Row(
        spacing: OrvainSpacing.space3,
        children: [
          _Tile(size: 28, icon: OrvainStatusModalSceneIcon.component),
          Expanded(
            child: Align(
              alignment: AlignmentDirectional.centerStart,
              child: OrvainBreadcrumbs(
                items: [
                  OrvainBreadcrumb(label: widget.workspace),
                  OrvainBreadcrumb(label: _content.crumb),
                ],
              ),
            ),
          ),
          Semantics(
            label: widget.person,
            child: OrvainAvatar(
              name: widget.person,
              initials: widget.personInitials,
              size: 28,
            ),
          ),
        ],
      ),
    );
  }

  Widget _scene(bool narrow) {
    final c = context.orvain.colors;
    final content = _content;
    final strike = _deleted;
    final muted = _muted.contains(_status) && !strike;
    final meta = strike
        ? widget.deletedLabel
        : _status == OrvainStatusModalStatus.success && _published
            ? '${widget.publishedLabel} · ${content.sceneMeta}'
            : content.sceneMeta;

    final trigger = Column(
      crossAxisAlignment:
          narrow ? CrossAxisAlignment.start : CrossAxisAlignment.end,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space1p5,
      children: [
        OrvainButton(
          label: strike ? widget.undoLabel : content.trigger,
          variant: strike || content.secondaryTrigger
              ? OrvainButtonVariant.secondary
              : OrvainButtonVariant.primary,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.sm,
          pill: true,
          onPressed: _press,
        ),
        if (muted)
          Wrap(
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              Text('${widget.askingOffLabel} · ',
                  style: _text(12, FontWeight.w500, c.contentMuted)),
              OrvainLink(
                label: widget.turnOnLabel,
                fontSize: 12,
                onPressed: () => setState(() => _muted.remove(_status)),
              ),
            ],
          ),
      ],
    );

    final head = Row(
      spacing: OrvainSpacing.space3,
      children: [
        _Tile(size: 40, icon: content.sceneIcon),
        Flexible(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: 2,
            children: [
              Text(
                content.sceneTitle,
                style: _text(14, FontWeight.w600, c.contentPrimary).copyWith(
                  decoration: strike ? TextDecoration.lineThrough : null,
                  decorationColor: c.contentMuted,
                ),
              ),
              Text(meta, style: _text(12, FontWeight.w500, c.contentMuted)),
            ],
          ),
        ),
      ],
    );

    return Container(
      padding: const EdgeInsets.all(OrvainSpacing.space4),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
        border: Border.all(color: c.borderSubtle, width: 0.5),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          if (narrow)
            Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OrvainSpacing.space3,
              children: [head, trigger],
            )
          else
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OrvainSpacing.space3,
              children: [Expanded(child: head), trigger],
            ),
          const SizedBox(height: OrvainSpacing.space4),
          Text(content.eyebrow,
              style: _text(12, FontWeight.w400, c.contentMuted, 1.3)),
          const SizedBox(height: OrvainSpacing.space1),
          for (var i = 0; i < content.rows.length; i++)
            _row(content.rows[i], i > 0),
        ],
      ),
    );
  }

  Widget _row(OrvainStatusModalRow r, bool divider) {
    final c = context.orvain.colors;
    final lead = switch (r.lead) {
      OrvainStatusModalRowLead.initials => ExcludeSemantics(
          child: OrvainAvatar(name: r.name, initials: r.initials, size: 24),
        ),
      OrvainStatusModalRowLead.dot => _Dot(color: c.contentFaint),
      OrvainStatusModalRowLead.good => _Dot(color: c.successSurfaceSolid),
    };
    return Container(
      padding: const EdgeInsets.symmetric(vertical: OrvainSpacing.space2p5),
      decoration: BoxDecoration(
        border: divider
            ? Border(top: BorderSide(color: c.borderSubtle, width: 0.5))
            : null,
      ),
      child: Row(
        spacing: OrvainSpacing.space3,
        children: [
          SizedBox(width: 24, child: Center(child: lead)),
          Expanded(
            child: Text(r.name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: _text(14, FontWeight.w500, c.contentPrimary)),
          ),
          Text(r.meta, style: _text(13, FontWeight.w500, c.contentMuted)),
        ],
      ),
    );
  }
}

class _Dot extends StatelessWidget {
  const _Dot({required this.color});

  final Color color;

  @override
  Widget build(BuildContext context) => Container(
        width: 6,
        height: 6,
        decoration: BoxDecoration(color: color, shape: BoxShape.circle),
      );
}

class _Tile extends StatelessWidget {
  const _Tile({required this.size, required this.icon});

  final double size;
  final OrvainStatusModalSceneIcon icon;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return ExcludeSemantics(
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: c.surfaceSofter,
          borderRadius: BorderRadius.circular(size >= 40 ? 10 : 8),
        ),
        child: Padding(
          padding: EdgeInsets.all(size * 0.25),
          child: CustomPaint(painter: _ScenePainter(icon, c.contentPrimary)),
        ),
      ),
    );
  }
}

/// Line pictures on a 20 × 20 grid.
class _ScenePainter extends CustomPainter {
  _ScenePainter(this.icon, this.color);

  final OrvainStatusModalSceneIcon icon;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (icon) {
      case OrvainStatusModalSceneIcon.people:
        canvas.drawCircle(const Offset(8, 6.5), 3, p);
        canvas.drawPath(
          Path()
            ..moveTo(2.5, 16.5)
            ..cubicTo(2.5, 12.5, 13.5, 12.5, 13.5, 16.5),
          p,
        );
        canvas.drawPath(
          Path()
            ..moveTo(13, 3.8)
            ..cubicTo(16, 4, 16, 9, 13, 9.2),
          p,
        );
        canvas.drawPath(
          Path()
            ..moveTo(15.5, 12.5)
            ..cubicTo(17, 13, 17.5, 14.5, 17.5, 16.5),
          p,
        );
      case OrvainStatusModalSceneIcon.component:
        for (final d in const [
          Offset(10, 4.5),
          Offset(15.5, 10),
          Offset(10, 15.5),
          Offset(4.5, 10),
        ]) {
          canvas.drawPath(
            Path()
              ..moveTo(d.dx, d.dy - 2.6)
              ..lineTo(d.dx + 2.6, d.dy)
              ..lineTo(d.dx, d.dy + 2.6)
              ..lineTo(d.dx - 2.6, d.dy)
              ..close(),
            p,
          );
        }
      case OrvainStatusModalSceneIcon.rocket:
        canvas.drawPath(
          Path()
            ..moveTo(10, 2.5)
            ..cubicTo(13.5, 5, 13.5, 10, 12.5, 13.5)
            ..lineTo(7.5, 13.5)
            ..cubicTo(6.5, 10, 6.5, 5, 10, 2.5)
            ..close(),
          p,
        );
        canvas.drawCircle(const Offset(10, 8), 1.4, p);
        canvas.drawPath(
          Path()
            ..moveTo(7, 11)
            ..lineTo(4.5, 14)
            ..lineTo(7.5, 14)
            ..moveTo(13, 11)
            ..lineTo(15.5, 14)
            ..lineTo(12.5, 14)
            ..moveTo(10, 15.5)
            ..lineTo(10, 17.5),
          p,
        );
      case OrvainStatusModalSceneIcon.calendar:
        canvas.drawRRect(
          RRect.fromLTRBR(3, 4.5, 17, 17, const Radius.circular(2.5)),
          p,
        );
        canvas.drawLine(const Offset(3, 8.5), const Offset(17, 8.5), p);
        canvas.drawLine(const Offset(7, 2.5), const Offset(7, 6), p);
        canvas.drawLine(const Offset(13, 2.5), const Offset(13, 6), p);
    }
  }

  @override
  bool shouldRepaint(_ScenePainter old) =>
      old.icon != icon || old.color != color;
}
