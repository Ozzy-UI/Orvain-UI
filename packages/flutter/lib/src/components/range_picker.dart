import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'button.dart';
import 'date_picker.dart';
import 'interactive.dart';

/// A date range for [OrvainRangePicker]. Either end is null while the range
/// is being picked.
@immutable
class OrvainDateRange {
  /// A range from [start] to [end].
  const OrvainDateRange({this.start, this.end});

  /// No days picked.
  static const OrvainDateRange empty = OrvainDateRange();

  /// The first day, or null.
  final DateTime? start;

  /// The last day, or null.
  final DateTime? end;

  /// Whether both ends are set.
  bool get isComplete => start != null && end != null;

  /// The number of days from [start] to [end], both included (0 when the
  /// range is not complete).
  int get dayCount {
    if (!isComplete) return 0;
    final a = DateTime.utc(start!.year, start!.month, start!.day);
    final b = DateTime.utc(end!.year, end!.month, end!.day);
    return b.difference(a).inDays + 1;
  }

  @override
  bool operator ==(Object other) =>
      other is OrvainDateRange &&
      _same(other.start, start) &&
      _same(other.end, end);

  @override
  int get hashCode => Object.hash(
        start == null ? null : _dateOnly(start!),
        end == null ? null : _dateOnly(end!),
      );

  @override
  String toString() => 'OrvainDateRange($start, $end)';
}

/// A quick pick in the [OrvainRangePicker] rail ("Last 7 days").
@immutable
class OrvainRangePreset {
  /// A preset named [label] that picks [range].
  const OrvainRangePreset({
    required this.id,
    required this.label,
    required this.range,
  });

  /// A stable id, reported to `onPresetSelected`.
  final String id;

  /// The text in the rail.
  final String label;

  /// The range it picks. It shows as active while the value matches it.
  final OrvainDateRange range;

  /// The usual set, counted back from [today]: Today, Last 7 days, Last 30
  /// days, Last 3 months, Last 12 months, Month to date, Year to date and
  /// All time (from 1 January 2000).
  static List<OrvainRangePreset> defaults(DateTime today) {
    final t = _dateOnly(today);
    OrvainRangePreset p(String id, String label, DateTime start) =>
        OrvainRangePreset(
            id: id, label: label, range: OrvainDateRange(start: start, end: t));
    return [
      p('today', 'Today', t),
      p('last-7-days', 'Last 7 days', _addDays(t, -6)),
      p('last-30-days', 'Last 30 days', _addDays(t, -29)),
      p('last-3-months', 'Last 3 months', _addMonthsClamped(t, -3)),
      p('last-12-months', 'Last 12 months', _addMonthsClamped(t, -12)),
      p('month-to-date', 'Month to date', DateTime(t.year, t.month)),
      p('year-to-date', 'Year to date', DateTime(t.year)),
      p('all-time', 'All time', DateTime(2000)),
    ];
  }
}

/// The Orvain range picker: a rail of quick ranges, two months side by side
/// and a footer with the picked range, Reset, Cancel and Save.
///
/// ```dart
/// OrvainRangePicker(
///   value: range,
///   onChanged: (r) => setState(() => range = r),
///   onSave: (r) => Navigator.pop(context, r),
/// )
/// ```
///
/// The first tap sets the start, the next sets the end (a day before the
/// start replaces the start), and a tap on a full range starts a new one.
/// While only the start is set, the hovered day previews the band. Reset
/// clears the range and Cancel puts back the last saved one, both through
/// [onChanged]. Save is off until the range is complete and differs from
/// the saved one.
///
/// On narrow screens the rail becomes a scrolling row on top and the months
/// stack.
class OrvainRangePicker extends StatefulWidget {
  /// A range picker showing [value].
  const OrvainRangePicker({
    super.key,
    required this.value,
    required this.onChanged,
    this.initialMonth,
    this.minDate,
    this.maxDate,
    this.isDateDisabled,
    this.markedDates = const [],
    this.today,
    this.showToday = true,
    this.weekStartsOn = DateTime.monday,
    this.weekdayLabels,
    this.presets,
    this.timeFilter = true,
    this.onPresetSelected,
    this.showSecondMonth = true,
    this.showOutsideDays = false,
    this.pill = false,
    this.footer = true,
    this.showReset = true,
    this.showRangeInfo = true,
    this.showDayCount = true,
    this.saveDisabled,
    this.rangeLabel = 'Range:',
    this.resetLabel = 'Reset',
    this.cancelLabel = 'Cancel',
    this.saveLabel = 'Save',
    this.onReset,
    this.onCancel,
    this.onSave,
    this.semanticLabel = 'Choose a date range',
  });

