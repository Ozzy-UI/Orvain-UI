import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:orvain_ui/orvain_ui.dart';

/// The control of the page a tour step points at.
enum OrvainTourTarget {
  /// The "What's new" button in the bar.
  whatsNew,

  /// The Desktop / Tablet / Phone switch.
  device,

  /// The "Copy code" button.
  copy,
}

/// The picture at the top of a tour step's card.
enum OrvainTourHero {
  /// A soft drawn scene of a block.
  photo,

  /// Laptop, tablet and phone tiles.
  devices,

  /// A code snippet with a "Copied" badge.
  code,
}

/// Why a tour ended.
enum OrvainTourEndReason {
  /// The last step's "Got it".
  done,

  /// The × or Escape.
  skip,
}

/// One step of an [OrvainTourSpotlightBlock].
@immutable
class OrvainTourSpotlightStep {
  /// A step pointing at [target].
  const OrvainTourSpotlightStep({
    required this.target,
    required this.hero,
    required this.title,
    required this.body,
    this.alignEnd = false,
  });

  /// The control the cut-out frames.
  final OrvainTourTarget target;

  /// The card's picture.
  final OrvainTourHero hero;

  /// The card's heading.
  final String title;

  /// The card's sentence.
  final String body;

  /// Lines the card up with the target's end edge instead of its start.
  final bool alignEnd;

  /// The three-step "What's new" tour.
  static const List<OrvainTourSpotlightStep> demo = [
    OrvainTourSpotlightStep(
      target: OrvainTourTarget.whatsNew,
      hero: OrvainTourHero.photo,
      title: 'Start from a block',
      body: 'Every block on this page drops into a project as working code.',
      alignEnd: true,
    ),
    OrvainTourSpotlightStep(
      target: OrvainTourTarget.device,
      hero: OrvainTourHero.devices,
      title: 'Check every width',
      body: 'The preview narrows the block, not your window.',
    ),
    OrvainTourSpotlightStep(
      target: OrvainTourTarget.copy,
      hero: OrvainTourHero.code,
      title: 'Copy it as code',
      body: 'Paste it in and it already matches your theme.',
      alignEnd: true,
    ),
  ];
}

/// The interface words of an [OrvainTourSpotlightBlock].
@immutable
class OrvainTourSpotlightLabels {
  /// English words unless given.
  const OrvainTourSpotlightLabels({
    this.crumb = 'Blocks /',
    this.pageTitle = 'Pricing',
    this.whatsNew = "What's new",
    this.profile = 'Ethan Brooks, profile',
    this.initials = 'EB',
    this.devices = const ['Desktop', 'Tablet', 'Phone'],
    this.copyCode = 'Copy code',
    this.copied = 'Copied',
    this.plan = 'Team',
    this.price = r'$24',
    this.perSeat = 'per seat / month',
    this.features = const [
      'Unlimited projects',
      'Shared library',
      'Priority support',
    ],
    this.startTrial = 'Start a free trial',
    this.learnMore = 'Learn more',
    this.back = 'Back',
    this.next = 'Next',
    this.gotIt = 'Got it',
    this.skipTour = 'Skip tour',
    this.tourLabel = 'Product tour',
  });

  /// The muted part of the page title.
  final String crumb;

  /// The page title.
  final String pageTitle;

  /// The button that starts the tour.
  final String whatsNew;

  /// The avatar's screen reader name.
  final String profile;

  /// The avatar's initials.
  final String initials;

  /// The three preview widths.
  final List<String> devices;

  /// The copy button.
  final String copyCode;

  /// The copy button once pressed, and the code picture's badge.
  final String copied;

  /// The pricing card's plan.
  final String plan;

  /// The pricing card's price.
  final String price;

  /// The words after the price.
  final String perSeat;

  /// The pricing card's ticks.
  final List<String> features;

  /// The pricing card's button.
  final String startTrial;

  /// The card's link.
  final String learnMore;

  /// The Back button.
  final String back;

  /// The Next button.
  final String next;

  /// The last step's button.
  final String gotIt;

  /// The ×'s screen reader name.
  final String skipTour;

  /// Names the tour card.
  final String tourLabel;
}

