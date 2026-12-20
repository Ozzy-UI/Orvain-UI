import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// The four statuses of an [OrvainSimpleAlertBlock].
enum OrvainSimpleAlertStatus {
  /// Green; closes itself after 6 seconds.
  success,

  /// Blue; closes itself after 8 seconds.
  info,

  /// Orange; closes itself after 10 seconds.
  warning,

  /// Red; stays until it is closed.
  error,
}

/// One row of the list on the screen behind the alert.
@immutable
class OrvainSimpleAlertRow {
  /// A row named [name] with a quiet [meta] at the end.
  const OrvainSimpleAlertRow({required this.name, required this.meta});

  /// The row's name.
  final String name;

  /// The quiet text at the end ("Published · 2 h ago").
  final String meta;
}

/// The words of an [OrvainSimpleAlertBlock]: the alert per status and the
/// app screen it sits on.
@immutable
class OrvainSimpleAlertContent {
  /// Content with the demo words unless given.
  const OrvainSimpleAlertContent({
    this.titles = const {
      OrvainSimpleAlertStatus.success: 'Your changes are live',
      OrvainSimpleAlertStatus.info: 'Syncing resumed for 3 projects',
      OrvainSimpleAlertStatus.warning: 'This share link expires in 24 hours',
      OrvainSimpleAlertStatus.error: "We couldn't publish your changes",
    },
    this.longTitles = const {
      OrvainSimpleAlertStatus.success:
          'Your changes to the Orvain UI 2.4 release notes, the pricing page '
              'and the onboarding emails are live for everyone',
      OrvainSimpleAlertStatus.info:
          'Syncing resumed for Northwind marketing site, Orvain UI '
              'documentation and the quarterly planning workspace',
      OrvainSimpleAlertStatus.warning:
          'The share link for “Quarterly planning, Northwind, final review '
              'copy” expires in 24 hours, on Saturday at 18:00',
      OrvainSimpleAlertStatus.error:
          "We couldn't publish your changes to the Orvain UI 2.4 release "
              'notes because the review from Amelia Hernández-Okafor is still '
              'pending',
    },
    this.workspace = 'Northwind design',
    this.workspaceInitials = 'CD',
    this.crumb = 'Releases',
    this.listTitle = 'Drafts',
    this.rows = const [
      OrvainSimpleAlertRow(
          name: 'Orvain UI 2.4 release notes', meta: 'Published · 2 h ago'),
      OrvainSimpleAlertRow(
          name: 'Pricing page copy', meta: 'In review · Yesterday'),
      OrvainSimpleAlertRow(
          name: 'Onboarding emails', meta: 'Draft · 3 days ago'),
    ],
    this.hint = 'Hover or focus pauses the timer',
  });

  /// The alert's title per status.
  final Map<OrvainSimpleAlertStatus, String> titles;

  /// The title per status when the block is `long`.
  final Map<OrvainSimpleAlertStatus, String> longTitles;

  /// The workspace in the app bar.
  final String workspace;

  /// The initials on the app bar's avatar.
  final String workspaceInitials;

  /// The page after the workspace in the app bar.
  final String crumb;

  /// The heading of the list under the alert.
  final String listTitle;

  /// The list under the alert.
  final List<OrvainSimpleAlertRow> rows;

  /// The note beside the status switch.
  final String hint;
}

/// The interface words of an [OrvainSimpleAlertBlock].
@immutable
class OrvainSimpleAlertLabels {
  /// English labels unless given.
  const OrvainSimpleAlertLabels({
    this.statusNames = const {
      OrvainSimpleAlertStatus.success: 'Success',
      OrvainSimpleAlertStatus.info: 'Info',
      OrvainSimpleAlertStatus.warning: 'Warning',
      OrvainSimpleAlertStatus.error: 'Error',
    },
    this.dismiss = 'Dismiss',
    this.staysOpen = 'Stays until you close it',
    this.closesIn = 'Closes in',
    this.seconds = 's',
    this.paused = 'Paused',
    this.closed = 'Alert closed',
    this.showAgain = 'Show again',
  });

  /// The status switch's words.
  final Map<OrvainSimpleAlertStatus, String> statusNames;

  /// Screen reader name of the ×.
  final String dismiss;

  /// The meta line of an alert with no timer.
  final String staysOpen;

  /// "Closes in" before the seconds left.
  final String closesIn;

  /// The unit after the seconds left.
  final String seconds;

  /// The meta line while the timer is paused.
  final String paused;

  /// Shown where the alert was, once closed.
  final String closed;

