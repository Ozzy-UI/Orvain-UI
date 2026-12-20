import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orvain_ui/orvain_ui.dart';

Widget app(Widget child, {OrvainThemeData theme = OrvainThemeData.light}) {
  return WidgetsApp(
    color: const Color(0xFF005CF8),
    pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
        PageRouteBuilder<T>(
      settings: settings,
      pageBuilder: (context, a, b) => builder(context),
    ),
    home: OrvainTheme(
      data: theme,
      child: DefaultTextStyle(
        style: const TextStyle(),
        child: SingleChildScrollView(
          child: Padding(
            padding: const EdgeInsets.all(8),
            child: child,
          ),
        ),
      ),
    ),
  );
}

Future<void> pumpAt(
  WidgetTester tester,
  Widget child, {
  double width = 1024,
  OrvainThemeData theme = OrvainThemeData.light,
}) async {
  tester.view.physicalSize = Size(width, 2400);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(app(child, theme: theme));
  await tester.pump();
}

/// Unmounts the tree so timers and tickers stop.
Future<void> unmount(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox());
}

final blocks = <String, Widget Function()>{
  'KpiCardRowMetric': () => const OrvainKpiCardRowMetric(),
  'AreaTrendBlock': () => const OrvainAreaTrendBlock(),
  'GaugeBlock': () => const OrvainGaugeBlock(),
  'UsageTargetBlock': () => const OrvainUsageTargetBlock(),
  'CompactRowsBlock': () => const OrvainCompactRowsBlock(),
  'InteractiveMapLite': () => const OrvainInteractiveMapLite(),
  'FlowConnectorLite': () => const OrvainFlowConnectorLite(),
};

