import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// One choice in an [OrvainSegmentedControl].
class OrvainSegment<T> {
  /// A segment that stands for [value].
  const OrvainSegment({
    required this.value,
    this.label,
    this.icon,
    this.semanticLabel,
    this.enabled = true,
  }) : assert(label != null || icon != null, 'Give a label or an icon.');

  /// The value this segment selects.
  final T value;

  /// The text.
  final String? label;

  /// An icon before the label, or alone.
  final Widget? icon;

  /// A screen reader name for an icon-only segment.
  final String? semanticLabel;

  /// Whether it can be chosen.
  final bool enabled;
}

/// The size of an [OrvainSegmentedControl].
enum OrvainSegmentedSize {
  /// 40 high, 12px text.
  sm(4, 4, 12, 32, 8, 12, 12, 4, 12, 16),

  /// 48 high, 14px text. The default.
  md(4, 4, 12, 40, 8, 12, 16, 4, 14, 20),

  /// 64 high, 14px text.
  lg(8, 8, 16, 48, 12, 16, 24, 8, 14, 20);

  const OrvainSegmentedSize(
    this.trackPad,
    this.gap,
    this.trackRadius,
    this.faceHeight,
    this.faceRadius,
    this.itemPad,
    this.pillItemPad,
    this.contentGap,
    this.fontSize,
    this.iconSize,
  );

  /// Space between the track edge and the segments.
  final double trackPad;

  /// Space between segments.
  final double gap;

  /// Track corner radius (when not a pill).
  final double trackRadius;

  /// Segment height.
  final double faceHeight;

  /// Segment corner radius (when not a pill).
  final double faceRadius;

  /// Segment side padding.
  final double itemPad;

  /// Segment side padding on a pill.
  final double pillItemPad;

  /// Space between a segment's icon and label.
  final double contentGap;

  /// Label size.
  final double fontSize;

  /// Icon size.
  final double iconSize;
}

/// A row of choices where exactly one is selected, shown as a white pill
/// that slides to the chosen segment. Use it for tabs and view switches.
///
/// ```dart
/// OrvainSegmentedControl<String>(
///   value: view,
///   onChanged: (v) => setState(() => view = v),
///   segments: const [
///     OrvainSegment(value: 'day', label: 'Day'),
///     OrvainSegment(value: 'week', label: 'Week'),
///     OrvainSegment(value: 'month', label: 'Month'),
///   ],
/// )
/// ```
class OrvainSegmentedControl<T> extends StatefulWidget {
  /// A control with [segments], showing [value] as selected.
  const OrvainSegmentedControl({
    super.key,
    required this.segments,
    required this.value,
    required this.onChanged,
    this.size = OrvainSegmentedSize.md,
    this.pill = true,
    this.expand = false,
  });

  /// The choices.
  final List<OrvainSegment<T>> segments;

  /// The selected value.
  final T value;

  /// Called with the chosen value. Null disables the whole control.
  final ValueChanged<T>? onChanged;

  /// Height and type size.
  final OrvainSegmentedSize size;

  /// Fully round track and pill. When false the corners follow [size].
  final bool pill;

  /// Fills the width it is given, with equal segments.
  final bool expand;

  @override
  State<OrvainSegmentedControl<T>> createState() =>
      _OrvainSegmentedControlState<T>();
}

class _OrvainSegmentedControlState<T> extends State<OrvainSegmentedControl<T>> {
  final _stackKey = GlobalKey();
  final List<GlobalKey> _itemKeys = [];
  Rect? _face;
  bool _placed = false;

  void _syncKeys() {
    while (_itemKeys.length < widget.segments.length) {
      _itemKeys.add(GlobalKey());
    }
    if (_itemKeys.length > widget.segments.length) {
      _itemKeys.removeRange(widget.segments.length, _itemKeys.length);
    }
  }

