// A sample screen built with the Orvain foundations only (no components yet):
// colours, spacing, radius, the soft shadow and text styles. It uses
// WidgetsApp, so it needs no Material import. On a wide screen it shows the
// light and dark themes side by side.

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
      builder: (context, _) => LayoutBuilder(
        builder: (context, box) {
          if (box.maxWidth < 760) {
            return OrvainTheme(
              data: context.orvain,
              child: const SampleScreen(),
            );
          }
          return const Row(
            children: [
              Expanded(
                child: OrvainTheme(
                  data: OrvainThemeData.light,
                  child: SampleScreen(),
                ),
              ),
              Expanded(
                child: OrvainTheme(
                  data: OrvainThemeData.dark,
                  child: SampleScreen(),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}

/// A settings screen plus a strip of the foundations.
class SampleScreen extends StatelessWidget {
  /// Creates the sample screen.
  const SampleScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    return ColoredBox(
      color: c.surfacePage,
      child: DefaultTextStyle(
        style: o.text.bodyMd.copyWith(color: c.contentPrimary),
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(OrvainSpacing.space6),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 380),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(o.brightness == Brightness.dark ? 'Dark' : 'Light',
                      style: o.text.overlineSm.copyWith(color: c.contentMuted)),
                  const SizedBox(height: OrvainSpacing.space2),
                  Text('Settings', style: o.text.h3),
                  const SizedBox(height: OrvainSpacing.space1),
                  Text('Manage your project and team.',
                      style: o.text.bodySm.copyWith(color: c.contentMuted)),
                  const SizedBox(height: OrvainSpacing.space5),
                  const _Segmented(labels: ['Overview', 'Team', 'Billing']),
                  const SizedBox(height: OrvainSpacing.space4),
                  const _ProjectCard(),
                  const SizedBox(height: OrvainSpacing.space4),
                  const Row(
                    children: [
                      _PillButton(label: 'Cancel'),
                      SizedBox(width: OrvainSpacing.space2),
                      Expanded(
                          child: _PillButton(
                              label: 'Save changes', primary: true)),
                    ],
                  ),
                  const SizedBox(height: OrvainSpacing.space8),
                  Text('Foundations', style: o.text.h6),
                  const SizedBox(height: OrvainSpacing.space3),
                  const _Swatches(),
                  const SizedBox(height: OrvainSpacing.space4),
                  const _Radii(),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Card: raised surface, hairline stroke, the one soft shadow.
BoxDecoration _card(OrvainThemeData o) => BoxDecoration(
      color: o.colors.surfaceRaised,
      borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
      border:
          Border.all(color: o.colors.borderSubtle, width: OrvainBorderWidth.sm),
      boxShadow: o.shadows.soft,
    );

class _Segmented extends StatelessWidget {
  const _Segmented({required this.labels});

  final List<String> labels;

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    return Align(
      alignment: Alignment.centerLeft,
      child: Container(
        padding: const EdgeInsets.all(OrvainSpacing.space0p5 + 1),
        decoration: ShapeDecoration(
          color: o.colors.surfaceMuted,
          shape: StadiumBorder(side: BorderSide(color: o.colors.borderSubtle)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (final (i, label) in labels.indexed)
              Container(
                padding: const EdgeInsets.symmetric(
                    horizontal: OrvainSpacing.space3,
                    vertical: OrvainSpacing.space1p5),
                decoration: i == 0
                    ? ShapeDecoration(
                        color: o.colors.surfaceRaised,
                        shape: const StadiumBorder(),
                        shadows: o.shadows.soft,
                      )
                    : null,
                child: Text(
                  label,
                  style: o.text.labelSmMedium.copyWith(
                      color: i == 0
                          ? o.colors.contentPrimary
                          : o.colors.contentMuted),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _ProjectCard extends StatelessWidget {
  const _ProjectCard();

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    return Container(
      padding: const EdgeInsets.all(OrvainSpacing.space4),
      decoration: _card(o),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Container(
                width: 40,
                height: 40,
                alignment: Alignment.center,
                decoration: ShapeDecoration(
                  color: c.brandSurfaceTint,
                  shape: CircleBorder(side: BorderSide(color: c.borderSubtle)),
                ),
                child: Text('OA',
                    style: o.text.labelSmSemiBold
                        .copyWith(color: c.brandContentDefault)),
              ),
              const SizedBox(width: OrvainSpacing.space3),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Project Atlas', style: o.text.labelMdBold),
                    Text('Updated 2h ago',
                        style:
                            o.text.captionSm.copyWith(color: c.contentMuted)),
                  ],
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(
                    horizontal: OrvainSpacing.space2,
                    vertical: OrvainSpacing.space0p5),
                decoration: ShapeDecoration(
                    color: c.successSurfaceTint, shape: const StadiumBorder()),
                child: Text('Active',
                    style: o.text.labelSmMedium
                        .copyWith(color: c.successContentOnTint)),
              ),
            ],
          ),
          const SizedBox(height: OrvainSpacing.space4),
          Container(
            padding: const EdgeInsets.symmetric(
                horizontal: OrvainSpacing.space4,
                vertical: OrvainSpacing.space2p5),
            decoration: ShapeDecoration(
              color: c.surfaceSofter,
              shape: StadiumBorder(side: BorderSide(color: c.borderDefault)),
            ),
            child: Text('Search members…',
                style: o.text.bodySm.copyWith(color: c.contentMuted)),
          ),
          const SizedBox(height: OrvainSpacing.space3),
          for (final (label, on) in [
            ('Email alerts', true),
            ('Weekly digest', false)
          ])
            Container(
              padding:
                  const EdgeInsets.symmetric(vertical: OrvainSpacing.space3),
              decoration: BoxDecoration(
                border: Border(top: BorderSide(color: c.borderSubtle)),
              ),
              child: Row(
                children: [
                  Expanded(child: Text(label, style: o.text.bodySm)),
                  _Switch(on: on),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _Switch extends StatelessWidget {
  const _Switch({required this.on});

  final bool on;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return Container(
      width: 36,
      height: 20,
      padding: const EdgeInsets.all(2),
      alignment: on ? Alignment.centerRight : Alignment.centerLeft,
      decoration: ShapeDecoration(
        color: on ? c.brandSurfaceBase : c.surfaceChip,
        shape: const StadiumBorder(),
      ),
      child: Container(
        width: 16,
        height: 16,
        decoration: BoxDecoration(
          color: c.brandContentOnSolid,
          shape: BoxShape.circle,
          boxShadow: context.orvain.shadows.soft,
        ),
      ),
    );
  }
}

class _PillButton extends StatelessWidget {
  const _PillButton({required this.label, this.primary = false});

  final String label;
  final bool primary;

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    return Container(
      padding: const EdgeInsets.symmetric(
          horizontal: OrvainSpacing.space5, vertical: OrvainSpacing.space3),
      alignment: Alignment.center,
      decoration: ShapeDecoration(
        color: primary ? c.brandSurfaceBase : c.surfaceRaised,
        shape: StadiumBorder(
            side:
                primary ? BorderSide.none : BorderSide(color: c.borderDefault)),
        shadows: primary ? null : o.shadows.soft,
      ),
      child: Text(label,
          style: o.text.labelMdMedium.copyWith(
              color: primary ? c.brandContentOnSolid : c.contentPrimary)),
    );
  }
}

class _Swatches extends StatelessWidget {
  const _Swatches();

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    final swatches = [
      ('page', c.surfacePage),
      ('softer', c.surfaceSofter),
      ('raised', c.surfaceRaised),
      ('brand', c.brandSurfaceBase),
      ('success', c.successSurfaceSolid),
      ('warning', c.warningSurfaceBase),
      ('error', c.errorSurfaceSolid),
      ('text', c.contentPrimary),
    ];
    return Wrap(
      spacing: OrvainSpacing.space2,
      runSpacing: OrvainSpacing.space3,
      children: [
        for (final (name, color) in swatches)
          SizedBox(
            width: 40,
            child: Column(
              children: [
                Container(
                  height: 40,
                  decoration: ShapeDecoration(
                    color: color,
                    shape:
                        CircleBorder(side: BorderSide(color: c.borderDefault)),
                  ),
                ),
                const SizedBox(height: OrvainSpacing.space1),
                Text(name,
                    style: o.text.captionXs.copyWith(color: c.contentMuted)),
              ],
            ),
          ),
      ],
    );
  }
}

class _Radii extends StatelessWidget {
  const _Radii();

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    final radii = [
      ('sm', OrvainRadius.sm),
      ('md', OrvainRadius.md),
      ('lg', OrvainRadius.lg),
      ('xl', OrvainRadius.xl),
      ('2xl', OrvainRadius.xxl),
      ('pill', OrvainRadius.full),
    ];
    return Row(
      children: [
        for (final (name, r) in radii)
          Expanded(
            child: Column(
              children: [
                Container(
                  height: 36,
                  margin: const EdgeInsets.symmetric(
                      horizontal: OrvainSpacing.space1),
                  decoration: BoxDecoration(
                    color: c.surfaceSofter,
                    border: Border.all(color: c.borderDefault),
                    borderRadius: BorderRadius.circular(r.clamp(0, 18)),
                  ),
                ),
                const SizedBox(height: OrvainSpacing.space1),
                Text(name,
                    style: o.text.captionXs.copyWith(color: c.contentMuted)),
              ],
            ),
          ),
      ],
    );
  }
}
