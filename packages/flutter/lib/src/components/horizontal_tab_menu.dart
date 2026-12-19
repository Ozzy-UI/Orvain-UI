import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'badge.dart';
import 'interactive.dart';

/// One tab of an [OrvainHorizontalTabMenu] or an `OrvainVerticalTabMenu`.
class OrvainTabMenuItem {
  /// A tab reading [label].
  const OrvainTabMenuItem({
    required this.label,
    this.icon,
    this.count,
    this.dot,
    this.disabled = false,
    this.semanticLabel,
  });

  /// The tab name.
  final String label;

  /// A glyph before the label (20px in the line and vertical looks).
  final Widget? icon;

  /// A number after the label, in a soft grey badge.
  final int? count;

  /// A small dot after the label. True shows it; false keeps its place
  /// empty, so the tab does not change width when it appears. Null draws
  /// neither.
  final bool? dot;

  /// Greys the tab out. The arrow keys skip it.
  final bool disabled;

  /// A screen reader name, when [label] alone is not enough.
  final String? semanticLabel;
}

/// The look of an [OrvainHorizontalTabMenu].
enum OrvainHorizontalTabAppearance {
  /// A 48px strip between two hairlines, with an ink line under the current
  /// tab. The default.
  line,

  /// Quiet text tabs with a 2px ink line that slides under the current one.
  underline,

  /// Quiet text tabs; the current one sits on a soft grey pill that slides
  /// between them.
  pill,
}

/// A row of tabs that switch the view below them. Exactly one is current.
///
/// ```dart
/// OrvainHorizontalTabMenu(
///   value: tab,
///   onChanged: (i) => setState(() => tab = i),
///   items: const [
///     OrvainTabMenuItem(label: 'Overview'),
///     OrvainTabMenuItem(label: 'Activity', count: 3),
///     OrvainTabMenuItem(label: 'Settings'),
///   ],
/// )
/// ```
///
/// The indicator slides to the chosen tab. With keyboard focus on a tab,
/// the left and right arrows (and Home, End) move to the next tab and
/// select it. The row scrolls sideways when it does not fit.
class OrvainHorizontalTabMenu extends StatefulWidget {
  /// Tabs for [items], with [value] current.
  const OrvainHorizontalTabMenu({
    super.key,
    required this.items,
    required this.value,
    required this.onChanged,
    this.appearance = OrvainHorizontalTabAppearance.line,
    this.semanticLabel,
  });

  /// The tabs, left to right.
  final List<OrvainTabMenuItem> items;

  /// Index of the current tab.
  final int value;

  /// Called with the chosen index. Null disables every tab.
  final ValueChanged<int>? onChanged;

  /// The look.
  final OrvainHorizontalTabAppearance appearance;

  /// A screen reader name for the tab row.
  final String? semanticLabel;

  @override
  State<OrvainHorizontalTabMenu> createState() =>
      _OrvainHorizontalTabMenuState();
}

class _OrvainHorizontalTabMenuState extends State<OrvainHorizontalTabMenu> {
  final _stackKey = GlobalKey();
  final List<GlobalKey> _keys = [];
  final List<FocusNode> _nodes = [];
  Rect? _indicator;
  bool _placed = false;

  void _sync() {
    while (_keys.length < widget.items.length) {
      _keys.add(GlobalKey());
      _nodes.add(FocusNode(debugLabel: 'OrvainHorizontalTabMenu tab'));
    }
    while (_keys.length > widget.items.length) {
      _keys.removeLast();
      _nodes.removeLast().dispose();
    }
    for (var i = 0; i < _nodes.length; i++) {
      // One Tab stop: the current tab. The arrows move between the others.
      _nodes[i].skipTraversal = i != widget.value;
    }
  }

  void _measure(Duration _) {
    if (!mounted) return;
    final i = widget.value;
    final stack = _stackKey.currentContext?.findRenderObject() as RenderBox?;
    final item = i < 0 || i >= _keys.length
        ? null
        : _keys[i].currentContext?.findRenderObject() as RenderBox?;
    if (stack == null || item == null || !item.hasSize || !stack.hasSize) {
      if (_indicator != null) setState(() => _indicator = null);
      return;
    }
    final rect = item.localToGlobal(Offset.zero, ancestor: stack) & item.size;
    if (rect != _indicator) {
      setState(() {
        _placed = _indicator != null;
        _indicator = rect;
      });
    }
  }

