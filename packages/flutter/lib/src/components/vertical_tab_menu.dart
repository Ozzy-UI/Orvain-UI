import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'badge.dart';
import 'horizontal_tab_menu.dart' show OrvainTabMenuItem;
import 'interactive.dart';

/// The frame of an [OrvainVerticalTabMenu].
enum OrvainVerticalTabMenuType {
  /// A white card with a hairline edge, 8px padding and 16px corners. The
  /// default.
  card,

  /// A bare stack with no frame.
  list,
}

/// A column of tabs, for settings pages and side panels. Exactly one is
/// current; it sits on a soft grey surface that slides between rows.
///
/// ```dart
/// OrvainVerticalTabMenu(
///   label: 'Settings',
///   value: section,
///   onChanged: (i) => setState(() => section = i),
///   items: const [
///     OrvainTabMenuItem(label: 'Overview'),
///     OrvainTabMenuItem(label: 'Members', count: 12),
///     OrvainTabMenuItem(label: 'Billing'),
///   ],
/// )
/// ```
///
/// Each row shows its item's icon, or a panel glyph when it has none. With
/// keyboard focus on a row, the up and down arrows (and Home, End) move to
/// the next row and select it.
class OrvainVerticalTabMenu extends StatefulWidget {
  /// A menu of [items] with [value] current.
  const OrvainVerticalTabMenu({
    super.key,
    required this.items,
    required this.value,
    required this.onChanged,
    this.label,
    this.type = OrvainVerticalTabMenuType.card,
    this.width = 258,
    this.showDefaultIcon = true,
  });

  /// The rows, top to bottom.
  final List<OrvainTabMenuItem> items;

  /// Index of the current row.
  final int value;

  /// Called with the chosen index. Null disables every row.
  final ValueChanged<int>? onChanged;

  /// A small muted heading over the rows. It also names the menu for
  /// screen readers.
  final String? label;

  /// A framed card or a bare list.
  final OrvainVerticalTabMenuType type;

  /// The menu width. It still shrinks in a narrower space. Null fills the
  /// width it is given.
  final double? width;

  /// Draws the panel glyph on rows that have no icon of their own.
  final bool showDefaultIcon;

  @override
  State<OrvainVerticalTabMenu> createState() => _OrvainVerticalTabMenuState();
}

class _OrvainVerticalTabMenuState extends State<OrvainVerticalTabMenu> {
  final _stackKey = GlobalKey();
  final List<GlobalKey> _keys = [];
  final List<FocusNode> _nodes = [];
  final _activeHovered = ValueNotifier<bool>(false);
  Rect? _surface;
  bool _placed = false;