/// Tour spotlight: a three-step "What's new" tour over a block page. The
/// page dims, a cut-out frames one control, and a card with a picture,
/// a title, a sentence and Back / Next sits beside it, flipping and
/// shifting to stay inside the stage. The cut-out glides from one control
/// to the next. Escape or the × ends it; "What's new" starts it again.
///
/// ```dart
/// OrvainTourSpotlightBlock(
///   onStepChange: (i) => log('step $i'),
///   onEnd: (reason) => log('tour $reason'),
/// )
/// ```
class OrvainTourSpotlightBlock extends StatefulWidget {
  /// The tour with the demo steps unless given.
  const OrvainTourSpotlightBlock({
    super.key,
    this.steps = OrvainTourSpotlightStep.demo,
    this.autoStart = true,
    this.onStepChange,
    this.onEnd,
    this.onLearnMore,
    this.onDeviceChange,
    this.onCopy,
    this.onStartTrial,
    this.labels = const OrvainTourSpotlightLabels(),
  });

  /// The steps, in order.
  final List<OrvainTourSpotlightStep> steps;

  /// Starts the tour when first shown.
  final bool autoStart;

  /// A step was shown, with its index.
  final ValueChanged<int>? onStepChange;

  /// The tour ended.
  final ValueChanged<OrvainTourEndReason>? onEnd;

  /// "Learn more" was pressed.
  final VoidCallback? onLearnMore;

  /// The preview width switch moved (0 desktop, 1 tablet, 2 phone).
  final ValueChanged<int>? onDeviceChange;

  /// "Copy code" was pressed.
  final VoidCallback? onCopy;

  /// The pricing card's button was pressed.
  final VoidCallback? onStartTrial;

  /// The interface words.
  final OrvainTourSpotlightLabels labels;

  @override
  State<OrvainTourSpotlightBlock> createState() =>
      _OrvainTourSpotlightBlockState();
}

class _OrvainTourSpotlightBlockState extends State<OrvainTourSpotlightBlock> {
  final _stageKey = GlobalKey();
  final _targetKeys = {
    for (final t in OrvainTourTarget.values) t: GlobalKey(),
  };
  final Map<OrvainTourTarget, Rect> _rects = {};
  late bool _active = widget.autoStart && widget.steps.isNotEmpty;
  int _index = 0;
  int _device = 0;
  bool _copied = false;
  Timer? _copyTimer;

