import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:orvain_ui/orvain_ui.dart';
import 'package:orvain_ui/src/blocks/ai_block_parts.dart';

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
          child: Padding(padding: const EdgeInsets.all(8), child: child),
        ),
      ),
    ),
  );
}

Future<void> pumpAt(WidgetTester tester, Widget child, double width,
    {OrvainThemeData theme = OrvainThemeData.light}) async {
  tester.view.physicalSize = Size(width, 2400);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.resetPhysicalSize);
  addTearDown(tester.view.resetDevicePixelRatio);
  await tester.pumpWidget(app(child, theme: theme));
  await tester.pump(const Duration(milliseconds: 600));
}

void main() {
  final blocks = <String, Widget Function()>{
    'AiThinking': () => const OrvainAiThinking(),
    'AiThinking inline': () => const OrvainAiThinking(
          appearance: OrvainAiThinkingAppearance.inline,
          status: OrvainAiThinkingStatus.working,
          label: null,
          seconds: 5,
          steps: [
            OrvainAiThinkingStep(key: 'think', text: 'Thinking'),
            OrvainAiThinkingStep(
              key: 'read',
              text: 'Reading 4 sources',
              state: OrvainAiThinkingStepState.active,
              sources: [
                OrvainAiThinkingSource(
                    key: 'a', name: 'Seat limits', app: 'notion'),
                OrvainAiThinkingSource(
                    key: 'b', name: 'Plan changes', app: 'stripe', meta: '12'),
              ],
            ),
            OrvainAiThinkingStep(
              key: 'steer',
              text: 'Only EU customers, please.',
              person: OrvainAiThinkingPerson(name: 'Noah Reed'),
              detail: 'You, at step 2 · applied to the rest',
            ),
            OrvainAiThinkingStep(
                key: 'check',
                text: 'Checking the numbers',
                state: OrvainAiThinkingStepState.pending),
          ],
        ),
    'AiThinking timeline': () =>
        const OrvainAiThinking(appearance: OrvainAiThinkingAppearance.timeline),
    'AiFeedback': () => OrvainAiFeedback(onClose: () {}),
    'AiContext': () => const OrvainAiContext(),
    'AiToolCalls': () => const OrvainAiToolCalls(),
    'AiRecommendation': () => const OrvainAiRecommendation(),
    'AgentMonitorLite': () =>
        OrvainAgentMonitorLite(onPause: () {}, onStop: () {}),
    'AgentPlanLite': () => OrvainAgentPlanLite(
        onRemoveStep: (_) {}, onAddStep: () {}, onRun: () {}),
  };

  group('layout', () {
    for (final entry in blocks.entries) {
      for (final width in [360.0, 1024.0]) {
        testWidgets('${entry.key} lays out at $width wide', (tester) async {
          await pumpAt(tester, entry.value(), width);
          expect(tester.takeException(), isNull);
        });
      }
      testWidgets('${entry.key} renders in dark', (tester) async {
        await pumpAt(tester, entry.value(), 360, theme: OrvainThemeData.dark);
        expect(tester.takeException(), isNull);
      });
    }
  });

  group('OrvainAiThinking', () {
    testWidgets('shows the summary and folds the steps', (tester) async {
      bool? opened;
      await pumpAt(
          tester, OrvainAiThinking(onOpenChange: (v) => opened = v), 560);
      expect(find.text('Thought for 6 seconds'), findsOneWidget);
      expect(find.text('Read the Project Breeze memo'), findsOneWidget);
      expect(find.text('Drive'), findsOneWidget);
      await tester.tap(find.text('Thought for 6 seconds'));
      await tester.pump(const Duration(milliseconds: 600));
      expect(opened, isFalse);
      expect(find.text('Read the Project Breeze memo'), findsNothing);
    });

    testWidgets('working shows the live line', (tester) async {
      await pumpAt(
        tester,
        const OrvainAiThinking(
            status: OrvainAiThinkingStatus.working, defaultOpen: false),
        560,
      );
      expect(find.text('Checking approval thresholds…'), findsOneWidget);
    });
  });

  group('OrvainAiFeedback', () {
    testWidgets('Bad: a reason opens the note, Send submits', (tester) async {
      OrvainAiFeedbackValue? sent;
      await pumpAt(tester, OrvainAiFeedback(onSubmit: (v) => sent = v), 560);
      expect(find.text('What went wrong?'), findsOneWidget);
      expect(find.text('Something else'), findsOneWidget);
      expect(find.text('Send'), findsNothing);
      await tester.tap(find.text('Out of date'));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text('Send'), findsOneWidget);
      await tester.enterText(find.byType(EditableText), 'Changed in October');
      await tester.pump(const Duration(milliseconds: 600));
      await tester.tap(find.text('Send'));
      await tester.pump();
      expect(sent?.reason, 'outdated');
      expect(sent?.note, 'Changed in October');
    });

    testWidgets('Good sends on one press', (tester) async {
      OrvainAiFeedbackValue? sent;
      await pumpAt(
        tester,
        OrvainAiFeedback(
            rating: OrvainAiFeedbackRating.good, onSubmit: (v) => sent = v),
        560,
      );
      await tester.tap(find.text('Saved me time'));
      await tester.pump();
      expect(sent?.reason, 'time');
    });

    testWidgets('sent folds to a receipt with Undo', (tester) async {
      var undone = false;
      await pumpAt(
        tester,
        OrvainAiFeedback(
          status: OrvainAiFeedbackStatus.sent,
          defaultValue: 'outdated',
          onUndo: () => undone = true,
        ),
        560,
      );
      expect(find.text('Thanks, the team will see it'), findsOneWidget);
      expect(find.text('Out of date'), findsOneWidget);
      await tester.tap(find.text('Undo'));
      expect(undone, isTrue);
    });
  });

  group('OrvainAiContext', () {
    testWidgets('counts the window and opens Files', (tester) async {
      String? removed;
      await pumpAt(
          tester, OrvainAiContext(onRemoveFile: (k) => removed = k), 560);
      expect(find.text('176.0k'), findsOneWidget);
      expect(find.text('88%'), findsOneWidget);
      expect(find.text('about 10 turns left'), findsOneWidget);
      expect(find.text('Nearly full'), findsWidgets);
      expect(find.text('24.0k free'), findsOneWidget);
      expect(find.text('Q3 support report'), findsNothing);
      await tester.tap(find.text('Files').last);
      await tester.pump(const Duration(milliseconds: 600));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text('Q3 support report'), findsOneWidget);
      await tester.tap(find.byWidgetPredicate((w) =>
          w is OrvainButton &&
          w.semanticLabel == 'Remove Q3 support report from context'));
      await tester.pump(const Duration(milliseconds: 600));
      expect(removed, 'q3');
      expect(find.text('Removed · I won’t read it again'), findsOneWidget);
      expect(find.text('2 files you added'), findsOneWidget);
    });

    testWidgets('the switch and Summarise call back', (tester) async {
      bool? auto;
      var summarised = 0;
      await pumpAt(
        tester,
        OrvainAiContext(
          onAutoSummarizeChange: (v) => auto = v,
          onSummarize: () => summarised++,
        ),
        560,
      );
      await tester.tap(find.text('Summarise now'));
      await tester.tap(find.text('Summarise older turns at 95%'));
      await tester.pump();
      expect(summarised, 1);
      expect(auto, isFalse);
    });
  });

  group('OrvainAiToolCalls', () {
    testWidgets('shows the calls, answer and actions', (tester) async {
      final actions = <OrvainAiMessageAction>[];
      await pumpAt(
          tester, OrvainAiToolCalls(onMessageAction: actions.add), 640);
      expect(find.text('Used 4 tools'), findsOneWidget);
      expect(find.text('Refunded \$240.00'), findsOneWidget);
      expect(find.text('2 tries'), findsOneWidget);
      expect(find.text('4 tools · 2.9s'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Good answer'));
      await tester.pump();
      expect(actions, [OrvainAiMessageAction.good]);
    });

    testWidgets('a done call opens its well', (tester) async {
      String? open;
      await pumpAt(
        tester,
        OrvainAiToolCalls(openCall: null, onOpenCallChange: (k) => open = k),
        640,
      );
      await tester.tap(find.text('Read ticket'));
      expect(open, 'read');
    });

    testWidgets('a waiting call asks first', (tester) async {
      String? allowed;
      await pumpAt(
        tester,
        OrvainAiToolCalls(
          status: OrvainAiToolCallsStatus.waiting,
          phase: 'Needs your OK to refund',
          answer: null,
          calls: const [
            OrvainAiToolCallsCall(
              key: 'refund',
              app: 'stripe',
              appName: 'Stripe',
              title: 'Refund a payment',
              status: OrvainAiRunStatus.waiting,
              approval: OrvainAiToolCallsApproval(
                text: 'Refund \$240.00 to Cara Brook.',
                allowLabel: 'Refund \$240.00',
              ),
            ),
          ],
          onAllow: (k) => allowed = k,
          onDecline: (_) {},
        ),
        360,
      );
      expect(find.text('Asks first'), findsOneWidget);
      await tester.tap(find.text('Refund \$240.00'));
      expect(allowed, 'refund');
      expect(tester.takeException(), isNull);
    });
  });

  group('OrvainAiRecommendation', () {
    testWidgets('Other ways rewrites the card', (tester) async {
      String? accepted;
      await pumpAt(
          tester, OrvainAiRecommendation(onAccept: (w) => accepted = w), 520);
      expect(find.text('Retry failed cards on payday'), findsOneWidget);
      expect(find.text('£1,840'), findsOneWidget);
      expect(find.text('1 of 3'), findsOneWidget);
      await tester.tap(find.text('Other ways'));
      await tester.pump(const Duration(milliseconds: 600));
      await tester.tap(find.text('Every 3 days'));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text('Retry failed cards every 3 days'), findsOneWidget);
      await tester.tap(find.text('Turn on 3-day retries'));
      expect(accepted, 'every3');
    });

    testWidgets('Not now opens its answers', (tester) async {
      String? answer;
      await pumpAt(
          tester, OrvainAiRecommendation(onAnswer: (a) => answer = a), 360);
      await tester.tap(find.text('Not now'));
      await tester.pump(const Duration(milliseconds: 600));
      expect(find.text('What should I do with it?'), findsOneWidget);
      await tester.tap(find.text('Not for us'));
      expect(answer, 'notForUs');
      expect(tester.takeException(), isNull);
    });

    testWidgets('done folds to the receipt', (tester) async {
      var undone = false;
      await pumpAt(
        tester,
        OrvainAiRecommendation(
          status: OrvainAiRecommendationStatus.done,
          receipt: const OrvainAiSuggestionReceipt(
            kicker: 'Turned on in Stripe · just now',
            title: 'Payday retries',
            tag: 'On',
            detail: '23 payments queued · first retry Sat 1 Nov',
          ),
          outcome: const OrvainAiRecommendationOutcome(done: 7, total: 23),
          onUndo: () => undone = true,
        ),
        360,
      );
      expect(find.text('Payday retries'), findsOneWidget);
      expect(find.text('Not now'), findsNothing);
      await tester.tap(find.text('Undo'));
      expect(undone, isTrue);
    });
  });

  group('OrvainAgentMonitorLite', () {
    testWidgets('shows the clock, spend and newest step first', (tester) async {
      var paused = 0;
      await pumpAt(
          tester, OrvainAgentMonitorLite(onPause: () => paused++), 560);
      expect(find.text('Release agent'), findsOneWidget);
      expect(find.text('Running'), findsOneWidget);
      expect(find.text('0:42'), findsOneWidget);
      expect(find.text('\$0.018'), findsOneWidget);
      final newest = tester.getTopLeft(find.text('Publish v3.2.0 on GitHub?'));
      final oldest =
          tester.getTopLeft(find.text('Compared 38 commits since v3.1'));
      expect(newest.dy, lessThan(oldest.dy));
      await tester.tap(find.text('Pause'));
      expect(paused, 1);
    });

    testWidgets('shown limits the rows', (tester) async {
      await pumpAt(tester, const OrvainAgentMonitorLite(shown: 2), 560);
      expect(find.text('Compared 38 commits since v3.1'), findsNothing);
      expect(find.text('Drafted the release notes'), findsOneWidget);
    });
  });

  group('OrvainAgentPlanLite', () {
    testWidgets('the running step shows its tool', (tester) async {
      await pumpAt(
        tester,
        const OrvainAgentPlanLite(steps: [
          OrvainAgentPlanLiteStep(
              key: 'a', title: 'Read', status: OrvainAiRunStatus.done),
          OrvainAgentPlanLiteStep(
            key: 'b',
            title: 'Create products',
            tool: 'stripe.products.create',
            glyph: OrvainAiGlyph.creditCard,
            status: OrvainAiRunStatus.running,
          ),
          OrvainAgentPlanLiteStep(key: 'c', title: 'Test', tool: 'pnpm test'),
        ]),
        560,
      );
      expect(find.text('Step 2 of 3 · running'), findsOneWidget);
      expect(find.text('stripe.products.create'), findsOneWidget);
      expect(find.text('pnpm test'), findsNothing);
      expect(find.text('03'), findsOneWidget);
    });

    testWidgets('remove, add and run call back', (tester) async {
      String? removed;
      var added = 0, ran = 0;
      await pumpAt(
        tester,
        OrvainAgentPlanLite(
          onRemoveStep: (k) => removed = k,
          onAddStep: () => added++,
          onRun: () => ran++,
        ),
        560,
      );
      expect(find.text('5 steps'), findsOneWidget);
      await tester.tap(find.bySemanticsLabel('Remove step 2'));
      await tester.tap(find.text('Add a step'));
      await tester.tap(find.text('Run plan'));
      expect(removed, 'stripe');
      expect(added, 1);
      expect(ran, 1);
    });
  });
}