  /// The picked range.
  final OrvainDateRange value;

  /// Called with the next range. Null makes the days read-only.
  final ValueChanged<OrvainDateRange>? onChanged;

  /// The left month shown first. Defaults to the range start's month, else
  /// today's.
  final DateTime? initialMonth;

  /// The earliest day that can be picked.
  final DateTime? minDate;

  /// The latest day that can be picked.
  final DateTime? maxDate;

  /// Return true to disable a day.
  final bool Function(DateTime day)? isDateDisabled;

  /// Days that show a small dot.
  final List<DateTime> markedDates;

  /// The day outlined as today, and the day the default presets count
  /// from. Defaults to the device's date.
  final DateTime? today;

  /// Outlines [today]. False hides the outline.
  final bool showToday;

  /// The first day of the week, [DateTime.monday] (default) to
  /// [DateTime.sunday].
  final int weekStartsOn;

  /// Seven weekday labels from [weekStartsOn] (default "Mon", "Tue", ...).
  final List<String>? weekdayLabels;

  /// The quick ranges. Defaults to [OrvainRangePreset.defaults].
  final List<OrvainRangePreset>? presets;

  /// Shows the quick-range rail.
  final bool timeFilter;

  /// Called with a preset's id when it is picked.
  final ValueChanged<String>? onPresetSelected;

  /// Shows a second month beside the first.
  final bool showSecondMonth;

  /// Shows the faded days of the previous month in each first row.
  final bool showOutsideDays;

  /// Round day cells, band ends and quick ranges.
  final bool pill;

  /// Shows the footer.
  final bool footer;

  /// Shows the Reset button.
  final bool showReset;

  /// Shows "Range: Feb 16, 2026 — Mar 7, 2026" in the footer.
  final bool showRangeInfo;

  /// Adds the length ("· 20 days") to the range read-out.
  final bool showDayCount;

  /// Forces Save off (true) or on (false). Null uses the default rule.
  final bool? saveDisabled;

  /// The text before the range read-out.
  final String rangeLabel;

  /// The Reset button's text.
  final String resetLabel;

  /// The Cancel button's text.
  final String cancelLabel;

  /// The Save button's text.
  final String saveLabel;

  /// Called after Reset.
  final VoidCallback? onReset;

  /// Called after Cancel.
  final VoidCallback? onCancel;

  /// Called by Save with the saved range.
  final ValueChanged<OrvainDateRange>? onSave;

  /// A name for the whole picker, for screen readers.
  final String semanticLabel;

  @override
  State<OrvainRangePicker> createState() => _OrvainRangePickerState();
}

class _OrvainRangePickerState extends State<OrvainRangePicker> {
  // Web geometry: a 200px rail and 368px months (936 in all).
  static const double _railWidth = 200;
  static const double _monthWidth = 368;

  late DateTime _month;
  late OrvainDateRange _saved;
  DateTime? _hover;
  DateTime? _focusDate;

  DateTime get _today => _dateOnly(widget.today ?? DateTime.now());

  int get _months => widget.showSecondMonth ? 2 : 1;

  @override
  void initState() {
    super.initState();
    _saved = widget.value;
    final m = widget.initialMonth ?? widget.value.start ?? _today;
    _month = DateTime(m.year, m.month);
  }

