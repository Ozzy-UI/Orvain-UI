import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orvain_ui/orvain_ui.dart';

Widget app(Widget child,
    {OrvainThemeData theme = OrvainThemeData.light, double width = 400}) {
  return WidgetsApp(
    color: const Color(0xFF005CF8),
    pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
        PageRouteBuilder<T>(
      settings: settings,
      pageBuilder: (context, a, b) => builder(context),
    ),
    home: OrvainTheme(
      data: theme,
      child: Directionality(
        textDirection: TextDirection.ltr,
        child: DefaultTextStyle(
          style: const TextStyle(),
          child: Center(child: SizedBox(width: width, child: child)),
        ),
      ),
    ),
  );
}

void main() {
  group('OrvainSlider', () {
    testWidgets('tap on the rail sets the value, keys step it', (tester) async {
      var value = 0.0;
      double? ended;
      final focus = FocusNode();
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, setState) => OrvainSlider(
          label: 'Volume',
          value: value,
          max: 1000,
          step: 10,
          focusNode: focus,
          onChanged: (v) => setState(() => value = v),
          onChangeEnd: (v) => ended = v,
        ),
      )));
      expect(find.text('Volume'), findsOneWidget);
      expect(find.text('0'), findsOneWidget);

      final box = tester.getRect(find.byType(OrvainSlider));
      await tester.tapAt(Offset(box.left + box.width / 2, box.bottom - 12));
      await tester.pumpAndSettle();
      expect(value, 500);
      expect(ended, 500);
      expect(find.text('500'), findsOneWidget);

      focus.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      expect(value, 510);
      await tester.sendKeyEvent(LogicalKeyboardKey.pageDown);
      expect(value, 410);
      await tester.sendKeyEvent(LogicalKeyboardKey.end);
      await tester.pump();
      expect(value, 1000);
      expect(find.text('1,000'), findsOneWidget);
    });

    testWidgets('drag follows the pointer; disabled ignores input',
        (tester) async {
      var value = 0.0;
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, setState) => OrvainSlider(
          value: value,
          showValue: false,
          onChanged: (v) => setState(() => value = v),
        ),
      )));
      final box = tester.getRect(find.byType(OrvainSlider));
      await tester.dragFrom(
          Offset(box.left + 2, box.center.dy), Offset(box.width * 0.75, 0));
      await tester.pumpAndSettle();
      expect(value, closeTo(75, 2));

      await tester
          .pumpWidget(app(const OrvainSlider(value: 20, onChanged: null)));
      await tester.tapAt(tester.getCenter(find.byType(OrvainSlider)));
      await tester.pump();
      // No crash and nothing to call: still shows 20.
      expect(find.text('20'), findsOneWidget);
    });

    testWidgets('announces a slider with its value', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(app(OrvainSlider(
        label: 'Seats',
        value: 5,
        max: 10,
        onChanged: (_) {},
      )));
      expect(
        tester.getSemantics(find.bySemanticsLabel('Seats').last),
        matchesSemantics(
          isSlider: true,
          isEnabled: true,
          hasEnabledState: true,
          isFocusable: true,
          label: 'Seats',
          value: '5',
          increasedValue: '6',
          decreasedValue: '4',
          hasIncreaseAction: true,
          hasDecreaseAction: true,
        ),
      );
      handle.dispose();
    });
  });

  group('OrvainRangeSlider', () {
    testWidgets('moves the nearest thumb and keeps the ends apart',
        (tester) async {
      var range = const OrvainSliderRange(20, 80);
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, setState) => OrvainRangeSlider(
          label: 'Price',
          values: range,
          minDistance: 10,
          onChanged: (r) => setState(() => range = r),
        ),
      )));
      expect(find.text('20 – 80'), findsOneWidget);
      final box = tester.getRect(find.byType(OrvainRangeSlider));
      final y = box.bottom - 12;
      await tester.tapAt(Offset(box.left + box.width * 0.9, y));
      await tester.pumpAndSettle();
      expect(range, const OrvainSliderRange(20, 90));
      await tester.tapAt(Offset(box.left + box.width * 0.1, y));
      await tester.pumpAndSettle();
      expect(range, const OrvainSliderRange(10, 90));
      // Drag the lower thumb past the upper one: it stops 10 short.
      await tester.dragFrom(
          Offset(box.left + box.width * 0.1, y), Offset(box.width, 0));
      await tester.pumpAndSettle();
      expect(range, const OrvainSliderRange(80, 90));
    });
  });

  group('OrvainFileTypeIcon', () {
    test('maps extensions and file names to families', () {
      expect(OrvainFileTypeIcon.familyOf('PDF'), OrvainFileTypeFamily.pdf);
      expect(OrvainFileTypeIcon.familyOf('report.xlsx'),
          OrvainFileTypeFamily.sheet);
      expect(OrvainFileTypeIcon.familyOf('notes.md'), OrvainFileTypeFamily.doc);
      expect(
          OrvainFileTypeIcon.familyOf('clip.mp4'), OrvainFileTypeFamily.video);
      expect(OrvainFileTypeIcon.familyOf('main.dart'),
          OrvainFileTypeFamily.archive);
      expect(OrvainFileTypeIcon.familyOf('constructor'),
          OrvainFileTypeFamily.archive);
    });

    testWidgets('paints every type at every size in light and dark',
        (tester) async {
      const types = [
        'zip', 'txt', 'pdf', 'gif', 'svg', 'jpg', 'png', 'ai', 'psd', //
        'fig', 'xls', 'csv', 'doc', 'mp3', 'wav', 'avi', 'mkv', 'ppt',
        'json', 'url', 'folder', 'unknown',
      ];
      for (final theme in [OrvainThemeData.light, OrvainThemeData.dark]) {
        await tester.pumpWidget(app(
          Wrap(children: [
            for (final t in types)
              for (final s in [80.0, 40.0, 24.0, 16.0])
                OrvainFileTypeIcon(type: t, size: s),
          ]),
          theme: theme,
          width: 800,
        ));
        expect(tester.takeException(), isNull);
      }
      expect(tester.getSize(find.byType(OrvainFileTypeIcon).first),
          const Size(80, 80));
    });

    testWidgets('is hidden from screen readers unless labelled',
        (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(app(const Row(children: [
        OrvainFileTypeIcon(type: 'pdf'),
        OrvainFileTypeIcon(type: 'doc', semanticLabel: 'Word document'),
      ])));
      expect(find.bySemanticsLabel('Word document'), findsOneWidget);
      handle.dispose();
    });
  });

  group('OrvainFileDropZone', () {
    testWidgets('tap and Enter call onTap', (tester) async {
      var taps = 0;
      final focus = FocusNode();
      await tester.pumpWidget(app(OrvainFileDropZone(
        caption: '(Max. File size: 25 MB)',
        focusNode: focus,
        onTap: () => taps++,
      )));
      expect(find.text('(Max. File size: 25 MB)'), findsOneWidget);
      await tester.tap(find.byType(OrvainFileDropZone));
      expect(taps, 1);
      focus.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      expect(taps, 2);
    });

    testWidgets('all layouts and the drag-over look build; null disables',
        (tester) async {
      for (final layout in OrvainFileDropZoneLayout.values) {
        await tester.pumpWidget(app(SizedBox(
          width: 300,
          child: OrvainFileDropZone(
            layout: layout,
            dragOver: true,
            label: 'Upload',
            caption: 'PDF up to 10 MB',
            onTap: () {},
          ),
        )));
        expect(tester.takeException(), isNull);
      }
      await tester.pumpWidget(app(const OrvainFileDropZone(onTap: null)));
      final handle = tester.ensureSemantics();
      await tester.pump();
      expect(
        tester.getSemantics(find.byType(OrvainFileDropZone)),
        matchesSemantics(
          isButton: true,
          hasEnabledState: true,
          label: 'Click to upload from device',
        ),
      );
      handle.dispose();
    });
  });

  group('OrvainDatePicker', () {
    testWidgets('picks a day, pages months, reset / cancel / save',
        (tester) async {
      DateTime? value = DateTime(2026, 2, 5);
      DateTime? saved;
      await tester.pumpWidget(app(
        StatefulBuilder(
          builder: (context, setState) => OrvainDatePicker(
            value: value,
            today: DateTime(2026, 2, 14),
            markedDates: [DateTime(2026, 2, 14)],
            onChanged: (d) => setState(() => value = d),
            onSave: (d) => saved = d,
          ),
        ),
      ));
      expect(find.text('February 2026'), findsOneWidget);
      expect(find.text('Mon'), findsOneWidget);
      await tester.tap(find.text('19'));
      await tester.pump();
      expect(value, DateTime(2026, 2, 19));

      await tester.tap(find.text('Cancel'));
      await tester.pump();
      expect(value, DateTime(2026, 2, 5));

      await tester.tap(find.text('19'));
      await tester.pump();
      await tester.tap(find.text('Save'));
      await tester.pump();
      expect(saved, DateTime(2026, 2, 19));

      await tester.tap(find.text('Reset'));
      await tester.pump();
      expect(value, isNull);

      await tester.tap(find.bySemanticsLabel('Next month'));
      await tester.pump();
      expect(find.text('March 2026'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Previous month'));
      await tester.tap(find.bySemanticsLabel('Previous month'));
      await tester.pump();
      expect(find.text('January 2026'), findsOneWidget);
    });

    testWidgets('disabled days cannot be picked; arrows move focus',
        (tester) async {
      DateTime? value = DateTime(2026, 2, 27);
      await tester.pumpWidget(app(
        StatefulBuilder(
          builder: (context, setState) => OrvainDatePicker(
            value: value,
            maxDate: DateTime(2026, 2, 27),
            onChanged: (d) => setState(() => value = d),
          ),
        ),
      ));
      await tester.tap(find.text('28').last);
      await tester.pump();
      expect(value, DateTime(2026, 2, 27));

      // Tab past the two month buttons to the picked day (the one day in
      // the Tab order), then arrows move between days and Enter picks.
      for (var i = 0; i < 3; i++) {
        await tester.sendKeyEvent(LogicalKeyboardKey.tab);
        await tester.pump();
      }
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pump();
      expect(value, DateTime(2026, 2, 26));
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pump();
      expect(value, DateTime(2026, 2, 19));
      // Up three more weeks leaves February: the picker shows January.
      for (var i = 0; i < 3; i++) {
        await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
        await tester.pump();
      }
      await tester.pump();
      expect(find.text('January 2026'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pump();
      expect(value, DateTime(2026, 1, 29));
    });

    testWidgets('dark theme and pill build', (tester) async {
      await tester.pumpWidget(app(
        OrvainDatePicker(
          value: DateTime(2026, 2, 5),
          pill: true,
          onChanged: (_) {},
        ),
        theme: OrvainThemeData.dark,
      ));
      expect(tester.takeException(), isNull);
    });
  });

  group('OrvainRangePicker', () {
    testWidgets('picks a range with two taps and shows the read-out',
        (tester) async {
      var range = OrvainDateRange.empty;
      OrvainDateRange? saved;
      await tester.pumpWidget(app(
        StatefulBuilder(
          builder: (context, setState) => OrvainRangePicker(
            value: range,
            initialMonth: DateTime(2026, 2),
            today: DateTime(2026, 2, 5),
            onChanged: (r) => setState(() => range = r),
            onSave: (r) => saved = r,
          ),
        ),
        width: 1000,
      ));
      expect(find.text('February 2026'), findsOneWidget);
      expect(find.text('March 2026'), findsOneWidget);
      expect(find.text('Last 7 days'), findsOneWidget);

      await tester.tap(find.text('16').first);
      await tester.pump();
      expect(range, OrvainDateRange(start: DateTime(2026, 2, 16)));
      await tester.tap(find.text('7').last); // March 7
      await tester.pump();
      expect(range.end, DateTime(2026, 3, 7));
      expect(range.dayCount, 20);
      expect(
        find.textContaining('Feb 16, 2026 — Mar 7, 2026', findRichText: true),
        findsOneWidget,
      );
      expect(
          find.textContaining('20 days', findRichText: true), findsOneWidget);

      await tester.tap(find.text('Save'));
      await tester.pump();
      expect(saved, range);

      await tester.tap(find.text('Last 7 days'));
      await tester.pump();
      expect(
          range,
          OrvainDateRange(
              start: DateTime(2026, 1, 30), end: DateTime(2026, 2, 5)));
      await tester.tap(find.text('Cancel'));
      await tester.pump();
      expect(range, saved);
    });

    testWidgets('stacks on narrow screens without overflow', (tester) async {
      await tester.pumpWidget(app(
        SingleChildScrollView(
          child: OrvainRangePicker(
            value: OrvainDateRange(
                start: DateTime(2026, 2, 16), end: DateTime(2026, 3, 7)),
            initialMonth: DateTime(2026, 2),
            pill: true,
            onChanged: (_) {},
          ),
        ),
        width: 360,
      ));
      expect(tester.takeException(), isNull);
      expect(tester.getSize(find.byType(OrvainRangePicker)).width, 360);
    });
  });
}
