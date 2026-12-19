import 'dart:math' as math;

import 'package:flutter/scheduler.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'button.dart';
import 'dialog.dart';

/// Which side of its anchor an [OrvainContextPopover] sits on. The tail is
/// on the panel's opposite edge, pointing back at the anchor.
enum OrvainPopoverSide {
  /// Above the anchor.
  top,

  /// Below the anchor. The default.
  bottom,

  /// Left of the anchor.
  left,

  /// Right of the anchor.
  right,
}

/// How an [OrvainContextPopover] lines up with its anchor, along the side
/// it sits on.
enum OrvainPopoverAlign {
  /// Start edges line up; the tail is 40px from the panel's start. The
  /// default.
  start,

  /// Centred; so is the tail.
  center,

  /// End edges line up; the tail is 40px from the panel's end.
  end,
}

/// The footer of an [OrvainContextPopover].
enum OrvainContextPopoverFooter {
  /// The step text ("1 of 4"), then Back and Next filling the rest. The
  /// default.
  information,

  /// Step dots (the current one a short ink pill), then Back and Next.
  stepper,
}

/// A small card that points at part of the screen: a tip, an onboarding
/// step or a short explanation, with a close button and optional Back and
/// Next buttons.
///
/// Place it with [OrvainContextPopoverAnchor], which opens it next to a
/// widget and draws the tail on the right edge. On its own it is a static
/// card.
///
/// ```dart
/// OrvainContextPopover(
///   title: 'Pin what matters',
///   description: 'Pinned projects stay at the top of every list.',
///   footer: OrvainContextPopoverFooter.stepper,
///   stepCount: 4,
///   currentStep: 1,
///   showBack: false,
///   onNext: next,
///   onClose: close,
/// )
/// ```
class OrvainContextPopover extends StatelessWidget {
  /// A card reading [description].
  const OrvainContextPopover({
    super.key,
    required this.description,
    this.title,
    this.icon,
    this.onClose,
    this.closeLabel = 'Close',
    this.footer = OrvainContextPopoverFooter.information,
    this.step,
    this.stepCount = 4,
    this.currentStep = 1,
    this.onBack,
    this.onNext,
    this.showBack = true,
    this.backLabel = 'Back',
    this.nextLabel = 'Next',
    this.showFooter,
    this.side = OrvainPopoverSide.bottom,
    this.align = OrvainPopoverAlign.start,
    this.arrow = true,
    this.width,
  });

  /// The text. Names the card for screen readers when there is no [title].
  final String description;

  /// A heading over the text.
  final String? title;

  /// A 24px glyph, shown in a 48px round tile above the text.
  final Widget? icon;

  /// Shows the round × and calls this when it is pressed.
  final VoidCallback? onClose;

  /// Screen reader name of the ×.
  final String closeLabel;

  /// The footer layout.
  final OrvainContextPopoverFooter footer;

  /// The step text, such as "1 of 4". After the dots in the stepper footer.
  final String? step;

  /// Number of dots in the stepper footer.
  final int stepCount;

  /// The current dot in the stepper footer, from 1.
  final int currentStep;

  /// The Back button was pressed. Null disables it.
  final VoidCallback? onBack;

  /// The Next button was pressed. Null disables it.
  final VoidCallback? onNext;

  /// Whether to show Back.
  final bool showBack;

  /// The Back label.
  final String backLabel;

  /// The Next label.
  final String nextLabel;

  /// Whether to show the footer. Defaults to true when [onBack] or [onNext]
  /// is set.
  final bool? showFooter;

  /// Where the card sits relative to what it points at. Inside an
  /// [OrvainContextPopoverAnchor] the anchor decides.
  final OrvainPopoverSide side;

  /// Where the tail sits along its edge. Inside an
  /// [OrvainContextPopoverAnchor] the anchor decides.
  final OrvainPopoverAlign align;

  /// Whether to draw the tail.
  final bool arrow;

  /// The card width. Defaults to 320 above or below, 312 at the sides.
  final double? width;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final scope = context.dependOnInheritedWidgetOfExactType<_PopoverScope>();
    final side = scope?.side ?? this.side;
    final align = scope?.align ?? this.align;
    final sideways =
        side == OrvainPopoverSide.left || side == OrvainPopoverSide.right;
    final rich = title != null || icon != null;
    final w = width ?? (sideways ? (rich ? 300.0 : 312.0) : 320.0);
    final hasFooter = showFooter ?? (onBack != null || onNext != null);

