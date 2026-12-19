// A gallery of the Orvain components on one screen: buttons, text fields,
// checkboxes, switches, a segmented control, badges, cards, avatars, a dialog
// and toasts. It uses WidgetsApp, so it needs no Material import. On a wide
// screen it shows the light and dark themes side by side.

import 'package:flutter/widgets.dart';
import 'package:orvain/orvain.dart';

void main() => runApp(const ExampleApp());

/// The example app.
class ExampleApp extends StatelessWidget {
  /// Creates the example app.
  const ExampleApp({super.key});

  @override
  Widget build(BuildContext context) {
    return WidgetsApp(
      title: 'Orvain for Flutter',
      color: OrvainColors.light.brandSurfaceBase,
      debugShowCheckedModeBanner: false,
      home: const _Home(),
      pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
          PageRouteBuilder<T>(
        settings: settings,
        pageBuilder: (context, animation, secondary) => builder(context),
      ),
    );
  }
}

class _Home extends StatelessWidget {
  const _Home();

  @override
  Widget build(BuildContext context) {
    return LayoutBuilder(
      builder: (context, box) {
        if (box.maxWidth < 760) {
          return OrvainTheme(data: context.orvain, child: const Gallery());
        }
        return const Row(
          children: [
            Expanded(
              child: OrvainTheme(data: OrvainThemeData.light, child: Gallery()),
            ),
            Expanded(
              child: OrvainTheme(data: OrvainThemeData.dark, child: Gallery()),
            ),
          ],
        );
      },
    );
  }
}

/// Every component, grouped in sections.
class Gallery extends StatefulWidget {
  /// Creates the gallery.
  const Gallery({super.key});