  bool _visible(DateTime d) {
    for (var i = 0; i < _months; i++) {
      final m = DateTime(_month.year, _month.month + i);
      if (m.year == d.year && m.month == d.month) return true;
    }
    return false;
  }

  /// Shows [d] (keyboard focus moved there).
  void _reveal(DateTime d) {
    setState(() {
      _focusDate = d;
      if (_visible(d)) return;
      final before = d.isBefore(_month);
      _month = before
          ? DateTime(d.year, d.month)
          : DateTime(d.year, d.month - (_months - 1));
    });
  }

  void _tapDay(DateTime day) {
    final v = widget.value;
    OrvainDateRange next;
    if (v.start == null || v.end != null) {
      next = OrvainDateRange(start: day);
    } else if (day.isBefore(_dateOnly(v.start!))) {
      next = OrvainDateRange(start: day);
    } else {
      next = OrvainDateRange(start: v.start, end: day);
    }
    widget.onChanged?.call(next);
  }

  void _pickPreset(OrvainRangePreset p) {
    var start = p.range.start;
    var end = p.range.end;
    if (start != null &&
        widget.minDate != null &&
        start.isBefore(widget.minDate!)) {
      start = _dateOnly(widget.minDate!);
    }
    if (end != null && widget.maxDate != null && end.isAfter(widget.maxDate!)) {
      end = _dateOnly(widget.maxDate!);
    }
    final range = OrvainDateRange(start: start, end: end);
    widget.onChanged?.call(range);
    widget.onPresetSelected?.call(p.id);
    if (start != null && end != null) {
      final span = (end.year - start.year) * 12 + end.month - start.month;
      final m = span < _months
          ? DateTime(start.year, start.month)
          : DateTime(end.year, end.month - (_months - 1));
      setState(() => _month = m);
    }
  }