  @override
  void initState() {
    super.initState();
    if (_active) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && _active) widget.onStepChange?.call(_index);
      });
    }
  }

  @override
  void dispose() {
    _copyTimer?.cancel();
    super.dispose();
  }

  void _measure() {
    final stage = _stageKey.currentContext?.findRenderObject() as RenderBox?;
    if (stage == null || !stage.hasSize) return;
    var changed = false;
    for (final entry in _targetKeys.entries) {
      final box = entry.value.currentContext?.findRenderObject() as RenderBox?;
      if (box == null || !box.hasSize || !box.attached) continue;
      final rect = box.localToGlobal(Offset.zero, ancestor: stage) & box.size;
      if (_rects[entry.key] != rect) {
        _rects[entry.key] = rect;
        changed = true;
      }
    }
    if (changed && mounted) setState(() {});
  }

  void _start() {
    setState(() {
      _active = true;
      _index = 0;
    });
    widget.onStepChange?.call(0);
  }

  void _go(int index) {
    if (index < 0) return;
    if (index >= widget.steps.length) return _end(OrvainTourEndReason.done);
    setState(() => _index = index);
    widget.onStepChange?.call(index);
  }

  void _end(OrvainTourEndReason reason) {
    setState(() => _active = false);
    widget.onEnd?.call(reason);
  }

  void _copy() {
    setState(() => _copied = true);
    _copyTimer?.cancel();
    _copyTimer = Timer(const Duration(milliseconds: 1800), () {
      if (mounted) setState(() => _copied = false);
    });
    widget.onCopy?.call();
  }

  @override
  Widget build(BuildContext context) {
    WidgetsBinding.instance.addPostFrameCallback((_) => _measure());
    final c = context.orvain.colors;
    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 560;
      final step = _active && widget.steps.isNotEmpty
          ? widget.steps[_index.clamp(0, widget.steps.length - 1)]
          : null;
      final hole = step == null ? null : _rects[step.target];
      return Container(
        padding: EdgeInsets.all(
            narrow ? OrvainSpacing.space2 : OrvainSpacing.space12),
        decoration: BoxDecoration(
          color: c.surfaceSofter,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl + 4),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          child: Stack(
            key: _stageKey,
            children: [
              _page(narrow),
              if (step != null && hole != null) ...[
                Positioned.fill(
                  child: _Scrim(
                    hole: hole.inflate(4),
                    radius: 18,
                    onTap: () => _end(OrvainTourEndReason.skip),
                  ),
                ),
                Positioned.fill(
                  child: CustomSingleChildLayout(
                    delegate: _CardLayout(
                      target: hole,
                      alignEnd: step.alignEnd,
                      directionality: Directionality.of(context),
                    ),
                    child: ConstrainedBox(
                      constraints: BoxConstraints(
                        maxWidth: math.min(320, box.maxWidth - 32),
                      ),
                      child: _TourCard(
                        key: ValueKey(_index),
                        step: step,
                        index: _index,
                        total: widget.steps.length,
                        labels: widget.labels,
                        onBack: _index == 0 ? null : () => _go(_index - 1),
                        onNext: () => _go(_index + 1),
                        onSkip: () => _end(OrvainTourEndReason.skip),
                        onLearnMore: widget.onLearnMore ?? () {},
                      ),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      );
    });
  }

  TextStyle _text(double size, FontWeight weight, Color color,
          [double height = 1.4]) =>
      context.orvain.text.labelMdMedium.copyWith(
        fontSize: size,
        fontWeight: weight,
        height: height,
        letterSpacing: 0,
        color: color,
      );

  Widget _page(bool narrow) {
    final c = context.orvain.colors;
    final l = widget.labels;
    final pad = narrow ? OrvainSpacing.space3 : OrvainSpacing.space5;
    final frame = switch (_device) {
      1 => 0.72,
      2 => 0.5,
      _ => 1.0,
    };
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return Container(
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xxl),
        border: Border.all(color: c.borderSubtle, width: 0.5),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            padding: EdgeInsets.fromLTRB(pad, 14, pad, 14),
            decoration: BoxDecoration(
              border:
                  Border(bottom: BorderSide(color: c.borderSubtle, width: 0.5)),
            ),
            child: Row(
              spacing: OrvainSpacing.space3,
              children: [
                ExcludeSemantics(
                  child: Container(
                    width: 32,
                    height: 32,
                    padding: const EdgeInsets.all(7),
                    decoration: BoxDecoration(
                      color: c.surfaceSofter,
                      borderRadius: BorderRadius.circular(OrvainRadius.md),
                    ),
                    child: CustomPaint(
                        painter: _Line(_LineIcon.layers, c.contentPrimary)),
                  ),
                ),
                Expanded(
                  child: Text.rich(
                    TextSpan(children: [
                      TextSpan(
                        text: '${l.crumb} ',
                        style: TextStyle(
                          color: c.contentMuted,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                      TextSpan(text: l.pageTitle),
                    ]),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: _text(15, FontWeight.w700, c.contentPrimary),
                  ),
                ),
                KeyedSubtree(
                  key: _targetKeys[OrvainTourTarget.whatsNew],
                  child: OrvainButton(
                    label: l.whatsNew,
                    variant: OrvainButtonVariant.soft,
                    intent: OrvainButtonIntent.neutral,
                    size: OrvainButtonSize.xs,
                    pill: true,
                    onPressed: _start,
                  ),
                ),
                Semantics(
                  label: l.profile,
                  child: OrvainAvatar(
                    initials: l.initials,
                    size: 32,
                    presence: OrvainPresence.online,
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: EdgeInsets.fromLTRB(pad, 12, pad, 0),
            child: Row(
              children: [
                Flexible(
                  child: FittedBox(
                    fit: BoxFit.scaleDown,
                    alignment: AlignmentDirectional.centerStart,
                    child: KeyedSubtree(
                      key: _targetKeys[OrvainTourTarget.device],
                      child: OrvainSegmentedControl<int>(
                        value: _device,
                        onChanged: (v) {
                          setState(() => _device = v);
                          widget.onDeviceChange?.call(v);
                        },
                        segments: [
                          for (var i = 0; i < l.devices.length; i++)
                            OrvainSegment(value: i, label: l.devices[i]),
                        ],
                      ),
                    ),
                  ),
                ),
                const Spacer(),
                const SizedBox(width: OrvainSpacing.space2),
                KeyedSubtree(
                  key: _targetKeys[OrvainTourTarget.copy],
                  child: OrvainButton(
                    label: _copied ? l.copied : l.copyCode,
                    variant: OrvainButtonVariant.soft,
                    intent: OrvainButtonIntent.neutral,
                    size: OrvainButtonSize.xs,
                    pill: true,
                    leading: SizedBox.square(
                      dimension: 16,
                      child: _copied
                          ? OrvainGlyphIcon(OrvainGlyph.check,
                              size: 16, color: c.contentPrimary)
                          : CustomPaint(
                              painter:
                                  _Line(_LineIcon.command, c.contentPrimary)),
                    ),
                    onPressed: _copy,
                  ),
                ),
              ],
            ),
          ),
          Container(
            margin: EdgeInsets.all(pad),
            padding: EdgeInsets.symmetric(
                vertical: narrow ? OrvainSpacing.space4 : OrvainSpacing.space8,
                horizontal: OrvainSpacing.space3),
            decoration: BoxDecoration(
              color: c.surfaceSofter,
              borderRadius: BorderRadius.circular(OrvainRadius.xl),
            ),
            child: LayoutBuilder(builder: (context, box) {
              return Center(
                child: AnimatedContainer(
                  duration: still ? Duration.zero : OrvainMotion.durationSlow,
                  curve: OrvainMotion.standard,
                  width: math
                      .max(math.min(box.maxWidth * frame, 520.0), 220.0)
                      .clamp(0.0, box.maxWidth),
                  child: Center(child: _priceCard()),
                ),
              );
            }),
          ),
        ],
      ),
    );
  }

  Widget _priceCard() {
    final c = context.orvain.colors;
    final l = widget.labels;
    return Container(
      constraints: const BoxConstraints(maxWidth: 280),
      padding: const EdgeInsets.all(OrvainSpacing.space6),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.start,
        spacing: OrvainSpacing.space3,
        children: [
          Text(l.plan, style: _text(13, FontWeight.w600, c.contentMuted)),
          Text.rich(
            TextSpan(children: [
              TextSpan(
                text: l.price,
                style: _text(44, FontWeight.w600, c.contentPrimary, 1),
              ),
              TextSpan(
                text: '  ${l.perSeat}',
                style: _text(12, FontWeight.w500, c.contentMuted),
              ),
            ]),
          ),
          for (final f in l.features)
            Row(
              spacing: OrvainSpacing.space2,
              children: [
                OrvainGlyphIcon(OrvainGlyph.check,
                    size: 16, color: c.contentSecondary),
                Flexible(
                  child: Text(f,
                      style: _text(13, FontWeight.w500, c.contentSecondary)),
                ),
              ],
            ),
          const SizedBox(height: OrvainSpacing.space1),
          OrvainButton(
            label: l.startTrial,
            intent: OrvainButtonIntent.neutral,
            size: OrvainButtonSize.sm,
            pill: true,
            expand: true,
            onPressed: widget.onStartTrial ?? () {},
          ),
        ],
      ),
    );
  }
}

/// Places the card under its target (over it when there is no room),
/// lined up with the target's start or end, kept inside the stage.
class _CardLayout extends SingleChildLayoutDelegate {
  _CardLayout({
    required this.target,
    required this.alignEnd,
    required this.directionality,
  });

  final Rect target;
  final bool alignEnd;
  final TextDirection directionality;

  static const double gap = 12;
  static const double margin = 8;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) =>
      constraints.loosen();

  @override
  Offset getPositionForChild(Size size, Size child) {
    final end = alignEnd ^ (directionality == TextDirection.rtl);
    var x = end ? target.right - child.width : target.left;
    x = x.clamp(margin, math.max(margin, size.width - child.width - margin));
    var y = target.bottom + gap;
    if (y + child.height > size.height - margin) {
      final above = target.top - gap - child.height;
      y = above >= margin
          ? above
          : math.max(margin, size.height - child.height - margin);
    }
    return Offset(x, y);
  }

  @override
  bool shouldRelayout(_CardLayout old) =>
      old.target != target ||
      old.alignEnd != alignEnd ||
      old.directionality != directionality;
}

/// The dimmed stage with a rounded cut-out that glides between targets.
class _Scrim extends StatelessWidget {
  const _Scrim({required this.hole, required this.radius, required this.onTap});

  final Rect hole;
  final double radius;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return TweenAnimationBuilder<Rect?>(
      tween: RectTween(end: hole),
      duration: still ? Duration.zero : OrvainMotion.durationSlow,
      curve: OrvainMotion.standard,
      builder: (context, rect, _) => GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: ExcludeSemantics(
          child: CustomPaint(
            painter: _ScrimPainter(
              rect ?? hole,
              radius,
              c.overlayMedium,
              c.surfaceLight,
            ),
            child: const SizedBox.expand(),
          ),
        ),
      ),
    );
  }
}

class _ScrimPainter extends CustomPainter {
  _ScrimPainter(this.hole, this.radius, this.color, this.ring);

  final Rect hole;
  final double radius;
  final Color color;
  final Color ring;

  @override
  void paint(Canvas canvas, Size size) {
    final r = RRect.fromRectAndRadius(hole, Radius.circular(radius));
    final path = Path()
      ..fillType = PathFillType.evenOdd
      ..addRect(Offset.zero & size)
      ..addRRect(r);
    canvas.drawPath(path, Paint()..color = color);
    canvas.drawRRect(
      r,
      Paint()
        ..color = ring
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5,
    );
  }

  @override
  bool shouldRepaint(_ScrimPainter old) =>
      old.hole != hole || old.color != color || old.ring != ring;
}

class _TourCard extends StatelessWidget {
  const _TourCard({
    super.key,
    required this.step,
    required this.index,
    required this.total,
    required this.labels,
    required this.onBack,
    required this.onNext,
    required this.onSkip,
    required this.onLearnMore,
  });

  final OrvainTourSpotlightStep step;
  final int index;
  final int total;
  final OrvainTourSpotlightLabels labels;
  final VoidCallback? onBack;
  final VoidCallback onNext;
  final VoidCallback onSkip;
  final VoidCallback onLearnMore;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final last = index == total - 1;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    TextStyle text(double size, FontWeight weight, Color color,
            [double height = 1.4]) =>
        theme.text.labelMdMedium.copyWith(
          fontSize: size,
          fontWeight: weight,
          height: height,
          letterSpacing: 0,
          color: color,
        );

    final card = Container(
      decoration: BoxDecoration(
        color: c.surfaceRaised,
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        boxShadow: theme.shadows.soft,
      ),
      foregroundDecoration: BoxDecoration(
        borderRadius: BorderRadius.circular(OrvainRadius.xlPlus),
        border: Border.all(color: c.borderSubtle, width: 0.5),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Stack(
            children: [
              SizedBox(height: 150, child: _Hero(step.hero, labels.copied)),
              PositionedDirectional(
                top: 10,
                end: 10,
                child: OrvainCloseButton(
                  onPressed: onSkip,
                  round: true,
                  size: 32,
                  semanticLabel: labels.skipTour,
                ),
              ),
            ],
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 18, 20, 16),
            child: Column(
              spacing: OrvainSpacing.space1p5,
              children: [
                Semantics(
                  header: true,
                  child: Text(step.title,
                      textAlign: TextAlign.center,
                      style: text(18, FontWeight.w700, c.contentPrimary, 1.3)),
                ),
                Text(step.body,
                    textAlign: TextAlign.center,
                    style: text(14, FontWeight.w500, c.contentMuted, 1.5)),
                OrvainLink(
                  label: labels.learnMore,
                  fontSize: 13,
                  external: true,
                  onPressed: onLearnMore,
                ),
              ],
            ),
          ),
          Container(
            padding: const EdgeInsets.fromLTRB(20, 12, 12, 12),
            decoration: BoxDecoration(
              border:
                  Border(top: BorderSide(color: c.borderSubtle, width: 0.5)),
            ),
            child: Row(
              children: [
                ExcludeSemantics(
                  child: Row(
                    spacing: 4,
                    children: [
                      for (var i = 0; i < total; i++)
                        AnimatedContainer(
                          duration:
                              still ? Duration.zero : OrvainMotion.durationBase,
                          curve: OrvainMotion.standard,
                          width: i == index ? 22 : 12,
                          height: 4,
                          decoration: BoxDecoration(
                            color: i <= index ? c.surfaceDark : c.surfaceMuted,
                            borderRadius:
                                BorderRadius.circular(OrvainRadius.full),
                          ),
                        ),
                    ],
                  ),
                ),
                const SizedBox(width: OrvainSpacing.space3),
                Flexible(
                  child: Text('${index + 1} of $total',
                      maxLines: 1,
                      style: text(13, FontWeight.w500, c.contentMuted)),
                ),
                const Spacer(),
                OrvainButton(
                  label: labels.back,
                  variant: OrvainButtonVariant.quiet,
                  intent: OrvainButtonIntent.neutral,
                  size: OrvainButtonSize.xs,
                  pill: true,
                  onPressed: onBack,
                ),
                const SizedBox(width: OrvainSpacing.space1),
                OrvainButton(
                  label: last ? labels.gotIt : labels.next,
                  intent: OrvainButtonIntent.neutral,
                  size: OrvainButtonSize.xs,
                  pill: true,
                  autofocus: true,
                  onPressed: onNext,
                ),
              ],
            ),
          ),
        ],
      ),
    );

    return Semantics(
      container: true,
      scopesRoute: true,
      namesRoute: true,
      explicitChildNodes: true,
      label: labels.tourLabel,
      child: CallbackShortcuts(
        bindings: {
          const SingleActivator(LogicalKeyboardKey.escape): onSkip,
        },
        child: FocusScope(
          autofocus: true,
          child: still
              ? card
              : TweenAnimationBuilder<double>(
                  tween: Tween(begin: 0, end: 1),
                  duration: OrvainMotion.durationBase,
                  curve: OrvainMotion.standard,
                  builder: (context, t, child) => Opacity(
                    opacity: t,
                    child: Transform.translate(
                      offset: Offset(0, (1 - t) * OrvainMotion.enterOffset),
                      child: child,
                    ),
                  ),
                  child: card,
                ),
        ),
      ),
    );
  }
}

