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
        child: Center(child: SizedBox(width: 400, child: child)),
      ),
    ),
  );
}

void main() {
  group('OrvainFieldLabel', () {
    testWidgets('shows the asterisk when required, else (Optional)',
        (tester) async {
      await tester.pumpWidget(app(const OrvainFieldLabel(
          label: 'Email', required: true, hint: 'We never share it.')));
      expect(find.text('*'), findsOneWidget);
      expect(find.textContaining('(Optional)'), findsNothing);
      expect(find.text('We never share it.'), findsOneWidget);

      await tester.pumpWidget(
          app(const OrvainFieldLabel(label: 'Email', optional: true)));
      expect(find.text('*'), findsNothing);
      expect(find.textContaining('(Optional)'), findsOneWidget);
    });
  });

  group('OrvainFieldHintText', () {
    testWidgets('shows hint and info', (tester) async {
      await tester.pumpWidget(
          app(const OrvainFieldHintText(hint: 'Helps you', info: 'Info Here')));
      expect(find.text('Helps you'), findsOneWidget);
      expect(find.text('Info Here'), findsOneWidget);
    });

    testWidgets('counter turns red past the limit', (tester) async {
      await tester
          .pumpWidget(app(const OrvainFieldHintText(count: 10, countMax: 20)));
      expect(find.text('10 / 20'), findsOneWidget);
      await tester
          .pumpWidget(app(const OrvainFieldHintText(count: 32, countMax: 20)));
      final text = tester.widget<Text>(find.text('12 over'));
      expect(
          text.style!.color, OrvainThemeData.light.colors.errorContentDefault);
    });
  });

  group('OrvainTextArea', () {
    testWidgets('types, counts and caps at maxLength', (tester) async {
      String? last;
      await tester.pumpWidget(app(OrvainTextArea(
        label: 'Feedback',
        placeholder: 'Placeholder text...',
        maxLength: 5,
        onChanged: (v) => last = v,
      )));
      expect(find.text('Placeholder text...'), findsOneWidget);
      expect(find.text('0 / 5'), findsOneWidget);
      await tester.enterText(find.byType(EditableText), 'hello world');
      await tester.pump();
      expect(last, 'hello');
      expect(find.text('5 / 5'), findsOneWidget);
      expect(find.text('Placeholder text...'), findsNothing);
    });

    testWidgets('grows with its text', (tester) async {
      final controller = TextEditingController();
      await tester.pumpWidget(
          app(OrvainTextArea(controller: controller, minRows: 2, maxRows: 6)));
      final short = tester.getSize(find.byType(EditableText)).height;
      controller.text = 'a\nb\nc\nd';
      await tester.pump();
      final tall = tester.getSize(find.byType(EditableText)).height;
      expect(tall, greaterThan(short));
    });

    testWidgets('error state shows the message', (tester) async {
      await tester.pumpWidget(app(const OrvainTextArea(
        state: OrvainFieldState.error,
        message: 'Tell us a little more.',
        infoNote: 'Info Here',
      )));
      expect(find.text('Tell us a little more.'), findsOneWidget);
      expect(find.text('Info Here'), findsOneWidget);
    });
  });

  group('OrvainOtpInput', () {
    testWidgets('fills cells and completes once', (tester) async {
      final codes = <String>[];
      await tester.pumpWidget(app(OrvainOtpInput(
        length: 4,
        message: 'Enter your verification code.',
        onCompleted: codes.add,
      )));
      await tester.enterText(find.byType(EditableText), '12a3');
      await tester.pump();
      expect(find.text('1'), findsOneWidget);
      expect(find.text('3'), findsOneWidget);
      expect(codes, isEmpty);
      await tester.enterText(find.byType(EditableText), '123456');
      await tester.pump();
      expect(codes, ['1234']);
      expect(find.text('4'), findsOneWidget);
    });

    testWidgets('alphanumeric uppercases; disabled ignores input',
        (tester) async {
      final controller = TextEditingController();
      await tester.pumpWidget(app(OrvainOtpInput(
          controller: controller, mode: OrvainOtpMode.alphanumeric)));
      await tester.enterText(find.byType(EditableText), 'ab1');
      expect(controller.text, 'AB1');

      await tester.pumpWidget(app(const OrvainOtpInput(enabled: false)));
      final editable = tester.widget<EditableText>(find.byType(EditableText));
      expect(editable.readOnly, isTrue);
    });

    testWidgets('valid shows a check; shake runs', (tester) async {
      await tester.pumpWidget(app(const OrvainOtpInput(valid: true)));
      expect(find.byType(OrvainGlyphIcon), findsOneWidget);
      await tester.pumpWidget(app(const OrvainOtpInput(shake: 1)));
      await tester.pumpAndSettle();
    });
  });

  group('OrvainRadio', () {
    testWidgets('chooses its value on tap and on Space', (tester) async {
      String? picked;
      final focus = FocusNode();
      await tester.pumpWidget(app(OrvainRadio<String>(
        value: 'email',
        groupValue: null,
        label: 'Email me',
        description: 'You can change this later.',
        focusNode: focus,
        onChanged: (v) => picked = v,
      )));
      await tester.tap(find.text('Email me'));
      expect(picked, 'email');
      picked = null;
      focus.requestFocus();
      await tester.pump();
      await tester.sendKeyEvent(LogicalKeyboardKey.space);
      expect(picked, 'email');
    });

    testWidgets('read-only and disabled never change', (tester) async {
      var calls = 0;
      await tester.pumpWidget(app(Column(children: [
        OrvainRadio<int>(
            value: 1, readOnly: true, label: 'A', onChanged: (_) => calls++),
        OrvainRadio<int>(
            value: 2, enabled: false, label: 'B', onChanged: (_) => calls++),
      ])));
      await tester.tap(find.text('A'));
      await tester.tap(find.text('B'));
      expect(calls, 0);
    });

    testWidgets('error text and checked semantics', (tester) async {
      final handle = tester.ensureSemantics();
      await tester.pumpWidget(app(OrvainRadio<int>(
        value: 1,
        groupValue: 1,
        size: OrvainRadioSize.lg,
        label: 'Email me',
        errorText: 'Please choose an option.',
        onChanged: (_) {},
      )));
      expect(find.text('Please choose an option.'), findsOneWidget);
      expect(
        tester.getSemantics(find.byType(OrvainRadio<int>)),
        matchesSemantics(
          isChecked: true,
          hasCheckedState: true,
          isInMutuallyExclusiveGroup: true,
          hasEnabledState: true,
          isEnabled: true,
          isFocusable: true,
          hasTapAction: true,
          hasFocusAction: true,
          label: 'Email me',
        ),
      );
      handle.dispose();
    });
  });

  group('OrvainRadioGroup', () {
    testWidgets('radios read the group value and report a choice',
        (tester) async {
      String? value = 'a';
      await tester.pumpWidget(app(StatefulBuilder(
        builder: (context, setState) => OrvainRadioGroup<String>(
          label: 'Notifications',
          description: 'Pick one.',
          value: value,
          onChanged: (v) => setState(() => value = v),
          children: const [
            OrvainRadio(value: 'a', label: 'Email'),
            OrvainRadio(value: 'b', label: 'Text'),
          ],
        ),
      )));
      expect(find.text('Notifications'), findsOneWidget);
      await tester.tap(find.text('Text'));
      await tester.pump();
      expect(value, 'b');
    });

    testWidgets('disabled group and error text', (tester) async {
      var calls = 0;
      await tester.pumpWidget(app(OrvainRadioGroup<String>(
        label: 'Plan',
        value: null,
        enabled: false,
        errorText: 'Please choose an option.',
        direction: Axis.horizontal,
        onChanged: (_) => calls++,
        children: const [OrvainRadio(value: 'x', label: 'X')],
      )));
      await tester.tap(find.text('X'));
      expect(calls, 0);
      expect(find.text('Please choose an option.'), findsOneWidget);
    });
  });

  group('OrvainSelectOption', () {
    testWidgets('tap calls onPressed; selected shows the fill', (tester) async {
      var taps = 0;
      await tester.pumpWidget(app(OrvainSelectOption(
        label: 'Cherry',
        selected: true,
        subLabel: '(Sublabel)',
        description: 'In season',
        badge: 'New',
        onPressed: () => taps++,
      )));
      await tester.tap(find.text('Cherry'));
      expect(taps, 1);
      final box = tester.widget<AnimatedContainer>(find
          .descendant(
              of: find.byType(OrvainSelectOption),
              matching: find.byType(AnimatedContainer))
          .first);
      expect((box.decoration! as BoxDecoration).color,
          OrvainThemeData.light.colors.surfaceSofter);
      expect(find.text('New'), findsOneWidget);
    });

    testWidgets('disabled ignores taps and greys the label', (tester) async {
      var taps = 0;
      await tester.pumpWidget(app(OrvainSelectOption(
          label: 'Kiwi', enabled: false, onPressed: () => taps++)));
      await tester.tap(find.text('Kiwi'));
      expect(taps, 0);
      final text = tester.widget<Text>(find.text('Kiwi'));
      expect(text.style!.color, OrvainThemeData.light.colors.contentDisabled);
    });

    testWidgets('renders in the dark theme', (tester) async {
      await tester.pumpWidget(app(
        const Column(children: [
          OrvainSelectOption(label: 'Apple'),
          OrvainTextArea(label: 'Notes', maxLength: 10),
          OrvainOtpInput(label: 'Code'),
        ]),
        theme: OrvainThemeData.dark,
      ));
      expect(tester.takeException(), isNull);
    });
  });
}
