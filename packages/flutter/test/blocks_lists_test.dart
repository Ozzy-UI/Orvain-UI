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
          padding: const EdgeInsets.all(12),
          child: child,
        ),
      ),
    ),
  );
}

Future<void> pumpAt(WidgetTester tester, double width, Widget child,
    {OrvainThemeData theme = OrvainThemeData.light}) async {
  tester.view.physicalSize = Size(width, 900);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(app(child, theme: theme));
  await tester.pumpAndSettle();
}

final blocks = <String, Widget Function()>{
  'AccordionItemsBlock': () => const OrvainAccordionItemsBlock(),
  'WorkspaceSettingsBlock': () => const OrvainWorkspaceSettingsBlock(),
  'GettingStartedBlock': () => const OrvainGettingStartedBlock(),
  'TabbedInboxBlock': () => OrvainTabbedInboxBlock(),
  'EventRowsBlock': () => OrvainEventRowsBlock(),
  'TaskBoardBlock': () => const OrvainTaskBoardBlock(),
  'ModelPickerBlock': () => const OrvainModelPickerBlock(),
};

void main() {
  group('lists blocks lay out', () {
    for (final entry in blocks.entries) {
      for (final width in [360.0, 1024.0]) {
        testWidgets('${entry.key} at $width (light and dark)', (tester) async {
          await pumpAt(tester, width, entry.value());
          expect(tester.takeException(), isNull);
          await pumpAt(tester, width, entry.value(),
              theme: OrvainThemeData.dark);
          expect(tester.takeException(), isNull);
        });
      }
    }
  });

  group('OrvainAccordionItemsBlock', () {
    testWidgets('opens and closes items and reports the open ids',
        (tester) async {
      List<String>? open;
      await pumpAt(
          tester, 600, OrvainAccordionItemsBlock(onChanged: (v) => open = v));
      expect(find.textContaining('Open Members'), findsOneWidget);
      await tester.tap(find.text('Can I change a role later?'));
      await tester.pumpAndSettle();
      expect(open, ['invite', 'roles']);
      expect(find.textContaining('Roles are editable'), findsOneWidget);
      await tester.tap(find.text('How do I invite a teammate?'));
      await tester.pumpAndSettle();
      expect(open, ['roles']);
      expect(find.textContaining('Open Members'), findsNothing);
    });

    testWidgets('single mode closes the others; disabled stays shut',
        (tester) async {
      await pumpAt(
          tester, 600, const OrvainAccordionItemsBlock(multiple: false));
      await tester.tap(find.text('Can I change a role later?'));
      await tester.pumpAndSettle();
      expect(find.textContaining('Open Members'), findsNothing);
      await tester.tap(find.text('Can invites be sent from SSO?'));
      await tester.pumpAndSettle();
      expect(find.textContaining('Directory sync'), findsNothing);
    });
  });

  group('OrvainWorkspaceSettingsBlock', () {
    testWidgets('link, switch and danger rows', (tester) async {
      String? opened;
      final toggles = <bool>[];
      String? deleted;
      await pumpAt(
        tester,
        500,
        OrvainWorkspaceSettingsBlock(
          onOpen: (id) => opened = id,
          onSwitchChange: (id, v) => toggles.add(v),
          onDelete: (id) => deleted = id,
        ),
      );
      await tester.tap(find.text('Profile'));
      expect(opened, 'profile');
      await tester.tap(find.text('Notifications'));
      await tester.pumpAndSettle();
      expect(toggles, [false]);
      expect(find.text('Paused, except security alerts'), findsOneWidget);
      await tester.tap(find.text('Delete workspace'));
      await tester.pumpAndSettle();
      expect(find.textContaining('This removes 4 projects'), findsOneWidget);
      await tester.tap(find.text('Delete workspace').last);
      // the toast's countdown is an animation: pump, don't settle
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 500));
      expect(deleted, 'delete');
      expect(find.text('Scheduled for deletion in 30 days'), findsOneWidget);
      expect(find.text('Workspace scheduled for deletion'), findsOneWidget);
      await tester.pump(const Duration(seconds: 1));
      await tester.tap(find.text('Undo'));
      await tester.pumpAndSettle();
      expect(find.text('Permanently remove all data'), findsOneWidget);
      await tester.pump(const Duration(seconds: 10));
      await tester.pumpAndSettle();
    });
  });

  group('OrvainGettingStartedBlock', () {
    testWidgets('marking a step done opens the next one', (tester) async {
      final changes = <String>[];
      String? action;
      await pumpAt(
        tester,
        420,
        OrvainGettingStartedBlock(
          onDoneChange: (id, d) => changes.add('$id:$d'),
          onStepAction: (id) => action = id,
        ),
      );
      expect(find.text('25%'), findsOneWidget);
      await tester.tap(find.text('Invite people'));
      expect(action, 'team');
      await tester.tap(find.text('Mark as done'));
      await tester.pumpAndSettle();
      expect(changes, ['team:true']);
      expect(find.text('50%'), findsOneWidget);
      expect(find.text('Connect Slack').evaluate().length, 2);
    });
  });

  group('OrvainModelPickerBlock', () {
    testWidgets('ticking clears Auto; clearing the last falls back',
        (tester) async {
      final seen = <List<String>>[];
      await pumpAt(
          tester, 500, OrvainModelPickerBlock(onSelectedChange: seen.add));
      await tester.tap(find.text('GPT-5.3'));
      await tester.pumpAndSettle();
      expect(seen.last, ['gpt']);
      await tester.tap(find.text('Opus 4.8'));
      await tester.pumpAndSettle();
      expect(seen.last, ['gpt', 'opus']);
      expect(find.text('GPT-5.3 and Opus 4.8'), findsOneWidget);
      await tester.tap(find.text('GPT-5.3').last);
      await tester.tap(find.text('Opus 4.8').last);
      await tester.pumpAndSettle();
      expect(seen.last, ['auto']);
      await tester.tap(find.text('Done'));
      await tester.pumpAndSettle();
      expect(find.text('Use multiple models'), findsNothing);
      await tester.tap(find.text('Auto'));
      await tester.pumpAndSettle();
      expect(find.text('Use multiple models'), findsOneWidget);
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    });
  });

  group('OrvainEventRowsBlock', () {
    testWidgets('tapping reads a row; mark all read clears the count',
        (tester) async {
      final reads = <String>[];
      var all = 0;
      await pumpAt(
        tester,
        700,
        OrvainEventRowsBlock(
          onReadChange: (id, read) => reads.add('$id:$read'),
          onMarkAllRead: () => all++,
        ),
      );
      expect(find.text('2 new'), findsOneWidget);
      await tester.tap(find.textContaining('9 people'));
      await tester.pumpAndSettle();
      expect(reads, isEmpty); // e3 was already read
      await tester.tap(find.textContaining('Was “Command'));
      await tester.pumpAndSettle();
      expect(reads, ['e1:true']);
      expect(find.text('1 new'), findsOneWidget);
      await tester.tap(find.text('Mark all read'));
      await tester.pumpAndSettle();
      expect(all, 1);
      expect(find.text('1 new'), findsNothing);
    });

    testWidgets('loading, empty and error looks', (tester) async {
      var retried = false;
      await pumpAt(tester, 360,
          OrvainEventRowsBlock(days: const [], state: OrvainFeedState.empty));
      expect(find.text('Nothing here yet'), findsOneWidget);
      await pumpAt(
          tester,
          360,
          OrvainEventRowsBlock(
              days: const [],
              state: OrvainFeedState.error,
              onRetry: () => retried = true));
      await tester.tap(find.text('Try again'));
      expect(retried, isTrue);
      await pumpAt(tester, 360,
          OrvainEventRowsBlock(days: const [], state: OrvainFeedState.loading));
      expect(find.bySemanticsLabel('Loading'), findsOneWidget);
    });
  });

  group('OrvainTabbedInboxBlock', () {
    testWidgets('tabs filter, follow toggles, archive offers undo',
        (tester) async {
      final archived = <String>[];
      final follows = <bool>[];
      await pumpAt(
        tester,
        700,
        OrvainTabbedInboxBlock(
          onArchive: (id, a) => archived.add('$id:$a'),
          onFollow: (id, f) => follows.add(f),
        ),
      );
      expect(find.text('3 new'), findsOneWidget);
      await tester.tap(find.text('Mentions 1'));
      await tester.pumpAndSettle();
      expect(find.textContaining('started following'), findsNothing);
      expect(find.textContaining('agreed, let'), findsOneWidget);
      await tester.tap(find.text('Following 1'));
      await tester.pumpAndSettle();
      await tester.tap(find.text('Follow back'));
      await tester.pumpAndSettle();
      expect(follows, [true]);
      expect(find.text('Following'), findsOneWidget);
      await tester.tap(find.textContaining('started following'));
      await tester.pumpAndSettle();
      expect(find.text('Following 0'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Archive'));
      await tester.pump();
      await tester.pump(const Duration(seconds: 1));
      expect(archived, ['fol:true']);
      expect(find.textContaining('started following'), findsNothing);
      tester
          .widget<OrvainButton>(find.widgetWithText(OrvainButton, 'Undo'))
          .onPressed!();
      await tester.pumpAndSettle();
      expect(archived, ['fol:true', 'fol:false']);
      expect(find.textContaining('started following'), findsOneWidget);
    });
  });

  group('OrvainTaskBoardBlock', () {
    testWidgets('Shift+arrows move a focused card and report the order',
        (tester) async {
      final moves = <OrvainTaskMove>[];
      await pumpAt(tester, 1024, OrvainTaskBoardBlock(onMove: moves.add));
      await tester.tap(find.text('Retire the old empty states'));
      await tester.pump();
      // focus the card through the keyboard path
      final focus =
          Focus.of(tester.element(find.text('Retire the old empty states')));
      focus.requestFocus();
      await tester.pump();
      await tester.sendKeyDownEvent(LogicalKeyboardKey.shiftLeft);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      await tester.sendKeyUpEvent(LogicalKeyboardKey.shiftLeft);
      await tester.pumpAndSettle();
      expect(moves, hasLength(1));
      expect(moves.single.from, 'todo');
      expect(moves.single.to, 'doing');
      expect(moves.single.order['doing'], contains('t158'));
      expect(find.text('4/3'), findsOneWidget); // over the limit
    });

    testWidgets('filters keep matching cards; drafts add tasks',
        (tester) async {
      OrvainTaskFilters? filters;
      OrvainTask? added;
      await pumpAt(
        tester,
        1024,
        OrvainTaskBoardBlock(
          onFilterChange: (f) => filters = f,
          onAdd: (t) => added = t,
        ),
      );
      await tester.tap(find.text('Tag'));
      await tester.pumpAndSettle();
      await tester.tap(find.widgetWithText(OrvainSelectOption, 'Design'));
      await tester.pumpAndSettle();
      expect(filters!.tags, {'Design'});
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(find.text('Fix date parsing in Safari 17'), findsNothing);
      expect(find.text('Dark mode for charts'), findsOneWidget);

      await tester.tap(find.text('Add task').first);
      await tester.pumpAndSettle();
      await tester.enterText(
          find.byType(EditableText), 'Write the release notes');
      await tester.tap(find.text('Add'));
      await tester.pumpAndSettle();
      expect(added!.title, 'Write the release notes');
      expect(added!.column, 'todo');
      expect(added!.number, 164);
    });

    testWidgets('columns scroll sideways on a phone', (tester) async {
      await pumpAt(tester, 360, OrvainTaskBoardBlock());
      expect(
          find.descendant(
              of: find.byType(OrvainTaskBoardBlock),
              matching: find.byWidgetPredicate((w) =>
                  w is SingleChildScrollView &&
                  w.scrollDirection == Axis.horizontal)),
          findsNWidgets(2)); // the filter bar and the columns
    });
  });
}