    final close = onClose == null
        ? null
        : OrvainCloseButton(
            onPressed: onClose,
            size: 28,
            round: true,
            semanticLabel: closeLabel,
          );

    final Widget content;
    if (rich) {
      content = Stack(
        children: [
          Padding(
            padding: const EdgeInsets.all(OrvainSpacing.space5),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OrvainSpacing.space4,
              children: [
                if (icon != null)
                  Container(
                    width: 48,
                    height: 48,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: c.surfaceLight,
                      shape: BoxShape.circle,
                      border: Border.all(color: c.borderSubtle),
                    ),
                    child: IconTheme.merge(
                      data: IconThemeData(color: c.contentPrimary, size: 24),
                      child: icon!,
                    ),
                  ),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: OrvainSpacing.space2,
                  children: [
                    if (title != null)
                      Padding(
                        padding: EdgeInsetsDirectional.only(
                          end: icon == null && close != null
                              ? OrvainSpacing.space8
                              : 0,
                        ),
                        child: Semantics(
                          header: true,
                          child: Text(
                            title!,
                            style: theme.text.h6.copyWith(
                              fontSize: 16,
                              fontWeight: FontWeight.w500,
                              height: 1.3,
                              color: c.contentPrimary,
                            ),
                          ),
                        ),
                      ),
                    Text(
                      description,
                      style: theme.text.bodySm.copyWith(
                        fontSize: 14,
                        fontWeight: FontWeight.w400,
                        height: 1.4,
                        color: c.contentSecondary,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          if (close != null)
            PositionedDirectional(
              top: OrvainSpacing.space4,
              end: OrvainSpacing.space4,
              child: close,
            ),
        ],
      );
    } else {
      content = Padding(
        padding: const EdgeInsets.all(OrvainSpacing.space5),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          spacing: OrvainSpacing.space5,
          children: [
            Expanded(
              child: Text(
                description,
                style: theme.text.labelMdMedium.copyWith(
                  fontSize: 14,
                  fontWeight: FontWeight.w500,
                  height: 1.4,
                  color: c.contentSecondary,
                ),
              ),
            ),
            if (close != null) close,
          ],
        ),
      );
    }

    final panel = Container(
      width: w,
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
        border: Border.all(color: c.borderSubtle),
        boxShadow: theme.shadows.soft,
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          content,
          if (hasFooter) _footer(context),
        ],
      ),
    );

    final card = Semantics(
      container: true,
      explicitChildNodes: true,
      child: panel,
    );
    if (!arrow) return card;
    return Stack(
      clipBehavior: Clip.none,
      children: [card, _tail(side, align, c.surfaceLight, c.borderSubtle)],
    );
  }