  Widget _calendar(int index) {
    final v = widget.value;
    final month = DateTime(_month.year, _month.month + index);
    final last = index == _months - 1;
    return OrvainCalendarMonth(
      month: month,
      rangeStart: v.start,
      rangeEnd: v.end,
      previewEnd: v.start != null && v.end == null ? _hover : null,
      today: widget.showToday ? _today : null,
      markedDates: widget.markedDates,
      minDate: widget.minDate,
      maxDate: widget.maxDate,
      isDateDisabled: widget.isDateDisabled,
      weekStartsOn: widget.weekStartsOn,
      weekdayLabels: widget.weekdayLabels,
      pill: widget.pill,
      showOutsideDays: widget.showOutsideDays,
      cellGap: OrvainSpacing.space1,
      showPrevious: index == 0,
      showNext: last,
      onPrevious: () =>
          setState(() => _month = DateTime(_month.year, _month.month - 1)),
      onNext: () =>
          setState(() => _month = DateTime(_month.year, _month.month + 1)),
      focusDate: _focusDate,
      onFocusMove: _reveal,
      onDayTap: widget.onChanged == null ? null : _tapDay,
      onDayHover: (d) {
        if (d == null && _hover == null) return;
        if (d != null && _hover != null && _sameDay(d, _hover!)) return;
        setState(() => _hover = d);
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final hair =
        BorderSide(color: c.borderSubtle, width: OrvainBorderWidth.hair);
    final presets = widget.timeFilter
        ? (widget.presets ?? OrvainRangePreset.defaults(_today))
        : const <OrvainRangePreset>[];

    return Semantics(
      container: true,
      label: widget.semanticLabel,
      child: LayoutBuilder(builder: (context, box) {
        final avail = box.maxWidth;
        final rail = presets.isNotEmpty;
        final full = (rail ? _railWidth : 0) + _months * _monthWidth;
        final wide = !avail.isFinite || avail >= full;
        final monthsSideBySide =
            !avail.isFinite || avail >= _months * _monthWidth;
        final width = avail.isFinite && avail < full ? avail : full;

        Widget presetChip(OrvainRangePreset p) => _PresetChip(
              label: p.label,
              active: p.range == widget.value,
              pill: widget.pill,
              onPressed: widget.onChanged == null ? null : () => _pickPreset(p),
            );

        final months = <Widget>[
          for (var i = 0; i < _months; i++)
            Container(
              padding: const EdgeInsets.all(OrvainSpacing.space4),
              decoration: BoxDecoration(
                border: Border(
                  bottom: !monthsSideBySide && i < _months - 1
                      ? hair
                      : BorderSide.none,
                ),
              ),
              child: _calendar(i),
            ),
        ];
        // A hairline between side-by-side months (a Stack, so the months
        // need no equal heights).
        final divider = Positioned.fill(
          child: IgnorePointer(
            child: Center(
              child: SizedBox(
                width: OrvainBorderWidth.hair,
                child: ColoredBox(color: c.borderSubtle),
              ),
            ),
          ),
        );

        final content = Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            monthsSideBySide
                ? Stack(
                    children: [
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          for (final m in months) Expanded(child: m),
                        ],
                      ),
                      if (_months == 2) divider,
                    ],
                  )
                : Column(
                    mainAxisSize: MainAxisSize.min,
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: months,
                  ),
            if (widget.footer) _footer(context, narrow: !monthsSideBySide),
          ],
        );

        Widget body;
        if (wide && rail) {
          body = Stack(
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    width: _railWidth,
                    padding: const EdgeInsets.all(OrvainSpacing.space4),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      spacing: OrvainSpacing.space2,
                      children: [for (final p in presets) presetChip(p)],
                    ),
                  ),
                  Expanded(child: content),
                ],
              ),
              Positioned(
                left: _railWidth - OrvainBorderWidth.hair,
                top: 0,
                bottom: 0,
                width: OrvainBorderWidth.hair,
                child: ColoredBox(color: c.borderSubtle),
              ),
            ],
          );
        } else {
          body = Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (rail)
                Container(
                  decoration: BoxDecoration(border: Border(bottom: hair)),
                  child: SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.all(OrvainSpacing.space4),
                    child: Row(
                      spacing: OrvainSpacing.space2,
                      children: [for (final p in presets) presetChip(p)],
                    ),
                  ),
                ),
              content,
            ],
          );
        }

        return Container(
          width: width,
          decoration: BoxDecoration(
            color: c.surfaceLight,
            borderRadius: BorderRadius.circular(OrvainRadius.xxl),
            border: Border.all(
                color: c.borderSubtle, width: OrvainBorderWidth.hair),
            boxShadow: theme.shadows.soft,
          ),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(OrvainRadius.xxl),
            child: body,
          ),
        );
      }),
    );
  }

  Widget _footer(BuildContext context, {required bool narrow}) {
    final theme = context.orvain;
    final c = theme.colors;
    final v = widget.value;
    final saveOff = widget.saveDisabled ??
        (v.start != null && v.end == null) || v == _saved;

    final String readout;
    if (v.isComplete) {
      readout = '${_shortDate(v.start!)} — ${_shortDate(v.end!)}';
    } else if (v.start != null) {
      readout = '${_shortDate(v.start!)} — …';
    } else {
      readout = '—';
    }
    final days = v.dayCount;
    final base = theme.text.labelMdRegular;
    final info = !widget.showRangeInfo
        ? null
        : Text.rich(
            TextSpan(children: [
              TextSpan(
                text: '${widget.rangeLabel} ',
                style: base.copyWith(color: c.contentSecondary),
              ),
              TextSpan(
                text: readout,
                style: base.copyWith(
                    color: c.contentPrimary, fontWeight: FontWeight.w700),
              ),
              if (widget.showDayCount && days > 0)
                TextSpan(
                  text: ' · $days ${days == 1 ? 'day' : 'days'}',
                  style: base.copyWith(color: c.contentSubtle),
                ),
            ]),
            maxLines: narrow ? null : 1,
            overflow: narrow ? null : TextOverflow.ellipsis,
          );

    final actions = Row(
      mainAxisSize: narrow ? MainAxisSize.max : MainAxisSize.min,
      mainAxisAlignment: MainAxisAlignment.end,
      spacing: narrow ? OrvainSpacing.space2 : OrvainSpacing.space4,
      children: [
        if (widget.showReset)
          OrvainButton(
            label: widget.resetLabel,
            variant: OrvainButtonVariant.tertiary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: () {
              widget.onChanged?.call(OrvainDateRange.empty);
              widget.onReset?.call();
            },
          ),
        ConstrainedBox(
          constraints: const BoxConstraints(minWidth: 100),
          child: OrvainButton(
            label: widget.cancelLabel,
            variant: OrvainButtonVariant.secondary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: () {
              widget.onChanged?.call(_saved);
              widget.onCancel?.call();
            },
          ),
        ),
        ConstrainedBox(
          constraints: const BoxConstraints(minWidth: 100),
          child: OrvainButton(
            label: widget.saveLabel,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: saveOff
                ? null
                : () {
                    setState(() => _saved = v);
                    widget.onSave?.call(v);
                  },
          ),
        ),
      ],
    );

    return Container(
      padding: const EdgeInsets.all(OrvainSpacing.space4),
      decoration: BoxDecoration(
        border: Border(
          top: BorderSide(color: c.borderSubtle, width: OrvainBorderWidth.hair),
        ),
      ),
      child: narrow
          ? Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: OrvainSpacing.space3,
              children: [
                if (info != null) info,
                actions,
              ],
            )
          : Row(
              spacing: OrvainSpacing.space4,
              children: [
                Expanded(child: info ?? const SizedBox()),
                actions,
              ],
            ),
    );
  }
}