class _Hero extends StatelessWidget {
  const _Hero(this.kind, this.copied);

  final OrvainTourHero kind;
  final String copied;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    switch (kind) {
      case OrvainTourHero.photo:
        return ExcludeSemantics(
          child: CustomPaint(
            painter: _PhotoPainter(
              c.warningSurfaceSubtle,
              c.warningSurfaceSoft,
              c.warningSurfaceTint,
              c.surfaceSofter,
            ),
            child: const SizedBox.expand(),
          ),
        );
      case OrvainTourHero.devices:
        Widget tile(_LineIcon icon, bool soft) => Container(
              width: 48,
              height: 48,
              padding: const EdgeInsets.all(13),
              decoration: BoxDecoration(
                color: soft ? c.surfaceSoft : c.surfaceLight,
                borderRadius: BorderRadius.circular(OrvainRadius.lg),
                border:
                    soft ? null : Border.all(color: c.borderMuted, width: 0.5),
              ),
              child: CustomPaint(painter: _Line(icon, c.contentPrimary)),
            );
        return ExcludeSemantics(
          child: Container(
            color: c.surfaceSofter,
            alignment: Alignment.center,
            child: Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space3,
              children: [
                tile(_LineIcon.laptop, false),
                tile(_LineIcon.tablet, false),
                tile(_LineIcon.phone, true),
              ],
            ),
          ),
        );
      case OrvainTourHero.code:
        final mono = theme.text.labelMdMedium.copyWith(
          fontFamily: OrvainFonts.mono,
          fontSize: 12,
          height: 1.6,
          letterSpacing: 0,
          fontWeight: FontWeight.w500,
          color: c.contentSecondary,
        );
        return ExcludeSemantics(
          child: Container(
            color: c.surfaceSofter,
            alignment: Alignment.center,
            child: Container(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
              decoration: BoxDecoration(
                color: c.surfaceLight,
                borderRadius: BorderRadius.circular(OrvainRadius.lg),
                border: Border.all(color: c.borderSubtle, width: 0.5),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                spacing: 4,
                children: [
                  OrvainBadge(
                    label: copied,
                    intent: OrvainBadgeIntent.success,
                  ),
                  Text.rich(
                    TextSpan(children: [
                      const TextSpan(text: '<'),
                      TextSpan(
                        text: 'PricingCard',
                        style: TextStyle(color: c.brandContentDefault),
                      ),
                      const TextSpan(
                          text: '\n  plan="team"\n  billing="yearly"\n/>'),
                    ]),
                    style: mono,
                  ),
                ],
              ),
            ),
          ),
        );
    }
  }
}