  /// The link that brings a closed alert back.
  final String showAgain;
}

/// Simple alert, refined: a status switch above an app screen whose alert
/// is one card at full width with a tinted status square, the title and one
/// meta line ("Closes in 6 s", "Paused", "Stays until you close it"). A 3px
/// bar along the bottom edge is the countdown; pointer hover or keyboard
/// focus pauses it. Closing leaves a quiet "Alert closed · Show again" line.
///
/// ```dart
/// OrvainSimpleAlertBlock(
///   status: OrvainSimpleAlertStatus.warning,
///   onDismiss: (status) => log('closed $status'),
/// )
/// ```
class OrvainSimpleAlertBlock extends StatefulWidget {
  /// The block, starting on [status].
  const OrvainSimpleAlertBlock({
    super.key,
    this.status = OrvainSimpleAlertStatus.success,
    this.showStatusSwitch = true,
    this.long = false,
    this.content = const OrvainSimpleAlertContent(),
    this.labels = const OrvainSimpleAlertLabels(),
    this.onStatusSelect,
    this.onDismiss,
    this.onShowAgain,
  });

  /// The status shown first.
  final OrvainSimpleAlertStatus status;

  /// Shows the status switch above the screen.
  final bool showStatusSwitch;

  /// Uses the long titles.
  final bool long;

  /// The alert and screen words.
  final OrvainSimpleAlertContent content;

  /// The interface words.
  final OrvainSimpleAlertLabels labels;

  /// The status switch moved to another status.
  final ValueChanged<OrvainSimpleAlertStatus>? onStatusSelect;

  /// The alert closed, by its × or its timer.
  final ValueChanged<OrvainSimpleAlertStatus>? onDismiss;

  /// "Show again" brought the alert back.
  final ValueChanged<OrvainSimpleAlertStatus>? onShowAgain;

  @override
  State<OrvainSimpleAlertBlock> createState() => _OrvainSimpleAlertBlockState();
}

Duration _durationOf(OrvainSimpleAlertStatus s) => switch (s) {
      OrvainSimpleAlertStatus.success => const Duration(seconds: 6),
      OrvainSimpleAlertStatus.info => const Duration(seconds: 8),
      OrvainSimpleAlertStatus.warning => const Duration(seconds: 10),
      OrvainSimpleAlertStatus.error => Duration.zero,
    };

