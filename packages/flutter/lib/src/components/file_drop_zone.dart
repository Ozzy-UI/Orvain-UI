import 'dart:ui' show PathMetric;

import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'interactive.dart';

/// The shapes of an [OrvainFileDropZone].
enum OrvainFileDropZoneLayout {
  /// The icon over the text, centred (the default zone).
  stack,

  /// A compact zone with the icon beside the text.
  row,

  /// One dashed line the height of a file tile ("Add files").
  tile,

  /// A dashed square with a plus ("Add photo").
  slot,
}

/// The Orvain upload zone: a soft grey area with a dashed edge, an upload
/// icon and "Click to upload from device".
///
/// ```dart
/// OrvainFileDropZone(
///   caption: '(Max. File size: 25 MB)',
///   onTap: () async {
///     final files = await myFilePicker();
///     // ...
///   },
/// )
/// ```
///
/// Flutter has no built-in file dialog, so the zone only reports the tap
/// (and Enter / Space with focus) through [onTap]: open your own file
/// picker there. Set [dragOver] while a drag hovers it if your app handles
/// drops. A null [onTap] disables the zone.
class OrvainFileDropZone extends StatelessWidget {
  /// An upload zone that calls [onTap] when pressed.
  const OrvainFileDropZone({
    super.key,
    required this.onTap,
    this.layout = OrvainFileDropZoneLayout.stack,
    this.label,
    this.caption,
    this.icon,
    this.dragOver = false,
    this.next = false,
    this.focusNode,
    this.autofocus = false,
  });

  /// Called on tap or activation; open the file picker here. Null disables
  /// the zone.
  final VoidCallback? onTap;

  /// The zone's shape.
  final OrvainFileDropZoneLayout layout;

  /// The main line. Defaults to "Click to upload from device" ("Add files"
  /// for [OrvainFileDropZoneLayout.tile], "Add" for the slot).
  final String? label;

  /// A quieter second line, such as the size limit.
  final String? caption;

  /// Replaces the upload (or plus) icon.
  final Widget? icon;

  /// Shows the drag-over look (brand edge and tint), for apps that handle
  /// drops.
  final bool dragOver;

  /// Slot layout only: marks the next slot to fill.
  final bool next;

  /// An optional focus node.
  final FocusNode? focusNode;

  /// Whether to take focus when first shown.
  final bool autofocus;

  bool get _quiet =>
      layout == OrvainFileDropZoneLayout.tile ||
      layout == OrvainFileDropZoneLayout.slot;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final defaultLabel = switch (layout) {
      OrvainFileDropZoneLayout.tile => 'Add files',
      OrvainFileDropZoneLayout.slot => 'Add',
      _ => null,
    };
    final semantic = [
      label ?? defaultLabel ?? 'Click to upload from device',
      if (caption != null && caption!.isNotEmpty) caption!,
    ].join(', ');