void main() {
  group('every data block lays out', () {
    for (final entry in blocks.entries) {
      for (final width in [360.0, 1024.0]) {
        for (final dark in [false, true]) {
          testWidgets('${entry.key} at $width wide, ${dark ? 'dark' : 'light'}',
              (tester) async {
            await pumpAt(tester, entry.value(),
                width: width,
                theme: dark ? OrvainThemeData.dark : OrvainThemeData.light);
            await tester.pump(const Duration(milliseconds: 400));
            expect(tester.takeException(), isNull);
            await unmount(tester);
          });
        }
      }
    }
  });

  group('OrvainKpiCardRowMetric', () {
    testWidgets('shows the demo and switches period', (tester) async {
      String? period;
      await pumpAt(
          tester, OrvainKpiCardRowMetric(onPeriodChange: (p) => period = p));
      expect(find.text('Revenue'), findsOneWidget);
      expect(find.text('Active users'), findsOneWidget);
      expect(find.text('vs previous 30 days'), findsNWidgets(4));
      await tester.tap(find.text('7d'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(period, '7d');
      expect(find.text('vs previous 7 days'), findsNWidgets(4));
      expect(find.text('+4.2%'), findsOneWidget);
    });

    testWidgets('a state swaps the row for one card', (tester) async {
      var retried = 0;
      await pumpAt(
          tester,
          OrvainKpiCardRowMetric(
            state: OrvainDataBlockState.error,
            onStateAction: () => retried++,
          ));
      expect(find.text('Revenue'), findsNothing);
      expect(find.text("Couldn't load"), findsOneWidget);
      await tester.tap(find.text('Retry'));
      expect(retried, 1);
    });
  });

  group('OrvainAreaTrendBlock', () {
    testWidgets('shows the forecast and switches year', (tester) async {
      var links = 0;
      await pumpAt(tester, OrvainAreaTrendBlock(onLinkPressed: () => links++));
      expect(find.text('Jan–Oct 2026'), findsOneWidget);
      expect(find.text('Forecast for the year'), findsOneWidget);
      expect(find.text('Forecast, Nov–Dec'), findsOneWidget);
      await tester.tap(find.text('2025'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Full year 2025'), findsOneWidget);
      expect(find.text('Monthly average'), findsOneWidget);
      await tester.tap(find.text('View earnings'));
      expect(links, 1);
    });

    testWidgets('loading keeps the header', (tester) async {
      await pumpAt(tester,
          const OrvainAreaTrendBlock(state: OrvainDataBlockState.loading));
      expect(find.text('Earnings'), findsOneWidget);
      expect(find.bySemanticsLabel('Loading'), findsOneWidget);
    });
  });

  group('OrvainGaugeBlock', () {
    testWidgets('keys, buttons and the warning', (tester) async {
      final values = <int>[];
      await pumpAt(tester, OrvainGaugeBlock(onValueChange: values.add));
      expect(find.text('4°'), findsOneWidget);
      expect(find.text('Left'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Roll 1° further right'));
      await tester.pump();
      expect(values.last, -3);
      // a tap in the middle of the dial reads level and focuses it
      final dial = find.byWidgetPredicate(
          (w) => w is Semantics && w.properties.slider == true);
      await tester.tap(dial);
      await tester.pump();
      expect(values.last, 0);
      expect(find.text('Level'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.end);
      await tester.pump();
      expect(values.last, 35);
      expect(find.text('Right · near limit'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.pump();
      expect(values.last, 34);
      await tester.sendKeyEvent(LogicalKeyboardKey.home);
      await tester.pump();
      expect(values.last, -35);
    });
  });

  group('OrvainUsageTargetBlock', () {
    testWidgets('edits the target and switches meter', (tester) async {
      final changes = <String>[];
      await pumpAt(
          tester,
          OrvainUsageTargetBlock(
              onTargetChange: (k, g) => changes.add('$k=$g')));
      expect(find.text('7 under target'), findsOneWidget);
      expect(find.text('Target 45'), findsOneWidget);
      expect(find.text('Up 9% from last month'), findsOneWidget);
      await tester.tap(find.text('Edit target'));
      await tester.pump();
      await tester.tap(find.bySemanticsLabel('Raise target'));
      await tester.pump();
      expect(changes, ['seats=46']);
      expect(find.text('Target 46'), findsOneWidget);
      await tester.tap(find.text('Done'));
      await tester.pump();
      expect(find.text('Edit target'), findsOneWidget);
      await tester.tap(find.text('Storage'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('12 GB over target'), findsOneWidget);
    });
  });

  group('OrvainCompactRowsBlock', () {
    testWidgets('sorts by deadline, searches and tabs', (tester) async {
      await pumpAt(tester, const OrvainCompactRowsBlock());
      expect(find.text('8 projects · sorted by deadline'), findsOneWidget);
      final first = tester.getTopLeft(find.text('Docs migration')).dy;
      final later = tester.getTopLeft(find.text('Spotify redesign')).dy;
      expect(first, lessThan(later));
      expect(find.text('Not set'), findsNWidgets(3));
      expect(find.text('—'), findsNWidgets(2));
      await tester.enterText(find.byType(EditableText), 'support');
      await tester.pump();
      expect(find.text('Support inbox'), findsOneWidget);
      expect(find.text('Docs migration'), findsNothing);
      await tester.enterText(find.byType(EditableText), 'zzz');
      await tester.pump();
      expect(find.text('No projects match “zzz”'), findsOneWidget);
      await tester.tap(find.text('Clear search'));
      await tester.pump();
      await tester.tap(find.text('Inactive 2'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Billing rebuild'), findsOneWidget);
      expect(find.text('Docs migration'), findsNothing);
    });

    testWidgets('delete with undo, share and selection', (tester) async {
      final deleted = <String>[];
      final restored = <String>[];
      final shared = <String>[];
      await pumpAt(
          tester,
          OrvainCompactRowsBlock(
            onDelete: (r) => deleted.addAll(r.map((e) => e.id)),
            onRestore: (r) => restored.addAll(r.map((e) => e.id)),
            onShare: (r) => shared.add(r.id),
          ));
      await tester.tap(find.bySemanticsLabel('Delete Docs migration'));
      await tester.pump();
      expect(deleted, ['2']);
      expect(find.text('Docs migration'), findsNothing);
      expect(find.text('Deleted “Docs migration”'), findsOneWidget);
      await tester.tap(find.text('Undo'));
      await tester.pump();
      expect(restored, ['2']);
      expect(find.text('Docs migration'), findsOneWidget);

      await tester.tap(find.bySemanticsLabel('Copy link to Mobile checkout'));
      await tester.pump();
      expect(shared, ['7']);
      expect(find.bySemanticsLabel('Link copied'), findsOneWidget);

      await tester.tap(find.bySemanticsLabel('Select all shown'));
      await tester.pump();
      expect(find.text('8 selected'), findsOneWidget);
      await tester.tap(find.text('Delete 8'));
      await tester.pump();
      expect(find.text('No projects yet'), findsOneWidget);
      await tester.pump(const Duration(seconds: 7));
      await unmount(tester);
    });

    testWidgets('sorting from a header flips the order', (tester) async {
      await pumpAt(tester, const OrvainCompactRowsBlock());
      await tester.tap(find.text('Project').last);
      await tester.pump();
      expect(find.text('8 projects · sorted by project'), findsOneWidget);
      final a = tester.getTopLeft(find.text('Billing rebuild')).dy;
      final b = tester.getTopLeft(find.text('Support inbox')).dy;
      expect(a, lessThan(b));
      await tester.tap(find.text('Project').last);
      await tester.pump();
      expect(tester.getTopLeft(find.text('Billing rebuild')).dy,
          greaterThan(tester.getTopLeft(find.text('Support inbox')).dy));
    });

    testWidgets('loading and error', (tester) async {
      var retried = 0;
      await pumpAt(
          tester, OrvainCompactRowsBlock(error: true, onRetry: () => retried++),
          width: 360);
      await tester.tap(find.text('Retry'));
      expect(retried, 1);
      await pumpAt(tester, const OrvainCompactRowsBlock(loading: true));
      expect(find.text('Docs migration'), findsNothing);
    });
  });

  group('OrvainInteractiveMapLite', () {
    testWidgets('the callout moves on its own and on tap', (tester) async {
      final pressed = <String>[];
      await pumpAt(tester,
          OrvainInteractiveMapLite(onPlacePressed: (p) => pressed.add(p.key)));
      expect(find.text('Sales by city'), findsOneWidget);
      expect(find.text('New York'), findsOneWidget);
      expect(find.text(r'$212k'), findsOneWidget);
      await tester.pump(const Duration(milliseconds: 3300));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('San Francisco'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel(r'Tokyo, $119k'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(pressed, ['tyo']);
      expect(find.text('Tokyo'), findsOneWidget);
      await unmount(tester);
    });

    testWidgets('no places shows the empty state', (tester) async {
      await pumpAt(tester, const OrvainInteractiveMapLite(places: []));
      expect(find.text('No places to show'), findsOneWidget);
    });
  });

  group('OrvainFlowConnectorLite', () {
    testWidgets('shows the steps and their status', (tester) async {
      final pressed = <String>[];
      await pumpAt(tester,
          OrvainFlowConnectorLite(onStepPressed: (s) => pressed.add(s.key)));
      expect(find.text('Hero frame'), findsOneWidget);
      expect(find.text('Writing'), findsOneWidget);
      expect(find.text('Waiting'), findsOneWidget);
      await tester.tap(find.text('Post to #launch'));
      expect(pressed, ['slack']);
      await unmount(tester);
    });

    testWidgets('stacks on a phone', (tester) async {
      await pumpAt(tester, const OrvainFlowConnectorLite(), width: 360);
      final a = tester.getTopLeft(find.text('Hero frame'));
      final b = tester.getTopLeft(find.text('Write the recap'));
      expect(b.dy, greaterThan(a.dy));
      await unmount(tester);
    });

    testWidgets('no steps shows the empty state', (tester) async {
      await pumpAt(tester, const OrvainFlowConnectorLite(steps: []));
      expect(find.text('No steps yet'), findsOneWidget);
    });
  });
}