class _OrvainSimpleAlertBlockState extends State<OrvainSimpleAlertBlock>
    with SingleTickerProviderStateMixin {
  late OrvainSimpleAlertStatus _status = widget.status;
  late final AnimationController _timer = AnimationController(vsync: this)
    ..addListener(_tick)
    ..addStatusListener(_timerDone);
  bool _closed = false;
  bool _hovered = false;
  bool _focused = false;
  int _secs = 0;

  bool get _timed => _durationOf(_status) > Duration.zero;
  bool get _paused => _hovered || _focused;

  @override
  void initState() {
    super.initState();
    _restart();
  }

  @override
  void didUpdateWidget(OrvainSimpleAlertBlock old) {
    super.didUpdateWidget(old);
    if (old.status != widget.status) {
      _status = widget.status;
      _closed = false;
      _restart();
    }
  }

  @override
  void dispose() {
    _timer.dispose();
    super.dispose();
  }

  void _restart() {
    final d = _durationOf(_status);
    _timer.stop();
    _secs = d.inSeconds;
    if (d == Duration.zero) {
      _timer.value = 0;
      return;
    }
    _timer.duration = d;
    _timer.value = 0;
    if (!_paused) _timer.forward();
  }

  void _tick() {
    final d = _durationOf(_status);
    if (d == Duration.zero) return;
    final left = d * (1 - _timer.value);
    final secs = (left.inMilliseconds / 1000).ceil().clamp(1, d.inSeconds);
    if (secs != _secs) setState(() => _secs = secs);
  }

  void _timerDone(AnimationStatus s) {
    if (s == AnimationStatus.completed && !_closed) _close();
  }

  void _setPaused({bool? hovered, bool? focused}) {
    setState(() {
      _hovered = hovered ?? _hovered;
      _focused = focused ?? _focused;
    });
    if (!_timed || _closed) return;
    if (_paused) {
      _timer.stop();
    } else if (!_timer.isCompleted) {
      _timer.forward();
    }
  }

  void _close() {
    setState(() => _closed = true);
    _timer.stop();
    widget.onDismiss?.call(_status);
  }

  void _showAgain() {
    setState(() {
      _closed = false;
      _hovered = false;
      _focused = false;
    });
    _restart();
    widget.onShowAgain?.call(_status);
  }

  void _select(OrvainSimpleAlertStatus s) {
    setState(() {
      _status = s;
      _closed = false;
      _hovered = false;
      _focused = false;
    });
    _restart();
    widget.onStatusSelect?.call(s);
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
                    child: OrvainSegmentedControl<OrvainSimpleAlertStatus>(
                      value: _status,
                      onChanged: _select,
                      segments: [
                        for (final s in OrvainSimpleAlertStatus.values)
                          OrvainSegment(
                            value: s,
                            label: widget.labels.statusNames[s] ?? s.name,
                            icon: _Dot(color: _solid(c, s)),
                          ),
                      ],
                    ),
                  ),
                ),
                Text(
                  widget.content.hint,
                  style: _text(13, FontWeight.w500, c.contentSecondary),
                ),
              ],
            ),
          Container(
            padding: EdgeInsets.all(
                narrow ? OrvainSpacing.space3 : OrvainSpacing.space4),
            decoration: BoxDecoration(
              color: c.surfaceSofter,
              borderRadius: BorderRadius.circular(OrvainRadius.xxl),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _appBar(),
                const SizedBox(height: OrvainSpacing.space5),
                _slot(),
                const SizedBox(height: OrvainSpacing.space3),
                _list(narrow),
              ],
            ),
          ),
        ],
      );
    });
  }

  Widget _appBar() {
    final c = context.orvain.colors;
    return Padding(
      padding: const EdgeInsets.fromLTRB(
          OrvainSpacing.space2, OrvainSpacing.space1, OrvainSpacing.space1, 0),
      child: Row(
        spacing: OrvainSpacing.space3,
        children: [
          Container(
            width: 28,
            height: 28,
            decoration: BoxDecoration(
              color: c.surfaceDark,
              borderRadius: BorderRadius.circular(OrvainRadius.md),
            ),
            child: CustomPaint(painter: _MarkPainter(c.contentInverted)),
          ),
          Expanded(
            child: Text.rich(
              TextSpan(children: [
                TextSpan(text: widget.content.workspace),
                TextSpan(
                  text: '  /  ',
                  style: TextStyle(color: c.contentFaint),
                ),
                TextSpan(
                  text: widget.content.crumb,
                  style: TextStyle(color: c.contentMuted),
                ),
              ]),
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: _text(15, FontWeight.w500, c.contentPrimary),
            ),
          ),
          ExcludeSemantics(
            child: OrvainAvatar(
              initials: widget.content.workspaceInitials,
              size: 28,
              tone: OrvainAvatarTone.brand,
            ),
          ),
        ],
      ),
    );
  }

  Widget _slot() {
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final Widget child;
    if (_closed) {
      child = Padding(
        key: const ValueKey('closed'),
        padding: const EdgeInsets.symmetric(
            horizontal: OrvainSpacing.space2, vertical: OrvainSpacing.space3),
        child: Wrap(
          spacing: OrvainSpacing.space2,
          crossAxisAlignment: WrapCrossAlignment.center,
          children: [
            Text(widget.labels.closed,
                style: _text(14, FontWeight.w500, c.contentMuted)),
            OrvainLink(label: widget.labels.showAgain, onPressed: _showAgain),
          ],
        ),
      );
    } else {
      final titles =
          widget.long ? widget.content.longTitles : widget.content.titles;
      final title = titles[_status] ?? '';
      final meta = !_timed
          ? widget.labels.staysOpen
          : _paused
              ? widget.labels.paused
              : '${widget.labels.closesIn} $_secs ${widget.labels.seconds}';
      child = MouseRegion(
        key: ValueKey('alert-${_status.name}'),
        onEnter: (_) => _setPaused(hovered: true),
        onExit: (_) => _setPaused(hovered: false),
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (f) => _setPaused(focused: f),
          child: Stack(
            children: [
              OrvainAlert(
                look: OrvainAlertLook.card,
                intent: _intent(_status),
                title: title,
                body: meta,
                live: true,
                dismissLabel: widget.labels.dismiss,
                onDismiss: _close,
              ),
              if (_timed)
                Positioned.fill(
                  child: IgnorePointer(
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(OrvainRadius.xl),
                      child: Align(
                        alignment: AlignmentDirectional.bottomStart,
                        child: AnimatedBuilder(
                          animation: _timer,
                          builder: (context, _) {
                            var f = 1 - _timer.value;
                            if (still) {
                              final total = _durationOf(_status).inSeconds;
                              f = _secs / total;
                            }
                            return FractionallySizedBox(
                              widthFactor: f.clamp(0.0, 1.0),
                              child: Container(
                                height: 3,
                                color: _paused
                                    ? c.contentFaint
                                    : _solid(c, _status),
                              ),
                            );
                          },
                        ),
                      ),
                    ),
                  ),
                ),
            ],
          ),
        ),
      );
    }
    return AnimatedSize(
      duration: still ? Duration.zero : OrvainMotion.durationSlow,
      curve: OrvainMotion.standard,
      alignment: Alignment.topCenter,
      child: AnimatedSwitcher(
        duration: still ? Duration.zero : OrvainMotion.durationBase,
        switchInCurve: OrvainMotion.standard,
        child: child,
      ),
    );
  }

  Widget _list(bool narrow) {
    final c = context.orvain.colors;
    final rows = widget.content.rows;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space4),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
        boxShadow: context.orvain.shadows.soft,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(vertical: OrvainSpacing.space4),
            child: Semantics(
              header: true,
              child: Text(widget.content.listTitle,
                  style: _text(13, FontWeight.w600, c.contentMutedOnFill)),
            ),
          ),
          for (final r in rows)
            Container(
              padding:
                  const EdgeInsets.symmetric(vertical: OrvainSpacing.space4),
              decoration: BoxDecoration(
                border: Border(
                  top: BorderSide(color: c.borderSubtle, width: 0.5),
                ),
              ),
              child: Row(
                crossAxisAlignment: narrow
                    ? CrossAxisAlignment.start
                    : CrossAxisAlignment.center,
                spacing: OrvainSpacing.space3,
                children: [
                  Padding(
                    padding: EdgeInsets.only(top: narrow ? 7 : 0),
                    child: _Dot(color: c.contentFaint),
                  ),
                  Expanded(
                    child: narrow
                        ? Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            spacing: 2,
                            children: [
                              Text(r.name,
                                  style: _text(
                                      15, FontWeight.w500, c.contentPrimary)),
                              Text(r.meta,
                                  style: _text(
                                      13, FontWeight.w500, c.contentMuted)),
                            ],
                          )
                        : Row(
                            spacing: OrvainSpacing.space3,
                            children: [
                              Expanded(
                                child: Text(r.name,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: _text(
                                        15, FontWeight.w500, c.contentPrimary)),
                              ),
                              Text(r.meta,
                                  style: _text(
                                      13, FontWeight.w500, c.contentMuted)),
                            ],
                          ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

OrvainAlertIntent _intent(OrvainSimpleAlertStatus s) => switch (s) {
      OrvainSimpleAlertStatus.success => OrvainAlertIntent.success,
      OrvainSimpleAlertStatus.info => OrvainAlertIntent.info,
      OrvainSimpleAlertStatus.warning => OrvainAlertIntent.warning,
      OrvainSimpleAlertStatus.error => OrvainAlertIntent.error,
    };

Color _solid(OrvainColors c, OrvainSimpleAlertStatus s) => switch (s) {
      OrvainSimpleAlertStatus.success => c.successSurfaceSolid,
      OrvainSimpleAlertStatus.info => c.brandSurfaceSolid,
      OrvainSimpleAlertStatus.warning => c.warningContentDefault,
      OrvainSimpleAlertStatus.error => c.errorSurfaceSolid,
    };

class _Dot extends StatelessWidget {
  const _Dot({required this.color});

  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 6,
      height: 6,
      decoration: BoxDecoration(color: color, shape: BoxShape.circle),
    );
  }
}

/// The workspace mark: four small rounded squares in a diamond.
class _MarkPainter extends CustomPainter {
  _MarkPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 28;
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.2 * s;
    final center = Offset(14 * s, 14 * s);
    for (final d in const [
      Offset(0, -3.2),
      Offset(3.2, 0),
      Offset(0, 3.2),
      Offset(-3.2, 0),
    ]) {
      canvas.save();
      canvas.translate(center.dx + d.dx * s, center.dy + d.dy * s);
      canvas.rotate(0.785398);
      canvas.drawRRect(
        RRect.fromRectAndRadius(
          Rect.fromCenter(center: Offset.zero, width: 3.4 * s, height: 3.4 * s),
          Radius.circular(0.8 * s),
        ),
        paint,
      );
      canvas.restore();
    }
  }

  @override
  bool shouldRepaint(_MarkPainter old) => old.color != color;
}
