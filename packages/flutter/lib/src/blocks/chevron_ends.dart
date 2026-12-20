import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

/// Pagination, chevron ends: one grey capsule of round items. First and
/// last are double chevrons, previous and next single ones, the current page
/// is ink. Under it a count line reads "Page 10 of 20 · 181–200 of 388
/// orders".
///
/// On a wide row the pager shows seven slots. When the card is 460 or
/// narrower (phones) it shows five, and the double chevrons go: the window's
/// own first and last page take their place.
///
/// ```dart
/// OrvainChevronEndsBlock(
///   items: 388,
///   perPage: 20,
///   noun: 'orders',
///   onPageChange: (page) => load(page),
/// )
/// ```
class OrvainChevronEndsBlock extends StatefulWidget {
  /// A pager over [items] records, [perPage] to a page.
  const OrvainChevronEndsBlock({
    super.key,
    this.items = 388,
    this.perPage = 20,
    this.noun = 'orders',
    this.label = 'Pagination, orders',
    this.page,
    this.defaultPage = 10,
    this.onPageChange,
    this.firstLabel = 'First page',
    this.previousLabel = 'Previous page',
    this.nextLabel = 'Next page',
    this.lastLabel = 'Last page',
  });

  /// How many records the set holds.
  final int items;

  /// Records on one page.
  final int perPage;

  /// What the records are, for the count line ("orders").
  final String noun;

  /// Names the pager for screen readers.
  final String label;

  /// The current page, when the parent owns it. Starts at 1.
  final int? page;

  /// The first page shown when [page] is null.
  final int defaultPage;

  /// Called with the new page.
  final ValueChanged<int>? onPageChange;

  /// Screen reader name of the « button.
  final String firstLabel;

  /// Screen reader name of the ‹ button.
  final String previousLabel;

  /// Screen reader name of the › button.
  final String nextLabel;

  /// Screen reader name of the » button.
  final String lastLabel;

  @override
  State<OrvainChevronEndsBlock> createState() => _OrvainChevronEndsBlockState();
}

class _OrvainChevronEndsBlockState extends State<OrvainChevronEndsBlock> {
  late int _own = widget.defaultPage;

  int get _total =>
      math.max(1, (widget.items / math.max(1, widget.perPage)).ceil());

  int get _current => (widget.page ?? _own).clamp(1, _total);

  void _go(int page) {
    final next = page.clamp(1, _total);
    if (next == _current) return;
    if (widget.page == null) setState(() => _own = next);
    widget.onPageChange?.call(next);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return LayoutBuilder(builder: (context, box) {
      final width = math.min(box.maxWidth, 640.0);
      final pad = width <= 420 ? OrvainSpacing.space3 : OrvainSpacing.space4;
      final narrow = width - pad * 2 <= 460;
      return Center(
        child: Container(
          width: width,
          padding: EdgeInsets.all(pad),
          decoration: BoxDecoration(
            color: c.surfaceLight,
            borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
            boxShadow: theme.shadows.soft,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            spacing: OrvainSpacing.space3p5,
            children: [
              _pager(context, narrow),
              _countLine(context),
            ],
          ),
        ),
      );
    });
  }