  @override
  State<Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<Gallery> {
  String _view = 'week';
  bool _updates = true;
  bool _sync = false;
  bool? _all;
  bool _terms = true;
  bool _news = false;

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    const gap = OrvainSpacing.space2;
    return ColoredBox(
      color: c.surfacePage,
      child: DefaultTextStyle(
        style: o.text.bodyMd.copyWith(color: c.contentPrimary),
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(OrvainSpacing.space6),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: OrvainSpacing.space8,
                children: [
                  Text(
                    o.brightness == Brightness.dark ? 'DARK' : 'LIGHT',
                    style: o.text.overlineSm.copyWith(color: c.contentMuted),
                  ),
                  _section(context, 'Button', [
                    Wrap(
                      spacing: gap,
                      runSpacing: gap,
                      children: [
                        OrvainButton(label: 'Primary', onPressed: () {}),
                        OrvainButton(
                          label: 'Secondary',
                          variant: OrvainButtonVariant.secondary,
                          onPressed: () {},
                        ),
                        OrvainButton(
                          label: 'Tertiary',
                          variant: OrvainButtonVariant.tertiary,
                          onPressed: () {},
                        ),
                      ],
                    ),
                    Wrap(
                      spacing: gap,
                      runSpacing: gap,
                      children: [
                        OrvainButton(
                          label: 'Neutral',
                          intent: OrvainButtonIntent.neutral,
                          pill: true,
                          size: OrvainButtonSize.sm,
                          onPressed: () {},
                        ),
                        OrvainButton(
                          label: 'Soft',
                          variant: OrvainButtonVariant.soft,
                          pill: true,
                          size: OrvainButtonSize.sm,
                          onPressed: () {},
                        ),
                        OrvainButton(
                          label: 'White',
                          variant: OrvainButtonVariant.white,
                          pill: true,
                          size: OrvainButtonSize.sm,
                          onPressed: () {},
                        ),
                        OrvainButton.icon(
                          icon: const OrvainGlyphIcon(OrvainGlyph.check),
                          semanticLabel: 'Done',
                          intent: OrvainButtonIntent.neutral,
                          pill: true,
                          size: OrvainButtonSize.sm,
                          onPressed: () {},
                        ),
                      ],
                    ),
                    Wrap(
                      spacing: gap,
                      runSpacing: gap,
                      children: [
                        OrvainButton(
                          label: 'Confirm',
                          intent: OrvainButtonIntent.success,
                          size: OrvainButtonSize.sm,
                          onPressed: () {},
                        ),
                        OrvainButton(
                          label: 'Delete',
                          intent: OrvainButtonIntent.error,
                          variant: OrvainButtonVariant.secondary,
                          size: OrvainButtonSize.sm,
                          onPressed: () {},
                        ),
                        OrvainButton(
                          label: 'Saving',
                          loading: true,
                          size: OrvainButtonSize.sm,
                          onPressed: () {},
                        ),
                        const OrvainButton(
                          label: 'Disabled',
                          size: OrvainButtonSize.sm,
                          onPressed: null,
                        ),
                      ],
                    ),
                  ]),
                  _section(context, 'Text field', [
                    const OrvainTextField(
                      label: 'Email',
                      placeholder: 'you@example.com',
                      message: 'We never share it.',
                    ),
                    OrvainTextField(
                      label: 'Password',
                      controller: TextEditingController(text: 'secret'),
                      obscureText: true,
                      state: OrvainFieldState.error,
                      message: 'Use at least 8 characters.',
                    ),
                  ]),
                  _section(context, 'Checkbox and switch', [
                    OrvainCheckbox(
                      value: _all,
                      label: 'Select all',
                      onChanged: (v) => setState(() => _all = v),
                    ),
                    OrvainCheckbox(
                      value: _terms,
                      label: 'I agree to the terms',
                      description: 'You can read them at any time.',
                      brand: true,
                      onChanged: (v) => setState(() => _terms = v),
                    ),
                    OrvainCheckbox(
                      value: _news,
                      label: 'Send me product news',
                      onChanged: (v) => setState(() => _news = v),
                    ),
                    Wrap(
                      spacing: OrvainSpacing.space6,
                      runSpacing: OrvainSpacing.space3,
                      children: [
                        OrvainSwitch(
                          value: _updates,
                          label: 'Updates',
                          onChanged: (v) => setState(() => _updates = v),
                        ),
                        OrvainSwitch(
                          value: _sync,
                          intent: OrvainSwitchIntent.brand,
                          label: 'Sync',
                          onChanged: (v) => setState(() => _sync = v),
                        ),
                      ],
                    ),
                  ]),
                  _section(context, 'Segmented control', [
                    Align(
                      alignment: AlignmentDirectional.centerStart,
                      child: OrvainSegmentedControl<String>(
                        value: _view,
                        onChanged: (v) => setState(() => _view = v),
                        segments: const [
                          OrvainSegment(value: 'day', label: 'Day'),
                          OrvainSegment(value: 'week', label: 'Week'),
                          OrvainSegment(value: 'month', label: 'Month'),
                        ],
                      ),
                    ),
                  ]),
                  _section(context, 'Badge', [
                    const Wrap(
                      spacing: gap,
                      runSpacing: gap,
                      children: [
                        OrvainBadge(label: 'New'),
                        OrvainBadge(
                          label: 'Paid',
                          intent: OrvainBadgeIntent.success,
                        ),
                        OrvainBadge(
                          label: 'Pending',
                          intent: OrvainBadgeIntent.warning,
                        ),
                        OrvainBadge(
                          label: 'Failed',
                          intent: OrvainBadgeIntent.error,
                        ),
                        OrvainBadge(
                          label: 'Draft',
                          intent: OrvainBadgeIntent.neutral,
                          appearance: OrvainBadgeAppearance.outline,
                        ),
                        OrvainBadge(
                          label: 'Pro',
                          intent: OrvainBadgeIntent.black,
                          appearance: OrvainBadgeAppearance.fill,
                        ),
                      ],
                    ),
                  ]),
                  _section(context, 'Card and avatar', [
                    OrvainCard(
                      onPressed: () {},
                      semanticLabel: 'Ada Lovelace, Owner',
                      padding: const EdgeInsets.all(OrvainSpacing.space4),
                      child: Row(
                        spacing: OrvainSpacing.space3,
                        children: [
                          const OrvainAvatar(
                            name: 'Ada Lovelace',
                            tone: OrvainAvatarTone.brand,
                            presence: OrvainPresence.online,
                          ),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Ada Lovelace',
                                  style: o.text.labelMdMedium.copyWith(
                                    color: c.contentPrimary,
                                  ),
                                ),
                                Text(
                                  'ada@example.com',
                                  style: o.text.bodySm.copyWith(
                                    color: c.contentMuted,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const OrvainBadge(
                            label: 'Owner',
                            size: OrvainBadgeSize.sm,
                            intent: OrvainBadgeIntent.neutral,
                          ),
                        ],
                      ),
                    ),
                    const Row(
                      spacing: gap,
                      children: [
                        OrvainAvatar(name: 'Grace Hopper', size: 32),
                        OrvainAvatar(
                          name: 'Alan Turing',
                          size: 32,
                          tone: OrvainAvatarTone.success,
                          presence: OrvainPresence.away,
                        ),
                        OrvainAvatar(
                          name: 'Katherine Johnson',
                          size: 32,
                          tone: OrvainAvatarTone.warning,
                          presence: OrvainPresence.busy,
                        ),
                      ],
                    ),
                  ]),
                  _section(context, 'Dialog and toast', [
                    Wrap(
                      spacing: gap,
                      runSpacing: gap,
                      children: [
                        OrvainButton(
                          label: 'Open dialog',
                          variant: OrvainButtonVariant.white,
                          size: OrvainButtonSize.sm,
                          pill: true,
                          onPressed: () => openSampleDialog(context),
                        ),
                        OrvainButton(
                          label: 'Show toast',
                          variant: OrvainButtonVariant.white,
                          size: OrvainButtonSize.sm,
                          pill: true,
                          onPressed: () => OrvainToast.show(
                            context,
                            title: 'Changes saved',
                            description: 'Your profile is up to date.',
                            intent: OrvainToastIntent.success,
                          ),
                        ),
                      ],
                    ),
                  ]),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _section(BuildContext context, String title, List<Widget> children) {
    final o = context.orvain;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OrvainSpacing.space3,
      children: [
        Text(title, style: o.text.h6.copyWith(color: o.colors.contentPrimary)),
        ...children,
      ],
    );
  }
}

/// Opens the sample "Delete project?" dialog.
void openSampleDialog(BuildContext context) {
  showOrvainDialog<void>(
    context: context,
    builder: (dialogContext) => OrvainDialog(
      title: 'Delete project?',
      description: 'The project and its files will be removed for everyone.',
      tone: OrvainDialogTone.error,
      actions: [
        OrvainButton(
          label: 'Cancel',
          variant: OrvainButtonVariant.secondary,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.sm,
          pill: true,
          onPressed: () => Navigator.pop(dialogContext),
        ),
        OrvainButton(
          label: 'Delete',
          intent: OrvainButtonIntent.error,
          size: OrvainButtonSize.sm,
          pill: true,
          onPressed: () => Navigator.pop(dialogContext),
        ),
      ],
    ),
  );
}
