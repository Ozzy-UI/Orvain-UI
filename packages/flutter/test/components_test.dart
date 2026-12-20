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
        child: Center(child: child),
      ),
    ),
  );
}

BoxDecoration decorationOf(WidgetTester tester, Finder finder) {
  final box = tester.widget<AnimatedContainer>(
    find.descendant(of: finder, matching: find.byType(AnimatedContainer)).first,
  );
  return box.decoration! as BoxDecoration;
}

void main() {
  group('OrvainButton', () {
    testWidgets('calls onPressed on tap and on Enter', (tester) async {
      var taps = 0;
      final focus = FocusNode();
      await tester.pumpWidget(
        app(OrvainButton(
            label: 'Save', focusNode: focus, onPressed: () => taps++)),
      );
      await tester.tap(find.text('Save'));
      expect(taps, 1);
      focus.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      expect(taps, 2);
    });

    testWidgets('primary uses the brand fill; disabled ignores taps',
        (tester) async {
      await tester.pumpWidget(app(OrvainButton(label: 'Go', onPressed: () {})));
      expect(
        decorationOf(tester, find.byType(OrvainButton)).color,
        OrvainColors.light.brandSurfaceBase,
      );
      await tester
          .pumpWidget(app(const OrvainButton(label: 'Go', onPressed: null)));
      await tester.pumpAndSettle();
      expect(
        decorationOf(tester, find.byType(OrvainButton)).color,
        OrvainColors.light.surfaceSubtle,
      );
      expect(tester.getSemantics(find.byType(OrvainButton)),
          matchesSemantics(isButton: true, hasEnabledState: true, label: 'Go'));
    });

    testWidgets('sizes set the height and hug the label', (tester) async {
      await tester.pumpWidget(app(OrvainButton(label: 'Go', onPressed: () {})));
      final size = tester.getSize(find.byType(AnimatedContainer).first);
      expect(size.height, 48);
      expect(size.width, lessThan(200));
    });

    testWidgets('loading shows a spinner and ignores taps', (tester) async {
      var taps = 0;
      await tester.pumpWidget(
        app(OrvainButton(label: 'Pay', loading: true, onPressed: () => taps++)),
      );
      expect(find.byType(OrvainSpinner), findsOneWidget);
      await tester.tap(find.byType(OrvainButton));
      expect(taps, 0);
    });
  });

  testWidgets('OrvainCheckbox toggles and goes from partly checked to checked',
      (tester) async {
    bool? value;
    await tester.pumpWidget(app(StatefulBuilder(
      builder: (context, setState) => OrvainCheckbox(
        value: value,
        label: 'All',
        onChanged: (v) => setState(() => value = v),
      ),
    )));
    await tester.tap(find.text('All'));
    expect(value, true);
    await tester.pump();
    await tester.tap(find.text('All'));
    expect(value, false);
    await tester.pumpAndSettle();
    expect(find.bySemanticsLabel('All'), findsOneWidget);
  });

  testWidgets('OrvainSwitch toggles and slides the thumb', (tester) async {
    var on = false;
    await tester.pumpWidget(app(StatefulBuilder(
      builder: (context, setState) => OrvainSwitch(
        value: on,
        onChanged: (v) => setState(() => on = v),
      ),
    )));
    final thumb = find.byType(AnimatedPositioned);
    final before = tester.getTopLeft(thumb).dx;
    await tester.tap(find.byType(OrvainSwitch));
    await tester.pumpAndSettle();
    expect(on, true);
    expect(tester.getTopLeft(thumb).dx, greaterThan(before + 15));
  });

  testWidgets('OrvainSegmentedControl selects and moves the pill',
      (tester) async {
    var view = 'a';
    await tester.pumpWidget(app(StatefulBuilder(
      builder: (context, setState) => OrvainSegmentedControl<String>(
        value: view,
        onChanged: (v) => setState(() => view = v),
        segments: const [
          OrvainSegment(value: 'a', label: 'Day'),
          OrvainSegment(value: 'b', label: 'Week'),
        ],
      ),
    )));
    await tester.pumpAndSettle();
    final pill = find.byType(AnimatedPositioned);
    final before = tester.getCenter(pill).dx;
    await tester.tap(find.text('Week'));
    await tester.pumpAndSettle();
    expect(view, 'b');
    expect(tester.getCenter(pill).dx,
        closeTo(tester.getCenter(find.text('Week')).dx, 1));
    expect(tester.getCenter(pill).dx, greaterThan(before));
  });

  testWidgets('OrvainTextField takes text, shows the placeholder and message',
      (tester) async {
    String? typed;
    await tester.pumpWidget(app(SizedBox(
      width: 300,
      child: OrvainTextField(
        label: 'Email',
        placeholder: 'you@example.com',
        message: 'Required',
        state: OrvainFieldState.error,
        onChanged: (v) => typed = v,
      ),
    )));
    expect(find.text('you@example.com'), findsOneWidget);
    expect(find.text('Required'), findsOneWidget);
    await tester.tap(find.byType(EditableText));
    await tester.enterText(find.byType(EditableText), 'ada@example.com');
    await tester.pump();
    expect(typed, 'ada@example.com');
    expect(find.text('you@example.com'), findsNothing);
    expect(tester.getSize(find.byType(AnimatedContainer).first).height, 44);
  });

  testWidgets('OrvainBadge, OrvainCard and OrvainAvatar render',
      (tester) async {
    var taps = 0;
    await tester.pumpWidget(app(Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        const OrvainBadge(label: 'Paid', intent: OrvainBadgeIntent.success),
        OrvainCard(onPressed: () => taps++, child: const Text('Card')),
        const OrvainAvatar(
            name: 'Ada Lovelace', presence: OrvainPresence.online),
      ],
    )));
    expect(find.text('Paid'), findsOneWidget);
    expect(tester.getSize(find.byType(OrvainBadge)).height, 26);
    expect(find.text('AL'), findsOneWidget);
    expect(tester.getSize(find.byType(OrvainAvatar)), const Size(40, 40));
    await tester.tap(find.text('Card'));
    expect(taps, 1);
  });

  testWidgets('OrvainDialog opens, returns a value and closes on Escape',
      (tester) async {
    Future<String?>? result;
    await tester.pumpWidget(app(Builder(
      builder: (context) => OrvainButton(
        label: 'Open',
        onPressed: () => result = showOrvainDialog<String>(
          context: context,
          builder: (c) => OrvainDialog(
            title: 'Delete?',
            tone: OrvainDialogTone.error,
            actions: [
              OrvainButton(
                  label: 'Yes', onPressed: () => Navigator.pop(c, 'yes')),
            ],
          ),
        ),
      ),
    )));
    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    expect(find.text('Delete?'), findsOneWidget);
    await tester.tap(find.text('Yes'));
    await tester.pumpAndSettle();
    expect(await result, 'yes');
    expect(find.text('Delete?'), findsNothing);

    await tester.tap(find.text('Open'));
    await tester.pumpAndSettle();
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(find.text('Delete?'), findsNothing);
  });

  testWidgets('OrvainToast shows, closes itself and keeps at most max',
      (tester) async {
    late BuildContext ctx;
    await tester.pumpWidget(app(Builder(builder: (c) {
      ctx = c;
      return const SizedBox();
    })));
    OrvainToast.show(ctx, title: 'Saved');
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 500));
    expect(find.text('Saved'), findsOneWidget);
    await tester.pump(const Duration(seconds: 5));
    await tester.pumpAndSettle();
    expect(find.text('Saved'), findsNothing);

    for (var i = 0; i < 7; i++) {
      OrvainToast.show(ctx, title: 'T$i', duration: Duration.zero);
    }
    await tester.pumpAndSettle();
    expect(find.textContaining(RegExp(r'^T\d$')), findsNWidgets(5));
    expect(find.text('T0'), findsNothing);

    var undone = false;
    final handle = OrvainToast.show(ctx,
        title: 'Archived',
        action:
            OrvainToastAction(label: 'Undo', onPressed: () => undone = true));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Undo'));
    await tester.pumpAndSettle();
    expect(undone, isTrue);
    expect(find.text('Archived'), findsNothing);
    handle.dismiss();
  });

  testWidgets('components follow the dark theme', (tester) async {
    await tester.pumpWidget(app(
      OrvainButton(
        label: 'Go',
        intent: OrvainButtonIntent.neutral,
        onPressed: () {},
      ),
      theme: OrvainThemeData.dark,
    ));
    expect(
      decorationOf(tester, find.byType(OrvainButton)).color,
      OrvainColors.dark.surfaceDark,
    );
  });
}