/// One quick range in the rail: a 36px row, soft when active.
class _PresetChip extends StatelessWidget {
  const _PresetChip({
    required this.label,
    required this.active,
    required this.pill,
    required this.onPressed,
  });

  final String label;
  final bool active;
  final bool pill;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final radius = pill ? 18.0 : OrvainRadius.md;
    return OrvainInteractive(
      onPressed: onPressed,
      selected: active,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        final disabled = states.contains(WidgetState.disabled);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: radius,
          child: AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            curve: OrvainMotion.standard,
            height: 36,
            padding: EdgeInsets.only(
              left: pill ? OrvainSpacing.space4 : OrvainSpacing.space3,
              right: OrvainSpacing.space2,
            ),
            alignment: Alignment.centerLeft,
            decoration: BoxDecoration(
              color: active || hovered ? c.surfaceSofter : c.surfaceLight,
              borderRadius: BorderRadius.circular(radius),
              border: Border.all(
                color: active ? c.borderSubtle : c.surfaceLight,
                width: OrvainBorderWidth.hair,
              ),
            ),
            child: Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: theme.text.labelMdMedium.copyWith(
                color: disabled
                    ? c.contentDisabled
                    : active
                        ? c.contentPrimary
                        : c.contentSecondary,
              ),
            ),
          ),
        );
      },
    );
  }
}

// ── Date helpers (local dates, no time of day). ──

const List<String> _monthShort = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', //
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

DateTime _dateOnly(DateTime d) => DateTime(d.year, d.month, d.day);

bool _sameDay(DateTime a, DateTime b) =>
    a.year == b.year && a.month == b.month && a.day == b.day;

bool _same(DateTime? a, DateTime? b) =>
    a == null ? b == null : b != null && _sameDay(a, b);

DateTime _addDays(DateTime d, int n) => DateTime(d.year, d.month, d.day + n);

DateTime _addMonthsClamped(DateTime d, int n) {
  final target = DateTime(d.year, d.month + n);
  final last = DateTime(target.year, target.month + 1, 0).day;
  return DateTime(target.year, target.month, d.day > last ? last : d.day);
}

/// "Feb 16, 2026".
String _shortDate(DateTime d) =>
    '${_monthShort[d.month - 1]} ${d.day}, ${d.year}';