  Widget _footer(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final stretch = footer == OrvainContextPopoverFooter.information;

    Widget button(String label, VoidCallback? onPressed, bool primary) =>
        OrvainButton(
          label: label,
          onPressed: onPressed,
          variant: primary
              ? OrvainButtonVariant.primary
              : OrvainButtonVariant.secondary,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.xs,
          pill: true,
          expand: stretch,
        );

    final buttons = <Widget>[
      if (showBack) button(backLabel, onBack, false),
      button(nextLabel, onNext, true),
    ];

    Widget? lead;
    if (footer == OrvainContextPopoverFooter.information) {
      if (step != null) {
        lead = Text(
          step!,
          maxLines: 1,
          style: theme.text.labelMdMedium.copyWith(
            fontSize: 14,
            fontWeight: FontWeight.w500,
            height: 1.4,
            color: c.contentPrimary,
          ),
        );
      }
    } else {
      final total = math.max(1, stepCount);
      final current = currentStep.clamp(1, total);
      final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
      lead = Semantics(
        label: 'Step $current of $total',
        excludeSemantics: true,
        child: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space2p5,
          children: [
            Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space1p5,
              children: [
                for (var i = 1; i <= total; i++)
                  AnimatedContainer(
                    duration: still ? Duration.zero : OrvainMotion.durationBase,
                    curve: OrvainMotion.standard,
                    width: i == current ? 20 : 6,
                    height: 6,
                    decoration: BoxDecoration(
                      color: i == current ? c.contentPrimary : c.borderSoft,
                      borderRadius: BorderRadius.circular(OrvainRadius.full),
                    ),
                  ),
              ],
            ),
            if (step != null)
              Text(
                step!,
                maxLines: 1,
                style: theme.text.labelSmRegular.copyWith(
                  fontSize: 12,
                  fontWeight: FontWeight.w400,
                  height: 1,
                  color: c.contentSecondary,
                ),
              ),
          ],
        ),
      );
    }

    return Container(
      constraints: const BoxConstraints(minHeight: 68),
      padding: const EdgeInsets.fromLTRB(
        OrvainSpacing.space5,
        OrvainSpacing.space4,
        OrvainSpacing.space5,
        OrvainSpacing.space3p5,
      ),
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: c.borderSubtle)),
      ),
      child: Row(
        spacing: stretch ? OrvainSpacing.space6 : OrvainSpacing.space3,
        children: [
          if (lead != null) lead,
          Expanded(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.end,
              spacing: OrvainSpacing.space3,
              children: stretch
                  ? [for (final b in buttons) Expanded(child: b)]
                  : buttons,
            ),
          ),
        ],
      ),
    );
  }

  Widget _tail(
    OrvainPopoverSide side,
    OrvainPopoverAlign align,
    Color fill,
    Color stroke,
  ) {
    const w = 16.0;
    const h = 8.0;
    const inset = 32.0; // tail centre 40px in: 32 + half the tail
    final vertical =
        side == OrvainPopoverSide.top || side == OrvainPopoverSide.bottom;
    final direction = switch (side) {
      OrvainPopoverSide.bottom => AxisDirection.up,
      OrvainPopoverSide.top => AxisDirection.down,
      OrvainPopoverSide.right => AxisDirection.left,
      OrvainPopoverSide.left => AxisDirection.right,
    };
    final mark = ExcludeSemantics(
      child: SizedBox(
        width: vertical ? w : h,
        height: vertical ? h : w,
        child:
            CustomPaint(painter: _TailPainter(direction, fill, stroke, w, h)),
      ),
    );
    final along = switch (align) {
      OrvainPopoverAlign.start =>
        vertical ? Alignment.centerLeft : Alignment.topCenter,
      OrvainPopoverAlign.center => Alignment.center,
      OrvainPopoverAlign.end =>
        vertical ? Alignment.centerRight : Alignment.bottomCenter,
    };
    final pad = switch (align) {
      OrvainPopoverAlign.start => vertical
          ? const EdgeInsets.only(left: inset)
          : const EdgeInsets.only(top: inset),
      OrvainPopoverAlign.center => EdgeInsets.zero,
      OrvainPopoverAlign.end => vertical
          ? const EdgeInsets.only(right: inset)
          : const EdgeInsets.only(bottom: inset),
    };
    final child = IgnorePointer(
      child: Align(
        alignment: along,
        child: Padding(padding: pad, child: mark),
      ),
    );
    return switch (side) {
      OrvainPopoverSide.bottom =>
        Positioned(top: -h, left: 0, right: 0, height: h, child: child),
      OrvainPopoverSide.top =>
        Positioned(bottom: -h, left: 0, right: 0, height: h, child: child),
      OrvainPopoverSide.right =>
        Positioned(left: -h, top: 0, bottom: 0, width: h, child: child),
      OrvainPopoverSide.left =>
        Positioned(right: -h, top: 0, bottom: 0, width: h, child: child),
    };
  }
}

class _TailPainter extends CustomPainter {
  _TailPainter(this.direction, this.fill, this.stroke, this.w, this.h);

  final AxisDirection direction;
  final Color fill;
  final Color stroke;
  final double w;
  final double h;

  @override
  void paint(Canvas canvas, Size size) {
    // Drawn pointing up in a w × h box, then turned to [direction].
    switch (direction) {
      case AxisDirection.up:
        break;
      case AxisDirection.down:
        canvas.translate(w, h);
        canvas.rotate(math.pi);
      case AxisDirection.left:
        canvas.translate(0, w);
        canvas.rotate(-math.pi / 2);
      case AxisDirection.right:
        canvas.translate(h, 0);
        canvas.rotate(math.pi / 2);
    }
    const r = 2.0;
    final edge = Path()
      ..moveTo(0, h + 0.5)
      ..lineTo(w / 2 - r, r)
      ..quadraticBezierTo(w / 2, 0, w / 2 + r, r)
      ..lineTo(w, h + 0.5);
    // The fill runs 1px past the base, over the panel's hairline.
    final body = Path.from(edge)
      ..lineTo(w, h + 1)
      ..lineTo(0, h + 1)
      ..close();
    canvas.drawPath(body, Paint()..color = fill);
    canvas.drawPath(
      edge,
      Paint()
        ..color = stroke
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1
        ..strokeJoin = StrokeJoin.round,
    );
  }

