import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orvain_ui/orvain_ui.dart';

Widget app(
  Widget child, {
  OrvainThemeData theme = OrvainThemeData.light,
  Alignment alignment = Alignment.center,
}) {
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
        child: Align(alignment: alignment, child: child),
      ),
    ),
  );
}

Future<TestGesture> hover(WidgetTester tester, Finder finder) async {
  final gesture = await tester.createGesture(kind: PointerDeviceKind.mouse);
  await gesture.addPointer(location: Offset.zero);
  addTearDown(gesture.removePointer);
  await gesture.moveTo(tester.getCenter(finder));
  await tester.pump();
  return gesture;
}

void main() {
  group('OrvainTooltip', () {
    testWidgets('shows on hover after the delay and hides on exit',
        (tester) async {
      await tester.pumpWidget(app(const OrvainTooltip(
        message: 'Copy link',
        child: SizedBox(width: 40, height: 40),
      )));
      expect(find.text('Copy link'), findsNothing);
      final gesture = await hover(tester, find.byType(SizedBox).last);
      await tester.pump(const Duration(milliseconds: 50));
      expect(find.text('Copy link'), findsNothing);
      await tester.pump(OrvainMotion.delayTooltip);
      await tester.pumpAndSettle();
      expect(find.text('Copy link'), findsOneWidget);
      await gesture.moveTo(const Offset(1, 1));
      await tester.pumpAndSettle();
      expect(find.text('Copy link'), findsNothing);
    });

    testWidgets('long-press shows it; Escape hides it', (tester) async {
      final focus = FocusNode();
      addTearDown(focus.dispose);
      await tester.pumpWidget(app(OrvainTooltip(
        message: 'Archive',
        touchDuration: const Duration(seconds: 10),
        child: Focus(
          focusNode: focus,
          child: const SizedBox(width: 40, height: 40),
        ),
      )));
      await tester.longPress(find.byType(SizedBox).last);
      await tester.pumpAndSettle();
      expect(find.text('Archive'), findsOneWidget);
      focus.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(find.text('Archive'), findsNothing);
      await tester.pump(const Duration(seconds: 11));
    });

    testWidgets('flips below a trigger at the top of the screen',
        (tester) async {
      await tester.pumpWidget(app(
        const OrvainTooltip(
          message: 'Settings',
          child: SizedBox(width: 40, height: 40),
        ),
        alignment: Alignment.topCenter,
      ));
      await hover(tester, find.byType(SizedBox).last);
      await tester.pump(OrvainMotion.delayTooltip);
      await tester.pumpAndSettle();
      final bubble = tester.getRect(find.byType(OrvainTooltipBubble));
      expect(bubble.top, greaterThanOrEqualTo(40));
      expect(
        tester
            .widget<OrvainTooltipBubble>(find.byType(OrvainTooltipBubble))
            .side,
        OrvainTooltipSide.bottom,
      );
    });

    testWidgets('the large bubble has a dismiss button', (tester) async {
      var dismissed = 0;
      await tester.pumpWidget(app(OrvainTooltipBubble(
        title: 'Insert tooltip',
        message: 'Description',
        onDismiss: () => dismissed++,
      )));
      expect(tester.getSize(find.byType(DecoratedBox).first).width, 268);
      await tester.tap(find.bySemanticsLabel('Dismiss'));
      expect(dismissed, 1);
    });

    testWidgets('sizes set the one-line height', (tester) async {
      await tester.pumpWidget(app(const OrvainTooltipBubble(
        message: 'Tip',
        tail: false,
      )));
      final small = tester.getSize(find.byType(OrvainTooltipBubble)).height;
      await tester.pumpWidget(app(const OrvainTooltipBubble(
        message: 'Tip',
        tail: false,
        size: OrvainTooltipSize.xs,
      )));
      final larger = tester.getSize(find.byType(OrvainTooltipBubble)).height;
      expect(larger, greaterThan(small));
    });
  });

  group('OrvainAlert', () {
    testWidgets('shows title and body; the × calls onDismiss', (tester) async {
      var dismissed = 0;
      await tester.pumpWidget(app(SizedBox(
        width: 500,
        child: OrvainAlert(
          title: 'Saved',
          body: 'All changes are stored.',
          onDismiss: () => dismissed++,
        ),
      )));
      expect(find.text('Saved'), findsOneWidget);
      expect(find.text('All changes are stored.'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Dismiss'));
      expect(dismissed, 1);
    });

    testWidgets('wash is soft grey; card is raised white', (tester) async {
      BoxDecoration deco() => tester
          .widget<AnimatedContainer>(find.byType(AnimatedContainer).first)
          .decoration! as BoxDecoration;
      await tester.pumpWidget(app(const SizedBox(
        width: 500,
        child: OrvainAlert(title: 'Heads up'),
      )));
      expect(deco().color, OrvainColors.light.surfaceSofter);
      expect(deco().boxShadow, isNull);
      await tester.pumpWidget(app(const SizedBox(
        width: 500,
        child: OrvainAlert(title: 'Heads up', look: OrvainAlertLook.card),
      )));
      await tester.pumpAndSettle();
      expect(deco().color, OrvainColors.light.surfaceDefault);
      expect(deco().boxShadow, isNotEmpty);
    });

    testWidgets('inline actions sit on the title line', (tester) async {
      await tester.pumpWidget(app(SizedBox(
        width: 600,
        child: OrvainAlert(
          title: 'Update ready',
          intent: OrvainAlertIntent.update,
          actionsPlacement: OrvainAlertActionsPlacement.inline,
          actions: [
            OrvainButton(
              label: 'Update',
              size: OrvainButtonSize.xs,
              onPressed: () {},
            ),
          ],
        ),
      )));
      final title = tester.getCenter(find.text('Update ready'));
      final action = tester.getCenter(find.text('Update'));
      expect((title.dy - action.dy).abs(), lessThan(4));
      expect(action.dx, greaterThan(title.dx));
    });
  });

  group('OrvainContextPopover', () {
    testWidgets('the anchor opens it, Escape dismisses it', (tester) async {
      var open = false;
      late StateSetter set;
      await tester.pumpWidget(app(StatefulBuilder(builder: (context, s) {
        set = s;
        return OrvainContextPopoverAnchor(
          open: open,
          onDismiss: () => set(() => open = false),
          popover: const OrvainContextPopover(description: 'Pin a project'),
          child: const SizedBox(width: 40, height: 40),
        );
      })));
      expect(find.text('Pin a project'), findsNothing);
      set(() => open = true);
      await tester.pumpAndSettle();
      expect(find.text('Pin a project'), findsOneWidget);
      final card = tester.getRect(find.byType(OrvainContextPopover));
      final anchor = tester.getRect(find.byType(SizedBox).first);
      expect(card.top, greaterThanOrEqualTo(anchor.bottom));
      expect(card.width, 320);
      await tester.sendKeyEvent(LogicalKeyboardKey.escape);
      await tester.pumpAndSettle();
      expect(open, isFalse);
      expect(find.text('Pin a project'), findsNothing);
    });

    testWidgets('a tap outside dismisses it', (tester) async {
      var dismissed = 0;
      await tester.pumpWidget(app(
        OrvainContextPopoverAnchor(
          open: true,
          onDismiss: () => dismissed++,
          popover: const OrvainContextPopover(description: 'Tip'),
          child: const SizedBox(width: 40, height: 40),
        ),
        alignment: Alignment.topLeft,
      ));
      await tester.pumpAndSettle();
      await tester.tapAt(const Offset(700, 500));
      expect(dismissed, 1);
    });

    testWidgets('footer buttons and close call back', (tester) async {
      var back = 0, next = 0, closed = 0;
      await tester.pumpWidget(app(OrvainContextPopover(
        title: 'Pin what matters',
        description: 'Pinned projects stay at the top.',
        step: '1 of 4',
        onBack: () => back++,
        onNext: () => next++,
        onClose: () => closed++,
      )));
      expect(find.text('1 of 4'), findsOneWidget);
      await tester.tap(find.text('Back'));
      await tester.tap(find.text('Next'));
      await tester.tap(find.bySemanticsLabel('Close'));
      expect([back, next, closed], [1, 1, 1]);
    });

    testWidgets('the stepper footer names the step', (tester) async {
      await tester.pumpWidget(app(OrvainContextPopover(
        description: 'Tip',
        footer: OrvainContextPopoverFooter.stepper,
        stepCount: 4,
        currentStep: 2,
        showBack: false,
        onNext: () {},
      )));
      expect(find.bySemanticsLabel('Step 2 of 4'), findsOneWidget);
      expect(find.text('Back'), findsNothing);
    });
  });

  group('OrvainTableSortHeader', () {
    testWidgets('a plain header is not a button', (tester) async {
      await tester.pumpWidget(app(const OrvainTableSortHeader(
        label: 'Company name',
        width: 200,
      )));
      expect(find.byType(OrvainInteractive), findsNothing);
      expect(tester.getSize(find.byType(OrvainTableSortHeader)).height, 40);
    });

    testWidgets('pressing calls onSort; descending turns the arrow',
        (tester) async {
      var sorts = 0;
      await tester.pumpWidget(app(OrvainTableSortHeader(
        label: 'Company name',
        width: 200,
        sort: OrvainSortDirection.descending,
        onSort: () => sorts++,
      )));
      await tester.tap(find.text('Company name'));
      expect(sorts, 1);
      expect(
          tester.widget<AnimatedRotation>(find.byType(AnimatedRotation)).turns,
          0.5);
      expect(
          tester.widget<AnimatedOpacity>(find.byType(AnimatedOpacity)).opacity,
          1);
    });

    testWidgets('an unsorted arrow is hidden until hover', (tester) async {
      FocusManager.instance.highlightStrategy =
          FocusHighlightStrategy.alwaysTraditional;
      addTearDown(() => FocusManager.instance.highlightStrategy =
          FocusHighlightStrategy.automatic);
      await tester.pumpWidget(app(OrvainTableSortHeader(
        label: 'Revenue',
        width: 200,
        sort: OrvainSortDirection.none,
        onSort: () {},
      )));
      double opacity() =>
          tester.widget<AnimatedOpacity>(find.byType(AnimatedOpacity)).opacity;
      expect(opacity(), 0);
      await hover(tester, find.text('Revenue'));
      expect(opacity(), 0.55);
    });
  });

  group('OrvainBreadcrumbs', () {
    const items = [
      OrvainBreadcrumb(label: 'Home', home: true),
      OrvainBreadcrumb(label: 'Workspace'),
      OrvainBreadcrumb(label: 'Projects'),
      OrvainBreadcrumb(label: 'Orvain'),
    ];

    testWidgets('ancestors navigate; the current page does not',
        (tester) async {
      final taps = <int>[];
      await tester.pumpWidget(app(OrvainBreadcrumbs(
        items: items,
        onNavigate: taps.add,
      )));
      await tester.tap(find.text('Workspace'));
      await tester.tap(find.text('Orvain'));
      expect(taps, [1]);
    });

    testWidgets('folds past maxItems and expands from "…"', (tester) async {
      await tester.pumpWidget(app(OrvainBreadcrumbs(
        items: items,
        maxItems: 3,
        onNavigate: (_) {},
      )));
      expect(find.text('Workspace'), findsNothing);
      expect(find.text('Projects'), findsNothing);
      await tester.tap(find.bySemanticsLabel('Show all breadcrumbs'));
      await tester.pump();
      expect(find.text('Workspace'), findsOneWidget);
      expect(find.text('Projects'), findsOneWidget);
    });

    testWidgets('every separator type paints', (tester) async {
      for (final type in OrvainBreadcrumbSeparator.values) {
        await tester.pumpWidget(app(OrvainBreadcrumbs(
          items: items,
          separator: type,
        )));
        expect(tester.takeException(), isNull);
      }
    });
  });

  group('OrvainHorizontalTabMenu', () {
    const items = [
      OrvainTabMenuItem(label: 'Overview'),
      OrvainTabMenuItem(label: 'Activity', count: 3),
      OrvainTabMenuItem(label: 'Settings', disabled: true),
      OrvainTabMenuItem(label: 'Members'),
    ];

    testWidgets('tap selects; disabled ignores taps', (tester) async {
      var value = 0;
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, set) => OrvainHorizontalTabMenu(
          items: items,
          value: value,
          onChanged: (i) => set(() => value = i),
        ),
      )));
      await tester.tap(find.text('Activity'));
      await tester.pumpAndSettle();
      expect(value, 1);
      expect(find.text('3'), findsOneWidget);
      await tester.tap(find.text('Settings'));
      expect(value, 1);
    });

    testWidgets('arrow keys move and skip disabled tabs', (tester) async {
      var value = 1;
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, set) => OrvainHorizontalTabMenu(
          items: items,
          value: value,
          appearance: OrvainHorizontalTabAppearance.underline,
          onChanged: (i) => set(() => value = i),
        ),
      )));
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      await tester.pumpAndSettle();
      expect(value, 3);
      await tester.sendKeyEvent(LogicalKeyboardKey.home);
      await tester.pumpAndSettle();
      expect(value, 0);
    });

    testWidgets('the indicator slides under the current tab', (tester) async {
      var value = 0;
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, set) => OrvainHorizontalTabMenu(
          items: items,
          value: value,
          appearance: OrvainHorizontalTabAppearance.pill,
          onChanged: (i) => set(() => value = i),
        ),
      )));
      await tester.pumpAndSettle();
      Rect pill() => tester.getRect(find.byType(AnimatedPositioned));
      final first = pill();
      expect(first.center.dx,
          closeTo(tester.getCenter(find.text('Overview')).dx, 1));
      await tester.tap(find.text('Members'));
      await tester.pumpAndSettle();
      expect(pill().center.dx,
          closeTo(tester.getCenter(find.text('Members')).dx, 1));
    });

    testWidgets('the line look is a 48px strip', (tester) async {
      await tester.pumpWidget(app(OrvainHorizontalTabMenu(
        items: items,
        value: 0,
        onChanged: (_) {},
      )));
      expect(tester.getSize(find.byType(OrvainHorizontalTabMenu)).height, 48);
    });
  });

  group('OrvainVerticalTabMenu', () {
    const items = [
      OrvainTabMenuItem(label: 'Overview'),
      OrvainTabMenuItem(label: 'Members', count: 12),
      OrvainTabMenuItem(label: 'Billing'),
    ];

    testWidgets('tap selects; header shows; card is 258 wide', (tester) async {
      var value = 0;
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, set) => OrvainVerticalTabMenu(
          label: 'Settings',
          items: items,
          value: value,
          onChanged: (i) => set(() => value = i),
        ),
      )));
      expect(find.text('Settings'), findsOneWidget);
      expect(tester.getSize(find.byType(OrvainVerticalTabMenu)).width, 258);
      await tester.tap(find.text('Billing'));
      await tester.pumpAndSettle();
      expect(value, 2);
    });

    testWidgets('up and down arrows move the selection', (tester) async {
      var value = 0;
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, set) => OrvainVerticalTabMenu(
          items: items,
          value: value,
          type: OrvainVerticalTabMenuType.list,
          onChanged: (i) => set(() => value = i),
        ),
      )));
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pumpAndSettle();
      expect(value, 1);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowUp);
      await tester.pumpAndSettle();
      expect(value, 2);
    });
  });

  group('OrvainStepIndicator', () {
    const steps = [
      OrvainStep(label: 'Account'),
      OrvainStep(label: 'Workspace', description: 'Name it'),
      OrvainStep(label: 'Invite'),
    ];

    testWidgets('bullets name their state', (tester) async {
      await tester.pumpWidget(app(const SizedBox(
        width: 500,
        child: OrvainStepIndicator(
          steps: steps,
          activeStep: 1,
          completedSteps: {0},
          errorSteps: {2},
        ),
      )));
      expect(find.bySemanticsLabel('Account, step 1 of 3, completed'),
          findsOneWidget);
      expect(find.bySemanticsLabel('Workspace, step 2 of 3, current'),
          findsOneWidget);
      expect(
          find.bySemanticsLabel('Invite, step 3 of 3, error'), findsOneWidget);
      expect(find.text('2'), findsOneWidget);
    });

    testWidgets('clickable bullets call onStepClick', (tester) async {
      final clicks = <int>[];
      await tester.pumpWidget(app(SizedBox(
        width: 500,
        child: OrvainStepIndicator(
          steps: steps,
          size: OrvainStepSize.sm,
          onStepClick: clicks.add,
        ),
      )));
      await tester.tap(find.byType(OrvainStepBullet).at(2));
      expect(clicks, [2]);
      expect(tester.getSize(find.byType(OrvainStepBullet).first),
          const Size(24, 24));
    });

    testWidgets('vertical lays the copy beside the bullet, in dark too',
        (tester) async {
      await tester.pumpWidget(app(
        const SizedBox(
          width: 300,
          child: OrvainStepIndicator(
            steps: steps,
            orientation: OrvainStepOrientation.vertical,
          ),
        ),
        theme: OrvainThemeData.dark,
      ));
      final bullet = tester.getRect(find.byType(OrvainStepBullet).first);
      final label = tester.getRect(find.text('Account'));
      expect(label.left, greaterThan(bullet.right));
      expect(tester.getRect(find.byType(OrvainStepBullet).at(1)).top,
          greaterThan(bullet.bottom));
    });
  });
}
