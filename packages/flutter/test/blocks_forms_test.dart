import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orvain_ui/orvain_ui.dart';

Widget app(Widget child,
    {double width = 1024, OrvainThemeData theme = OrvainThemeData.light}) {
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
          child: Align(
            alignment: Alignment.topCenter,
            child: SizedBox(width: width, child: child),
          ),
        ),
      ),
    ),
  );
}

Future<void> pumpAt(WidgetTester tester, Widget child, double width,
    {OrvainThemeData theme = OrvainThemeData.light}) async {
  tester.view.physicalSize = Size(width, 2400);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
  await tester.pumpWidget(app(child, width: width, theme: theme));
  await tester.pump(const Duration(milliseconds: 400));
}

/// Stops the demo timers before the test ends.
Future<void> unmount(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox());
  await tester.pump(const Duration(seconds: 2));
}

void main() {
  final blocks = <String, Widget Function()>{
    'PhoneSignInBlock': () => const OrvainPhoneSignInBlock(),
    'ContactFormBlock': () => const OrvainContactFormBlock(),
    'DropdownFieldBlock': () => const OrvainDropdownFieldBlock(),
    'RadioCardChoiceBlock': () => const OrvainRadioCardChoiceBlock(),
    'DropzoneBlock': () => const OrvainDropzoneBlock(),
    'UploadFieldBlock': () => const OrvainUploadFieldBlock(),
    'ColorPickerBlock': () => const OrvainColorPickerBlock(),
  };

  group('lays out without overflow', () {
    for (final entry in blocks.entries) {
      for (final width in [360.0, 1024.0]) {
        for (final dark in [false, true]) {
          testWidgets('${entry.key} at $width${dark ? ' dark' : ''}',
              (tester) async {
            await pumpAt(tester, entry.value(), width,
                theme: dark ? OrvainThemeData.dark : OrvainThemeData.light);
            expect(tester.takeException(), isNull);
            await unmount(tester);
          });
        }
      }
    }
  });

  group('OrvainPhoneSignInBlock', () {
    testWidgets('marks missing fields, then signs in', (tester) async {
      OrvainSignInMethod? how;
      await pumpAt(
          tester, OrvainPhoneSignInBlock(onSignedIn: (m) => how = m), 1024);
      expect(find.text('Sign in'), findsNWidgets(2));
      await tester.tap(find.widgetWithText(OrvainButton, 'Sign in'));
      await tester.pump();
      expect(find.text('Enter your phone number.'), findsOneWidget);
      expect(find.text('Enter your password.'), findsOneWidget);

      await tester.enterText(find.byType(EditableText).first, '7400123456');
      await tester.enterText(find.byType(EditableText).at(1), 'secret');
      await tester.pump();
      expect(find.text('7400 123456'), findsOneWidget);
      await tester.tap(find.widgetWithText(OrvainButton, 'Sign in'));
      await tester.pump(const Duration(milliseconds: 1000));
      await tester.pump(const Duration(milliseconds: 400));
      expect(how, OrvainSignInMethod.phone);
      expect(find.text('You are signed in'), findsOneWidget);
      await unmount(tester);
    });

    for (final width in [360.0, 1024.0]) {
      testWidgets('a wrong password offers a texted code at $width',
          (tester) async {
        await pumpAt(tester, const OrvainPhoneSignInBlock(), width);
        await tester.enterText(find.byType(EditableText).first, '7400123456');
        await tester.enterText(find.byType(EditableText).at(1), 'password');
        await tester.tap(find.widgetWithText(OrvainButton, 'Sign in'));
        await tester.pump(const Duration(milliseconds: 1000));
        await tester.pump(const Duration(milliseconds: 400));
        expect(
            find.text('That number and password do not match'), findsWidgets);
        await tester.tap(find.text('Text me a code'));
        await tester.pump(const Duration(milliseconds: 400));
        expect(find.byType(OrvainOtpInput), findsOneWidget);
        expect(tester.takeException(), isNull);
        await unmount(tester);
      });
    }

    testWidgets('a provider signs in', (tester) async {
      OrvainSignInMethod? how;
      await pumpAt(
          tester, OrvainPhoneSignInBlock(onSignedIn: (m) => how = m), 1024);
      await tester.tap(find.text('Google'));
      await tester.pump(const Duration(milliseconds: 1500));
      await tester.pump(const Duration(milliseconds: 400));
      expect(how, OrvainSignInMethod.google);
      expect(find.text('priya@orvain.dev'), findsOneWidget);
      await unmount(tester);
    });
  });

  group('OrvainContactFormBlock', () {
    testWidgets('shows a summary, then sends', (tester) async {
      OrvainContactFormValues? sent;
      await pumpAt(
          tester, OrvainContactFormBlock(onSend: (v) => sent = v), 1024);
      await tester.tap(find.widgetWithText(OrvainButton, 'Send message'));
      await tester.pump();
      expect(find.text('3 fields need a look'), findsOneWidget);
      expect(find.text('Enter your first name'), findsOneWidget);

      final fields = find.byType(EditableText);
      await tester.enterText(fields.at(0), 'Jane');
      await tester.enterText(fields.at(1), 'Doe');
      await tester.enterText(fields.at(2), 'jane@acme.com');
      await tester.pump();
      await tester.tap(find.widgetWithText(OrvainButton, 'Send message'));
      await tester.pump(const Duration(milliseconds: 1500));
      await tester.pump(const Duration(milliseconds: 400));
      expect(sent?.email, 'jane@acme.com');
      expect(find.text('Message sent, Jane'), findsOneWidget);

      await tester.tap(find.text('Send another message'));
      await tester.pump(const Duration(milliseconds: 400));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Message sent, Jane'), findsNothing);
      await unmount(tester);
    });

    testWidgets('checks the email after leaving it', (tester) async {
      await pumpAt(tester, const OrvainContactFormBlock(), 1024);
      final fields = find.byType(EditableText);
      await tester.enterText(fields.at(2), 'nope');
      await tester.showKeyboard(fields.at(0));
      await tester.pump();
      expect(find.text('Enter an email address like name@company.com'),
          findsOneWidget);
      await unmount(tester);
    });
  });

  group('OrvainDropdownFieldBlock', () {
    testWidgets('starts open and picks a row', (tester) async {
      String? picked;
      await pumpAt(
          tester, OrvainDropdownFieldBlock(onChanged: (k) => picked = k), 1024);
      expect(find.text('Share screen'), findsOneWidget);
      expect(find.text('5 actions'), findsOneWidget);
      await tester.tap(find.text('Find file'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(picked, 'find');
      expect(find.text('Share screen'), findsNothing);
      expect(find.text('Find file'), findsOneWidget);
    });

    testWidgets('closing with nothing picked shows the error', (tester) async {
      await pumpAt(tester, const OrvainDropdownFieldBlock(), 1024);
      await tester.tap(find.text('Pick an action'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Pick an action to continue.'), findsOneWidget);
      expect(find.text('Required'), findsOneWidget);
    });

    testWidgets('keys move and pick', (tester) async {
      String? picked;
      await pumpAt(
          tester, OrvainDropdownFieldBlock(onChanged: (k) => picked = k), 1024);
      await tester.tap(find.text('Pick an action'));
      await tester.pump();
      await tester.tap(find.text('Pick an action'));
      await tester.pump(const Duration(milliseconds: 400));
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      await tester.pump(const Duration(milliseconds: 400));
      expect(picked, 'find');
    });

    testWidgets('starts closed when narrow', (tester) async {
      await pumpAt(tester, const OrvainDropdownFieldBlock(), 360);
      expect(find.text('Share screen'), findsNothing);
    });
  });

  group('OrvainRadioCardChoiceBlock', () {
    testWidgets('tap and arrows choose', (tester) async {
      final picks = <String>[];
      await pumpAt(
          tester, OrvainRadioCardChoiceBlock(onChanged: picks.add), 420);
      await tester.tap(find.text('Amelia Lawson'));
      await tester.pump();
      expect(picks, ['amelia']);
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowDown);
      await tester.pump();
      expect(picks.last, 'me');
    });
  });

  group('OrvainDropzoneBlock', () {
    testWidgets('simulates, fails, retries, and clears', (tester) async {
      var cleared = false;
      await pumpAt(
          tester, OrvainDropzoneBlock(onClear: () => cleared = true), 1024);
      expect(find.text('Q3-financial-report.pdf'), findsOneWidget);
      expect(find.text('Uploaded'), findsOneWidget);
      // The demo file breaks at 64%.
      await tester.pump(const Duration(seconds: 2));
      expect(find.textContaining('Failed at 64%'), findsOneWidget);
      await tester.tap(find.text('Retry'));
      await tester.pump(const Duration(seconds: 3));
      await tester.pump(const Duration(seconds: 3));
      expect(find.text('Uploaded'), findsNWidgets(2));

      await tester.tap(find.text('Clear'));
      await tester.pump();
      expect(find.text('Remove all 2 files?'), findsOneWidget);
      await tester.tap(find.text('Remove all'));
      await tester.pump();
      expect(cleared, isTrue);
      expect(find.text('Q3-financial-report.pdf'), findsNothing);
      await unmount(tester);
    });

    testWidgets('formats bytes', (tester) async {
      expect(OrvainUploadFile.formatBytes(2.4 * 1024 * 1024), '2.4 MB');
      expect(OrvainUploadFile.formatBytes(640 * 1024), '640 KB');
    });
  });

  group('OrvainUploadFieldBlock', () {
    testWidgets('remove leaves an undo', (tester) async {
      await pumpAt(tester, const OrvainUploadFieldBlock(), 1024);
      expect(find.text('3 attached'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Remove living-room.jpg'));
      await tester.pump();
      expect(find.text('2 attached'), findsOneWidget);
      expect(find.text('living-room.jpg removed ·'), findsOneWidget);
      await tester.tap(find.text('Undo'));
      await tester.pump();
      expect(find.text('3 attached'), findsOneWidget);
      await unmount(tester);
    });
  });

  group('OrvainColorPickerBlock', () {
    testWidgets('a swatch sets the colour and reports it', (tester) async {
      Color? got;
      await pumpAt(tester,
          OrvainColorPickerBlock(onColorChange: (c, _) => got = c), 360);
      expect(find.text('#005CF8'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Navy'));
      await tester.pump();
      expect(got, const Color(0xFF0B1F6B));
      expect(find.text('#0B1F6B'), findsOneWidget);
    });

    testWidgets('typing a hex applies it', (tester) async {
      await pumpAt(tester, const OrvainColorPickerBlock(), 360);
      final field = find.byType(EditableText);
      await tester.enterText(field, '#22c55e');
      await tester.testTextInput.receiveAction(TextInputAction.done);
      await tester.pump();
      expect(find.text('#22C55E'), findsOneWidget);
    });

    testWidgets('Save adds to the saved row', (tester) async {
      OrvainColorSwatch? saved;
      await pumpAt(
          tester, OrvainColorPickerBlock(onSave: (s) => saved = s), 1024);
      await tester.tap(find.text('Save'));
      await tester.pump();
      expect(saved?.color, const Color(0xFF005CF8));
    });

    testWidgets('solid hides the stops', (tester) async {
      await pumpAt(tester, const OrvainColorPickerBlock(), 1024);
      expect(find.text('Stops'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Solid'));
      await tester.pump(const Duration(milliseconds: 400));
      expect(find.text('Stops'), findsNothing);
    });
  });
}
