import 'dart:async';

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

/// Someone who answers an [OrvainContactFormBlock]'s messages.
@immutable
class OrvainContactTeamMember {
  /// A team member called [name].
  const OrvainContactTeamMember(this.name, {this.image});

  /// The person's name; initials draw from it.
  final String name;

  /// A face for the avatar.
  final ImageProvider? image;
}

/// What an [OrvainContactFormBlock] sends.
@immutable
class OrvainContactFormValues {
  /// The sent values.
  const OrvainContactFormValues({
    required this.first,
    required this.last,
    required this.email,
    required this.message,
    this.files = const [],
  });

  /// First name.
  final String first;

  /// Last name.
  final String last;

  /// Email address.
  final String email;

  /// The message (may be empty).
  final String message;

  /// Names of the attached files.
  final List<String> files;
}

/// Who answers in the demo.
const List<OrvainContactTeamMember> orvainContactFormDemoTeam = [
  OrvainContactTeamMember('Ana Ruiz'),
  OrvainContactTeamMember('Tom Baker'),
  OrvainContactTeamMember('Mei Lin'),
];

final RegExp _emailRe =
    RegExp(r'^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$', caseSensitive: false);

const _weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];
const _months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

String _nextWorkday(DateTime from) {
  var d = DateTime(from.year, from.month, from.day + 1);
  while (d.weekday == DateTime.saturday || d.weekday == DateTime.sunday) {
    d = DateTime(d.year, d.month, d.day + 1);
  }
  return '${_weekdays[d.weekday - 1]} ${d.day} ${_months[d.month - 1]}';
}

String _clock(DateTime d) =>
    '${d.hour.toString().padLeft(2, '0')}:${d.minute.toString().padLeft(2, '0')}';

/// A contact form: a quiet panel says who reads it and what happens next;
/// the fields check after you leave one you typed in, or on Send, and a
/// summary jumps to each; Send works in place, then the column becomes the
/// confirmation and the rail ticks "Received". On a narrow screen the panel
/// sits above the form.
///
/// ```dart
/// OrvainContactFormBlock(
///   onSend: (values) => api.contact(values),
/// )
/// ```
class OrvainContactFormBlock extends StatefulWidget {
  /// A contact form with the demo words unless given.
  const OrvainContactFormBlock({
    super.key,
    this.eyebrow = 'Contact',
    this.heading = 'Got a project in mind?',
    this.lede = 'Tell us what you are working on. We read every message and '
        'reply within one working day.',
    this.team = orvainContactFormDemoTeam,
    this.teamLine = 'Ana, Tom and Mei answer these',
    this.replyTime = 'Usually within 2 hours',
    this.replyName = 'Ana',
    this.replyFrom = 'hello@orvain.dev',
    this.sendLabel = 'Send message',
    this.maxMessage = 1000,
    this.initialFirst = '',
    this.initialLast = '',
    this.initialEmail = '',
    this.initialMessage = '',
    this.attachNote = 'PDF, DOCX or images, up to 10 MB',
    this.sendDuration = const Duration(milliseconds: 1400),
    this.onSend,
    this.onAttach,
    this.onSendAnother,
  });

  /// The small line over the heading.
  final String eyebrow;

  /// The panel heading.
  final String heading;

  /// The text under the heading.
  final String lede;

  /// Who answers: faces at the foot of the panel. Empty hides the row.
  final List<OrvainContactTeamMember> team;

  /// The line beside the faces.
  final String teamLine;

  /// The badge under [teamLine].
  final String replyTime;

  /// The person who replies, named in the rail.
  final String replyName;

  /// The address replies come from.
  final String replyFrom;

  /// The Send button's label.
  final String sendLabel;

  /// The longest message, in characters.
  final int maxMessage;

  /// The first name to start with.
  final String initialFirst;

  /// The last name to start with.
  final String initialLast;

  /// The email to start with.
  final String initialEmail;

  /// The message to start with.
  final String initialMessage;

  /// The line beside Attach.
  final String attachNote;

  /// How long the demo send takes when [onSend] returns nothing to wait on.
  final Duration sendDuration;

  /// Called once the form checks out; return a future to keep the button
  /// busy until it completes.
  final FutureOr<void> Function(OrvainContactFormValues values)? onSend;