  void _select(int i) {
    if (widget.onChanged == null || widget.items[i].disabled) return;
    widget.onChanged!(i);
  }

  KeyEventResult _onKey(FocusNode node, KeyEvent event) {
    if (event is! KeyDownEvent && event is! KeyRepeatEvent) {
      return KeyEventResult.ignored;
    }
    final focused = _nodes.indexWhere((n) => n.hasPrimaryFocus);
    if (focused < 0 || widget.onChanged == null) return KeyEventResult.ignored;
    final rtl = Directionality.of(context) == TextDirection.rtl;
    final key = event.logicalKey;
    int? step;
    int? start;
    if (key == LogicalKeyboardKey.arrowRight) step = rtl ? -1 : 1;
    if (key == LogicalKeyboardKey.arrowLeft) step = rtl ? 1 : -1;
    if (key == LogicalKeyboardKey.home) {
      step = 1;
      start = -1;
    }
    if (key == LogicalKeyboardKey.end) {
      step = -1;
      start = widget.items.length;
    }
    if (step == null) return KeyEventResult.ignored;
    final next = _nextEnabled(start ?? focused, step);
    if (next != null) {
      _select(next);
      _nodes[next].requestFocus();
      final ctx = _keys[next].currentContext;
      if (ctx != null) {
        Scrollable.ensureVisible(
          ctx,
          duration: OrvainMotion.durationFast,
          alignmentPolicy: step > 0
              ? ScrollPositionAlignmentPolicy.keepVisibleAtEnd
              : ScrollPositionAlignmentPolicy.keepVisibleAtStart,
        );
      }
    }
    return KeyEventResult.handled;
  }

  int? _nextEnabled(int from, int step) {
    final n = widget.items.length;
    final wraps = from >= 0 && from < n;
    var i = from;
    for (var k = 0; k < n; k++) {
      i += step;
      if (wraps) i = (i + n) % n;
      if (i < 0 || i >= n) return null;
      if (!widget.items[i].disabled) return i;
    }
    return null;
  }

  @override
  void dispose() {
    for (final n in _nodes) {
      n.dispose();
    }
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    _sync();
    WidgetsBinding.instance.addPostFrameCallback(_measure);
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final a = widget.appearance;
    final gap = a == OrvainHorizontalTabAppearance.line
        ? OrvainSpacing.space3
        : OrvainSpacing.space1;

    final row = Row(
      mainAxisSize: MainAxisSize.min,
      spacing: gap,
      children: [
        for (var i = 0; i < widget.items.length; i++)
          KeyedSubtree(
            key: _keys[i],
            child: Padding(
              padding: a == OrvainHorizontalTabAppearance.line
                  ? const EdgeInsets.symmetric(vertical: OrvainSpacing.space3p5)
                  : EdgeInsets.zero,
              child: _Tab(
                item: widget.items[i],
                active: i == widget.value,
                appearance: a,
                focusNode: _nodes[i],
                onPressed: widget.onChanged == null || widget.items[i].disabled
                    ? null
                    : () => _select(i),
              ),
            ),
          ),
      ],
    );

    final rect = _indicator;
    final slide = _placed && !still ? OrvainMotion.durationBase : Duration.zero;
    Widget? indicator;
    if (rect != null) {
      indicator = switch (a) {
        OrvainHorizontalTabAppearance.line => AnimatedPositioned(
            duration: slide,
            curve: OrvainMotion.inOut,
            left: rect.left,
            width: rect.width,
            bottom: 0,
            height: 2,
            child: ColoredBox(color: c.contentPrimary),
          ),
        OrvainHorizontalTabAppearance.underline => AnimatedPositioned(
            duration: slide,
            curve: OrvainMotion.inOut,
            left: rect.left,
            width: rect.width,
            top: rect.bottom + 3,
            height: 2,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: c.contentPrimary,
                borderRadius: BorderRadius.circular(OrvainRadius.xs),
              ),
            ),
          ),
        OrvainHorizontalTabAppearance.pill => AnimatedPositioned(
            duration: slide,
            curve: OrvainMotion.inOut,
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            child: DecoratedBox(
              decoration: BoxDecoration(
                color: c.surfaceSofter,
                borderRadius: BorderRadius.circular(OrvainRadius.full),
              ),
            ),
          ),
      };
    }

    final stack = Stack(
      key: _stackKey,
      clipBehavior: Clip.none,
      children: [
        if (a == OrvainHorizontalTabAppearance.pill && indicator != null)
          indicator,
        Padding(
          padding: a == OrvainHorizontalTabAppearance.underline
              ? const EdgeInsets.only(bottom: OrvainSpacing.space1p5)
              : EdgeInsets.zero,
          child: row,
        ),
        if (a != OrvainHorizontalTabAppearance.pill && indicator != null)
          indicator,
      ],
    );

    Widget strip = Focus(
      canRequestFocus: false,
      skipTraversal: true,
      onKeyEvent: _onKey,
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        clipBehavior:
            a == OrvainHorizontalTabAppearance.line ? Clip.hardEdge : Clip.none,
        child: stack,
      ),
    );
    if (a == OrvainHorizontalTabAppearance.line) {
      strip = SizedBox(
        height: 48,
        width: double.infinity,
        child: DecoratedBox(
          decoration: BoxDecoration(
            color: c.surfaceLight,
            border: Border.symmetric(
              horizontal: BorderSide(color: c.borderSubtle),
            ),
          ),
          child: strip,
        ),
      );
    }
    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.semanticLabel,
      child: strip,
    );
  }
}