  void _measure(Duration _) {
    if (!mounted) return;
    final index = widget.segments.indexWhere((s) => s.value == widget.value);
    final stack = _stackKey.currentContext?.findRenderObject() as RenderBox?;
    final item = index < 0
        ? null
        : _itemKeys[index].currentContext?.findRenderObject() as RenderBox?;
    if (stack == null || item == null || !item.hasSize) {
      if (_face != null) setState(() => _face = null);
      return;
    }
    final origin = item.localToGlobal(Offset.zero, ancestor: stack);
    final rect = origin & item.size;
    if (rect != _face) {
      setState(() {
        _placed = _face != null;
        _face = rect;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    _syncKeys();
    WidgetsBinding.instance.addPostFrameCallback(_measure);
    final theme = context.orvain;
    final c = theme.colors;
    final s = widget.size;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final trackRadius = widget.pill ? OrvainRadius.full : s.trackRadius;
    final faceRadius = widget.pill ? OrvainRadius.full : s.faceRadius;

    final items = <Widget>[
      for (var i = 0; i < widget.segments.length; i++)
        _item(context, i, faceRadius),
    ];

    final face = _face;
    return Container(
      padding: EdgeInsets.all(s.trackPad),
      decoration: BoxDecoration(
        color: c.surfaceSofter,
        borderRadius: BorderRadius.circular(trackRadius),
      ),
      child: Stack(
        key: _stackKey,
        children: [
          if (face != null)
            AnimatedPositioned(
              duration:
                  _placed && !still ? OrvainMotion.durationBase : Duration.zero,
              curve: OrvainMotion.inOut,
              left: face.left,
              top: face.top,
              width: face.width,
              height: face.height,
              child: DecoratedBox(
                decoration: BoxDecoration(
                  color: c.surfaceLight,
                  borderRadius: BorderRadius.circular(faceRadius),
                  boxShadow:
                      widget.onChanged == null ? null : theme.shadows.soft,
                ),
              ),
            ),
          Row(
            mainAxisSize: widget.expand ? MainAxisSize.max : MainAxisSize.min,
            spacing: s.gap,
            children: widget.expand
                ? [for (final item in items) Expanded(child: item)]
                : items,
          ),
        ],
      ),
    );
  }

  Widget _item(BuildContext context, int i, double faceRadius) {
    final theme = context.orvain;
    final c = theme.colors;
    final s = widget.size;
    final segment = widget.segments[i];
    final active = segment.value == widget.value;
    final enabled = widget.onChanged != null && segment.enabled;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;

    return KeyedSubtree(
      key: _itemKeys[i],
      child: OrvainInteractive(
        onPressed: enabled ? () => widget.onChanged!(segment.value) : null,
        isButton: false,
        selected: active,
        semanticLabel: segment.semanticLabel,
        builder: (context, states) {
          final hovered = states.contains(WidgetState.hovered);
          final pressed = states.contains(WidgetState.pressed);
          final focused = states.contains(WidgetState.focused);
          final fg = !enabled
              ? c.contentDisabled
              : active || hovered
                  ? c.contentPrimary
                  : c.contentSecondaryOnFill;
          final iconOnly = segment.label == null;

          Widget content = IconTheme.merge(
            data: IconThemeData(color: fg, size: s.iconSize),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              mainAxisAlignment: MainAxisAlignment.center,
              spacing: s.contentGap,
              children: [
                if (segment.icon != null) segment.icon!,
                if (segment.label != null)
                  Flexible(
                    child: AnimatedDefaultTextStyle(
                      duration: still
                          ? Duration.zero
                          : active
                              ? OrvainMotion.durationBase
                              : OrvainMotion.durationFast,
                      curve: OrvainMotion.standard,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: theme.text.labelMdMedium.copyWith(
                        fontSize: s.fontSize,
                        height: 1.5,
                        color: fg,
                      ),
                      child: Text(segment.label!),
                    ),
                  ),
              ],
            ),
          );

          final box = AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            curve: OrvainMotion.standard,
            height: s.faceHeight,
            width: iconOnly ? s.faceHeight : null,
            padding: EdgeInsets.symmetric(
              horizontal: iconOnly
                  ? 0
                  : widget.pill
                      ? s.pillItemPad
                      : s.itemPad,
            ),
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: hovered && !active && enabled
                  ? c.surfaceDefault
                  : const Color(0x00000000),
              borderRadius: BorderRadius.circular(faceRadius),
            ),
            foregroundDecoration: focused && !active
                ? BoxDecoration(
                    borderRadius: BorderRadius.circular(faceRadius),
                    border: Border.all(color: c.focusRing, width: 2),
                  )
                : null,
            child: content,
          );

          return OrvainFocusRing(
            visible: focused && active,
            color: c.focusRing,
            radius: faceRadius,
            child: AnimatedScale(
              scale: pressed && !still ? OrvainMotion.pressScale : 1,
              duration: pressed
                  ? OrvainMotion.durationInstant
                  : OrvainMotion.durationBase,
              curve: OrvainMotion.standard,
              child: box,
            ),
          );
        },
      ),
    );
  }
}