  @override
  bool shouldRepaint(_TailPainter old) =>
      old.direction != direction || old.fill != fill || old.stroke != stroke;
}

class _PopoverScope extends InheritedWidget {
  const _PopoverScope({
    required this.side,
    required this.align,
    required super.child,
  });

  final OrvainPopoverSide side;
  final OrvainPopoverAlign align;

  @override
  bool updateShouldNotify(_PopoverScope old) =>
      old.side != side || old.align != align;
}

/// Opens a [popover] (usually an [OrvainContextPopover]) next to [child]
/// while [open] is true.
///
/// ```dart
/// OrvainContextPopoverAnchor(
///   open: showTip,
///   onDismiss: () => setState(() => showTip = false),
///   popover: OrvainContextPopover(
///     description: 'Pin a project to keep it at the top.',
///     onClose: () => setState(() => showTip = false),
///   ),
///   child: pinButton,
/// )
/// ```
///
/// The card flips to the other side when it does not fit and stays 8px
/// inside the screen. Focus moves into it when it opens and goes back when
/// it closes. Escape and a tap outside call [onDismiss].
class OrvainContextPopoverAnchor extends StatefulWidget {
  /// Anchors [popover] to [child].
  const OrvainContextPopoverAnchor({
    super.key,
    required this.open,
    required this.popover,
    required this.child,
    this.onDismiss,
    this.side = OrvainPopoverSide.bottom,
    this.align = OrvainPopoverAlign.start,
    this.offset = 8,
  });

  /// Whether the popover shows.
  final bool open;

  /// The card.
  final Widget popover;

  /// What the card points at.
  final Widget child;

  /// Escape was pressed or the pointer went down outside the card and
  /// [child]. Set [open] to false here.
  final VoidCallback? onDismiss;

  /// The side of [child] the card prefers.
  final OrvainPopoverSide side;

  /// How the card lines up with [child].
  final OrvainPopoverAlign align;

  /// Space between [child] and the card's edge. The tail sits in it.
  final double offset;

  @override
  State<OrvainContextPopoverAnchor> createState() =>
      _OrvainContextPopoverAnchorState();
}