class _Tab extends StatelessWidget {
  const _Tab({
    required this.item,
    required this.active,
    required this.appearance,
    required this.focusNode,
    required this.onPressed,
  });

  final OrvainTabMenuItem item;
  final bool active;
  final OrvainHorizontalTabAppearance appearance;
  final FocusNode focusNode;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final line = appearance == OrvainHorizontalTabAppearance.line;
    final height = switch (appearance) {
      OrvainHorizontalTabAppearance.line => 20.0,
      OrvainHorizontalTabAppearance.underline => 34.0,
      OrvainHorizontalTabAppearance.pill => 32.0,
    };

    return OrvainInteractive(
      onPressed: onPressed,
      focusNode: focusNode,
      isButton: false,
      selected: active,
      semanticLabel: item.semanticLabel,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        final pressed = states.contains(WidgetState.pressed);
        final focused = states.contains(WidgetState.focused);
        final disabled = item.disabled;
        final ink = disabled
            ? c.contentDisabled
            : active || hovered || pressed
                ? c.contentPrimary
                : line
                    ? c.contentSecondary
                    : c.contentMuted;
        final wash = appearance == OrvainHorizontalTabAppearance.underline &&
            !active &&
            !disabled &&
            (hovered || pressed);
        final radius = BorderRadius.circular(OrvainRadius.full);
        return AnimatedContainer(
          duration: still ? Duration.zero : OrvainMotion.durationFast,
          curve: OrvainMotion.standard,
          height: height,
          padding: EdgeInsets.symmetric(
            horizontal: line ? OrvainSpacing.space2 : OrvainSpacing.space3,
          ),
          decoration: BoxDecoration(
            color: wash ? c.surfaceSofter : const Color(0x00000000),
            borderRadius: radius,
          ),
          foregroundDecoration: focused
              ? BoxDecoration(
                  borderRadius: radius,
                  border: Border.all(color: c.focusRing, width: 2),
                )
              : null,
          child: IconTheme.merge(
            data: IconThemeData(color: ink, size: 20),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: line ? OrvainSpacing.space1p5 : OrvainSpacing.space1,
              children: [
                if (item.icon != null) item.icon!,
                ConstrainedBox(
                  constraints: const BoxConstraints(maxWidth: 240),
                  child: Text(
                    item.label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: theme.text.labelMdMedium.copyWith(
                      fontSize: 14,
                      fontWeight: line ? FontWeight.w500 : FontWeight.w600,
                      height: 1.4,
                      color: ink,
                    ),
                  ),
                ),
                if (item.count != null)
                  OrvainBadge(
                    label: '${item.count}',
                    intent: OrvainBadgeIntent.neutral,
                    size: OrvainBadgeSize.xs,
                    disabled: disabled,
                  ),
                if (item.dot != null)
                  AnimatedOpacity(
                    opacity: item.dot! ? 1 : 0,
                    duration: still ? Duration.zero : OrvainMotion.durationFast,
                    child: Container(
                      width: 5,
                      height: 5,
                      decoration: BoxDecoration(
                        color: disabled ? c.contentDisabled : c.contentPrimary,
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
              ],
            ),
          ),
        );
      },
    );
  }
}