/// A warm, soft scene: a floor, a long shadow and a box.
class _PhotoPainter extends CustomPainter {
  _PhotoPainter(this.sky, this.box, this.shade, this.floor);

  final Color sky;
  final Color box;
  final Color shade;
  final Color floor;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    canvas.drawRect(Offset.zero & size, Paint()..color = sky);
    canvas.drawRect(Rect.fromLTRB(0, h * 0.72, w, h), Paint()..color = floor);
    final shadow = Path()
      ..moveTo(w * 0.15, h * 0.62)
      ..lineTo(w * 0.40, h * 0.58)
      ..lineTo(w * 0.40, h * 0.78)
      ..lineTo(w * 0.22, h * 0.74)
      ..close();
    canvas.drawPath(shadow, Paint()..color = shade);
    final front = Rect.fromLTRB(w * 0.40, h * 0.52, w * 0.62, h * 0.80);
    canvas.drawRRect(
      RRect.fromRectAndRadius(front, const Radius.circular(3)),
      Paint()..color = box,
    );
    final top = Path()
      ..moveTo(front.left, front.top)
      ..lineTo(front.left + 8, front.top - 10)
      ..lineTo(front.right - 4, front.top - 10)
      ..lineTo(front.right, front.top)
      ..close();
    canvas.drawPath(top, Paint()..color = shade);
  }

  @override
  bool shouldRepaint(_PhotoPainter old) =>
      old.sky != sky || old.box != box || old.shade != shade;
}

