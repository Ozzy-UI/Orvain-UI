import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'button.dart';
import 'interactive.dart';

/// One month of days: a header with the month name and previous / next
/// buttons, a weekday row and the day grid.
///
/// The building block of [OrvainDatePicker] and `OrvainRangePicker`; use it
/// directly for a calendar inside your own panel.
///
/// ```dart
/// OrvainCalendarMonth(
///   month: DateTime(2026, 2),
///   selected: picked,
///   onDayTap: (day) => setState(() => picked = day),
///   onPrevious: () => ...,
///   onNext: () => ...,
/// )
/// ```
///
/// One day is in the Tab order; the arrow keys move between days, Home /
/// End to the start / end of the week and Page Up / Page Down by a month.
/// A move that leaves the month is reported through [onFocusMove], so the
/// parent can show that month and pass the day back as [focusDate].
class OrvainCalendarMonth extends StatefulWidget {
  /// A calendar for [month] (only its year and month are used).
  const OrvainCalendarMonth({
    super.key,
    required this.month,
    this.selected,
    this.rangeStart,
    this.rangeEnd,
    this.previewEnd,
    this.today,
    this.markedDates = const [],
    this.minDate,
    this.maxDate,
    this.isDateDisabled,
    this.weekStartsOn = DateTime.monday,
    this.weekdayLabels,
    this.monthLabel,
    this.pill = false,
    this.showOutsideDays = true,
    this.cellGap = OrvainSpacing.space2,
    this.onDayTap,
    this.onDayHover,
    this.onPrevious,
    this.onNext,
    this.showPrevious = true,
    this.showNext = true,
    this.previousLabel = 'Previous month',
    this.nextLabel = 'Next month',
    this.focusDate,
    this.onFocusMove,
  });

  /// The month shown.
  final DateTime month;

  /// The picked day (filled brand square).
  final DateTime? selected;

  /// The first day of a range (filled); the days up to [rangeEnd] get a
  /// soft band.
  final DateTime? rangeStart;

  /// The last day of a range (filled).
  final DateTime? rangeEnd;

  /// While only [rangeStart] is set: the hovered day, previewed as the end.
  final DateTime? previewEnd;

  /// The day drawn with a brand outline. Null hides it.
  final DateTime? today;

  /// Days that show a small dot.
  final List<DateTime> markedDates;

  /// The earliest day that can be picked.
  final DateTime? minDate;

  /// The latest day that can be picked.
  final DateTime? maxDate;

  /// Return true to disable a day.
  final bool Function(DateTime day)? isDateDisabled;

  /// The first day of the week, [DateTime.monday] (default) to
  /// [DateTime.sunday].
  final int weekStartsOn;

  /// Seven weekday labels from [weekStartsOn] (default "Mon", "Tue", ...).
  final List<String>? weekdayLabels;

  /// The header text (default "February 2026").
  final String? monthLabel;

  /// Round day cells and range band ends instead of rounded squares.
  final bool pill;

  /// Shows the faded days of the previous month in the first row.
  final bool showOutsideDays;

  /// The gap between day columns.
  final double cellGap;

  /// Called with a day when it is tapped or activated.
  final ValueChanged<DateTime>? onDayTap;

  /// Called with the hovered day, and null when the pointer leaves the grid.
  final ValueChanged<DateTime?>? onDayHover;

  /// Called by the previous-month button.
  final VoidCallback? onPrevious;

  /// Called by the next-month button.
  final VoidCallback? onNext;

  /// Shows the previous-month button (its space is kept when hidden).
  final bool showPrevious;

  /// Shows the next-month button (its space is kept when hidden).
  final bool showNext;

  /// The previous button's name for screen readers.
  final String previousLabel;

  /// The next button's name for screen readers.
  final String nextLabel;

  /// A day in this month to move keyboard focus to.
  final DateTime? focusDate;