    return OrvainInteractive(
      onPressed: onTap,
      focusNode: focusNode,
      autofocus: autofocus,
      semanticLabel: semantic,
      builder: (context, states) {
        final disabled = states.contains(WidgetState.disabled);
        final hovered = states.contains(WidgetState.hovered);
        final focused = states.contains(WidgetState.focused);
        final drag = dragOver && !disabled;

        // Colours (web: FileDropZone.module.css, soft style).
        Color bg;
        Color hoverBg;
        Color edge = c.borderSubtle;
        Color iconColor = c.contentPrimary;
        Color labelColor = c.contentPrimary;
        Color captionColor = c.contentMutedOnFill;
        switch (layout) {
          case OrvainFileDropZoneLayout.stack:
          case OrvainFileDropZoneLayout.row:
            bg = c.surfaceSofter;
            hoverBg = c.surfaceMuted;
          case OrvainFileDropZoneLayout.tile:
            bg = const Color(0x00000000);
            hoverBg = c.surfaceSofter;
            iconColor = c.contentMutedOnFill;
          case OrvainFileDropZoneLayout.slot:
            bg = next ? c.surfaceSofter : const Color(0x00000000);
            hoverBg = next ? c.surfaceMuted : c.surfaceSofter;
            iconColor = next ? c.contentSecondary : c.contentFaint;
            labelColor = iconColor;
        }
        if (hovered && !drag) bg = hoverBg;
        if (drag) {
          bg = c.brandSurfaceClear;
          edge = c.brandContentDefault;
          labelColor = c.brandContentOnTint;
        }
        if (disabled) {
          bg = c.surfaceSofter;
          edge = c.borderSubtle;
          iconColor = c.contentDisabled;
          labelColor = c.contentDisabled;
          captionColor = c.contentDisabled;
        }

        final radius = _quiet ? OrvainRadius.lgPlus : OrvainRadius.xl;
        final duration = still ? Duration.zero : OrvainMotion.durationFast;

        // The icon: a round plate on the soft zones, bare on tile and slot.
        Widget glyph = IconTheme(
          data: IconThemeData(color: iconColor, size: 22),
          child: icon ??
              CustomPaint(
                size: Size.square(_quiet
                    ? 18
                    : layout == OrvainFileDropZoneLayout.row
                        ? 20
                        : 22),
                painter: _GlyphPainter(
                  plus: _quiet,
                  color: drag && !_quiet ? c.brandContentOnSolid : iconColor,
                ),
              ),
        );
        if (!_quiet) {
          final plate = layout == OrvainFileDropZoneLayout.row ? 40.0 : 44.0;
          glyph = AnimatedContainer(
            duration: duration,
            curve: OrvainMotion.standard,
            width: plate,
            height: plate,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: drag ? c.brandSurfaceSolid : c.surfaceLight,
              border: drag ? null : Border.all(color: c.borderSubtle),
            ),
            child: glyph,
          );
        }

        final labelStyle = theme.text.labelMdMedium.copyWith(
          fontWeight: FontWeight.w600,
          color: labelColor,
          fontSize: layout == OrvainFileDropZoneLayout.slot ? 12 : null,
        );
        final Widget labelText;
        if (label != null || defaultLabel != null) {
          labelText = Text(
            label ?? defaultLabel!,
            style: labelStyle,
            maxLines: _quiet ? 1 : null,
            overflow: _quiet ? TextOverflow.ellipsis : null,
            textAlign: layout == OrvainFileDropZoneLayout.stack
                ? TextAlign.center
                : TextAlign.start,
          );
        } else {
          labelText = Text.rich(
            TextSpan(children: [
              const TextSpan(text: 'Click to '),
              TextSpan(
                text: 'upload',
                style: TextStyle(
                  decoration: TextDecoration.underline,
                  decorationColor: edge,
                ),
              ),
              const TextSpan(text: ' from device'),
            ]),
            style: labelStyle,
            textAlign: layout == OrvainFileDropZoneLayout.stack
                ? TextAlign.center
                : TextAlign.start,
          );
        }
        final captionText = caption == null || caption!.isEmpty
            ? null
            : Text(
                caption!,
                maxLines: _quiet ? 1 : null,
                overflow: _quiet ? TextOverflow.ellipsis : null,
                textAlign: layout == OrvainFileDropZoneLayout.stack
                    ? TextAlign.center
                    : TextAlign.start,
                style: theme.text.labelSmRegular.copyWith(
                  height: 1.4,
                  color: captionColor,
                  fontWeight: layout == OrvainFileDropZoneLayout.tile
                      ? FontWeight.w500
                      : null,
                ),
              );

        final Widget content;
        switch (layout) {
          case OrvainFileDropZoneLayout.stack:
            content = Padding(
              padding: const EdgeInsets.symmetric(
                horizontal: OrvainSpacing.space5,
                vertical: OrvainSpacing.space6,
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                spacing: OrvainSpacing.space2p5,
                children: [
                  glyph,
                  labelText,
                  if (captionText != null) captionText,
                ],
              ),
            );
          case OrvainFileDropZoneLayout.row:
            content = Padding(
              padding: const EdgeInsets.all(OrvainSpacing.space4),
              child: Row(
                spacing: OrvainSpacing.space3p5,
                children: [
                  glyph,
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      spacing: OrvainSpacing.space0p5,
                      children: [
                        labelText,
                        if (captionText != null) captionText,
                      ],
                    ),
                  ),
                ],
              ),
            );
          case OrvainFileDropZoneLayout.tile:
            content = ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 56),
              child: Padding(
                padding: const EdgeInsets.fromLTRB(
                  OrvainSpacing.space4,
                  OrvainSpacing.space2,
                  OrvainSpacing.space3,
                  OrvainSpacing.space2,
                ),
                child: Row(
                  spacing: OrvainSpacing.space2p5,
                  children: [
                    glyph,
                    Flexible(child: labelText),
                    if (captionText != null) Flexible(child: captionText),
                  ],
                ),
              ),
            );
          case OrvainFileDropZoneLayout.slot:
            content = AspectRatio(
              aspectRatio: 1,
              child: Column(
                mainAxisAlignment: MainAxisAlignment.center,
                spacing: OrvainSpacing.space1,
                children: [
                  glyph,
                  if (label != null) labelText,
                ],
              ),
            );
        }

        return OrvainFocusRing(
          visible: focused,
          color: c.focusRing,
          radius: radius,
          child: CustomPaint(
            foregroundPainter: _DashedBorderPainter(
              color: edge,
              radius: radius,
            ),
            child: AnimatedContainer(
              duration: duration,
              curve: OrvainMotion.standard,
              width: layout == OrvainFileDropZoneLayout.slot
                  ? null
                  : double.infinity,
              decoration: BoxDecoration(
                color: bg,
                borderRadius: BorderRadius.circular(radius),
              ),
              // The zone's semantic label already says all of this.
              child: ExcludeSemantics(child: content),
            ),
          ),
        );
      },
    );
  }
}

