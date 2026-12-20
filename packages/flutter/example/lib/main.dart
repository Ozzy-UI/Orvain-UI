// A gallery of Orvain for Flutter: every component, with a few states and
// variants each, and every block with its built-in demo. A switch in the
// header flips between the light and dark themes. It uses WidgetsApp, so it
// needs no Material import.

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

import 'block_demos.dart';
import 'component_demos.dart';

void main() => runApp(const ExampleApp());

/// The example app.
class ExampleApp extends StatefulWidget {
  /// Creates the example app.
  const ExampleApp({super.key});

  @override
  State<ExampleApp> createState() => _ExampleAppState();
}

class _ExampleAppState extends State<ExampleApp> {
  bool _dark = false;

  @override
  Widget build(BuildContext context) {
    final theme = _dark ? OrvainThemeData.dark : OrvainThemeData.light;
    return WidgetsApp(
      title: 'Orvain for Flutter',
      color: theme.colors.brandSurfaceBase,
      debugShowCheckedModeBanner: false,
      // The theme sits above the navigator, so dialogs and other routes get
      // it too.
      builder: (context, child) => OrvainTheme(
        data: theme,
        child: DefaultTextStyle(
          style: theme.text.bodyMd.copyWith(color: theme.colors.contentPrimary),
          child: child!,
        ),
      ),
      home: Gallery(
        dark: _dark,
        onDarkChanged: (v) => setState(() => _dark = v),
      ),
      pageRouteBuilder: <T>(RouteSettings settings, WidgetBuilder builder) =>
          PageRouteBuilder<T>(
        settings: settings,
        pageBuilder: (context, animation, secondary) => builder(context),
      ),
    );
  }
}

enum _Section { components, blocks }

/// The gallery page: a header with the section and theme controls, then
/// every component or every block, grouped.
class Gallery extends StatefulWidget {
  /// Creates the gallery.
  const Gallery({super.key, required this.dark, required this.onDarkChanged});

  /// Whether the dark theme is on.
  final bool dark;

  /// Called when the theme switch flips.
  final ValueChanged<bool> onDarkChanged;

  @override
  State<Gallery> createState() => _GalleryState();
}

class _GalleryState extends State<Gallery> {
  _Section _section = _Section.components;

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    final blocks = _section == _Section.blocks;
    final entries = blocks
        ? [
            for (final b in blockDemos)
              (b.group, b.title, b.widget, b.id, b.builder),
          ]
        : [
            for (final d in componentDemos)
              (d.group, d.title, d.widget, d.id, d.builder),
          ];
    return ColoredBox(
      color: c.surfacePage,
      child: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            DecoratedBox(
              decoration: BoxDecoration(
                border: Border(bottom: BorderSide(color: c.borderSubtle)),
              ),
              child: Padding(
                padding: const EdgeInsets.symmetric(
                  horizontal: OrvainSpacing.space6,
                  vertical: OrvainSpacing.space3,
                ),
                child: Wrap(
                  spacing: OrvainSpacing.space6,
                  runSpacing: OrvainSpacing.space3,
                  alignment: WrapAlignment.spaceBetween,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(
                      'Orvain for Flutter',
                      style: o.text.h6.copyWith(color: c.contentPrimary),
                    ),
                    Wrap(
                      spacing: OrvainSpacing.space6,
                      runSpacing: OrvainSpacing.space3,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        OrvainSegmentedControl<_Section>(
                          value: _section,
                          size: OrvainSegmentedSize.sm,
                          onChanged: (v) => setState(() => _section = v),
                          segments: [
                            OrvainSegment(
                              value: _Section.components,
                              label: 'Components',
                            ),
                            OrvainSegment(
                              value: _Section.blocks,
                              label: 'Blocks',
                            ),
                          ],
                        ),
                        OrvainSwitch(
                          value: widget.dark,
                          size: OrvainSwitchSize.sm,
                          label: 'Dark',
                          onChanged: widget.onDarkChanged,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            Expanded(
              child: ListView.builder(
                key: PageStorageKey(_section),
                padding: const EdgeInsets.all(OrvainSpacing.space6),
                itemCount: entries.length,
                itemBuilder: (context, i) {
                  final (group, title, name, id, builder) = entries[i];
                  final newGroup = i == 0 || entries[i - 1].$1 != group;
                  return Center(
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth: blocks ? 1120 : 760,
                      ),
                      child: _Entry(
                        key: ValueKey(id),
                        group: newGroup ? group : null,
                        title: title,
                        name: name,
                        // Components keep their docs widths, so on a narrow
                        // screen they scroll sideways.
                        child: blocks
                            ? Builder(builder: builder)
                            : SingleChildScrollView(
                                scrollDirection: Axis.horizontal,
                                child: Builder(builder: builder),
                              ),
                      ),
                    ),
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }
}

/// One component or block: its group heading (for the first of a group),
/// title, class name and demo.
class _Entry extends StatelessWidget {
  const _Entry({
    super.key,
    required this.group,
    required this.title,
    required this.name,
    required this.child,
  });

  final String? group;
  final String title;
  final String name;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final o = context.orvain;
    final c = o.colors;
    return Padding(
      padding: const EdgeInsets.only(bottom: OrvainSpacing.space10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        spacing: OrvainSpacing.space4,
        children: [
          if (group != null)
            Padding(
              padding: const EdgeInsets.only(bottom: OrvainSpacing.space2),
              child: Text(
                group!.toUpperCase(),
                style: o.text.overlineSm.copyWith(color: c.contentMuted),
              ),
            ),
          Wrap(
            spacing: OrvainSpacing.space2,
            crossAxisAlignment: WrapCrossAlignment.end,
            children: [
              Text(title, style: o.text.h6.copyWith(color: c.contentPrimary)),
              Text(name, style: o.text.bodySm.copyWith(color: c.contentMuted)),
            ],
          ),
          Align(alignment: AlignmentDirectional.centerStart, child: child),
        ],
      ),
    );
  }
}