  /// Called when the keyboard moves focus to a day outside this month.
  final ValueChanged<DateTime>? onFocusMove;

  @override
  State<OrvainCalendarMonth> createState() => _OrvainCalendarMonthState();
}

class _OrvainCalendarMonthState extends State<OrvainCalendarMonth> {
  final Map<int, FocusNode> _nodes = {};
  DateTime? _focused;

  int get _year => widget.month.year;
  int get _monthNo => widget.month.month;

  FocusNode _node(int day) => _nodes.putIfAbsent(
      day, () => FocusNode(debugLabel: 'OrvainCalendarMonth day $day'));

  @override
  void initState() {
    super.initState();
    _scheduleFocus(widget.focusDate);
  }

  @override
  void didUpdateWidget(OrvainCalendarMonth old) {
    super.didUpdateWidget(old);
    if (old.month.year != _year || old.month.month != _monthNo) {
      for (final n in _nodes.values) {
        n.dispose();
      }
      _nodes.clear();
      _focused = null;
    }
    if (widget.focusDate != null &&
        (old.focusDate == null ||
            !_sameDay(old.focusDate!, widget.focusDate!))) {
      _scheduleFocus(widget.focusDate);
    }
  }

  void _scheduleFocus(DateTime? day) {
    if (day == null || !_inMonth(day)) return;
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted || !_inMonth(day)) return;
      _node(day.day).requestFocus();
    });
  }

  @override
  void dispose() {
    for (final n in _nodes.values) {
      n.dispose();
    }
    super.dispose();
  }

  bool _inMonth(DateTime d) => d.year == _year && d.month == _monthNo;

  bool _disabled(DateTime d) {
    final day = _dateOnly(d);
    if (widget.minDate != null && day.isBefore(_dateOnly(widget.minDate!))) {
      return true;
    }
    if (widget.maxDate != null && day.isAfter(_dateOnly(widget.maxDate!))) {
      return true;
    }
    return widget.isDateDisabled?.call(day) ?? false;
  }

  /// The one day in the Tab order.
  int? _tabbable() {
    for (final d in [
      _focused,
      widget.focusDate,
      widget.selected,
      widget.rangeStart,
      widget.today,
    ]) {
      if (d != null && _inMonth(d) && !_disabled(d)) return d.day;
    }
    final last = _daysIn(_year, _monthNo);
    for (var d = 1; d <= last; d++) {
      if (!_disabled(DateTime(_year, _monthNo, d))) return d;
    }
    return null;
  }

  KeyEventResult _onKey(FocusNode _, KeyEvent event) {
    final current = _focused;
    if (current == null || event is KeyUpEvent) return KeyEventResult.ignored;
    final key = event.logicalKey;
    final offset = (current.weekday - widget.weekStartsOn + 7) % 7;
    final shift = HardwareKeyboard.instance.isShiftPressed;
    DateTime target;
    var step = 1;
    if (key == LogicalKeyboardKey.arrowRight) {
      target = _addDays(current, 1);
    } else if (key == LogicalKeyboardKey.arrowLeft) {
      target = _addDays(current, -1);
      step = -1;
    } else if (key == LogicalKeyboardKey.arrowDown) {
      target = _addDays(current, 7);
      step = 7;
    } else if (key == LogicalKeyboardKey.arrowUp) {
      target = _addDays(current, -7);
      step = -7;
    } else if (key == LogicalKeyboardKey.home) {
      target = _addDays(current, -offset);
      step = -1;
    } else if (key == LogicalKeyboardKey.end) {
      target = _addDays(current, 6 - offset);
    } else if (key == LogicalKeyboardKey.pageUp) {
      target = _addMonthsClamped(current, shift ? -12 : -1);
      step = -1;
    } else if (key == LogicalKeyboardKey.pageDown) {
      target = _addMonthsClamped(current, shift ? 12 : 1);
    } else {
      return KeyEventResult.ignored;
    }
    // Skip disabled days in the travel direction (up to a year).
    var guard = 0;
    while (_disabled(target) && guard++ < 400) {
      target = _addDays(target, step);
    }
    if (_disabled(target)) return KeyEventResult.handled;
    if (_inMonth(target)) {
      _node(target.day).requestFocus();
    } else {
      widget.onFocusMove?.call(target);
    }
    return KeyEventResult.handled;
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final labels =
        widget.weekdayLabels != null && widget.weekdayLabels!.length == 7
            ? widget.weekdayLabels!
            : [
                for (var i = 0; i < 7; i++)
                  _weekdayShort[(widget.weekStartsOn - 1 + i) % 7],
              ];
    final first = DateTime(_year, _monthNo);
    final lead = (first.weekday - widget.weekStartsOn + 7) % 7;
    final count = _daysIn(_year, _monthNo);
    final rows = ((lead + count) / 7).ceil();
    final marked = {for (final d in widget.markedDates) _key(d)};
    final tab = _tabbable();

    // Range band bounds (complete range, else the hover preview).
    int? low, high;
    var preview = false;
    final s = widget.rangeStart;
    final e = widget.rangeEnd;
    if (s != null && e != null) {
      low = _key(s);
      high = _key(e);
    } else if (s != null &&
        widget.previewEnd != null &&
        !_sameDay(s, widget.previewEnd!)) {
      preview = true;
      final a = _key(s), b = _key(widget.previewEnd!);
      low = a < b ? a : b;
      high = a < b ? b : a;
    }
    if (low != null && high != null && low > high) {
      final t = low;
      low = high;
      high = t;
    }

    final header = Row(
      children: [
        _NavButton(
          visible: widget.showPrevious,
          next: false,
          label: widget.previousLabel,
          onPressed: widget.onPrevious,
        ),
        Expanded(
          child: Semantics(
            liveRegion: true,
            header: true,
            child: Text(
              widget.monthLabel ?? '${_monthNames[_monthNo - 1]} $_year',
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style:
                  theme.text.labelMdMedium.copyWith(color: c.contentSecondary),
            ),
          ),
        ),
        _NavButton(
          visible: widget.showNext,
          next: true,
          label: widget.nextLabel,
          onPressed: widget.onNext,
        ),
      ],
    );

    final weekdays = Row(
      spacing: widget.cellGap,
      children: [
        for (final l in labels)
          Expanded(
            child: Padding(
              padding:
                  const EdgeInsets.symmetric(vertical: OrvainSpacing.space2),
              child: Text(
                l,
                textAlign: TextAlign.center,
                maxLines: 1,
                overflow: TextOverflow.clip,
                style: theme.text.labelSmRegular
                    .copyWith(color: c.contentSecondary),
              ),
            ),
          ),
      ],
    );

    Widget row(int r) {
      final cells = <Widget>[];
      var firstCol = -1, lastCol = -1;
      int? firstKey, lastKey;
      for (var col = 0; col < 7; col++) {
        final i = r * 7 + col;
        final date = DateTime(_year, _monthNo, 1 + i - lead);
        final inMonth = i >= lead && i < lead + count;
        final k = _key(date);
        if (inMonth && low != null && k >= low && k <= high!) {
          if (firstCol == -1) {
            firstCol = col;
            firstKey = k;
          }
          lastCol = col;
          lastKey = k;
        }
        if (!inMonth) {
          final leading = i < lead;
          cells.add(Expanded(
            child: leading && widget.showOutsideDays
                ? ExcludeSemantics(
                    child: _DayCell(
                      day: date.day,
                      outside: true,
                      pill: widget.pill,
                    ),
                  )
                : const SizedBox(height: 40),
          ));
          continue;
        }
        final disabled = _disabled(date);
        final isStart = s != null && _sameDay(date, s);
        final isEnd = e != null && _sameDay(date, e);
        final selected =
            widget.selected != null && _sameDay(date, widget.selected!) ||
                isStart ||
                isEnd;
        final inRange =
            !preview && low != null && k > low && k < high! && !selected;
        cells.add(Expanded(
          child: MouseRegion(
            onEnter: widget.onDayHover == null || disabled
                ? null
                : (_) => widget.onDayHover!(date),
            child: _DayCell(
              day: date.day,
              semanticLabel: _fullLabel(date),
              active: selected,
              inRange: inRange,
              today: widget.today != null && _sameDay(date, widget.today!),
              marked: marked.contains(k),
              disabled: disabled,
              pill: widget.pill,
              focusNode: _node(date.day)..skipTraversal = tab != date.day,
              onFocus: () => setState(() => _focused = date),
              onPressed: disabled || widget.onDayTap == null
                  ? null
                  : () => widget.onDayTap!(date),
            ),
          ),
        ));
      }

      final rowCells = Row(spacing: widget.cellGap, children: cells);
      if (firstCol == -1) return rowCells;
      final startsHere = firstKey == low;
      final endsHere = lastKey == high;
      return LayoutBuilder(builder: (context, box) {
        final w = box.maxWidth;
        final col = (w - 6 * widget.cellGap) / 7;
        double leftOf(int c) => c * (col + widget.cellGap);
        final left = leftOf(firstCol) + (startsHere ? col / 2 : 0);
        final right = leftOf(lastCol) + (endsHere ? col / 2 : col);
        final cap = Radius.circular(widget.pill ? 20 : OrvainRadius.md);
        return Stack(
          children: [
            Positioned(
              left: left,
              width: (right - left).clamp(0.0, w),
              top: 0,
              bottom: 0,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: c.brandSurfaceClear,
                  borderRadius: BorderRadius.horizontal(
                    left: startsHere ? Radius.zero : cap,
                    right: endsHere ? Radius.zero : cap,
                  ),
                ),
              ),
            ),
            rowCells,
          ],
        );
      });
    }

    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OrvainSpacing.space4,
      children: [
        header,
        Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onKeyEvent: _onKey,
          child: MouseRegion(
            onExit: widget.onDayHover == null
                ? null
                : (_) => widget.onDayHover!(null),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              spacing: OrvainSpacing.space2,
              children: [
                weekdays,
                for (var r = 0; r < rows; r++) row(r),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

/// One day: a 40px square (or circle) with the day number.
class _DayCell extends StatelessWidget {
  const _DayCell({
    required this.day,
    required this.pill,
    this.semanticLabel,
    this.outside = false,
    this.active = false,
    this.inRange = false,
    this.today = false,
    this.marked = false,
    this.disabled = false,
    this.focusNode,
    this.onFocus,
    this.onPressed,
  });

  final int day;
  final bool pill;
  final String? semanticLabel;
  final bool outside;
  final bool active;
  final bool inRange;
  final bool today;
  final bool marked;
  final bool disabled;
  final FocusNode? focusNode;
  final VoidCallback? onFocus;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    Widget face(Set<WidgetState> states) {
      final hovered = states.contains(WidgetState.hovered);
      final focused = states.contains(WidgetState.focused);
      Color text;
      Color? bg;
      if (outside) {
        text = c.contentOutsideMonth;
      } else if (disabled) {
        text = c.contentDisabled;
      } else if (active) {
        text = c.brandContentOnSolid;
        bg = c.brandSurfaceBase;
      } else if (today || inRange) {
        text = c.brandContentDefault;
        if (hovered) bg = c.surfaceSofter;
      } else {
        text = hovered ? c.contentPrimary : c.contentSecondary;
        if (hovered) bg = c.surfaceSofter;
      }
      final radius = pill ? 20.0 : OrvainRadius.md;
      return LayoutBuilder(builder: (context, box) {
        final size = box.maxWidth < 40 ? box.maxWidth : 40.0;
        return SizedBox(
          height: 40,
          child: Center(
            child: OrvainFocusRing(
              visible: focused,
              color: c.focusRing,
              radius: pill ? size / 2 : radius,
              child: AnimatedContainer(
                duration: still ? Duration.zero : OrvainMotion.durationFast,
                curve: OrvainMotion.standard,
                width: size,
                height: size,
                decoration: BoxDecoration(
                  color: bg ?? c.brandSurfaceBase.withValues(alpha: 0),
                  borderRadius: BorderRadius.circular(pill ? size / 2 : radius),
                  border: today && !outside && !disabled
                      ? Border.all(color: c.brandContentDefault)
                      : null,
                ),
                child: Stack(
                  alignment: Alignment.center,
                  children: [
                    ExcludeSemantics(
                      excluding: semanticLabel != null,
                      child: Text(
                        '$day',
                        maxLines: 1,
                        style: theme.text.labelMdMedium.copyWith(color: text),
                      ),
                    ),
                    if (marked && !outside)
                      Positioned(
                        top: today ? 5 : 6,
                        child: Container(
                          width: 3,
                          height: 3,
                          decoration: BoxDecoration(
                            shape: BoxShape.circle,
                            color: disabled
                                ? c.contentDisabled
                                : active
                                    ? c.brandContentOnSolid
                                    : c.brandSurfaceBase,
                          ),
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

    if (outside) return face(const {});
    return Focus(
      canRequestFocus: false,
      skipTraversal: true,
      onFocusChange: (f) {
        if (f) onFocus?.call();
      },
      child: OrvainInteractive(
        onPressed: onPressed,
        focusNode: focusNode,
        semanticLabel: semanticLabel,
        selected: active || inRange,
        builder: (context, states) => face(states),
      ),
    );
  }
}

/// The round previous / next month button (32px, hairline edge).
class _NavButton extends StatelessWidget {
  const _NavButton({
    required this.visible,
    required this.next,
    required this.label,
    required this.onPressed,
  });

  final bool visible;
  final bool next;
  final String label;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    if (!visible) return const SizedBox(width: 32, height: 32);
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: label,
      builder: (context, states) {
        final disabled = states.contains(WidgetState.disabled);
        final hovered = states.contains(WidgetState.hovered);
        final pressed = states.contains(WidgetState.pressed);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 16,
          child: AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            curve: OrvainMotion.standard,
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: pressed
                  ? c.surfaceMuted
                  : hovered
                      ? c.surfaceSofter
                      : c.surfaceLight,
              border: Border.all(color: c.borderSubtle),
            ),
            alignment: Alignment.center,
            child: CustomPaint(
              size: const Size.square(16),
              painter: _ChevronPainter(
                next: next,
                color: disabled ? c.contentDisabled : c.contentSecondary,
              ),
            ),
          ),
        );
      },
    );
  }
}

class _ChevronPainter extends CustomPainter {
  _ChevronPainter({required this.next, required this.color});

  final bool next;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 16;
    canvas.scale(s, s);
    final path = next
        ? (Path()
          ..moveTo(6, 3.5)
          ..lineTo(10.5, 8)
          ..lineTo(6, 12.5))
        : (Path()
          ..moveTo(10, 3.5)
          ..lineTo(5.5, 8)
          ..lineTo(10, 12.5));
    canvas.drawPath(
      path,
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.4
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_ChevronPainter old) =>
      old.next != next || old.color != color;
}

/// The Orvain date picker: a month calendar in a soft panel, with Reset,
/// Cancel and Save under it.
///
/// ```dart
/// OrvainDatePicker(
///   value: date,
///   onChanged: (d) => setState(() => date = d),
///   onSave: (d) => Navigator.pop(context, d),
/// )
/// ```
///
/// A tap on a day calls [onChanged]. Reset clears the value (through
/// [onChanged] with null); Cancel puts back the last saved value; Save
/// makes the current value the saved one and calls [onSave]. A null
/// [onChanged] makes the days read-only.
class OrvainDatePicker extends StatefulWidget {
  /// A date picker showing [value].
  const OrvainDatePicker({
    super.key,
    required this.value,
    required this.onChanged,
    this.initialMonth,
    this.onMonthChanged,
    this.minDate,
    this.maxDate,
    this.isDateDisabled,
    this.markedDates = const [],
    this.today,
    this.showToday = true,
    this.weekStartsOn = DateTime.monday,
    this.weekdayLabels,
    this.pill = false,
    this.bare = false,
    this.footer = true,
    this.showReset = true,
    this.resetLabel = 'Reset',
    this.cancelLabel = 'Cancel',
    this.saveLabel = 'Save',
    this.onReset,
    this.onCancel,
    this.onSave,
    this.semanticLabel = 'Choose a date',
  });

  /// The picked day, or null.
  final DateTime? value;

  /// Called with the picked day, or null after Reset. Null makes the days
  /// read-only.
  final ValueChanged<DateTime?>? onChanged;

  /// The month shown first. Defaults to [value]'s month, else today's.
  final DateTime? initialMonth;

  /// Called with the first day of the month after paging.
  final ValueChanged<DateTime>? onMonthChanged;

  /// The earliest day that can be picked.
  final DateTime? minDate;

  /// The latest day that can be picked.
  final DateTime? maxDate;

  /// Return true to disable a day.
  final bool Function(DateTime day)? isDateDisabled;

  /// Days that show a small dot.
  final List<DateTime> markedDates;

  /// The day outlined as today. Defaults to the device's date.
  final DateTime? today;

  /// Outlines [today]. False hides the outline.
  final bool showToday;

  /// The first day of the week, [DateTime.monday] (default) to
  /// [DateTime.sunday].
  final int weekStartsOn;

  /// Seven weekday labels from [weekStartsOn] (default "Mon", "Tue", ...).
  final List<String>? weekdayLabels;

  /// Round day cells instead of rounded squares.
  final bool pill;

  /// No panel (edge, fill, radius, shadow), for a calendar inside a card
  /// that draws its own surface.
  final bool bare;

  /// Shows the Reset / Cancel / Save row.
  final bool footer;

  /// Shows the Reset button in the footer.
  final bool showReset;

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

  /// Called by Save with the saved day.
  final ValueChanged<DateTime?>? onSave;

  /// A name for the whole picker, for screen readers.
  final String semanticLabel;

  @override
  State<OrvainDatePicker> createState() => _OrvainDatePickerState();
}

class _OrvainDatePickerState extends State<OrvainDatePicker> {
  late DateTime _month;
  DateTime? _saved;
  DateTime? _focusDate;

  DateTime get _today => _dateOnly(widget.today ?? DateTime.now());

  @override
  void initState() {
    super.initState();
    _saved = widget.value;
    final m = widget.initialMonth ?? widget.value ?? _today;
    _month = DateTime(m.year, m.month);
  }

  void _go(DateTime month, {DateTime? focus}) {
    final next = DateTime(month.year, month.month);
    setState(() {
      _focusDate = focus;
      if (next != _month) _month = next;
    });
    widget.onMonthChanged?.call(next);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;

    final calendar = OrvainCalendarMonth(
      month: _month,
      selected: widget.value,
      today: widget.showToday ? _today : null,
      markedDates: widget.markedDates,
      minDate: widget.minDate,
      maxDate: widget.maxDate,
      isDateDisabled: widget.isDateDisabled,
      weekStartsOn: widget.weekStartsOn,
      weekdayLabels: widget.weekdayLabels,
      pill: widget.pill,
      focusDate: _focusDate,
      onFocusMove: (d) => _go(d, focus: d),
      onDayTap: widget.onChanged,
      onPrevious: () => _go(DateTime(_month.year, _month.month - 1)),
      onNext: () => _go(DateTime(_month.year, _month.month + 1)),
    );

    final footer = !widget.footer
        ? null
        : Container(
            padding: const EdgeInsets.all(OrvainSpacing.space4),
            decoration: BoxDecoration(
              border: Border(
                top: BorderSide(
                    color: c.borderSubtle, width: OrvainBorderWidth.hair),
              ),
            ),
            child: Row(
              spacing: OrvainSpacing.space4,
              children: [
                if (widget.showReset)
                  OrvainButton(
                    label: widget.resetLabel,
                    variant: OrvainButtonVariant.tertiary,
                    intent: OrvainButtonIntent.neutral,
                    size: OrvainButtonSize.sm,
                    pill: true,
                    onPressed: () {
                      widget.onChanged?.call(null);
                      widget.onReset?.call();
                    },
                  ),
                Expanded(
                  child: OrvainButton(
                    label: widget.cancelLabel,
                    variant: OrvainButtonVariant.secondary,
                    intent: OrvainButtonIntent.neutral,
                    size: OrvainButtonSize.sm,
                    pill: true,
                    expand: true,
                    onPressed: () {
                      widget.onChanged?.call(_saved);
                      widget.onCancel?.call();
                    },
                  ),
                ),
                Expanded(
                  child: OrvainButton(
                    label: widget.saveLabel,
                    size: OrvainButtonSize.sm,
                    pill: true,
                    expand: true,
                    onPressed: () {
                      _saved = widget.value;
                      widget.onSave?.call(widget.value);
                    },
                  ),
                ),
              ],
            ),
          );

    final body = Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: EdgeInsets.all(widget.bare ? 0 : OrvainSpacing.space4),
          child: calendar,
        ),
        if (footer != null) footer,
      ],
    );

    return Semantics(
      container: true,
      label: widget.semanticLabel,
      child: widget.bare ? body : _Panel(width: 368, child: body),
    );
  }
}

/// The picker panel: light surface, hairline edge, 24 radius, soft shadow.
/// Takes [width] or the available width, whichever is less.
class _Panel extends StatelessWidget {
  const _Panel({required this.width, required this.child});

  final double width;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return LayoutBuilder(builder: (context, box) {
      final w =
          box.maxWidth.isFinite && box.maxWidth < width ? box.maxWidth : width;
      return Container(
        width: w,
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          border:
              Border.all(color: c.borderSubtle, width: OrvainBorderWidth.hair),
          boxShadow: theme.shadows.soft,
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          child: child,
        ),
      );
    });
  }
}

// ── Date helpers (local dates, no time of day). ──

const List<String> _monthNames = [
  'January', 'February', 'March', 'April', 'May', 'June', 'July', //
  'August', 'September', 'October', 'November', 'December',
];

const List<String> _weekdayShort = [
  'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', //
];

const List<String> _weekdayLong = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', //
  'Sunday',
];

DateTime _dateOnly(DateTime d) => DateTime(d.year, d.month, d.day);

bool _sameDay(DateTime a, DateTime b) =>
    a.year == b.year && a.month == b.month && a.day == b.day;

int _key(DateTime d) => d.year * 10000 + d.month * 100 + d.day;

DateTime _addDays(DateTime d, int n) => DateTime(d.year, d.month, d.day + n);

int _daysIn(int year, int month) => DateTime(year, month + 1, 0).day;

DateTime _addMonthsClamped(DateTime d, int n) {
  final target = DateTime(d.year, d.month + n);
  final last = _daysIn(target.year, target.month);
  return DateTime(target.year, target.month, d.day > last ? last : d.day);
}

/// "Thursday, February 5, 2026".
String _fullLabel(DateTime d) =>
    '${_weekdayLong[d.weekday - 1]}, ${_monthNames[d.month - 1]} ${d.day}, '
    '${d.year}';
