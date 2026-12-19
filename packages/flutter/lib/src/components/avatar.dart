import 'package:flutter/widgets.dart';

import '../orvain_theme.dart';

/// The online state dot on an [OrvainAvatar].
enum OrvainPresence {
  /// Green.
  online,

  /// Orange.
  away,

  /// Red.
  busy,

  /// Grey.
  offline,
}

/// A colour for an [OrvainAvatar] that shows initials.
enum OrvainAvatarTone {
  /// A light grey disc with dark text. The default.
  neutral,

  /// Light blue with blue text.
  brand,

  /// Light green with green text.
  success,

  /// Light yellow with brown text.
  warning,
}

/// A round picture of a person, or their initials when there is no picture.
///
/// ```dart
/// OrvainAvatar(name: 'Ada Lovelace')
/// OrvainAvatar(image: NetworkImage(url), name: 'Ada Lovelace',
///     presence: OrvainPresence.online)
/// ```
class OrvainAvatar extends StatelessWidget {
  /// An avatar [size] wide.
  const OrvainAvatar({
    super.key,
    this.image,
    this.name,
    this.initials,
    this.size = 40,
    this.tone = OrvainAvatarTone.neutral,
    this.presence,
  });

  /// The picture. When null or while it fails, the initials show.
  final ImageProvider? image;

  /// The person's name: read by screen readers and used for the initials.
  final String? name;

  /// Initials to show instead of the ones taken from [name].
  final String? initials;

  /// Width and height. Defaults to 40.
  final double size;

  /// The colour of the initials disc.
  final OrvainAvatarTone tone;

  /// Shows a status dot on the lower right edge.
  final OrvainPresence? presence;

  static String _initialsOf(String name) {
    final parts = name.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty);
    final letters = parts.map((p) => p.characters.first.toUpperCase());
    if (letters.length <= 2) return letters.join();
    return letters.first + letters.last;
  }

  double get _fontSize => switch (size) {
        <= 16 => 7,
        <= 20 => 9,
        <= 24 => 10,
        <= 28 => 11,
        <= 36 => 12,
        <= 40 => 14,
        <= 48 => 16,
        <= 56 => 18,
        <= 64 => 20,
        <= 72 => 24,
        <= 80 => 28,
        _ => 32,
      };

  double get _dotSize => switch (size) {
        < 24 => 0,
        <= 24 => 8,
        <= 28 => 9,
        <= 36 => 10,
        <= 48 => 12,
        <= 56 => 14,
        <= 72 => 16,
        <= 80 => 18,
        _ => 20,
      };

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final (bg, fg) = switch (tone) {
      OrvainAvatarTone.neutral => (c.surfaceMuted, c.contentPrimary),
      OrvainAvatarTone.brand => (
          c.brandSurfaceTintStrong,
          c.brandContentOnTint
        ),
      OrvainAvatarTone.success => (
          c.successSurfaceTint,
          c.successContentOnTint
        ),
      OrvainAvatarTone.warning => (
          c.warningSurfaceTint,
          c.warningContentOnTint
        ),
    };
    final text = initials ?? (name == null ? '' : _initialsOf(name!));

    final letters = Center(
      child: Text(
        text,
        maxLines: 1,
        style: theme.text.labelMdMedium.copyWith(
          fontSize: _fontSize,
          fontWeight: FontWeight.w700,
          height: 1.2,
          color: fg,
        ),
      ),
    );

    Widget disc = DecoratedBox(
      decoration: BoxDecoration(
        color: image == null ? bg : c.surfaceDefault,
        shape: BoxShape.circle,
      ),
      child: image == null
          ? letters
          : ClipOval(
              child: Image(
                image: image!,
                width: size,
                height: size,
                fit: BoxFit.cover,
                errorBuilder: (_, __, ___) =>
                    ColoredBox(color: bg, child: letters),
              ),
            ),
    );

    // The hairline ring sits on top so it also edges a photo.
    disc = Stack(
      fit: StackFit.expand,
      children: [
        disc,
        IgnorePointer(
          child: DecoratedBox(
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(color: c.borderSubtle),
            ),
          ),
        ),
      ],
    );

    final dot = _dotSize;
    final presenceDot = presence == null || dot == 0
        ? null
        : Positioned(
            // The dot's centre sits on the circle edge at 45 degrees.
            left: size * 0.8536 - dot / 2,
            top: size * 0.8536 - dot / 2,
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 250),
              width: dot,
              height: dot,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: switch (presence!) {
                  OrvainPresence.online => c.successSurfaceSolid,
                  OrvainPresence.away => c.warningSurfaceBase,
                  OrvainPresence.busy => c.errorSurfaceBase,
                  OrvainPresence.offline => c.contentFaint,
                },
                border: Border.all(
                  color: c.surfaceLight,
                  width: size >= 80 ? 3 : 2,
                  strokeAlign: BorderSide.strokeAlignOutside,
                ),
              ),
            ),
          );

    return Semantics(
      image: true,
      label: [
        if (name != null) name!,
        if (presence != null) presence!.name,
      ].join(', '),
      excludeSemantics: true,
      child: SizedBox.square(
        dimension: size,
        child: Stack(
          clipBehavior: Clip.none,
          children: [
            Positioned.fill(child: disc),
            if (presenceDot != null) presenceDot,
          ],
        ),
      ),
    );
  }
}
