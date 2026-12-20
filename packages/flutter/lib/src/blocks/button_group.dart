import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// One cell of the connected range group in an [OrvainButtonGroupBlock].
@immutable
class OrvainButtonGroupRange {
  /// A range keyed [key], labelled [label], whose caption reads [title] and
  /// [subtitle].
  const OrvainButtonGroupRange({
    required this.key,
    required this.label,
    required this.title,
    required this.subtitle,
  });

  /// Identifies the range ("week").
  final String key;

  /// The cell text ("Week").
  final String label;

  /// The big caption while this range is chosen ("2–8 November").
  final String title;

  /// The quiet line beside the caption ("Week 45 · 14 events").
  final String subtitle;

  /// The demo ranges: Day, Week, Month and Year. [long] gives longer copy.
  static List<OrvainButtonGroupRange> demo({bool long = false}) => [
        OrvainButtonGroupRange(
          key: 'day',
          label: 'Day',
          title: long ? 'Saturday, 7 November 2026' : 'Saturday, 7 November',
          subtitle: 'Today · 3 events',
        ),
        OrvainButtonGroupRange(
          key: 'week',
          label: long ? 'Work week' : 'Week',
          title: '2–8 November',
          subtitle: 'Week 45 · 14 events',
        ),
        const OrvainButtonGroupRange(
          key: 'month',
          label: 'Month',
          title: 'November 2026',
          subtitle: '30 days · 52 events',
        ),
        const OrvainButtonGroupRange(
          key: 'year',
          label: 'Year',
          title: '2026',
          subtitle: '612 events',
        ),
      ];
}

/// One pill of the separated "Show" group in an [OrvainButtonGroupBlock].
@immutable
class OrvainButtonGroupOption {
  /// An option keyed [key] reading [label]; [on] is its first state.
  const OrvainButtonGroupOption({
    required this.key,
    required this.label,
    this.on = false,
  });

  /// Identifies the option.
  final String key;

  /// The pill text.
  final String label;

  /// Whether it starts switched on.
  final bool on;

  /// The demo options: Weekends, Holidays and Declined. [long] gives longer
  /// copy.
  static List<OrvainButtonGroupOption> demo({bool long = false}) => [
        const OrvainButtonGroupOption(key: 'we', label: 'Weekends', on: true),
        OrvainButtonGroupOption(
          key: 'ho',
          label: long ? 'Public holidays in the United Kingdom' : 'Holidays',
          on: true,
        ),
        OrvainButtonGroupOption(
          key: 'de',
          label: long ? 'Declined events' : 'Declined',
        ),
      ];
}

/// Button group (refined): a connected Day / Week / Month / Year group (one
/// container, one border, round outer corners) that drives the caption above
/// it, and under it a separated group of pills that each switch on and off
/// with a tick.
///
/// ```dart
/// OrvainButtonGroupBlock(
///   onRangeChange: (key) => setRange(key),
///   onShowChange: (keys) => setFilters(keys),
/// )
/// ```
class OrvainButtonGroupBlock extends StatefulWidget {
  /// The block with the demo ranges and options unless given.
  const OrvainButtonGroupBlock({
    super.key,
    this.ranges,
    this.range,
    this.defaultRange = 'week',
    this.onRangeChange,
    this.options,
    this.onShowChange,
    this.long = false,
    this.label = 'Calendar range',
    this.showLabel = 'Show',
    this.showingLabel = 'Showing',
    this.showingNoneLabel = 'Showing working days only',
  });

  /// The cells of the connected group. Defaults to
  /// [OrvainButtonGroupRange.demo].
  final List<OrvainButtonGroupRange>? ranges;

  /// The chosen range key, when the parent owns it.
  final String? range;

  /// The first range key when [range] is null.
  final String defaultRange;

  /// Called with the key of the range picked.
  final ValueChanged<String>? onRangeChange;

  /// The pills of the "Show" group. Defaults to
  /// [OrvainButtonGroupOption.demo].
  final List<OrvainButtonGroupOption>? options;

  /// Called with the keys that are on after a pill changes.
  final ValueChanged<Set<String>>? onShowChange;

  /// Uses the longer demo copy.
  final bool long;

  /// Names the card and the connected group.
  final String label;

  /// The word above the pills.
  final String showLabel;

  /// Starts the state line ("Showing weekends, holidays").
  final String showingLabel;