  /// Opens a file picker; return the names of the files to attach.
  final Future<List<String>?> Function()? onAttach;

  /// Called when "Send another message" resets the form.
  final VoidCallback? onSendAnother;

  @override
  State<OrvainContactFormBlock> createState() => _OrvainContactFormBlockState();
}

enum _Status { idle, sending, sent }

class _OrvainContactFormBlockState extends State<OrvainContactFormBlock> {
  static const _keys = ['first', 'last', 'email', 'message'];
  late final Map<String, TextEditingController> _ctl = {
    'first': TextEditingController(text: widget.initialFirst),
    'last': TextEditingController(text: widget.initialLast),
    'email': TextEditingController(text: widget.initialEmail),
    'message': TextEditingController(text: widget.initialMessage),
  };
  final Map<String, FocusNode> _focus = {
    for (final k in _keys) k: FocusNode(),
  };
  final Map<String, String> _errors = {};
  final Set<String> _typed = {};
  List<String>? _summary;
  final List<String> _files = [];
  _Status _status = _Status.idle;
  DateTime? _sentAt;
  final _confirmFocus = FocusNode();

  String _label(String k) => switch (k) {
        'first' => 'First name',
        'last' => 'Last name',
        'email' => 'Email address',
        _ => 'Message',
      };

  String _check(String k) {
    final v = _ctl[k]!.text;
    final t = v.trim();
    switch (k) {
      case 'email':
        if (t.isEmpty) return 'Enter your email address';
        return _emailRe.hasMatch(t)
            ? ''
            : 'Enter an email address like name@company.com';
      case 'message':
        final over = v.length - widget.maxMessage;
        return over > 0
            ? 'Keep it under ${widget.maxMessage} characters, it is $over over'
            : '';
      default:
        return t.isEmpty ? 'Enter your ${_label(k).toLowerCase()}' : '';
    }
  }

  @override
  void initState() {
    super.initState();
    for (final k in _keys) {
      if (_ctl[k]!.text.trim().isNotEmpty) _typed.add(k);
      _focus[k]!.addListener(() {
        // Check a field you typed in once you leave it.
        if (!_focus[k]!.hasFocus && _typed.contains(k)) _recheck(k);
      });
    }
  }

  @override
  void dispose() {
    for (final c in _ctl.values) {
      c.dispose();
    }
    for (final f in _focus.values) {
      f.dispose();
    }
    _confirmFocus.dispose();
    super.dispose();
  }

  void _recheck(String k) {
    if (!mounted) return;
    final e = _check(k);
    setState(() {
      if (e.isEmpty) {
        _errors.remove(k);
      } else {
        _errors[k] = e;
      }
      if (_summary != null && _summary!.every((s) => !_errors.containsKey(s))) {
        _summary = null;
      }
    });
  }

  void _changed(String k, String v) {
    if (v.trim().isNotEmpty) _typed.add(k);
    // Once a field shows an error, it clears as soon as it is right.
    if (_errors.containsKey(k)) _recheck(k);
  }

  Future<void> _submit() async {
    if (_status != _Status.idle) return;
    final errs = <String, String>{};
    for (final k in _keys) {
      final e = _check(k);
      if (e.isNotEmpty) errs[k] = e;
    }
    setState(() {
      _errors
        ..clear()
        ..addAll(errs);
      _summary = errs.isEmpty ? null : errs.keys.toList();
    });
    if (errs.isNotEmpty) {
      _focus[errs.keys.first]!.requestFocus();
      return;
    }
    setState(() => _status = _Status.sending);
    final values = OrvainContactFormValues(
      first: _ctl['first']!.text.trim(),
      last: _ctl['last']!.text.trim(),
      email: _ctl['email']!.text.trim(),
      message: _ctl['message']!.text,
      files: List.of(_files),
    );
    final cb = widget.onSend?.call(values);
    await Future.wait([
      Future<void>.delayed(widget.sendDuration),
      if (cb is Future<void>) cb,
    ]);
    if (!mounted) return;
    setState(() {
      _status = _Status.sent;
      _sentAt = DateTime.now();
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _confirmFocus.requestFocus();
    });
  }