enum _LineIcon { layers, command, laptop, tablet, phone }

/// Line icons on a 20 × 20 grid.
class _Line extends CustomPainter {
  _Line(this.icon, this.color);

  final _LineIcon icon;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 20);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (icon) {
      case _LineIcon.layers:
        canvas.drawPath(
          Path()
            ..moveTo(10, 3)
            ..lineTo(17.5, 7)
            ..lineTo(10, 11)
            ..lineTo(2.5, 7)
            ..close(),
          p,
        );
        canvas.drawPath(
          Path()
            ..moveTo(2.5, 10.5)
            ..lineTo(10, 14.5)
            ..lineTo(17.5, 10.5)
            ..moveTo(2.5, 14)
            ..lineTo(10, 18)
            ..lineTo(17.5, 14),
          p,
        );
      case _LineIcon.command:
        canvas.drawRect(const Rect.fromLTRB(7.5, 7.5, 12.5, 12.5), p);
        for (final o in const [
          Offset(5, 5),
          Offset(15, 5),
          Offset(5, 15),
          Offset(15, 15),
        ]) {
          canvas.drawCircle(o, 2.5, p);
        }
      case _LineIcon.laptop:
        canvas.drawRRect(
            RRect.fromLTRBR(4, 4.5, 16, 13, const Radius.circular(1.5)), p);
        canvas.drawLine(const Offset(2, 16), const Offset(18, 16), p);
      case _LineIcon.tablet:
        canvas.drawRRect(
            RRect.fromLTRBR(4.5, 2.5, 15.5, 17.5, const Radius.circular(2)), p);
        canvas.drawLine(const Offset(9, 15), const Offset(11, 15), p);
      case _LineIcon.phone:
        canvas.drawRRect(
            RRect.fromLTRBR(6, 2.5, 14, 17.5, const Radius.circular(2)), p);
        canvas.drawLine(const Offset(9.2, 15), const Offset(10.8, 15), p);
    }
  }

  @override
  bool shouldRepaint(_Line old) => old.icon != icon || old.color != color;
}
