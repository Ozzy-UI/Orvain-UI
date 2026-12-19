import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'avatar.dart';

/// How the "+N" of an [OrvainAvatarGroup] reads.
enum OrvainAvatarGroupCounter {
  /// A disc of the surface colour, a little bigger than the faces, tucked
  /// under the last face. The default.
  disc,

  /// Plain "+N" text a small gap after the last face.
  text,

  /// A quiet grey chip as tall as the faces, a small gap after the last face.
  chip,

  /// A seat of the faces' own size: a quiet disc with a hairline.
  face,
}

/// One person in an [OrvainAvatarGroup].
@immutable
class OrvainAvatarGroupItem {
  /// A person with a [name] and an optional [image].
  const OrvainAvatarGroupItem({
    this.name,
    this.image,
    this.initials,
    this.tone = OrvainAvatarTone.neutral,
    this.presence,
  });

  /// The person's name: read by screen readers and used for the initials.
  final String? name;

  /// The picture.
  final ImageProvider? image;

  /// Initials to show instead of the ones taken from [name].
  final String? initials;

  /// The colour of the initials disc.
  final OrvainAvatarTone tone;

  /// The status dot.
  final OrvainPresence? presence;
}

/// A row of overlapping faces with a "+N" for the rest.
///
/// ```dart
/// OrvainAvatarGroup(
///   size: 32,
///   total: 13,
///   avatars: const [
///     OrvainAvatarGroupItem(name: 'Ada Lovelace'),
///     OrvainAvatarGroupItem(name: 'Alan Turing'),
///   ],
/// )
/// ```
class OrvainAvatarGroup extends StatelessWidget {
  /// A group showing up to [max] of [avatars].
  const OrvainAvatarGroup({
    super.key,
    required this.avatars,
    this.size = 40,
    this.max = 4,
    this.total,
    this.moreLabel,
    this.showMore = true,
    this.overlap,
    this.ring = false,
    this.counter = OrvainAvatarGroupCounter.disc,
    this.semanticLabel,
  });

  /// The people, in order.
  final List<OrvainAvatarGroupItem> avatars;

  /// The face diameter. One of 16, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72,
  /// 80 or 100 matches the design; other values use the nearest step's
  /// overlap and counter.
  final double size;

  /// How many faces show before the rest fold into "+N".
  final int max;

  /// The number of people the "+N" counts from. Defaults to
  /// [avatars].length.
  final int? total;

  /// A label to show instead of "+N" (for example "+99").
  final String? moreLabel;

  /// Whether to show the "+N" when some people are hidden.
  final bool showMore;

  /// How far each face slides over the one before it. Defaults to the
  /// size's own overlap.
  final double? overlap;

  /// Cuts each face out of the surface behind with a 2px ring.
  final bool ring;

  /// How the "+N" reads.
  final OrvainAvatarGroupCounter counter;

  /// A screen reader label. Defaults to "N people".
  final String? semanticLabel;

  // (overlap, counter disc size, counter text size) per design size.
  static (double, double, double) _metrics(double size) {
    const rows = <int, (double, double, double)>{
      16: (6, 20, 8),
      20: (6, 24, 8),
      24: (4, 28, 10),
      28: (4, 32, 11),
      32: (4, 36, 12),
      36: (4, 40, 12),
      40: (8, 44, 14),
      48: (8, 52, 14),
      56: (12, 60, 16),
      64: (16, 68, 18),
      72: (16, 76, 24),
      80: (20, 84, 24),
      100: (20, 104, 24),
    };
    var best = 40;
    for (final k in rows.keys) {
      if ((k - size).abs() < (best - size).abs()) best = k;
    }
    final r = rows[best]!;
    return (r.$1, size + 4, r.$3);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final (sizeOverlap, discSize, counterText) = _metrics(size);
    final gapOverlap = overlap ?? sizeOverlap;
    final visible = avatars.take(max < 0 ? 0 : max).toList();
    final effectiveTotal = total ?? avatars.length;
    final remaining = (effectiveTotal - visible.length).clamp(0, 1 << 30);
    final showCounter = showMore && remaining > 0;
    final label = moreLabel ?? '+$remaining';

    final seats = <Widget>[];
    for (var i = 0; i < visible.length; i++) {
      final a = visible[i];
      Widget face = OrvainAvatar(
        name: a.name,
        image: a.image,
        initials: a.initials,
        tone: a.tone,
        presence: a.presence,
        size: size,
      );
      final last = i == visible.length - 1 && !showCounter;
      if (ring && !last) {
        face = DecoratedBox(
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            boxShadow: [BoxShadow(color: c.surfaceLight, spreadRadius: 2)],
          ),
          child: face,
        );
      }
      seats.add(face);
    }

