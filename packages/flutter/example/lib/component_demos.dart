// One demo for each Orvain component, a few states and variants each, like
// a docs page. The gallery in main.dart lists them.

import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// A component and the demo that shows it.
class ComponentDemo {
  /// A demo of [widget] (the Flutter class name) titled [title].
  const ComponentDemo({
    required this.id,
    required this.group,
    required this.title,
    required this.widget,
    required this.builder,
  });

  /// A stable id, such as `FlatButton`.
  final String id;

  /// The group the component belongs to, such as "Actions".
  final String group;

  /// The display name.
  final String title;

  /// The Flutter widget or function that implements it.
  final String widget;

  /// Builds the demo.
  final WidgetBuilder builder;
}

/// Holds one value for a demo, so the controls in it respond to taps.
class Live<T> extends StatefulWidget {
  /// A demo that starts at [initial].
  const Live({super.key, required this.initial, required this.builder});

  /// The starting value.
  final T initial;

  /// Builds the demo with the current value and a setter.
  final Widget Function(BuildContext context, T value, ValueChanged<T> set)
      builder;

  @override
  State<Live<T>> createState() => _LiveState<T>();
}

class _LiveState<T> extends State<Live<T>> {
  late T _value = widget.initial;

  @override
  Widget build(BuildContext context) =>
      widget.builder(context, _value, (v) => setState(() => _value = v));
}

void _noop() {}

Widget _wrap(List<Widget> children, {double spacing = OrvainSpacing.space2}) =>
    Wrap(
      spacing: spacing,
      runSpacing: spacing,
      crossAxisAlignment: WrapCrossAlignment.center,
      children: children,
    );

Widget _column(List<Widget> children,
        {double spacing = OrvainSpacing.space4, double? width}) =>
    SizedBox(
      width: width,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: spacing,
        children: children,
      ),
    );