  @override
  void didUpdateWidget(OrvainVerticalTabMenu oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.value != widget.value) _activeHovered.value = false;
  }

  void _sync() {
    while (_keys.length < widget.items.length) {
      _keys.add(GlobalKey());
      _nodes.add(FocusNode(debugLabel: 'OrvainVerticalTabMenu row'));
    }
    while (_keys.length > widget.items.length) {
      _keys.removeLast();
      _nodes.removeLast().dispose();
    }
    for (var i = 0; i < _nodes.length; i++) {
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
      if (_surface != null) setState(() => _surface = null);
      return;
    }
    final rect = item.localToGlobal(Offset.zero, ancestor: stack) & item.size;
    if (rect != _surface) {
      setState(() {
        _placed = _surface != null;
        _surface = rect;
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
    final key = event.logicalKey;
    final n = widget.items.length;
    int? next;
    if (key == LogicalKeyboardKey.arrowDown) next = _find(focused, 1, true);
    if (key == LogicalKeyboardKey.arrowUp) next = _find(focused, -1, true);
    if (key == LogicalKeyboardKey.home) next = _find(-1, 1, false);
    if (key == LogicalKeyboardKey.end) next = _find(n, -1, false);
    if (key != LogicalKeyboardKey.arrowDown &&
        key != LogicalKeyboardKey.arrowUp &&
        key != LogicalKeyboardKey.home &&
        key != LogicalKeyboardKey.end) {
      return KeyEventResult.ignored;
    }
    if (next != null) {
      _select(next);
      _nodes[next].requestFocus();
    }
    return KeyEventResult.handled;
  }

  int? _find(int from, int step, bool wrap) {
    final n = widget.items.length;
    var i = from;
    for (var k = 0; k < n; k++) {
      i += step;
      if (wrap) i = (i + n) % n;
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
    _activeHovered.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    _sync();
    WidgetsBinding.instance.addPostFrameCallback(_measure);
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final card = widget.type == OrvainVerticalTabMenuType.card;
    final rect = _surface;

    final rows = Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OrvainSpacing.space2,
      children: [
        for (var i = 0; i < widget.items.length; i++)
          KeyedSubtree(
            key: _keys[i],
            child: _Row(
              item: widget.items[i],
              active: i == widget.value,
              showDefaultIcon: widget.showDefaultIcon,
              focusNode: _nodes[i],
              onHover:
                  i == widget.value ? (v) => _activeHovered.value = v : null,
              onPressed: widget.onChanged == null || widget.items[i].disabled
                  ? null
                  : () => _select(i),
            ),
          ),
      ],
    );

    final stack = Stack(
      key: _stackKey,
      children: [
        if (rect != null)
          AnimatedPositioned(
            duration:
                _placed && !still ? OrvainMotion.durationBase : Duration.zero,
            curve: OrvainMotion.inOut,
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            child: ValueListenableBuilder<bool>(
              valueListenable: _activeHovered,
              builder: (context, hovered, _) => AnimatedContainer(
                duration: still ? Duration.zero : OrvainMotion.durationFast,
                decoration: BoxDecoration(
                  color: hovered ? c.surfaceMuted : c.surfaceSofter,
                  borderRadius: BorderRadius.circular(OrvainRadius.md),
                ),
              ),
            ),
          ),
        rows,
      ],
    );

    final menu = Container(
      width: widget.width,
      padding: card ? const EdgeInsets.all(OrvainSpacing.space2) : null,
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: card ? BorderRadius.circular(OrvainRadius.xl) : null,
        border: card ? Border.all(color: c.borderSubtle) : null,
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        mainAxisSize: MainAxisSize.min,
        spacing: OrvainSpacing.space2,
        children: [
          if (widget.label != null)
            Padding(
              padding: const EdgeInsets.symmetric(
                horizontal: OrvainSpacing.space2,
                vertical: OrvainSpacing.space0p5,
              ),
              child: ExcludeSemantics(
                child: Text(
                  widget.label!,
                  style: theme.text.labelSmSemiBold.copyWith(
                    fontSize: 12,
                    fontWeight: FontWeight.w600,
                    color: c.contentMuted,
                  ),
                ),
              ),
            ),
          Focus(
            canRequestFocus: false,
            skipTraversal: true,
            onKeyEvent: _onKey,
            child: stack,
          ),
        ],
      ),
    );

    return Semantics(
      container: true,
      explicitChildNodes: true,
      label: widget.label,
      child: widget.width == null
          ? menu
          : ConstrainedBox(
              constraints: BoxConstraints(maxWidth: widget.width!),
              child: menu,
            ),
    );
  }
}

class _Row extends StatelessWidget {
  const _Row({
    required this.item,
    required this.active,
    required this.showDefaultIcon,
    required this.focusNode,
    required this.onHover,
    required this.onPressed,
  });

  final OrvainTabMenuItem item;
  final bool active;
  final bool showDefaultIcon;
  final FocusNode focusNode;
  final ValueChanged<bool>? onHover;
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return MouseRegion(
      onEnter: onHover == null ? null : (_) => onHover!(true),
      onExit: onHover == null ? null : (_) => onHover!(false),
      child: OrvainInteractive(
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
                  : c.contentSecondary;
          final wash = !active && !disabled && (hovered || pressed);
          final icon =
              item.icon ?? (showDefaultIcon ? _PanelGlyph(color: ink) : null);
          return OrvainFocusRing(
            visible: focused,
            color: c.focusRing,
            radius: OrvainRadius.md,
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              curve: OrvainMotion.standard,
              padding: const EdgeInsets.all(OrvainSpacing.space2),
              decoration: BoxDecoration(
                color: wash ? c.surfaceSofter : const Color(0x00000000),
                borderRadius: BorderRadius.circular(OrvainRadius.md),
              ),
              child: IconTheme.merge(
                data: IconThemeData(color: ink, size: 20),
                child: Row(
                  spacing: OrvainSpacing.space2,
                  children: [
                    if (icon != null) icon,
                    Expanded(
                      child: Text(
                        item.label,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: theme.text.labelMdMedium.copyWith(
                          fontSize: 14,
                          fontWeight: FontWeight.w500,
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
                      Opacity(
                        opacity: item.dot! ? 1 : 0,
                        child: Container(
                          width: 5,
                          height: 5,
                          decoration: BoxDecoration(
                            color: ink,
                            shape: BoxShape.circle,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}

/// The default row glyph: a rounded square split by a side panel.
class _PanelGlyph extends StatelessWidget {
  const _PanelGlyph({required this.color});

  final Color color;

  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: 20,
        child: CustomPaint(painter: _PanelPainter(color)),
      );
}

class _PanelPainter extends CustomPainter {
  _PanelPainter(this.color);

  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    canvas.translate(1.75, 1.75);
    final line = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.drawRRect(
      RRect.fromLTRBR(0.75, 0.75, 15.75, 15.75, const Radius.circular(4.6)),
      line,
    );
    canvas.drawPath(
      Path()
        ..moveTo(5.75, 0.75)
        ..lineTo(5.75, 15.75)
        ..moveTo(5.75, 5.75)
        ..lineTo(0.75, 5.75)
        ..moveTo(5.75, 10.75)
        ..lineTo(0.75, 10.75),
      line,
    );
  }

  @override
  bool shouldRepaint(_PanelPainter old) => old.color != color;
}
