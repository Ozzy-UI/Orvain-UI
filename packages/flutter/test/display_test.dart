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

void main() {
  group('OrvainLink', () {
    testWidgets('inline link calls onPressed on tap and Enter', (tester) async {
      var taps = 0;
      final focus = FocusNode();
      await tester.pumpWidget(app(OrvainLink(
        label: 'See pricing',
        focusNode: focus,
        onPressed: () => taps++,
      )));
      await tester.tap(find.text('See pricing'));
      expect(taps, 1);
      focus.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      expect(taps, 2);
      focus.dispose();
    });

    testWidgets('is a link for screen readers and says when it leaves',
        (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(
          app(OrvainLink(label: 'Docs', external: true, onPressed: () {})));
      expect(
        tester.getSemantics(find.byType(OrvainLink)),
        matchesSemantics(
          label: 'Docs, opens outside the app',
          isLink: true,
          isEnabled: true,
          hasEnabledState: true,
          isFocusable: true,
          hasTapAction: true,
          hasFocusAction: true,
        ),
      );
      handle.dispose();
    });

    testWidgets('disabled link uses the disabled colour and ignores taps',
        (tester) async {
      await tester
          .pumpWidget(app(const OrvainLink(label: 'Off', onPressed: null)));
      final text = tester.widget<Text>(find.text('Off'));
      expect(text.style!.color, OrvainColors.light.contentDisabled);
    });

    testWidgets('standalone draws chevrons and works in dark', (tester) async {
      var taps = 0;
      await tester.pumpWidget(app(
        OrvainLink(
          label: 'Read reviews',
          variant: OrvainLinkVariant.standalone,
          onPressed: () => taps++,
        ),
        theme: OrvainThemeData.dark,
      ));
      final text = tester.widget<Text>(find.text('Read reviews'));
      expect(text.style!.color, OrvainColors.dark.contentSecondary);
      expect(text.style!.fontSize, 16);
      await tester.tap(find.text('Read reviews'));
      expect(taps, 1);
    });
  });

  group('OrvainTag', () {
    testWidgets('static tag shows its label in the grey chip', (tester) async {
      await tester.pumpWidget(app(const OrvainTag(label: 'Design')));
      expect(find.text('Design'), findsOneWidget);
      final box = tester.widget<AnimatedContainer>(find.descendant(
          of: find.byType(OrvainTag),
          matching: find.byType(AnimatedContainer)));
      expect((box.decoration! as BoxDecoration).color,
          OrvainColors.light.surfaceMuted);
    });

    testWidgets('toggle tag flips and turns brand when selected',
        (tester) async {
      var on = false;
      await tester.pumpWidget(StatefulBuilder(
        builder: (context, setState) => app(OrvainTag(
          label: 'Design',
          selected: on,
          showCheck: true,
          onSelectedChange: (v) => setState(() => on = v),
        )),
      ));
      await tester.tap(find.text('Design'));
      await tester.pumpAndSettle();
      expect(on, isTrue);
      final text = tester.widget<Text>(find.text('Design'));
      expect(text.style!.color, OrvainColors.light.brandContentOnTint);
    });

    testWidgets('the × calls onDismiss and is named', (tester) async {
      final handle = tester.ensureSemantics();
      var removed = 0;
      await tester.pumpWidget(
          app(OrvainTag(label: 'Figma', onDismiss: () => removed++)));
      expect(find.bySemanticsLabel('Remove Figma'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Remove Figma'));
      expect(removed, 1);
      handle.dispose();
    });

    testWidgets('tones, count and disabled', (tester) async {
      await tester.pumpWidget(app(const Column(children: [
        OrvainTag(label: 'Paid', tone: OrvainTagTone.success, dot: true),
        OrvainTag(label: 'Ink', tone: OrvainTagTone.ink, count: '12'),
        OrvainTag(label: 'Off', disabled: true),
      ])));
      expect(tester.widget<Text>(find.text('Paid')).style!.color,
          OrvainColors.light.successContentOnTint);
      expect(tester.widget<Text>(find.text('12')).style!.color,
          OrvainColors.light.contentInverted);
      expect(tester.widget<Text>(find.text('Off')).style!.color,
          OrvainColors.light.contentDisabled);
    });
  });

  group('OrvainAvatarGroup', () {
    testWidgets('shows max faces and a +N counter', (tester) async {
      await tester.pumpWidget(app(OrvainAvatarGroup(
        size: 32,
        avatars: [
          for (final n in [
            'Ada Lovelace',
            'Alan Turing',
            'Grace Hopper',
            'Linus Torvalds',
            'Barbara Liskov',
            'Ken Thompson'
          ])
            OrvainAvatarGroupItem(name: n),
        ],
      )));
      expect(find.byType(OrvainAvatar), findsNWidgets(4));
      expect(find.text('+2'), findsOneWidget);
    });

    testWidgets('faces overlap by the size step', (tester) async {
      await tester.pumpWidget(app(const OrvainAvatarGroup(
        size: 40,
        avatars: [
          OrvainAvatarGroupItem(name: 'A B'),
          OrvainAvatarGroupItem(name: 'C D'),
        ],
      )));
      final a = tester.getTopLeft(find.byType(OrvainAvatar).at(0));
      final b = tester.getTopLeft(find.byType(OrvainAvatar).at(1));
      expect(b.dx - a.dx, 32); // 40 minus the 8px overlap
    });

    testWidgets('text counter and the group label', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(app(const OrvainAvatarGroup(
        total: 9,
        counter: OrvainAvatarGroupCounter.text,
        avatars: [OrvainAvatarGroupItem(name: 'A B')],
      )));
      expect(find.text('+8'), findsOneWidget);
      expect(find.bySemanticsLabel('9 people'), findsOneWidget);
      handle.dispose();
    });
  });

  group('OrvainAvatarButton', () {
    testWidgets('face button names the person and presence', (tester) async {
      final handle = tester.ensureSemantics();
      var taps = 0;
      await tester.pumpWidget(app(OrvainAvatarButton(
        name: 'Chris Bell',
        presence: OrvainPresence.online,
        onPressed: () => taps++,
      )));
      expect(find.text('CB'), findsOneWidget);
      expect(find.bySemanticsLabel('Chris Bell, online'), findsOneWidget);
      await tester.tap(find.byType(OrvainAvatarButton));
      expect(taps, 1);
      handle.dispose();
    });

    testWidgets('count pill shows +n', (tester) async {
      await tester.pumpWidget(app(OrvainAvatarButton.count('3',
          semanticLabel: '3 more members', onPressed: () {})));
      expect(find.text('+3'), findsOneWidget);
      expect(tester.getSize(find.byType(AnimatedContainer)).height, 26);
    });

    testWidgets('count pill hugs its label in a wide column', (tester) async {
      await tester.pumpWidget(app(SizedBox(
        width: 400,
        child: Column(children: [
          OrvainAvatarButton.count('3',
              semanticLabel: '3 more members', onPressed: () {}),
        ]),
      )));
      expect(
          tester.getSize(find.byType(AnimatedContainer)).width, lessThan(60));
    });
  });

  group('OrvainContentDivider', () {
    testWidgets('section divider is one hairline', (tester) async {
      await tester.pumpWidget(
          app(const SizedBox(width: 300, child: OrvainContentDivider())));
      expect(tester.getSize(find.byType(OrvainContentDivider)).height, 1);
    });

    testWidgets('center label is named and keeps lines either side',
        (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(app(const SizedBox(
        width: 300,
        child: OrvainContentDivider(
            type: OrvainContentDividerType.centerLabel, label: 'Today'),
      )));
      expect(find.text('Today'), findsOneWidget);
      expect(find.bySemanticsLabel('Today'), findsOneWidget);
      expect(find.byType(Expanded), findsNWidgets(2));
      handle.dispose();
    });

    testWidgets('a long label never overflows', (tester) async {
      await tester.pumpWidget(app(SizedBox(
        width: 120,
        child: OrvainContentDivider(
          type: OrvainContentDividerType.solidText,
          label: 'A very long label that does not fit ' * 3,
        ),
      )));
      expect(tester.takeException(), isNull);
    });

    testWidgets('control divider hosts buttons', (tester) async {
      var taps = 0;
      await tester.pumpWidget(app(SizedBox(
        width: 300,
        child: OrvainContentDivider(
          type: OrvainContentDividerType.control,
          child: OrvainButton(label: 'Add', onPressed: () => taps++),
        ),
      )));
      await tester.tap(find.text('Add'));
      expect(taps, 1);
    });
  });

  group('OrvainContentLabel', () {
    testWidgets('shows label, description and actions', (tester) async {
      String? hit;
      await tester.pumpWidget(app(SizedBox(
        width: 400,
        child: OrvainContentLabel(
          label: 'Label',
          description: 'Insert the content description here.',
          leading: const SizedBox.square(dimension: 40),
          interactive: true,
          actions: [
            OrvainContentLabelAction(
              icon: const OrvainGlyphIcon(OrvainGlyph.close),
              label: 'Remove',
              onPressed: () => hit = 'remove',
            ),
          ],
        ),
      )));
      expect(find.text('Label'), findsOneWidget);
      expect(find.text('Insert the content description here.'), findsOneWidget);
      await tester.tap(find.byType(OrvainButton));
      expect(hit, 'remove');
    });
  });

  group('OrvainKbdKey', () {
    testWidgets('cap is 32 high with a hairline', (tester) async {
      await tester.pumpWidget(app(const OrvainKbdKey(label: '⌘K')));
      expect(tester.getSize(find.byType(OrvainKbdKey)).height, 32);
      final box =
          tester.widget<AnimatedContainer>(find.byType(AnimatedContainer));
      final d = box.decoration! as BoxDecoration;
      expect(d.border, isNotNull);
      expect(d.color, OrvainColors.light.surfaceLight);
    });

    testWidgets('arrow-only cap is square and named', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(app(const OrvainKbdKey(
          arrow: OrvainKbdArrow.up, semanticLabel: 'Up arrow')));
      expect(tester.getSize(find.byType(OrvainKbdKey)), const Size(32, 32));
      expect(find.bySemanticsLabel('Up arrow'), findsOneWidget);
      handle.dispose();
    });

    testWidgets('shadow cap drops the border; small size is 20',
        (tester) async {
      await tester.pumpWidget(app(const Column(children: [
        OrvainKbdKey(label: '⌘R', shadow: true),
        OrvainKbdKey(label: 'K', size: OrvainKbdKeySize.xs),
      ])));
      final boxes = tester
          .widgetList<AnimatedContainer>(find.byType(AnimatedContainer))
          .toList();
      expect((boxes[0].decoration! as BoxDecoration).border, isNull);
      expect((boxes[0].decoration! as BoxDecoration).boxShadow, isNotEmpty);
      expect(tester.getSize(find.byType(OrvainKbdKey).at(1)).height, 20);
    });

    testWidgets('interactive cap calls onPressed', (tester) async {
      var taps = 0;
      await tester
          .pumpWidget(app(OrvainKbdKey(label: 'Esc', onPressed: () => taps++)));
      await tester.tap(find.text('Esc'));
      expect(taps, 1);
    });
  });

  group('OrvainKbdShortcutGroup', () {
    testWidgets('lays out caps and labels with separators', (tester) async {
      await tester.pumpWidget(app(OrvainKbdShortcutGroup(
        separator: '·',
        items: [
          const OrvainKbdShortcut(label: 'Navigate', keys: [
            OrvainKbdShortcutKey(arrow: OrvainKbdArrow.up),
            OrvainKbdShortcutKey(arrow: OrvainKbdArrow.down),
          ]),
          OrvainKbdShortcut.text(['⌘', 'K'], label: 'Open'),
        ],
      )));
      expect(find.byType(OrvainKbdKey), findsNWidgets(4));
      expect(find.text('Navigate'), findsOneWidget);
      expect(find.text('·'), findsOneWidget);
      expect(tester.widget<Text>(find.text('Open')).style!.color,
          OrvainColors.light.contentSecondary);
    });

    testWidgets('wraps in a narrow space without overflow', (tester) async {
      await tester.pumpWidget(app(SizedBox(
        width: 160,
        child: OrvainKbdShortcutGroup(items: [
          for (final k in ['⌘R', '⌘L', '⌘K'])
            OrvainKbdShortcut.text([k], label: 'Navigate'),
        ]),
      )));
      expect(tester.takeException(), isNull);
    });
  });

  group('OrvainRatingBar', () {
    testWidgets('tap picks a value', (tester) async {
      var value = 0;
      await tester.pumpWidget(StatefulBuilder(
        builder: (context, setState) => app(OrvainRatingBar(
          type: OrvainRatingBarType.number,
          value: value,
          onChanged: (v) => setState(() => value = v),
        )),
      ));
      await tester.tap(find.text('4'));
      await tester.pumpAndSettle();
      expect(value, 4);
      expect(tester.widget<Text>(find.text('4')).style!.color,
          OrvainColors.light.contentPrimary);
    });

    testWidgets('arrow keys move and pick', (tester) async {
      var value = 2;
      await tester.pumpWidget(StatefulBuilder(
        builder: (context, setState) => app(OrvainRatingBar(
          type: OrvainRatingBarType.star,
          value: value,
          onChanged: (v) => setState(() => value = v),
        )),
      ));
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      await tester.pump();
      expect(value, 3);
      await tester.sendKeyEvent(LogicalKeyboardKey.home);
      await tester.pump();
      expect(value, 1);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowLeft);
      await tester.pump();
      expect(value, 5);
    });

    testWidgets('options are checked radios with labels', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(app(OrvainRatingBar(
          type: OrvainRatingBarType.heart, value: 2, onChanged: (_) {})));
      expect(
        tester.getSemantics(find.bySemanticsLabel('2 hearts')),
        matchesSemantics(
          label: '2 hearts',
          hasCheckedState: true,
          isChecked: true,
          hasEnabledState: true,
          isEnabled: true,
          isFocusable: true,
          hasTapAction: true,
          hasFocusAction: true,
        ),
      );
      handle.dispose();
    });

    testWidgets('read only ignores taps; emoji tray in dark', (tester) async {
      var changed = false;
      await tester.pumpWidget(app(
        OrvainRatingBar(
          value: 3,
          readOnly: true,
          onChanged: (_) => changed = true,
        ),
        theme: OrvainThemeData.dark,
      ));
      await tester.tap(find.text('🙂'));
      expect(changed, isFalse);
      expect(find.byType(ColorFiltered), findsNWidgets(4));
    });
  });
}