class _OrvainContextPopoverAnchorState extends State<OrvainContextPopoverAnchor>
    with SingleTickerProviderStateMixin {
  final _portal = OverlayPortalController();
  final _group = Object();
  late final AnimationController _motion = AnimationController(
    vsync: this,
    duration: OrvainMotion.durationBase,
    reverseDuration: OrvainMotion.durationExit,
  );
  late OrvainPopoverSide _shownSide = widget.side;
  FocusNode? _returnFocus;

  bool get _still => MediaQuery.maybeDisableAnimationsOf(context) ?? false;

  @override
  void initState() {
    super.initState();
    if (widget.open) {
      SchedulerBinding.instance.addPostFrameCallback((_) {
        if (mounted && widget.open && !_portal.isShowing) _show();
      });
    }
  }

  @override
  void didUpdateWidget(OrvainContextPopoverAnchor oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.side != widget.side) _shownSide = widget.side;
    if (widget.open != oldWidget.open) {
      // The overlay cannot change while the tree builds.
      SchedulerBinding.instance.addPostFrameCallback((_) {
        if (!mounted) return;
        if (widget.open && !_portal.isShowing) _show();
        if (!widget.open && _portal.isShowing) _hide();
      });
    }
  }

  void _show() {
    _returnFocus = FocusManager.instance.primaryFocus;
    _shownSide = widget.side;
    _portal.show();
    if (_still) {
      _motion.value = 1;
    } else {
      _motion.forward();
    }
  }

  void _hide() {
    void done() {
      if (!mounted || widget.open) return;
      _portal.hide();
      final back = _returnFocus;
      _returnFocus = null;
      if (back != null && back.context != null) back.requestFocus();
    }

    if (_still) {
      _motion.value = 0;
      done();
    } else {
      _motion.reverse().whenComplete(done);
    }
  }

  void _resolved(OrvainPopoverSide side) {
    if (side == _shownSide) return;
    SchedulerBinding.instance.addPostFrameCallback((_) {
      if (mounted && side != _shownSide) setState(() => _shownSide = side);
    });
  }

  @override
  void dispose() {
    _motion.dispose();
    super.dispose();
  }

  Widget _overlay(BuildContext context) {
    final overlay =
        Overlay.of(this.context).context.findRenderObject()! as RenderBox;
    final box = this.context.findRenderObject()! as RenderBox;
    final target = box.localToGlobal(Offset.zero, ancestor: overlay) & box.size;
    final growFrom = switch (_shownSide) {
      OrvainPopoverSide.top => Alignment.bottomCenter,
      OrvainPopoverSide.bottom => Alignment.topCenter,
      OrvainPopoverSide.left => Alignment.centerRight,
      OrvainPopoverSide.right => Alignment.centerLeft,
    };
    final curve =
        CurvedAnimation(parent: _motion, curve: OrvainMotion.standard);
    return Positioned.fill(
      child: CustomSingleChildLayout(
        delegate: _PopoverLayout(
          target: target,
          side: widget.side,
          align: widget.align,
          gap: widget.offset,
          onResolved: _resolved,
        ),
        child: TapRegion(
          groupId: _group,
          onTapOutside: (_) => widget.onDismiss?.call(),
          child: Shortcuts(
            shortcuts: const {
              SingleActivator(LogicalKeyboardKey.escape): DismissIntent(),
            },
            child: Actions(
              actions: {
                DismissIntent: CallbackAction<DismissIntent>(
                  onInvoke: (_) => widget.onDismiss?.call(),
                ),
              },
              child: FocusScope(
                autofocus: true,
                child: _PopoverScope(
                  side: _shownSide,
                  align: widget.align,
                  child: FadeTransition(
                    opacity: curve,
                    child: ScaleTransition(
                      alignment: growFrom,
                      scale:
                          Tween<double>(begin: OrvainMotion.scaleMenu, end: 1)
                              .animate(curve),
                      child: widget.popover,
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return OverlayPortal(
      controller: _portal,
      overlayChildBuilder: _overlay,
      child: TapRegion(groupId: _group, child: widget.child),
    );
  }
}

class _PopoverLayout extends SingleChildLayoutDelegate {
  _PopoverLayout({
    required this.target,
    required this.side,
    required this.align,
    required this.gap,
    required this.onResolved,
  });

  final Rect target;
  final OrvainPopoverSide side;
  final OrvainPopoverAlign align;
  final double gap;
  final ValueChanged<OrvainPopoverSide> onResolved;
  static const double padding = 8;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) =>
      constraints.deflate(const EdgeInsets.all(padding)).loosen();

  Offset _at(OrvainPopoverSide s, Size child) {
    double along(double start, double end, double extent) => switch (align) {
          OrvainPopoverAlign.start => start,
          OrvainPopoverAlign.center => (start + end) / 2 - extent / 2,
          OrvainPopoverAlign.end => end - extent,
        };
    return switch (s) {
      OrvainPopoverSide.top => Offset(
          along(target.left, target.right, child.width),
          target.top - gap - child.height,
        ),
      OrvainPopoverSide.bottom => Offset(
          along(target.left, target.right, child.width),
          target.bottom + gap,
        ),
      OrvainPopoverSide.left => Offset(
          target.left - gap - child.width,
          along(target.top, target.bottom, child.height),
        ),
      OrvainPopoverSide.right => Offset(
          target.right + gap,
          along(target.top, target.bottom, child.height),
        ),
    };
  }

  bool _fits(OrvainPopoverSide s, Offset p, Size child, Size area) =>
      switch (s) {
        OrvainPopoverSide.top => p.dy >= padding,
        OrvainPopoverSide.bottom =>
          p.dy + child.height <= area.height - padding,
        OrvainPopoverSide.left => p.dx >= padding,
        OrvainPopoverSide.right => p.dx + child.width <= area.width - padding,
      };

  @override
  Offset getPositionForChild(Size size, Size childSize) {
    var s = side;
    var p = _at(s, childSize);
    if (!_fits(s, p, childSize, size)) {
      final other = switch (s) {
        OrvainPopoverSide.top => OrvainPopoverSide.bottom,
        OrvainPopoverSide.bottom => OrvainPopoverSide.top,
        OrvainPopoverSide.left => OrvainPopoverSide.right,
        OrvainPopoverSide.right => OrvainPopoverSide.left,
      };
      final q = _at(other, childSize);
      if (_fits(other, q, childSize, size)) {
        s = other;
        p = q;
      }
    }
    onResolved(s);
    final maxX = math.max(padding, size.width - padding - childSize.width);
    final maxY = math.max(padding, size.height - padding - childSize.height);
    return Offset(p.dx.clamp(padding, maxX), p.dy.clamp(padding, maxY));
  }

  @override
  bool shouldRelayout(_PopoverLayout old) =>
      old.target != target ||
      old.side != side ||
      old.align != align ||
      old.gap != gap;
}