  /// The state line when every pill is off.
  final String showingNoneLabel;

  @override
  State<OrvainButtonGroupBlock> createState() => _OrvainButtonGroupBlockState();
}

class _OrvainButtonGroupBlockState extends State<OrvainButtonGroupBlock> {
  late String _own = widget.defaultRange;
  late Set<String> _on = {
    for (final o in _options)
      if (o.on) o.key,
  };

  List<OrvainButtonGroupRange> get _ranges =>
      widget.ranges ?? OrvainButtonGroupRange.demo(long: widget.long);

  List<OrvainButtonGroupOption> get _options =>
      widget.options ?? OrvainButtonGroupOption.demo(long: widget.long);

  void _pick(String key) {
    if (widget.range == null) setState(() => _own = key);
    widget.onRangeChange?.call(key);
  }

  void _toggle(String key) {
    setState(() {
      _on = {..._on};
      if (!_on.remove(key)) _on.add(key);
    });
    widget.onShowChange?.call(Set.unmodifiable(_on));
  }

  TextStyle _text(BuildContext context, double size, FontWeight weight,
      Color color, double height) {
    return context.orvain.text.labelMdMedium.copyWith(
      fontSize: size,
      fontWeight: weight,
      height: height,
      letterSpacing: 0,
      color: color,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final ranges = _ranges;
    final key = widget.range ?? _own;
    final info = ranges.firstWhere(
      (r) => r.key == key,
      orElse: () => ranges.length > 1 ? ranges[1] : ranges.first,
    );
    final shown = [
      for (final o in _options)
        if (_on.contains(o.key)) o.label,
    ];
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 420;
      return Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 520),
          child: Semantics(
            container: true,
            label: widget.label,
            child: Container(
              padding: EdgeInsets.fromLTRB(
                narrow ? OrvainSpacing.space4 : OrvainSpacing.space6,
                OrvainSpacing.space5,
                narrow ? OrvainSpacing.space4 : OrvainSpacing.space6,
                OrvainSpacing.space6,
              ),
              decoration: BoxDecoration(
                color: c.surfaceLight,
                borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
                boxShadow: theme.shadows.soft,
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                spacing: OrvainSpacing.space4,
                children: [
                  AnimatedSwitcher(
                    duration: still ? Duration.zero : OrvainMotion.durationBase,
                    switchInCurve: OrvainMotion.standard,
                    layoutBuilder: (current, previous) => Stack(
                      alignment: AlignmentDirectional.topStart,
                      fit: StackFit.passthrough,
                      children: [...previous, if (current != null) current],
                    ),
                    child: Wrap(
                      key: ValueKey(info.key),
                      alignment: WrapAlignment.spaceBetween,
                      crossAxisAlignment: WrapCrossAlignment.end,
                      spacing: OrvainSpacing.space3p5,
                      runSpacing: OrvainSpacing.space1p5,
                      children: [
                        Semantics(
                          liveRegion: true,
                          child: Text(
                            info.title,
                            style: _text(context, 20, FontWeight.w700,
                                c.contentPrimary, 1.2),
                          ),
                        ),
                        Text(
                          info.subtitle,
                          style: _text(context, 14, FontWeight.w500,
                              c.contentMuted, 1.4),
                        ),
                      ],
                    ),
                  ),
                  _Connected(
                    label: widget.label,
                    ranges: ranges,
                    selected: info.key,
                    onPick: _pick,
                  ),
                  Container(
                    margin: const EdgeInsets.only(top: OrvainSpacing.space1),
                    padding: const EdgeInsets.only(top: OrvainSpacing.space4),
                    decoration: BoxDecoration(
                      border: Border(
                        top: BorderSide(color: c.borderSubtle, width: 0.5),
                      ),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      spacing: OrvainSpacing.space2,
                      children: [
                        Padding(
                          padding: const EdgeInsetsDirectional.only(
                              start: OrvainSpacing.space3),
                          child: Text(
                            widget.showLabel,
                            style: _text(context, 12, FontWeight.w500,
                                c.contentMuted, 1.5),
                          ),
                        ),
                        Semantics(
                          container: true,
                          label: widget.showLabel,
                          explicitChildNodes: true,
                          child: Wrap(
                            spacing: OrvainSpacing.space2,
                            runSpacing: OrvainSpacing.space2,
                            children: [
                              for (final o in _options)
                                _Pill(
                                  label: o.label,
                                  on: _on.contains(o.key),
                                  onPressed: () => _toggle(o.key),
                                ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  Semantics(
                    liveRegion: true,
                    child: Text.rich(
                      shown.isEmpty
                          ? TextSpan(text: widget.showingNoneLabel)
                          : TextSpan(children: [
                              TextSpan(text: '${widget.showingLabel} '),
                              TextSpan(
                                text: _capital(shown.join(', ').toLowerCase()),
                                style: TextStyle(
                                  color: c.contentSecondary,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ]),
                      style: _text(
                          context, 12, FontWeight.w500, c.contentMuted, 1.5),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    });
  }
}

String _capital(String text) =>
    text.isEmpty ? text : '${text[0].toUpperCase()}${text.substring(1)}';

class _Connected extends StatelessWidget {
  const _Connected({
    required this.label,
    required this.ranges,
    required this.selected,
    required this.onPick,
  });

  final String label;
  final List<OrvainButtonGroupRange> ranges;
  final String selected;
  final ValueChanged<String> onPick;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return Semantics(
      container: true,
      label: label,
      explicitChildNodes: true,
      child: Container(
        height: 44,
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.full),
          border: Border.all(color: c.borderMuted, width: 0.5),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(OrvainRadius.full),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              for (var i = 0; i < ranges.length; i++) ...[
                if (i > 0) Container(width: 0.5, color: c.borderMuted),
                Expanded(
                  child: _Cell(
                    label: ranges[i].label,
                    on: ranges[i].key == selected,
                    first: i == 0,
                    last: i == ranges.length - 1,
                    onPressed: () => onPick(ranges[i].key),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _Cell extends StatelessWidget {
  const _Cell({
    required this.label,
    required this.on,
    required this.first,
    required this.last,
    required this.onPressed,
  });

  final String label;
  final bool on;
  final bool first;
  final bool last;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      toggled: on,
      builder: (context, states) {
        final hover = states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        final focused = states.contains(WidgetState.focused);
        final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
        return AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationFast,
          curve: OrvainMotion.standard,
          alignment: Alignment.center,
          padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space2),
          decoration: BoxDecoration(
            color: on
                ? c.surfaceSofter
                : hover
                    ? c.surfaceSofter
                    : c.surfaceLight,
            border: focused ? Border.all(color: c.focusRing, width: 2) : null,
            borderRadius: BorderRadius.horizontal(
              left: Radius.circular(first ? OrvainRadius.full : 0),
              right: Radius.circular(last ? OrvainRadius.full : 0),
            ),
          ),
          child: Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: theme.text.labelMdMedium.copyWith(
              fontSize: 14,
              height: 1.2,
              letterSpacing: 0,
              fontWeight: on ? FontWeight.w600 : FontWeight.w500,
              color: on || hover ? c.contentPrimary : c.contentSecondary,
            ),
          ),
        );
      },
    );
  }
}

class _Pill extends StatelessWidget {
  const _Pill({required this.label, required this.on, required this.onPressed});

  final String label;
  final bool on;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return OrvainInteractive(
      onPressed: onPressed,
      toggled: on,
      builder: (context, states) {
        final hover = states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 16,
          child: AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            curve: OrvainMotion.standard,
            height: 32,
            padding:
                const EdgeInsets.symmetric(horizontal: OrvainSpacing.space3),
            decoration: BoxDecoration(
              color: on || hover ? c.surfaceSofter : c.surfaceLight,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
              border: Border.all(
                color: on ? c.surfaceSofter : c.borderMuted,
                width: 0.5,
              ),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                AnimatedSize(
                  duration: still ? Duration.zero : OrvainMotion.durationBase,
                  curve: OrvainMotion.standard,
                  child: on
                      ? Padding(
                          padding: const EdgeInsetsDirectional.only(
                              end: OrvainSpacing.space1p5),
                          child: OrvainGlyphIcon(
                            OrvainGlyph.check,
                            size: 14,
                            color: c.contentPrimary,
                          ),
                        )
                      : const SizedBox(height: 14),
                ),
                Flexible(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.text.labelMdMedium.copyWith(
                      fontSize: 14,
                      height: 1.2,
                      letterSpacing: 0,
                      fontWeight: FontWeight.w500,
                      color: c.contentPrimary,
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}