  void _again() {
    for (final c in _ctl.values) {
      c.clear();
    }
    setState(() {
      _errors.clear();
      _typed.clear();
      _summary = null;
      _files.clear();
      _status = _Status.idle;
      _sentAt = null;
    });
    widget.onSendAnother?.call();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _focus['first']!.requestFocus();
    });
  }

  Future<void> _attach() async {
    final names = await widget.onAttach?.call();
    if (!mounted || names == null) return;
    setState(() => _files.addAll(names));
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return LayoutBuilder(builder: (context, box) {
      final wide = box.maxWidth >= 720;
      final pad = wide ? OrvainSpacing.space8 : OrvainSpacing.space5;
      final panel = _panel(theme, wide);
      final column = Padding(
        padding: EdgeInsets.all(pad),
        child: AnimatedSwitcher(
          duration: (MediaQuery.maybeDisableAnimationsOf(context) ?? false)
              ? Duration.zero
              : OrvainMotion.durationBase,
          child: _status == _Status.sent ? _confirm(theme) : _form(theme),
        ),
      );
      return Container(
        padding: const EdgeInsets.all(OrvainSpacing.space3),
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          border:
              Border.all(color: c.borderSubtle, width: OrvainBorderWidth.sm),
          boxShadow: theme.shadows.soft,
        ),
        child: wide
            ? IntrinsicHeight(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Expanded(child: panel),
                    Expanded(child: column),
                  ],
                ),
              )
            : Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [panel, column],
              ),
      );
    });
  }

  Widget _panel(OrvainThemeData theme, bool wide) {
    final c = theme.colors;
    final sent = _status == _Status.sent;
    final at = _sentAt;
    final next = _nextWorkday(at ?? DateTime.now());
    final steps = [
      (
        sent ? 'Received' : 'We read it today',
        sent && at != null
            ? 'Today, ${_clock(at)}'
            : 'Every message, by a person',
        sent ? OrvainStepState.done : OrvainStepState.upcoming,
      ),
      (
        '${widget.replyName} replies within 24 hours',
        sent && at != null
            ? 'By $next, ${_clock(at)}'
            : 'From ${widget.replyFrom}',
        sent ? OrvainStepState.current : OrvainStepState.upcoming,
      ),
      (
        'A 30-minute call, if it helps',
        'Only if you want one',
        OrvainStepState.upcoming,
      ),
    ];
    final titleStyle = theme.text.labelMdMedium.copyWith(
      fontSize: 16,
      fontWeight: FontWeight.w500,
      color: c.contentPrimary,
    );
    final noteStyle = theme.text.bodySm.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: c.contentSecondary,
      fontFeatures: const [FontFeature.tabularFigures()],
    );

    return Container(
      padding:
          EdgeInsets.all(wide ? OrvainSpacing.space8 : OrvainSpacing.space5),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            widget.eyebrow,
            style: theme.text.labelSmSemiBold.copyWith(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: c.contentMutedOnFill,
            ),
          ),
          const SizedBox(height: OrvainSpacing.space3),
          Semantics(
            header: true,
            child: Text(
              widget.heading,
              style: theme.text.h4.copyWith(
                fontSize: wide ? 30 : 24,
                fontWeight: FontWeight.w700,
                color: c.contentPrimary,
              ),
            ),
          ),
          const SizedBox(height: OrvainSpacing.space4),
          Text(
            widget.lede,
            style: theme.text.bodyMd.copyWith(
              fontSize: 16,
              height: 1.55,
              fontWeight: FontWeight.w500,
              color: c.contentSecondary,
            ),
          ),
          const SizedBox(height: OrvainSpacing.space6),
          for (final (i, s) in steps.indexed)
            Semantics(
              container: true,
              label: '${s.$1}, ${s.$2}, '
                  '${s.$3 == OrvainStepState.done ? 'Done' : s.$3 == OrvainStepState.current ? 'Next' : 'Later'}',
              child: ExcludeSemantics(
                child: IntrinsicHeight(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    spacing: OrvainSpacing.space4,
                    children: [
                      Column(
                        children: [
                          OrvainStepBullet(
                            number: i + 1,
                            state: s.$3,
                            size: OrvainStepSize.sm,
                          ),
                          if (i < steps.length - 1)
                            Expanded(
                              child: Container(
                                width: 1,
                                margin: const EdgeInsets.symmetric(
                                    vertical: OrvainSpacing.space1),
                                color: c.borderSubtle,
                              ),
                            ),
                        ],
                      ),
                      Expanded(
                        child: Padding(
                          padding: EdgeInsets.only(
                              bottom: i < steps.length - 1
                                  ? OrvainSpacing.space5
                                  : 0),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(s.$1, style: titleStyle),
                              Text(s.$2, style: noteStyle),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          if (widget.team.isNotEmpty) ...[
            if (wide) const Spacer() else const SizedBox(height: 0),
            const SizedBox(height: OrvainSpacing.space6),
            Container(height: OrvainBorderWidth.sm, color: c.borderSubtle),
            const SizedBox(height: OrvainSpacing.space4),
            Wrap(
              spacing: OrvainSpacing.space3,
              runSpacing: OrvainSpacing.space2,
              crossAxisAlignment: WrapCrossAlignment.center,
              children: [
                OrvainAvatarGroup(
                  size: 28,
                  avatars: [
                    for (final p in widget.team)
                      OrvainAvatarGroupItem(name: p.name, image: p.image),
                  ],
                  showMore: false,
                ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  spacing: 2,
                  children: [
                    Text(widget.teamLine, style: titleStyle),
                    OrvainBadge(
                      label: widget.replyTime,
                      intent: OrvainBadgeIntent.success,
                      size: OrvainBadgeSize.sm,
                    ),
                  ],
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }

  Widget _field(String k,
      {required String placeholder,
      TextInputType? keyboard,
      Iterable<String>? autofill,
      TextInputAction action = TextInputAction.next}) {
    final err = _errors[k];
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space2,
      children: [
        OrvainFieldLabel(label: _label(k), required: true),
        Semantics(
          label: _label(k),
          child: OrvainTextField(
            controller: _ctl[k],
            focusNode: _focus[k],
            placeholder: placeholder,
            size: OrvainFieldSize.lg,
            state: err == null ? OrvainFieldState.none : OrvainFieldState.error,
            message: err,
            keyboardType: keyboard,
            autofillHints: autofill,
            textInputAction: action,
            enabled: _status == _Status.idle,
            onChanged: (v) => _changed(k, v),
            onSubmitted: (_) {
              final i = _keys.indexOf(k);
              _focus[_keys[i + 1]]!.requestFocus();
            },
          ),
        ),
      ],
    );
  }

  Widget _form(OrvainThemeData theme) {
    final c = theme.colors;
    final msgErr = _errors['message'];
    final note = theme.text.bodySm.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: c.contentSecondary,
    );
    return Column(
      key: const ValueKey('form'),
      crossAxisAlignment: CrossAxisAlignment.stretch,
      mainAxisSize: MainAxisSize.min,
      spacing: OrvainSpacing.space5,
      children: [
        if (_summary != null) _summaryBox(),
        _field('first',
            placeholder: 'Jane', autofill: const [AutofillHints.givenName]),
        _field('last',
            placeholder: 'Doe', autofill: const [AutofillHints.familyName]),
        _field('email',
            placeholder: 'name@company.com',
            keyboard: TextInputType.emailAddress,
            autofill: const [AutofillHints.email]),
        OrvainTextArea(
          controller: _ctl['message'],
          focusNode: _focus['message'],
          label: 'Message',
          optional: true,
          placeholder: 'What are you working on, and where could we help?',
          minRows: 4,
          showCounter: false,
          state:
              msgErr == null ? OrvainFieldState.none : OrvainFieldState.error,
          message: msgErr,
          enabled: _status == _Status.idle,
          onChanged: (v) => _changed('message', v),
          footer: Wrap(
            spacing: OrvainSpacing.space3,
            runSpacing: OrvainSpacing.space2,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              OrvainButton(
                label: 'Attach',
                variant: OrvainButtonVariant.quiet,
                intent: OrvainButtonIntent.neutral,
                size: OrvainButtonSize.xs,
                pill: true,
                leading: CustomPaint(
                  size: const Size.square(16),
                  painter: _ClipGlyph(c.contentSecondary),
                ),
                onPressed: _status == _Status.idle ? _attach : null,
              ),
              Text(widget.attachNote, style: note),
              for (final f in _files)
                OrvainTag(
                  label: f,
                  size: OrvainTagSize.sm,
                  onDismiss: () => setState(() => _files.remove(f)),
                  dismissLabel: 'Remove $f',
                ),
            ],
          ),
        ),
        const SizedBox(height: OrvainSpacing.space1),
        OrvainButton(
          label: widget.sendLabel,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.md,
          pill: true,
          expand: true,
          loading: _status == _Status.sending,
          onPressed: _submit,
        ),
        if (_status == _Status.sending)
          Semantics(
            liveRegion: true,
            label: 'Sending your message',
            child: const SizedBox.shrink(),
          ),
      ],
    );
  }

  Widget _summaryBox() {
    final left = _summary!.where(_errors.containsKey).toList();
    final short = {
      'first': 'First name',
      'last': 'Last name',
      'email': 'Email',
      'message': 'Message',
    };
    return OrvainAlert(
      intent: OrvainAlertIntent.error,
      live: true,
      title: left.length == 1
          ? 'One field needs a look'
          : '${left.length} fields need a look',
      body: '${_summary!.length - left.length} of ${_summary!.length} fixed',
      actions: [
        for (final k in _summary!)
          OrvainButton(
            label: short[k]!,
            variant: OrvainButtonVariant.secondary,
            intent: _errors.containsKey(k)
                ? OrvainButtonIntent.error
                : OrvainButtonIntent.success,
            size: OrvainButtonSize.xs,
            pill: true,
            onPressed: () => _focus[k]!.requestFocus(),
          ),
      ],
    );
  }

  Widget _confirm(OrvainThemeData theme) {
    final c = theme.colors;
    final first = _ctl['first']!.text.trim();
    final next = _nextWorkday(_sentAt ?? DateTime.now());
    return Semantics(
      key: const ValueKey('sent'),
      liveRegion: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        spacing: OrvainSpacing.space4,
        children: [
          Container(
            width: 48,
            height: 48,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: c.successSurfaceTint,
            ),
            child: OrvainGlyphIcon(OrvainGlyph.check,
                size: 24, color: c.successContentDefault),
          ),
          Focus(
            focusNode: _confirmFocus,
            child: Semantics(
              header: true,
              child: Text(
                'Message sent, ${first.isEmpty ? 'there' : first}',
                style: theme.text.h4.copyWith(
                  fontSize: 24,
                  fontWeight: FontWeight.w700,
                  color: c.contentPrimary,
                ),
              ),
            ),
          ),
          Text.rich(
            TextSpan(children: [
              const TextSpan(text: 'A copy is on its way to '),
              TextSpan(
                text: _ctl['email']!.text.trim(),
                style: TextStyle(
                    fontWeight: FontWeight.w700, color: c.contentPrimary),
              ),
              TextSpan(
                  text: '. ${widget.replyName} reads it today and replies by '
                      '$next.'),
            ]),
            style: theme.text.bodyMd.copyWith(
              fontWeight: FontWeight.w500,
              color: c.contentSecondary,
            ),
          ),
          OrvainButton(
            label: 'Send another message',
            variant: OrvainButtonVariant.secondary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: _again,
          ),
        ],
      ),
    );
  }
}

/// A paperclip.
class _ClipGlyph extends CustomPainter {
  _ClipGlyph(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.drawPath(
        Path()
          ..moveTo(15.5, 9.5)
          ..lineTo(9.5, 15.5)
          ..arcToPoint(const Offset(4.5, 10.5),
              radius: const Radius.circular(3.6))
          ..lineTo(10.8, 4.2)
          ..arcToPoint(const Offset(14.3, 7.7),
              radius: const Radius.circular(2.5))
          ..lineTo(8.3, 13.7)
          ..arcToPoint(const Offset(6.3, 11.7),
              radius: const Radius.circular(1.4))
          ..lineTo(11.8, 6.2),
        p);
  }

  @override
  bool shouldRepaint(_ClipGlyph old) => old.color != color;
}