  Widget _pager(BuildContext context, bool narrow) {
    final c = context.orvain.colors;
    final current = _current;
    final total = _total;
    final slots = narrow ? _window5(current, total) : _window7(current, total);
    final first = current <= 1;
    final last = current >= total;
    var gapIndex = 0;
    return Semantics(
      container: true,
      label: widget.label,
      explicitChildNodes: true,
      child: CallbackShortcuts(
        bindings: {
          const SingleActivator(LogicalKeyboardKey.arrowLeft): () =>
              _go(current - 1),
          const SingleActivator(LogicalKeyboardKey.arrowRight): () =>
              _go(current + 1),
          const SingleActivator(LogicalKeyboardKey.home): () => _go(1),
          const SingleActivator(LogicalKeyboardKey.end): () => _go(total),
        },
        child: Container(
          padding: const EdgeInsets.all(OrvainSpacing.space1),
          decoration: BoxDecoration(
            color: c.surfaceSofter,
            borderRadius: BorderRadius.circular(OrvainRadius.full),
          ),
          child: FittedBox(
            fit: BoxFit.scaleDown,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space0p5,
              children: [
                if (!narrow)
                  _PagerItem(
                    semanticLabel: widget.firstLabel,
                    onPressed: first ? null : () => _go(1),
                    child: const _Chevron(twin: true, left: true),
                  ),
                _PagerItem(
                  semanticLabel: widget.previousLabel,
                  onPressed: first ? null : () => _go(current - 1),
                  child: const _Chevron(twin: false, left: true),
                ),
                for (final s in slots)
                  if (s == null)
                    _Gap(key: ValueKey('gap${gapIndex++}'))
                  else
                    _PagerItem(
                      key: ValueKey(s),
                      semanticLabel: 'Page $s',
                      current: s == current,
                      onPressed: () => _go(s),
                      child: Text(_format(s)),
                    ),
                _PagerItem(
                  semanticLabel: widget.nextLabel,
                  onPressed: last ? null : () => _go(current + 1),
                  child: const _Chevron(twin: false, left: false),
                ),
                if (!narrow)
                  _PagerItem(
                    semanticLabel: widget.lastLabel,
                    onPressed: last ? null : () => _go(total),
                    child: const _Chevron(twin: true, left: false),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _countLine(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final base = theme.text.labelMdMedium.copyWith(
      fontSize: 12,
      fontWeight: FontWeight.w500,
      height: 1.5,
      letterSpacing: 0,
      color: c.contentMuted,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
    final current = _current;
    final from = widget.items <= 0 ? 0 : (current - 1) * widget.perPage + 1;
    final to = widget.items <= 0
        ? 0
        : math.min(current * widget.perPage, widget.items);
    return Semantics(
      liveRegion: true,
      child: Text.rich(
        TextSpan(style: base, children: [
          const TextSpan(text: 'Page '),
          TextSpan(
            text: _format(current),
            style: TextStyle(
              color: c.contentPrimary,
              fontWeight: FontWeight.w600,
            ),
          ),
          TextSpan(text: ' of ${_format(_total)}'),
          TextSpan(
            text: '  ·  ',
            style: TextStyle(color: c.contentFaint),
          ),
          TextSpan(
            text: '${_format(from)}–${_format(to)} of ${_format(widget.items)}'
                '${widget.noun.isEmpty ? '' : ' ${widget.noun}'}',
          ),
        ]),
        textAlign: TextAlign.center,
      ),
    );
  }
}

/// Groups digits with commas (24,816).
String _format(int n) {
  final s = n.abs().toString();
  final out = StringBuffer(n < 0 ? '-' : '');
  for (var i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 == 0) out.write(',');
    out.write(s[i]);
  }
  return out.toString();
}

/// Seven slots for a wide row; null is a gap.
List<int?> _window7(int current, int total) {
  if (total <= 9) return [for (var i = 1; i <= total; i++) i];
  if (current <= 4) return [1, 2, 3, 4, 5, null, total];
  if (current >= total - 3) {
    return [1, null, total - 4, total - 3, total - 2, total - 1, total];
  }
  return [1, null, current - 1, current, current + 1, null, total];
}

/// Five slots for a phone-width row; null is a gap.
List<int?> _window5(int current, int total) {
  if (total <= 5) return [for (var i = 1; i <= total; i++) i];
  if (current <= 3) return [1, 2, 3, null, total];
  if (current >= total - 2) return [1, null, total - 2, total - 1, total];
  return [1, null, current, null, total];
}

class _PagerItem extends StatelessWidget {
  const _PagerItem({
    super.key,
    required this.semanticLabel,
    required this.onPressed,
    required this.child,
    this.current = false,
  });

  final String semanticLabel;
  final VoidCallback? onPressed;
  final Widget child;
  final bool current;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: semanticLabel,
      selected: current ? true : null,
      cursor: current ? SystemMouseCursors.basic : SystemMouseCursors.click,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered) ||
            states.contains(WidgetState.pressed);
        final disabled = states.contains(WidgetState.disabled);
        final bg = current
            ? c.surfaceDark
            : hovered
                ? c.surfaceSubtle
                : c.surfaceSofter.withValues(alpha: 0);
        final fg = current
            ? c.contentInverted
            : disabled
                ? c.contentFaint
                : hovered
                    ? c.contentPrimary
                    : c.contentSecondary;
        final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 18,
          child: ExcludeSemantics(
            child: AnimatedContainer(
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              curve: OrvainMotion.standard,
              height: 36,
              constraints: const BoxConstraints(minWidth: 36),
              padding: const EdgeInsets.symmetric(horizontal: 8),
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: bg,
                borderRadius: BorderRadius.circular(OrvainRadius.full),
              ),
              child: IconTheme.merge(
                data: IconThemeData(color: fg, size: 16),
                child: DefaultTextStyle.merge(
                  style: theme.text.labelMdMedium.copyWith(
                    fontSize: 14,
                    height: 1,
                    letterSpacing: 0,
                    fontWeight: current ? FontWeight.w600 : FontWeight.w500,
                    color: fg,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                  child: child,
                ),
              ),
            ),
          ),
        );
      },
    );
  }
}

class _Gap extends StatelessWidget {
  const _Gap({super.key});

  @override
  Widget build(BuildContext context) {
    final color = context.orvain.colors.contentMuted;
    return ExcludeSemantics(
      child: SizedBox(
        width: 24,
        height: 36,
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          spacing: 2,
          children: [
            for (var i = 0; i < 3; i++)
              Container(
                width: 3,
                height: 3,
                decoration: BoxDecoration(color: color, shape: BoxShape.circle),
              ),
          ],
        ),
      ),
    );
  }
}

class _Chevron extends StatelessWidget {
  const _Chevron({required this.twin, required this.left});

  final bool twin;
  final bool left;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    return SizedBox.square(
      dimension: 16,
      child: CustomPaint(
        painter: _ChevronPainter(
          icons.color ?? context.orvain.colors.contentSecondary,
          twin,
          left ^ (Directionality.of(context) == TextDirection.rtl),
        ),
      ),
    );
  }
}

class _ChevronPainter extends CustomPainter {
  _ChevronPainter(this.color, this.twin, this.left);

  final Color color;
  final bool twin;
  final bool left;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 16;
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4 * s
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    void mark(double x) {
      final dx = left ? -1.0 : 1.0;
      final path = Path()
        ..moveTo((x - 2 * dx) * s, 4 * s)
        ..lineTo((x + 2 * dx) * s, 8 * s)
        ..lineTo((x - 2 * dx) * s, 12 * s);
      canvas.drawPath(path, paint);
    }

    if (twin) {
      mark(5.5);
      mark(10.5);
    } else {
      mark(8);
    }
  }

  @override
  bool shouldRepaint(_ChevronPainter old) =>
      old.color != color || old.twin != twin || old.left != left;
}