/// A 1px dashed rounded-rectangle edge.
class _DashedBorderPainter extends CustomPainter {
  _DashedBorderPainter({required this.color, required this.radius});

  final Color color;
  final double radius;

  static const double _dash = 4;
  static const double _gap = 3;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = (Offset.zero & size).deflate(0.5);
    final path = Path()
      ..addRRect(RRect.fromRectAndRadius(rect, Radius.circular(radius)));
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = OrvainBorderWidth.sm;
    for (final PathMetric metric in path.computeMetrics()) {
      var d = 0.0;
      while (d < metric.length) {
        final end = (d + _dash).clamp(0.0, metric.length);
        canvas.drawPath(metric.extractPath(d, end), paint);
        d += _dash + _gap;
      }
    }
  }

  @override
  bool shouldRepaint(_DashedBorderPainter old) =>
      old.color != color || old.radius != radius;
}

/// The upload-cloud icon (a cloud with an up arrow) or a plus, on a 24 grid.
class _GlyphPainter extends CustomPainter {
  _GlyphPainter({required this.plus, required this.color});

  final bool plus;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24;
    canvas.scale(s, s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.8
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    if (plus) {
      canvas.drawLine(const Offset(12, 5), const Offset(12, 19), p);
      canvas.drawLine(const Offset(5, 12), const Offset(19, 12), p);
      return;
    }
    // Cloud.
    canvas.drawPath(
      Path()
        ..moveTo(4, 14.9)
        ..arcToPoint(const Offset(15.71, 8),
            radius: const Radius.circular(7), largeArc: true)
        ..lineTo(17.5, 8)
        ..arcToPoint(const Offset(20, 16.24),
            radius: const Radius.circular(4.5)),
      p,
    );
    // Arrow.
    canvas.drawLine(const Offset(12, 13), const Offset(12, 21), p);
    canvas.drawPath(
      Path()
        ..moveTo(8.5, 16.5)
        ..lineTo(12, 13)
        ..lineTo(15.5, 16.5),
      p,
    );
  }

  @override
  bool shouldRepaint(_GlyphPainter old) =>
      old.plus != plus || old.color != color;
}