/// Every component demo, in the order of the docs.
final List<ComponentDemo> componentDemos = [
  ComponentDemo(
    id: 'FlatButton',
    group: 'Actions',
    title: 'Button',
    widget: 'OrvainButton',
    builder: (context) => _column([
      _wrap([
        for (final v in OrvainButtonVariant.values)
          OrvainButton(
            label: v.name[0].toUpperCase() + v.name.substring(1),
            variant: v,
            size: OrvainButtonSize.sm,
            onPressed: _noop,
          ),
      ]),
      _wrap([
        for (final i in OrvainButtonIntent.values)
          OrvainButton(
            label: i.name[0].toUpperCase() + i.name.substring(1),
            intent: i,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: _noop,
          ),
      ]),
      _wrap([
        for (final s in [
          OrvainButtonSize.xs,
          OrvainButtonSize.sm,
          OrvainButtonSize.md,
          OrvainButtonSize.lg,
        ])
          OrvainButton(
            label: 'Size ${s.name}',
            size: s,
            variant: OrvainButtonVariant.secondary,
            onPressed: _noop,
          ),
      ]),
      _wrap([
        const OrvainButton(
          label: 'Continue',
          size: OrvainButtonSize.sm,
          trailing: OrvainGlyphIcon(OrvainGlyph.check),
          onPressed: _noop,
        ),
        const OrvainButton(
          label: 'Saving',
          loading: true,
          size: OrvainButtonSize.sm,
          onPressed: _noop,
        ),
        const OrvainButton(
          label: 'Disabled',
          size: OrvainButtonSize.sm,
          onPressed: null,
        ),
        const OrvainButton.icon(
          icon: OrvainGlyphIcon(OrvainGlyph.close),
          semanticLabel: 'Close',
          variant: OrvainButtonVariant.secondary,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.sm,
          pill: true,
          onPressed: _noop,
        ),
      ]),
    ], width: 520),
  ),
  ComponentDemo(
    id: 'Link',
    group: 'Actions',
    title: 'Link',
    widget: 'OrvainLink',
    builder: (context) {
      final o = context.orvain;
      return _column([
        Text.rich(
          TextSpan(
            style: o.text.bodyMd.copyWith(color: o.colors.contentSecondary),
            children: const [
              TextSpan(text: 'Read the '),
              WidgetSpan(
                alignment: PlaceholderAlignment.baseline,
                baseline: TextBaseline.alphabetic,
                child: OrvainLink(label: 'pricing page', onPressed: _noop),
              ),
              TextSpan(text: ' or '),
              WidgetSpan(
                alignment: PlaceholderAlignment.baseline,
                baseline: TextBaseline.alphabetic,
                child: OrvainLink(
                  label: 'contact sales',
                  tone: OrvainLinkTone.brand,
                  onPressed: _noop,
                ),
              ),
              TextSpan(text: '.'),
            ],
          ),
        ),
        _wrap(spacing: OrvainSpacing.space5, [
          const OrvainLink(
            label: 'Read reviews',
            variant: OrvainLinkVariant.standalone,
            trailingIcon: OrvainLinkIcon.chevron,
            onPressed: _noop,
          ),
          const OrvainLink(
            label: 'View all',
            leadingIcon: OrvainLinkIcon.none,
            variant: OrvainLinkVariant.standalone,
            tone: OrvainLinkTone.brand,
            trailingIcon: OrvainLinkIcon.arrow,
            onPressed: _noop,
          ),
          const OrvainLink(
            label: 'Docs',
            leadingIcon: OrvainLinkIcon.none,
            variant: OrvainLinkVariant.standalone,
            external: true,
            trailingIcon: OrvainLinkIcon.external,
            onPressed: _noop,
          ),
          Live<bool>(
            initial: false,
            builder: (context, open, set) => OrvainLink(
              label: 'More options',
              leadingIcon: OrvainLinkIcon.none,
              variant: OrvainLinkVariant.standalone,
              trailingIcon: OrvainLinkIcon.disclosure,
              expanded: open,
              onPressed: () => set(!open),
            ),
          ),
        ]),
        _wrap(spacing: OrvainSpacing.space5, [
          for (final t in [
            OrvainLinkTone.success,
            OrvainLinkTone.warning,
            OrvainLinkTone.error,
          ])
            OrvainLink(
              label: t.name[0].toUpperCase() + t.name.substring(1),
              variant: OrvainLinkVariant.standalone,
              tone: t,
              onPressed: _noop,
            ),
          const OrvainLink(
            label: 'Disabled',
            variant: OrvainLinkVariant.standalone,
            onPressed: null,
          ),
        ]),
      ]);
    },
  ),
  ComponentDemo(
    id: 'SegmentedControl',
    group: 'Actions',
    title: 'Segmented control',
    widget: 'OrvainSegmentedControl',
    builder: (context) => Live<String>(
      initial: 'week',
      builder: (context, view, set) => _column([
        for (final size in OrvainSegmentedSize.values)
          OrvainSegmentedControl<String>(
            value: view,
            size: size,
            onChanged: set,
            segments: const [
              OrvainSegment(value: 'day', label: 'Day'),
              OrvainSegment(value: 'week', label: 'Week'),
              OrvainSegment(value: 'month', label: 'Month'),
              OrvainSegment(value: 'year', label: 'Year', enabled: false),
            ],
          ),
        OrvainSegmentedControl<String>(
          value: view,
          pill: false,
          onChanged: set,
          segments: const [
            OrvainSegment(value: 'day', label: 'Day'),
            OrvainSegment(value: 'week', label: 'Week'),
            OrvainSegment(value: 'month', label: 'Month'),
          ],
        ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'Badge',
    group: 'Display',
    title: 'Badge',
    widget: 'OrvainBadge',
    builder: (context) => _column(spacing: OrvainSpacing.space3, [
      for (final a in OrvainBadgeAppearance.values)
        _wrap([
          for (final i in OrvainBadgeIntent.values)
            OrvainBadge(
              label: i.name[0].toUpperCase() + i.name.substring(1),
              intent: i,
              appearance: a,
            ),
        ]),
      _wrap([
        for (final s in OrvainBadgeSize.values)
          OrvainBadge(label: 'Size ${s.name}', size: s),
        const OrvainBadge(
          label: 'Verified',
          intent: OrvainBadgeIntent.success,
          icon: OrvainGlyphIcon(OrvainGlyph.check),
        ),
        const OrvainBadge(label: 'Square', pill: false),
        const OrvainBadge(label: 'Disabled', disabled: true),
      ]),
    ]),
  ),
  ComponentDemo(
    id: 'Tag',
    group: 'Display',
    title: 'Tag',
    widget: 'OrvainTag',
    builder: (context) => _column(
        spacing: OrvainSpacing.space3,
        [
          _wrap([
            for (final t in OrvainTagTone.values)
              OrvainTag(
                label: t.name[0].toUpperCase() + t.name.substring(1),
                tone: t,
              ),
          ]),
          _wrap([
            const OrvainTag(
                label: 'Paid', dot: true, tone: OrvainTagTone.success),
            const OrvainTag(label: 'Ocean', swatch: Color(0xFF2F80ED)),
            OrvainTag(
              label: 'Ada Lovelace',
              rounded: true,
              avatar: const OrvainAvatar(name: 'Ada Lovelace', size: 20),
              onDismiss: () {},
              dismissLabel: 'Remove Ada',
            ),
            const OrvainTag(label: 'Inbox', count: '12'),
            OrvainTag(label: 'Status', menu: true, onPressed: () {}),
          ]),
          Live<Set<String>>(
            initial: const {'Design'},
            builder: (context, on, set) => _wrap([
              for (final label in ['Design', 'Research', 'Engineering'])
                OrvainTag(
                  label: label,
                  rounded: true,
                  showCheck: true,
                  selected: on.contains(label),
                  onSelectedChange: (v) => set(
                    v ? ({...on, label}) : (on.difference({label})),
                  ),
                ),
            ]),
          ),
          _wrap([
            const OrvainTag(label: 'Outlined', outlined: true),
            const OrvainTag(label: 'Add label', dashed: true),
            const OrvainTag(label: 'Raised', raised: true),
            const OrvainTag(label: 'Disabled', disabled: true),
            for (final s in OrvainTagSize.values)
              OrvainTag(label: 'Size ${s.name}', size: s, outlined: true),
          ]),
        ],
        width: 520),
  ),
  ComponentDemo(
    id: 'Avatar',
    group: 'Display',
    title: 'Avatar',
    widget: 'OrvainAvatar',
    builder: (context) => _column([
      _wrap(spacing: OrvainSpacing.space3, [
        for (final (i, s) in [24.0, 32.0, 40.0, 48.0, 56.0].indexed)
          OrvainAvatar(
            name: 'Ada Lovelace',
            size: s,
            tone: OrvainAvatarTone.values[i % OrvainAvatarTone.values.length],
          ),
      ]),
      _wrap(spacing: OrvainSpacing.space3, [
        for (final (i, p) in OrvainPresence.values.indexed)
          OrvainAvatar(
            name: [
              'Grace Hopper',
              'Alan Turing',
              'Katherine Johnson',
              'Linus'
            ][i],
            tone: OrvainAvatarTone.values[i],
            presence: p,
          ),
        const OrvainAvatar(initials: 'OR', presence: OrvainPresence.online),
      ]),
    ]),
  ),
  ComponentDemo(
    id: 'AvatarGroup',
    group: 'Display',
    title: 'Avatar group',
    widget: 'OrvainAvatarGroup',
    builder: (context) {
      const people = [
        OrvainAvatarGroupItem(
            name: 'Ada Lovelace', tone: OrvainAvatarTone.brand),
        OrvainAvatarGroupItem(name: 'Alan Turing'),
        OrvainAvatarGroupItem(
          name: 'Grace Hopper',
          tone: OrvainAvatarTone.success,
        ),
        OrvainAvatarGroupItem(
          name: 'Katherine Johnson',
          tone: OrvainAvatarTone.warning,
        ),
        OrvainAvatarGroupItem(name: 'Linus Pauling'),
        OrvainAvatarGroupItem(name: 'Mary Somerville'),
      ];
      return _column([
        const OrvainAvatarGroup(avatars: people, total: 13),
        const OrvainAvatarGroup(
          avatars: people,
          size: 32,
          ring: true,
          counter: OrvainAvatarGroupCounter.chip,
        ),
        const OrvainAvatarGroup(
          avatars: people,
          size: 32,
          max: 3,
          counter: OrvainAvatarGroupCounter.text,
        ),
        const OrvainAvatarGroup(avatars: people, size: 24, max: 5),
      ]);
    },
  ),
  ComponentDemo(
    id: 'AvatarButton',
    group: 'Display',
    title: 'Avatar button',
    widget: 'OrvainAvatarButton',
    builder: (context) => _column([
      _wrap(spacing: OrvainSpacing.space3, [
        for (final s in [24.0, 32.0, 40.0])
          OrvainAvatarButton(name: 'Chris Bell', size: s, onPressed: _noop),
        const OrvainAvatarButton(
          name: 'Ada Lovelace',
          tone: OrvainAvatarTone.brand,
          presence: OrvainPresence.online,
          size: 40,
          onPressed: _noop,
        ),
        // The count pill fills a loose width, so a Row keeps it snug.
        const Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space3,
          children: [
            OrvainAvatarButton.count(
              '3',
              size: 40,
              semanticLabel: '3 more members',
              onPressed: _noop,
            ),
            OrvainAvatarButton.count(
              '12',
              size: 40,
              expanded: true,
              semanticLabel: '12 more members, open',
              onPressed: _noop,
            ),
          ],
        ),
        const OrvainAvatarButton(
          name: 'Off Line',
          size: 40,
          onPressed: null,
        ),
      ]),
    ]),
  ),
  ComponentDemo(
    id: 'ContentDivider',
    group: 'Display',
    title: 'Content divider',
    widget: 'OrvainContentDivider',
    builder: (context) => _column(width: 400, [
      const OrvainContentDivider(),
      const OrvainContentDivider(
        type: OrvainContentDividerType.centerLabel,
        label: 'Today',
      ),
      const OrvainContentDivider(type: OrvainContentDividerType.orb),
      const OrvainContentDivider(
        type: OrvainContentDividerType.leftLabel,
        label: 'Or',
      ),
      const OrvainContentDivider(
        type: OrvainContentDividerType.solidText,
        label: 'Amount & Account',
      ),
      const OrvainContentDivider(
        type: OrvainContentDividerType.control,
        child: OrvainButton(
          label: 'Add section',
          variant: OrvainButtonVariant.secondary,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.xs,
          pill: true,
          onPressed: _noop,
        ),
      ),
    ]),
  ),
  ComponentDemo(
    id: 'ContentLabel',
    group: 'Display',
    title: 'Content label',
    widget: 'OrvainContentLabel',
    builder: (context) => _column(width: 360, [
      const OrvainContentLabel(
        leading: OrvainAvatar(name: 'Ada Lovelace', size: 40),
        label: 'Ada Lovelace',
        description: 'ada@example.com',
      ),
      OrvainContentLabel(
        leading: const OrvainFileTypeIcon(type: 'pdf'),
        label: 'Q3 report.pdf',
        description: '2.4 MB · Uploaded today',
        interactive: true,
        onPressed: () {},
        actions: const [
          OrvainContentLabelAction(
            icon: OrvainGlyphIcon(OrvainGlyph.close),
            label: 'Remove',
            onPressed: _noop,
          ),
        ],
      ),
      const OrvainContentLabel(
        leading: OrvainAvatar(
          initials: 'GH',
          size: 40,
          tone: OrvainAvatarTone.brand,
        ),
        label: 'GitHub',
        description: 'Connected on 3 May',
      ),
    ]),
  ),
  ComponentDemo(
    id: 'KbdKey',
    group: 'Display',
    title: 'Keyboard key',
    widget: 'OrvainKbdKey',
    builder: (context) => _column([
      _wrap([
        const OrvainKbdKey(label: '⌘K'),
        const OrvainKbdKey(label: 'Esc'),
        const OrvainKbdKey(label: 'Enter'),
        for (final a in OrvainKbdArrow.values)
          OrvainKbdKey(arrow: a, semanticLabel: '${a.name} arrow'),
      ]),
      _wrap([
        const OrvainKbdKey(label: '⌘R', shadow: true),
        const OrvainKbdKey(label: 'Shift', shadow: true),
        const OrvainKbdKey(label: 'Tab', quiet: true),
        const OrvainKbdKey(label: '⌘', size: OrvainKbdKeySize.xs),
        const OrvainKbdKey(label: 'K', size: OrvainKbdKeySize.xs),
        const OrvainKbdKey(label: '/', size: OrvainKbdKeySize.xxs),
      ]),
    ]),
  ),
  ComponentDemo(
    id: 'KbdShortcutGroup',
    group: 'Display',
    title: 'Keyboard shortcut',
    widget: 'OrvainKbdShortcutGroup',
    builder: (context) => _column([
      OrvainKbdShortcutGroup(items: [
        const OrvainKbdShortcut(label: 'Navigate', keys: [
          OrvainKbdShortcutKey(arrow: OrvainKbdArrow.up, semanticLabel: 'Up'),
          OrvainKbdShortcutKey(
            arrow: OrvainKbdArrow.down,
            semanticLabel: 'Down',
          ),
        ]),
        OrvainKbdShortcut.text(['↵'], label: 'Select'),
        OrvainKbdShortcut.text(['Esc'], label: 'Close'),
      ]),
      OrvainKbdShortcutGroup(
        separator: '·',
        shadow: true,
        items: [
          OrvainKbdShortcut.text(['⌘', 'K'], label: 'Search'),
          OrvainKbdShortcut.text(['⌘', 'Shift', 'P'], label: 'Commands'),
        ],
      ),
      OrvainKbdShortcutGroup(
        size: OrvainKbdKeySize.xs,
        quiet: true,
        items: [
          OrvainKbdShortcut.text(['⌘', 'C'], label: 'Copy'),
          OrvainKbdShortcut.text(['⌘', 'V'], label: 'Paste'),
        ],
      ),
    ]),
  ),
  ComponentDemo(
    id: 'TableSortHeader',
    group: 'Display',
    title: 'Table sort header',
    widget: 'OrvainTableSortHeader',
    builder: (context) => Live<(int, OrvainSortDirection)>(
      initial: (0, OrvainSortDirection.ascending),
      builder: (context, sort, set) {
        final c = context.orvain.colors;
        OrvainSortDirection dir(int i) =>
            sort.$1 == i ? sort.$2 : OrvainSortDirection.none;
        void cycle(int i) {
          final next = switch (dir(i)) {
            OrvainSortDirection.none => OrvainSortDirection.ascending,
            OrvainSortDirection.ascending => OrvainSortDirection.descending,
            OrvainSortDirection.descending => OrvainSortDirection.none,
          };
          set((i, next));
        }

        return Container(
          width: 560,
          padding: const EdgeInsets.symmetric(
            horizontal: OrvainSpacing.space3,
            vertical: OrvainSpacing.space2,
          ),
          decoration: BoxDecoration(
            color: c.surfaceSubtle,
            borderRadius: BorderRadius.circular(OrvainRadius.lg),
          ),
          child: Row(
            children: [
              Expanded(
                child: OrvainTableSortHeader(
                  label: 'Company name',
                  sort: dir(0),
                  onSort: () => cycle(0),
                ),
              ),
              const SizedBox(
                width: 100,
                child: OrvainTableSortHeader(label: 'Status'),
              ),
              SizedBox(
                width: 130,
                child: OrvainTableSortHeader(
                  label: 'Updated',
                  sort: dir(1),
                  onSort: () => cycle(1),
                ),
              ),
              SizedBox(
                width: 130,
                child: OrvainTableSortHeader(
                  label: 'Amount',
                  alignEnd: true,
                  bold: true,
                  sort: dir(2),
                  onSort: () => cycle(2),
                ),
              ),
            ],
          ),
        );
      },
    ),
  ),
  ComponentDemo(
    id: 'RatingBar',
    group: 'Display',
    title: 'Rating bar',
    widget: 'OrvainRatingBar',
    builder: (context) => _column([
      for (final (type, look, start) in [
        (OrvainRatingBarType.emoji, OrvainRatingBarLook.tray, 4),
        (OrvainRatingBarType.number, OrvainRatingBarLook.grid, 3),
        (OrvainRatingBarType.star, OrvainRatingBarLook.tray, 4),
        (OrvainRatingBarType.heart, OrvainRatingBarLook.round, 2),
      ])
        Live<int>(
          initial: start,
          builder: (context, v, set) =>
              OrvainRatingBar(type: type, look: look, value: v, onChanged: set),
        ),
    ]),
  ),
  ComponentDemo(
    id: 'Card',
    group: 'Display',
    title: 'Card',
    widget: 'OrvainCard',
    builder: (context) {
      final o = context.orvain;
      // The card sets the text colour (light text on ink and selected
      // cards), so the copy only picks a style.
      Widget body(String title, String text) => Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OrvainSpacing.space1,
            children: [
              Text(title, style: o.text.labelMdMedium),
              Opacity(
                opacity: 0.68,
                child: Text(text, style: o.text.bodySm),
              ),
            ],
          );
      return SizedBox(
        width: 540,
        child: _wrap(spacing: OrvainSpacing.space4, [
          for (final v in OrvainCardVariant.values)
            SizedBox(
              width: 170,
              child: OrvainCard(
                variant: v,
                padding: const EdgeInsets.all(OrvainSpacing.space4),
                child: body(
                  v.name[0].toUpperCase() + v.name.substring(1),
                  'Plan: Pro, billed monthly.',
                ),
              ),
            ),
          SizedBox(
            width: 170,
            child: OrvainCard(
              selected: true,
              onPressed: () {},
              semanticLabel: 'Selected plan',
              padding: const EdgeInsets.all(OrvainSpacing.space4),
              child: body('Selected', 'Tap to choose a plan.'),
            ),
          ),
        ]),
      );
    },
  ),
  ComponentDemo(
    id: 'Tooltip',
    group: 'Feedback',
    title: 'Tooltip',
    widget: 'OrvainTooltip, OrvainTooltipBubble',
    builder: (context) {
      Widget anchored(Widget bubble, String label) => Column(
            mainAxisSize: MainAxisSize.min,
            spacing: OrvainSpacing.space1,
            children: [
              OrvainButton(
                label: label,
                variant: OrvainButtonVariant.secondary,
                intent: OrvainButtonIntent.neutral,
                size: OrvainButtonSize.xs,
                pill: true,
                onPressed: _noop,
              ),
              bubble,
            ],
          );
      return _column([
        _wrap(spacing: OrvainSpacing.space6, [
          anchored(
            const OrvainTooltipBubble(
              message: 'Copy link',
              align: OrvainTooltipAlign.center,
            ),
            'Light',
          ),
          anchored(
            const OrvainTooltipBubble(
              message: 'Copy link',
              dark: true,
              align: OrvainTooltipAlign.center,
            ),
            'Dark',
          ),
          anchored(
            const OrvainTooltipBubble(
              message: 'Search',
              size: OrvainTooltipSize.xs,
              pill: true,
              dark: true,
              align: OrvainTooltipAlign.center,
              shortcut: OrvainKbdKey(
                label: '⌘K',
                size: OrvainKbdKeySize.xxs,
                onInk: true,
              ),
            ),
            'Shortcut',
          ),
        ]),
        SizedBox(
          width: 300,
          child: OrvainTooltipBubble(
            title: 'New: shared folders',
            message: 'Invite people to a folder and they see everything in it.',
            icon: const OrvainGlyphIcon(OrvainGlyph.info),
            side: OrvainTooltipSide.top,
            onDismiss: () {},
          ),
        ),
        _wrap([
          for (final side in OrvainTooltipSide.values)
            OrvainTooltip(
              message: 'Shown on the ${side.name}',
              side: side,
              child: OrvainButton(
                label: 'Hover: ${side.name}',
                variant: OrvainButtonVariant.white,
                size: OrvainButtonSize.xs,
                pill: true,
                onPressed: _noop,
              ),
            ),
        ]),
      ]);
    },
  ),
  ComponentDemo(
    id: 'Alert',
    group: 'Feedback',
    title: 'Alert',
    widget: 'OrvainAlert',
    builder: (context) => _column(width: 480, spacing: OrvainSpacing.space3, [
      const OrvainAlert(
        title: 'A new version is ready',
        body: 'Refresh to get the latest features.',
        intent: OrvainAlertIntent.update,
      ),
      OrvainAlert(
        title: 'Your trial ends in 3 days',
        body: 'Add a card to keep your projects.',
        intent: OrvainAlertIntent.warning,
        actions: const [
          OrvainButton(
            label: 'Add card',
            size: OrvainButtonSize.xs,
            pill: true,
            intent: OrvainButtonIntent.neutral,
            onPressed: _noop,
          ),
        ],
        onDismiss: () {},
      ),
      const OrvainAlert(
        title: 'Payment received',
        body: 'Invoice #1042 is paid.',
        intent: OrvainAlertIntent.success,
        look: OrvainAlertLook.card,
      ),
      OrvainAlert(
        title: 'Could not save changes',
        intent: OrvainAlertIntent.error,
        look: OrvainAlertLook.card,
        actionsPlacement: OrvainAlertActionsPlacement.inline,
        actions: const [
          OrvainButton(
            label: 'Retry',
            size: OrvainButtonSize.xs,
            pill: true,
            variant: OrvainButtonVariant.secondary,
            intent: OrvainButtonIntent.neutral,
            onPressed: _noop,
          ),
        ],
        onDismiss: () {},
      ),
      const OrvainAlert(
        title: 'Your workspace syncs every hour',
        intent: OrvainAlertIntent.info,
      ),
    ]),
  ),
  ComponentDemo(
    id: 'Toast',
    group: 'Feedback',
    title: 'Toast',
    widget: 'OrvainToast.show',
    builder: (context) => _wrap([
      for (final (intent, title, description) in [
        (
          OrvainToastIntent.success,
          'Changes saved',
          'Your profile is up to date.'
        ),
        (OrvainToastIntent.info, 'Syncing', 'This can take a minute.'),
        (OrvainToastIntent.warning, 'Storage almost full', null),
        (OrvainToastIntent.error, 'Upload failed', 'Check the connection.'),
      ])
        Builder(
          builder: (context) => OrvainButton(
            label: intent.name[0].toUpperCase() + intent.name.substring(1),
            variant: OrvainButtonVariant.white,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: () => OrvainToast.show(
              context,
              title: title,
              description: description,
              intent: intent,
            ),
          ),
        ),
      Builder(
        builder: (context) => OrvainButton(
          label: 'With action',
          variant: OrvainButtonVariant.white,
          size: OrvainButtonSize.sm,
          pill: true,
          onPressed: () => OrvainToast.show(
            context,
            title: 'Message archived',
            action: OrvainToastAction(label: 'Undo', onPressed: () {}),
          ),
        ),
      ),
    ]),
  ),
  ComponentDemo(
    id: 'Modal',
    group: 'Feedback',
    title: 'Modal',
    widget: 'showOrvainDialog, OrvainDialog',
    builder: (context) => _column([
      _wrap([
        for (final tone in OrvainDialogTone.values)
          Builder(
            builder: (context) => OrvainButton(
              label: 'Open ${tone.name}',
              variant: OrvainButtonVariant.white,
              size: OrvainButtonSize.sm,
              pill: true,
              onPressed: () => openSampleDialog(context, tone: tone),
            ),
          ),
      ]),
      sampleDialog(context, tone: OrvainDialogTone.error),
    ]),
  ),
  ComponentDemo(
    id: 'ContextPopover',
    group: 'Feedback',
    title: 'Context popover',
    widget: 'OrvainContextPopover',
    builder: (context) => _column([
      _wrap(spacing: OrvainSpacing.space4, [
        OrvainContextPopover(
          title: 'Pin what matters',
          description: 'Pinned projects stay at the top of every list.',
          icon: const OrvainGlyphIcon(OrvainGlyph.info),
          step: '1 of 4',
          onClose: () {},
          onNext: () {},
          showBack: false,
          side: OrvainPopoverSide.right,
          align: OrvainPopoverAlign.start,
        ),
        OrvainContextPopover(
          title: 'Invite your team',
          description: 'Share a link or add people by email.',
          footer: OrvainContextPopoverFooter.stepper,
          stepCount: 4,
          currentStep: 2,
          onClose: () {},
          onBack: () {},
          onNext: () {},
          side: OrvainPopoverSide.top,
        ),
      ]),
      Live<bool>(
        initial: false,
        builder: (context, open, set) => OrvainContextPopoverAnchor(
          open: open,
          onDismiss: () => set(false),
          popover: OrvainContextPopover(
            description: 'Pin a project to keep it at the top.',
            onClose: () => set(false),
          ),
          child: OrvainButton(
            label: open ? 'Hide tip' : 'Show tip',
            variant: OrvainButtonVariant.secondary,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            onPressed: () => set(!open),
          ),
        ),
      ),
    ]),
  ),
  ComponentDemo(
    id: 'Input',
    group: 'Forms',
    title: 'Input',
    widget: 'OrvainTextField',
    builder: (context) => Texts(
      initial: const ['Ada Lovelace', 'secret'],
      builder: (context, t) => _column(width: 360, [
        const OrvainTextField(
          label: 'Email',
          placeholder: 'you@example.com',
          message: 'We never share it.',
        ),
        OrvainTextField(
          label: 'Full name',
          controller: t[0],
          state: OrvainFieldState.success,
          message: 'Looks good.',
        ),
        OrvainTextField(
          label: 'Password',
          controller: t[1],
          obscureText: true,
          state: OrvainFieldState.error,
          message: 'Use at least 8 characters.',
        ),
        const OrvainTextField(
          label: 'Workspace',
          placeholder: 'Disabled',
          enabled: false,
          size: OrvainFieldSize.sm,
        ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'TextArea',
    group: 'Forms',
    title: 'Text area',
    widget: 'OrvainTextArea',
    builder: (context) => Texts(
      initial: const ['Too short'],
      builder: (context, t) => _column(width: 400, [
        const OrvainTextArea(
          label: 'Feedback',
          required: true,
          hint: 'What could we do better?',
          placeholder: 'Tell us more…',
          maxLength: 200,
          minRows: 3,
          message: 'Your answer goes straight to the team.',
        ),
        OrvainTextArea(
          label: 'Bio',
          optional: true,
          controller: t[0],
          state: OrvainFieldState.error,
          message: 'Write at least 20 characters.',
          minRows: 2,
          maxLength: 160,
        ),
        const OrvainTextArea(
          placeholder: 'Disabled',
          enabled: false,
          compact: true,
          minRows: 2,
        ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'FieldLabel',
    group: 'Forms',
    title: 'Field label',
    widget: 'OrvainFieldLabel',
    builder: (context) => _column(width: 360, [
      const OrvainFieldLabel(label: 'Email'),
      const OrvainFieldLabel(label: 'Email', required: true, showInfo: true),
      const OrvainFieldLabel(label: 'Company', optional: true),
      const OrvainFieldLabel(
        label: 'API key',
        showInfo: true,
        infoFancy: true,
        hint: 'Find it in your workspace settings.',
      ),
      const OrvainFieldLabel(
        label: 'Password',
        required: true,
        action: OrvainLink(
          label: 'Forgot it?',
          tone: OrvainLinkTone.brand,
          onPressed: _noop,
        ),
      ),
      const OrvainFieldLabel(label: 'Disabled', enabled: false),
    ]),
  ),
  ComponentDemo(
    id: 'FieldHintText',
    group: 'Forms',
    title: 'Field hint text',
    widget: 'OrvainFieldHintText',
    builder: (context) => _column(width: 360, spacing: OrvainSpacing.space3, [
      const OrvainFieldHintText(hint: 'We never share it.', info: 'Info'),
      const OrvainFieldHintText(
        state: OrvainHintState.error,
        hint: 'Tell us a little more.',
      ),
      const OrvainFieldHintText(
        state: OrvainHintState.success,
        hint: 'That name is free.',
      ),
      const OrvainFieldHintText(
        state: OrvainHintState.warning,
        hint: 'This replaces the current file.',
      ),
      const OrvainFieldHintText(
        state: OrvainHintState.disabled,
        hint: 'Editing is off.',
      ),
      const OrvainFieldHintText(
        hint: 'Keep it short.',
        count: 212,
        countMax: 280,
      ),
      const OrvainFieldHintText(
        state: OrvainHintState.error,
        count: 291,
        countMax: 280,
      ),
    ]),
  ),
  ComponentDemo(
    id: 'OtpInput',
    group: 'Forms',
    title: 'Code (OTP) input',
    widget: 'OrvainOtpInput',
    builder: (context) => Texts(
      initial: const ['4821', '123456', 'A7K2Q9'],
      builder: (context, t) =>
          _column(width: 400, spacing: OrvainSpacing.space6, [
        OrvainOtpInput(
          controller: t[0],
          label: 'Verification code',
          message: 'We sent a code to your phone.',
        ),
        OrvainOtpInput(
          controller: t[1],
          size: OrvainOtpSize.md,
          separatorAfter: 3,
          error: true,
          message: 'That code is not right.',
        ),
        OrvainOtpInput(
          controller: t[2],
          mode: OrvainOtpMode.alphanumeric,
          size: OrvainOtpSize.md,
          pill: true,
          valid: true,
          message: 'Code accepted.',
        ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'Checkbox',
    group: 'Forms',
    title: 'Checkbox',
    widget: 'OrvainCheckbox',
    builder: (context) => Live<List<bool?>>(
      initial: const [false, true, null],
      builder: (context, v, set) {
        Widget box(int i, {bool brand = false}) => OrvainCheckbox(
              value: v[i],
              brand: brand,
              onChanged: (n) => set([...v]..[i] = n),
            );
        return _column([
          _wrap(spacing: OrvainSpacing.space4, [
            box(0),
            box(1),
            box(2),
            box(1, brand: true),
            box(2, brand: true),
          ]),
          _wrap(spacing: OrvainSpacing.space4, [
            OrvainCheckbox(value: false, invalid: true, onChanged: (_) {}),
            const OrvainCheckbox(value: false, onChanged: null),
            const OrvainCheckbox(value: true, onChanged: null),
            const OrvainCheckbox(value: null, onChanged: null),
          ]),
        ]);
      },
    ),
  ),
  ComponentDemo(
    id: 'CheckboxWithLabel',
    group: 'Forms',
    title: 'Checkbox with label',
    widget: 'OrvainCheckbox',
    builder: (context) => Live<List<bool?>>(
      initial: const [null, true, false],
      builder: (context, v, set) => _column(spacing: OrvainSpacing.space3, [
        OrvainCheckbox(
          value: v[0],
          label: 'Select all',
          onChanged: (n) => set([...v]..[0] = n),
        ),
        OrvainCheckbox(
          value: v[1],
          label: 'I agree to the terms',
          description: 'You can read them at any time.',
          brand: true,
          onChanged: (n) => set([...v]..[1] = n),
        ),
        OrvainCheckbox(
          value: v[2],
          label: 'Send me product news',
          invalid: true,
          onChanged: (n) => set([...v]..[2] = n),
        ),
        const OrvainCheckbox(
          value: true,
          label: 'Managed by your admin',
          description: 'You cannot change this.',
          onChanged: null,
        ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'Radio',
    group: 'Forms',
    title: 'Radio',
    widget: 'OrvainRadio',
    builder: (context) => Live<String>(
      initial: 'b',
      builder: (context, v, set) => _column([
        _wrap(spacing: OrvainSpacing.space4, [
          for (final id in ['a', 'b'])
            OrvainRadio<String>(value: id, groupValue: v, onChanged: set),
          OrvainRadio<String>(
            value: 'b',
            groupValue: v,
            brand: true,
            onChanged: set,
          ),
          OrvainRadio<String>(
            value: 'b',
            groupValue: v,
            size: OrvainRadioSize.lg,
            onChanged: set,
          ),
          OrvainRadio<String>(
            value: 'x',
            groupValue: v,
            invalid: true,
            onChanged: set,
          ),
          const OrvainRadio<String>(value: 'y', enabled: false),
          const OrvainRadio<String>(
              value: 'y', groupValue: 'y', enabled: false),
        ]),
        OrvainRadio<String>(
          value: 'c',
          groupValue: v,
          label: 'Email me',
          description: 'You can change this later.',
          onChanged: set,
        ),
        OrvainRadio<String>(
          value: 'd',
          groupValue: v,
          label: 'Text me',
          shadow: true,
          onChanged: set,
        ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'RadioGroup',
    group: 'Forms',
    title: 'Radio group',
    widget: 'OrvainRadioGroup',
    builder: (context) => Live<String?>(
      initial: 'email',
      builder: (context, v, set) =>
          _column(width: 400, spacing: OrvainSpacing.space6, [
        OrvainRadioGroup<String>(
          label: 'Notifications',
          description: 'How should we reach you?',
          value: v,
          onChanged: set,
          children: const [
            OrvainRadio(value: 'email', label: 'Email me'),
            OrvainRadio(value: 'sms', label: 'Text me'),
            OrvainRadio(value: 'none', label: 'Do not notify me'),
          ],
        ),
        OrvainRadioGroup<String>(
          label: 'Plan',
          direction: Axis.horizontal,
          required: true,
          invalid: true,
          errorText: 'Choose a plan.',
          value: null,
          onChanged: (_) {},
          children: const [
            OrvainRadio(value: 'free', label: 'Free'),
            OrvainRadio(value: 'pro', label: 'Pro'),
            OrvainRadio(value: 'team', label: 'Team'),
          ],
        ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'Switch',
    group: 'Forms',
    title: 'Switch',
    widget: 'OrvainSwitch',
    builder: (context) => Live<List<bool>>(
      initial: const [true, false, true, false],
      builder: (context, v, set) => _column([
        for (final size in OrvainSwitchSize.values)
          _wrap(spacing: OrvainSpacing.space4, [
            for (final i in [0, 1])
              OrvainSwitch(
                value: v[i],
                size: size,
                onChanged: (n) => set([...v]..[i] = n),
              ),
            for (final i in [2, 3])
              OrvainSwitch(
                value: v[i],
                size: size,
                intent: OrvainSwitchIntent.brand,
                onChanged: (n) => set([...v]..[i] = n),
              ),
            OrvainSwitch(value: true, size: size, onChanged: null),
            OrvainSwitch(value: false, size: size, onChanged: null),
          ]),
        _wrap(spacing: OrvainSpacing.space6, [
          OrvainSwitch(
            value: v[0],
            label: 'Wi-Fi',
            onChanged: (n) => set([...v]..[0] = n),
          ),
          OrvainSwitch(
            value: v[2],
            label: 'Sync',
            intent: OrvainSwitchIntent.brand,
            onChanged: (n) => set([...v]..[2] = n),
          ),
        ]),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'Slider',
    group: 'Forms',
    title: 'Slider',
    widget: 'OrvainSlider, OrvainRangeSlider',
    builder: (context) => _column(width: 340, spacing: OrvainSpacing.space6, [
      Live<double>(
        initial: 40,
        builder: (context, v, set) =>
            OrvainSlider(label: 'Volume', value: v, onChanged: set),
      ),
      Live<double>(
        initial: 640,
        builder: (context, v, set) => OrvainSlider(
          label: 'Budget',
          optional: true,
          value: v,
          max: 1000,
          step: 10,
          tooltip: true,
          formatValue: (x) => '\$${x.round()}',
          onChanged: set,
        ),
      ),
      Live<OrvainSliderRange>(
        initial: const OrvainSliderRange(200, 700),
        builder: (context, v, set) => OrvainRangeSlider(
          label: 'Price',
          values: v,
          max: 1000,
          onChanged: set,
        ),
      ),
      const OrvainSlider(label: 'Disabled', value: 30, onChanged: null),
    ]),
  ),
  ComponentDemo(
    id: 'DatePicker',
    group: 'Forms',
    title: 'Date picker',
    widget: 'OrvainDatePicker',
    builder: (context) => Live<DateTime?>(
      initial: DateTime(2026, 2, 5),
      builder: (context, v, set) => OrvainDatePicker(
        value: v,
        today: DateTime(2026, 2, 14),
        markedDates: [DateTime(2026, 2, 14), DateTime(2026, 2, 20)],
        onChanged: set,
      ),
    ),
  ),
  ComponentDemo(
    id: 'RangePicker',
    group: 'Forms',
    title: 'Date range picker',
    widget: 'OrvainRangePicker',
    builder: (context) => Live<OrvainDateRange>(
      initial: OrvainDateRange(
        start: DateTime(2026, 2, 16),
        end: DateTime(2026, 3, 7),
      ),
      builder: (context, v, set) => OrvainRangePicker(
        value: v,
        initialMonth: DateTime(2026, 2),
        today: DateTime(2026, 2, 5),
        onChanged: set,
      ),
    ),
  ),
  ComponentDemo(
    id: 'SelectOption',
    group: 'Forms',
    title: 'Select option',
    widget: 'OrvainSelectOption',
    builder: (context) => Live<String>(
      initial: 'cherry',
      builder: (context, v, set) => SizedBox(
        width: 300,
        child: OrvainCard(
          variant: OrvainCardVariant.elevated,
          radius: OrvainRadius.lg,
          padding: const EdgeInsets.all(OrvainSpacing.space1),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              OrvainSelectOption(
                label: 'Apple',
                selected: v == 'apple',
                onPressed: () => set('apple'),
              ),
              OrvainSelectOption(
                label: 'Cherry',
                selected: v == 'cherry',
                tone: OrvainSelectOptionTone.brand,
                onPressed: () => set('cherry'),
              ),
              OrvainSelectOption(
                label: 'Mango',
                description: 'In season from May',
                badge: 'New',
                selected: v == 'mango',
                onPressed: () => set('mango'),
              ),
              OrvainSelectOption(
                label: 'Peach',
                subLabel: 'Stone fruit',
                active: true,
                selected: v == 'peach',
                onPressed: () => set('peach'),
              ),
              const OrvainSelectOption(label: 'Durian', enabled: false),
              OrvainSelectOption(
                label: 'Multiple choice',
                multiple: true,
                selected: true,
                onPressed: () {},
              ),
            ],
          ),
        ),
      ),
    ),
  ),
  ComponentDemo(
    id: 'FileTypeIcon',
    group: 'Forms',
    title: 'File type icons',
    widget: 'OrvainFileTypeIcon',
    builder: (context) => _column([
      SizedBox(
        width: 440,
        child: _wrap(spacing: OrvainSpacing.space3, [
          for (final t in [
            'pdf',
            'doc',
            'xls',
            'ppt',
            'jpg',
            'svg',
            'mp3',
            'mp4',
            'zip',
            'fig',
            'json',
            'txt',
          ])
            OrvainFileTypeIcon(type: t),
        ]),
      ),
      _wrap(spacing: OrvainSpacing.space3, [
        for (final s in [56.0, 40.0, 32.0, 24.0, 18.0])
          OrvainFileTypeIcon(type: 'report.xlsx', size: s),
      ]),
    ]),
  ),
  ComponentDemo(
    id: 'FileDropZone',
    group: 'Forms',
    title: 'File drop zone',
    widget: 'OrvainFileDropZone',
    builder: (context) => _column(width: 380, [
      OrvainFileDropZone(caption: '(Max. File size: 25 MB)', onTap: () {}),
      OrvainFileDropZone(
        caption: '(Max. File size: 25 MB)',
        dragOver: true,
        onTap: () {},
      ),
      OrvainFileDropZone(
        layout: OrvainFileDropZoneLayout.row,
        caption: 'PDF, PNG up to 10 MB',
        onTap: () {},
      ),
      Row(
        spacing: OrvainSpacing.space3,
        children: [
          Expanded(
            child: OrvainFileDropZone(
              layout: OrvainFileDropZoneLayout.tile,
              caption: 'or drop them here',
              onTap: () {},
            ),
          ),
          SizedBox(
            width: 80,
            child: OrvainFileDropZone(
              layout: OrvainFileDropZoneLayout.slot,
              next: true,
              label: 'Add',
              onTap: () {},
            ),
          ),
        ],
      ),
    ]),
  ),
  ComponentDemo(
    id: 'Breadcrumbs',
    group: 'Navigation',
    title: 'Breadcrumbs',
    widget: 'OrvainBreadcrumbs',
    builder: (context) {
      const items = [
        OrvainBreadcrumb(label: 'Home', home: true),
        OrvainBreadcrumb(label: 'Workspace'),
        OrvainBreadcrumb(label: 'Projects'),
        OrvainBreadcrumb(label: 'Orvain'),
      ];
      return _column(spacing: OrvainSpacing.space3, [
        for (final s in [
          OrvainBreadcrumbSeparator.chevron,
          OrvainBreadcrumbSeparator.slash,
          OrvainBreadcrumbSeparator.dot,
          OrvainBreadcrumbSeparator.arrow,
        ])
          OrvainBreadcrumbs(items: items, separator: s, onNavigate: (_) {}),
        OrvainBreadcrumbs(
          items: const [
            OrvainBreadcrumb(label: 'Home', home: true),
            OrvainBreadcrumb(label: 'Workspace'),
            OrvainBreadcrumb(label: 'Projects'),
            OrvainBreadcrumb(label: '2026'),
            OrvainBreadcrumb(label: 'Q1 launch'),
          ],
          maxItems: 3,
          onNavigate: (_) {},
        ),
      ]);
    },
  ),
  ComponentDemo(
    id: 'HorizontalTabMenu',
    group: 'Navigation',
    title: 'Horizontal tabs',
    widget: 'OrvainHorizontalTabMenu',
    builder: (context) => Live<int>(
      initial: 0,
      builder: (context, tab, set) =>
          _column(width: 480, spacing: OrvainSpacing.space6, [
        for (final a in OrvainHorizontalTabAppearance.values)
          OrvainHorizontalTabMenu(
            value: tab,
            onChanged: set,
            appearance: a,
            items: const [
              OrvainTabMenuItem(label: 'Overview'),
              OrvainTabMenuItem(label: 'Activity', count: 3),
              OrvainTabMenuItem(label: 'Members', dot: true),
              OrvainTabMenuItem(label: 'Settings', disabled: true),
            ],
          ),
      ]),
    ),
  ),
  ComponentDemo(
    id: 'VerticalTabMenu',
    group: 'Navigation',
    title: 'Vertical tabs',
    widget: 'OrvainVerticalTabMenu',
    builder: (context) => Live<int>(
      initial: 1,
      builder: (context, i, set) => Wrap(
        spacing: OrvainSpacing.space6,
        runSpacing: OrvainSpacing.space6,
        children: [
          OrvainVerticalTabMenu(
            label: 'Settings',
            value: i,
            onChanged: set,
            items: const [
              OrvainTabMenuItem(label: 'Overview'),
              OrvainTabMenuItem(label: 'Members', count: 12),
              OrvainTabMenuItem(label: 'Billing'),
              OrvainTabMenuItem(label: 'Security', disabled: true),
            ],
          ),
          OrvainVerticalTabMenu(
            type: OrvainVerticalTabMenuType.list,
            width: 220,
            value: i,
            onChanged: set,
            items: const [
              OrvainTabMenuItem(label: 'Overview'),
              OrvainTabMenuItem(label: 'Members', count: 12),
              OrvainTabMenuItem(label: 'Billing'),
              OrvainTabMenuItem(label: 'Security', disabled: true),
            ],
          ),
        ],
      ),
    ),
  ),
  ComponentDemo(
    id: 'StepIndicator',
    group: 'Navigation',
    title: 'Step indicator',
    widget: 'OrvainStepIndicator',
    builder: (context) => _column(spacing: OrvainSpacing.space8, [
      const SizedBox(
        width: 520,
        child: OrvainStepIndicator(
          activeStep: 2,
          completedSteps: {0, 1},
          steps: [
            OrvainStep(label: 'Account'),
            OrvainStep(label: 'Workspace'),
            OrvainStep(label: 'Invite'),
            OrvainStep(label: 'Done'),
          ],
        ),
      ),
      const SizedBox(
        width: 520,
        child: OrvainStepIndicator(
          activeStep: 1,
          completedSteps: {0},
          errorSteps: {1},
          size: OrvainStepSize.sm,
          steps: [
            OrvainStep(label: 'Details'),
            OrvainStep(label: 'Payment'),
            OrvainStep(label: 'Review'),
          ],
        ),
      ),
      const SizedBox(
        width: 320,
        child: OrvainStepIndicator(
          orientation: OrvainStepOrientation.vertical,
          activeStep: 1,
          completedSteps: {0},
          steps: [
            OrvainStep(
              label: 'Create account',
              description: 'Name, email and password',
            ),
            OrvainStep(
              label: 'Set up workspace',
              description: 'Pick a name and a plan',
            ),
            OrvainStep(label: 'Invite team', description: 'Optional'),
          ],
        ),
      ),
    ]),
  ),
];

/// The sample dialog card, shown in place or in [openSampleDialog].
Widget sampleDialog(
  BuildContext context, {
  OrvainDialogTone tone = OrvainDialogTone.error,
  VoidCallback? onClose,
}) {
  final (title, description, action, intent) = switch (tone) {
    OrvainDialogTone.error => (
        'Delete project?',
        'The project and its files will be removed for everyone.',
        'Delete',
        OrvainButtonIntent.error,
      ),
    OrvainDialogTone.warning => (
        'Leave without saving?',
        'Your changes to this page will be lost.',
        'Leave',
        OrvainButtonIntent.warning,
      ),
    OrvainDialogTone.success => (
        'Invite sent',
        'We emailed ada@example.com a link to join.',
        'Done',
        OrvainButtonIntent.success,
      ),
    OrvainDialogTone.info => (
        'Turn on two-step sign-in?',
        'You will need your phone each time you sign in.',
        'Turn on',
        OrvainButtonIntent.brand,
      ),
  };
  return OrvainDialog(
    title: title,
    description: description,
    tone: tone,
    actions: [
      OrvainButton(
        label: 'Cancel',
        variant: OrvainButtonVariant.secondary,
        intent: OrvainButtonIntent.neutral,
        size: OrvainButtonSize.sm,
        pill: true,
        onPressed: onClose ?? _noop,
      ),
      OrvainButton(
        label: action,
        intent: intent,
        size: OrvainButtonSize.sm,
        pill: true,
        onPressed: onClose ?? _noop,
      ),
    ],
  );
}

/// Opens the sample dialog for [tone].
void openSampleDialog(
  BuildContext context, {
  OrvainDialogTone tone = OrvainDialogTone.error,
}) {
  showOrvainDialog<void>(
    context: context,
    builder: (dialogContext) => sampleDialog(
      dialogContext,
      tone: tone,
      onClose: () => Navigator.pop(dialogContext),
    ),
  );
}

/// Holds text controllers for a demo, starting at [initial].
class Texts extends StatefulWidget {
  /// Controllers that start with the [initial] texts.
  const Texts({super.key, required this.initial, required this.builder});

  /// The starting texts, one per controller.
  final List<String> initial;

  /// Builds the demo with the controllers.
  final Widget Function(
    BuildContext context,
    List<TextEditingController> controllers,
  ) builder;

  @override
  State<Texts> createState() => _TextsState();
}

class _TextsState extends State<Texts> {
  late final List<TextEditingController> _controllers = [
    for (final text in widget.initial) TextEditingController(text: text),
  ];

  @override
  void dispose() {
    for (final c in _controllers) {
      c.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.builder(context, _controllers);
}