    Widget? counterWidget;
    var counterGap = 0.0;
    var counterUnder = false;
    if (showCounter) {
      final textStyle = theme.text.labelMdMedium.copyWith(
        fontWeight: FontWeight.w700,
        fontSize: counterText,
        height: 1.2,
        color: c.contentPrimary,
      );
      final quietStyle = theme.text.labelMdMedium.copyWith(
        fontWeight: FontWeight.w700,
        fontSize: 12,
        height: 1.2,
        color: c.contentSecondary,
        fontFeatures: const [FontFeature.tabularFigures()],
      );
      switch (counter) {
        case OrvainAvatarGroupCounter.disc:
          counterUnder = true;
          counterWidget = Container(
            constraints: BoxConstraints(minWidth: discSize),
            height: discSize,
            padding: EdgeInsets.symmetric(horizontal: counterText / 4),
            decoration: BoxDecoration(
              color: c.surfaceDefault,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
            ),
            alignment: Alignment.center,
            child: Text(label, maxLines: 1, style: textStyle),
          );
        case OrvainAvatarGroupCounter.text:
          counterGap = OrvainSpacing.space1p5;
          counterWidget = Text(
            label,
            maxLines: 1,
            style: DefaultTextStyle.of(context).style,
          );
        case OrvainAvatarGroupCounter.chip:
          counterGap = OrvainSpacing.space1;
          counterWidget = Container(
            height: size,
            padding:
                const EdgeInsets.symmetric(horizontal: OrvainSpacing.space1p5),
            decoration: BoxDecoration(
              color: c.surfaceMuted,
              borderRadius: BorderRadius.circular(OrvainRadius.lg),
            ),
            alignment: Alignment.center,
            child: Text(label, maxLines: 1, style: quietStyle),
          );
        case OrvainAvatarGroupCounter.face:
          counterWidget = Container(
            width: size,
            height: size,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: c.surfaceSubtle,
              border: Border.all(color: c.borderMuted),
              boxShadow: [BoxShadow(color: c.surfaceLight, spreadRadius: 2)],
            ),
            alignment: Alignment.center,
            child: FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(label, maxLines: 1, style: quietStyle),
            ),
          );
      }
    }

    // Each face after the first slides over the one before it; later faces
    // paint on top. A face counter takes one more seat.
    final faceCounter = counter == OrvainAvatarGroupCounter.face;
    if (faceCounter && counterWidget != null) seats.add(counterWidget);
    final step = size - gapOverlap;
    final facesWidth = seats.isEmpty ? 0.0 : size + (seats.length - 1) * step;
    final faces = SizedBox(
      width: facesWidth,
      height: size,
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          for (var i = 0; i < seats.length; i++)
            PositionedDirectional(
              start: i * step,
              top: 0,
              width: size,
              height: size,
              child: seats[i],
            ),
        ],
      ),
    );

    Widget content;
    if (counterWidget == null || faceCounter) {
      content = faces;
    } else if (counterUnder) {
      // The disc sits after the faces, tucked under the last one.
      content = Stack(
        clipBehavior: Clip.none,
        alignment: AlignmentDirectional.centerStart,
        children: [
          Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              SizedBox(width: seats.isEmpty ? 0 : facesWidth - gapOverlap),
              counterWidget,
            ],
          ),
          faces,
        ],
      );
    } else {
      content = Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          faces,
          if (seats.isNotEmpty) SizedBox(width: counterGap),
          counterWidget,
        ],
      );
    }

    return Semantics(
      container: true,
      label: semanticLabel ??
          '$effectiveTotal ${effectiveTotal == 1 ? 'person' : 'people'}',
      child: ExcludeSemantics(child: content),
    );
  }
}
