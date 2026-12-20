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
            padding: const EdgeInsets.symmetric(vertical: 16),
            child: child,
          ),
        ),
      ),
    ),
  );
}

Future<void> setWidth(WidgetTester tester, double width) async {
  tester.view.devicePixelRatio = 1;
  tester.view.physicalSize = Size(width, 900);
  addTearDown(tester.view.reset);
}

/// Every block, as built with no arguments.
final Map<String, Widget Function()> blocks = {
  'MarketingNavbarBlock': () => const OrvainMarketingNavbarBlock(),
  'ChevronEndsBlock': () => const OrvainChevronEndsBlock(),
  'CommandMenusSuggestedBlock': () => const OrvainCommandMenusSuggestedBlock(),
  'StatusModalBlock': () => const OrvainStatusModalBlock(),
  'SimpleAlertBlock': () => const OrvainSimpleAlertBlock(),
  'TourSpotlightBlock': () => const OrvainTourSpotlightBlock(),
  'ButtonGroupBlock': () => const OrvainButtonGroupBlock(),
};

void main() {
  group('layout', () {
    for (final entry in blocks.entries) {
      for (final width in [360.0, 1024.0]) {
        for (final theme in [OrvainThemeData.light, OrvainThemeData.dark]) {
          testWidgets(
              '${entry.key} lays out at $width (${theme.brightness.name})',
              (tester) async {
            await setWidth(tester, width);
            await tester.pumpWidget(app(entry.value(), theme: theme));
            await tester.pump();
            await tester.pump(const Duration(milliseconds: 600));
            expect(tester.takeException(), isNull);
          });
        }
      }
    }
  });

  group('OrvainChevronEndsBlock', () {
    testWidgets('shows the count line and moves pages', (tester) async {
      await setWidth(tester, 1024);
      int? got;
      await tester.pumpWidget(app(OrvainChevronEndsBlock(
        onPageChange: (p) => got = p,
      )));
      expect(
          find.text('Page 10 of 20  ·  181–200 of 388 orders'), findsOneWidget);
      expect(find.bySemanticsLabel('First page'), findsOneWidget);
      await tester.tap(find.text('11'));
      await tester.pump();
      expect(got, 11);
      expect(
          find.text('Page 11 of 20  ·  201–220 of 388 orders'), findsOneWidget);
      await tester.tap(find.text('20'));
      await tester.pump();
      expect(got, 20);
      expect(
          find.text('Page 20 of 20  ·  381–388 of 388 orders'), findsOneWidget);
    });

    testWidgets('phones get five slots and no double chevrons', (tester) async {
      await setWidth(tester, 360);
      await tester.pumpWidget(app(const OrvainChevronEndsBlock()));
      expect(find.bySemanticsLabel('First page'), findsNothing);
      expect(find.text('1'), findsOneWidget);
      expect(find.text('10'), findsOneWidget);
      expect(find.text('9'), findsNothing);
      expect(find.text('20'), findsOneWidget);
    });
  });

  group('OrvainButtonGroupBlock', () {
    testWidgets('the range drives the caption, the pills the state line',
        (tester) async {
      await setWidth(tester, 1024);
      String? range;
      Set<String>? shown;
      await tester.pumpWidget(app(OrvainButtonGroupBlock(
        onRangeChange: (k) => range = k,
        onShowChange: (s) => shown = s,
      )));
      expect(find.text('2–8 November'), findsOneWidget);
      expect(find.text('Weekends, holidays', findRichText: true), findsNothing);
      await tester.tap(find.text('Month'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(range, 'month');
      expect(find.text('November 2026'), findsOneWidget);
      await tester.tap(find.text('Weekends'));
      await tester.pump();
      await tester.tap(find.text('Holidays'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(shown, isEmpty);
      expect(find.text('Showing working days only'), findsOneWidget);
    });
  });

  group('OrvainSimpleAlertBlock', () {
    testWidgets('counts down, closes and comes back', (tester) async {
      await setWidth(tester, 1024);
      OrvainSimpleAlertStatus? closed;
      await tester.pumpWidget(app(OrvainSimpleAlertBlock(
        onDismiss: (s) => closed = s,
      )));
      expect(find.text('Your changes are live'), findsOneWidget);
      expect(find.text('Closes in 6 s'), findsOneWidget);
      await tester.pump(const Duration(milliseconds: 2500));
      expect(find.text('Closes in 4 s'), findsOneWidget);
      await tester.pump(const Duration(seconds: 4));
      await tester.pump(const Duration(milliseconds: 500));
      expect(closed, OrvainSimpleAlertStatus.success);
      expect(find.text('Alert closed'), findsOneWidget);
      await tester.tap(find.text('Show again'));
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text('Your changes are live'), findsOneWidget);
    });

    testWidgets('the error alert stays until closed', (tester) async {
      await setWidth(tester, 1024);
      await tester.pumpWidget(app(const OrvainSimpleAlertBlock()));
      await tester.tap(find.text('Error'));
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text("We couldn't publish your changes"), findsOneWidget);
      expect(find.text('Stays until you close it'), findsOneWidget);
      await tester.pump(const Duration(seconds: 20));
      expect(find.text('Stays until you close it'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Dismiss'));
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text('Alert closed'), findsOneWidget);
    });
  });

  group('OrvainStatusModalBlock', () {
    testWidgets('the page button opens the notice and confirms',
        (tester) async {
      await setWidth(tester, 1024);
      OrvainStatusModalStatus? confirmed;
      await tester.pumpWidget(app(OrvainStatusModalBlock(
        onConfirm: (s) => confirmed = s,
      )));
      expect(find.text('Members'), findsWidgets);
      await tester.tap(find.text('Invite people'));
      await tester.pumpAndSettle();
      expect(
          find.text('This workspace is over its seat limit'), findsOneWidget);
      expect(find.text('Don’t show this again'), findsOneWidget);
      await tester.tap(find.text('Don’t show this again'));
      await tester.pump();
      await tester.tap(find.text('Manage seats'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(confirmed, OrvainStatusModalStatus.error);
      expect(find.text('Seat settings opened'), findsOneWidget);
      expect(find.text('Asking first is off · '), findsOneWidget);
      await tester.pump(const Duration(seconds: 6));
      await tester.pump(const Duration(seconds: 1));
    });

    testWidgets('a delete offers Undo on the page', (tester) async {
      await setWidth(tester, 1024);
      OrvainStatusModalStatus? undone;
      await tester.pumpWidget(app(OrvainStatusModalBlock(
        status: OrvainStatusModalStatus.warning,
        onUndo: (s) => undone = s,
      )));
      await tester.tap(find.text('Delete'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Delete').last);
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Deleted just now'), findsOneWidget);
      await tester.tap(find.text('Undo').first);
      await tester.pump(const Duration(milliseconds: 400));
      expect(undone, OrvainStatusModalStatus.warning);
      expect(find.text('Placed in 41 screens · edited 2 days ago'),
          findsOneWidget);
      await tester.pump(const Duration(seconds: 6));
      await tester.pump(const Duration(seconds: 1));
    });

    testWidgets('Dismiss cancels', (tester) async {
      await setWidth(tester, 360);
      OrvainStatusModalStatus? cancelled;
      await tester.pumpWidget(app(OrvainStatusModalBlock(
        onCancel: (s) => cancelled = s,
      )));
      await tester.tap(find.text('Invite people'));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
      await tester.tap(find.text('Dismiss'));
      await tester.pumpAndSettle();
      expect(cancelled, OrvainStatusModalStatus.error);
    });
  });

  group('OrvainTourSpotlightBlock', () {
    testWidgets('walks the steps and ends', (tester) async {
      await setWidth(tester, 1024);
      final steps = <int>[];
      OrvainTourEndReason? ended;
      await tester.pumpWidget(app(OrvainTourSpotlightBlock(
        onStepChange: steps.add,
        onEnd: (r) => ended = r,
      )));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text('Start from a block'), findsOneWidget);
      expect(find.text('1 of 3'), findsOneWidget);
      await tester.tap(find.text('Next'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text('Check every width'), findsOneWidget);
      await tester.tap(find.text('Next'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text('Copy it as code'), findsOneWidget);
      await tester.tap(find.text('Got it'));
      await tester.pump(const Duration(milliseconds: 500));
      expect(ended, OrvainTourEndReason.done);
      expect(steps, [0, 1, 2]);
      expect(find.text('Copy it as code'), findsNothing);
      await tester.tap(find.text("What's new"));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 500));
      expect(find.text('Start from a block'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pump(const Duration(milliseconds: 500));
      expect(ended, OrvainTourEndReason.skip);
    });
  });

  group('OrvainCommandMenusSuggestedBlock', () {
    testWidgets('filters, moves and runs', (tester) async {
      await setWidth(tester, 1024);
      String? ran;
      await tester.pumpWidget(app(OrvainCommandMenusSuggestedBlock(
        onRun: (k) => ran = k,
      )));
      await tester.pump();
      expect(find.text('Q3 product budget'), findsOneWidget);
      expect(find.text('People'), findsOneWidget);
      await tester.enterText(find.byType(EditableText), 'ava');
      await tester.pump();
      expect(find.text('Team calendar'), findsNothing);
      expect(find.text('Ethan Cole'), findsNothing);
      expect(find.text('Ava Martinez', findRichText: true), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pump(const Duration(milliseconds: 400));
      expect(ran, 'p2');
      expect(find.text('Opened your chat with Ava'), findsOneWidget);
      expect(find.byType(EditableText), findsNothing);
      await tester.tap(find.text('Search or jump to'));
      await tester.pump();
      expect(find.byType(EditableText), findsOneWidget);
      await tester.enterText(find.byType(EditableText), 'zzz');
      await tester.pump();
      expect(find.text('No results for “zzz”'), findsOneWidget);
    });

    testWidgets('a phone-width block starts closed', (tester) async {
      await setWidth(tester, 360);
      await tester.pumpWidget(app(const OrvainCommandMenusSuggestedBlock()));
      expect(find.byType(EditableText), findsNothing);
      await tester.tap(find.bySemanticsLabel('Search or jump to'));
      await tester.pump();
      expect(find.text('Q3 product budget'), findsOneWidget);
    });
  });

  group('OrvainMarketingNavbarBlock', () {
    testWidgets('menus open one panel and sign in works', (tester) async {
      await setWidth(tester, 1024);
      String? went;
      bool? signed;
      await tester.pumpWidget(app(OrvainMarketingNavbarBlock(
        onNavigate: (l) => went = l,
        onSignedInChange: (v) => signed = v,
      )));
      expect(find.text('Blocks'), findsNothing);
      await tester.tap(find.text('Products'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Blocks'), findsOneWidget);
      await tester.tap(find.text('Pricing'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Blocks'), findsNothing);
      expect(find.text('Pro'), findsOneWidget);
      await tester.tap(find.text('Pro'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(went, 'Pro');
      expect(find.text('Pro'), findsNothing);
      await tester.tap(find.text('Sign up'));
      await tester.pump();
      expect(signed, isTrue);
      expect(find.text('Ethan'), findsOneWidget);
    });

    testWidgets('phones fold the links into a sheet', (tester) async {
      await setWidth(tester, 360);
      String? went;
      bool? signed;
      await tester.pumpWidget(app(OrvainMarketingNavbarBlock(
        onNavigate: (l) => went = l,
        onSignedInChange: (v) => signed = v,
      )));
      expect(find.text('Products'), findsNothing);
      await tester.tap(find.bySemanticsLabel('Open menu'));
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
      expect(find.text('Products'), findsOneWidget);
      expect(find.text('Blocks'), findsOneWidget);
      await tester.tap(find.text('Blocks'));
      await tester.pumpAndSettle();
      expect(went, 'Blocks');
      await tester.tap(find.bySemanticsLabel('Open menu'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Sign up'));
      await tester.pumpAndSettle();
      expect(signed, isTrue);
    });
  });
}
