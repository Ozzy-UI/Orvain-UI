import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

export 'upload_files.dart';

const int _mb = 1024 * 1024;

/// The photos [OrvainUploadFieldBlock] starts with: two in, one sending.
const List<OrvainUploadFile> orvainUploadFieldDemoPhotos = [
  OrvainUploadFile(
    id: 'living',
    name: 'living-room.jpg',
    size: (3.4 * _mb) ~/ 1,
    sent: (3.4 * _mb) ~/ 1,
    state: OrvainUploadState.done,
  ),
  OrvainUploadFile(
    id: 'harbour',
    name: 'harbour-view.jpg',
    size: (4.6 * _mb) ~/ 1,
    sent: (3.36 * _mb) ~/ 1,
  ),
  OrvainUploadFile(
    id: 'front',
    name: 'building-front.jpg',
    size: (2.8 * _mb) ~/ 1,
    sent: (2.8 * _mb) ~/ 1,
    state: OrvainUploadState.done,
  ),
];

/// A photo field: a required label with one hint line, a zone that states
/// its limits, 3:2 previews with a ring and percent while they send, replace
/// and remove on each, and a live count. Remove leaves an Undo in the line
/// under the previews.
///
/// Flutter has no file dialog: the zone calls [onPickFiles] and Replace
/// calls [onReplace]; return the files to add. A photo without an image
/// shows a tinted tile.
///
/// ```dart
/// OrvainUploadFieldBlock(
///   onPickFiles: pickPhotos,
///   onRemove: (id) => photos.remove(id),
/// )
/// ```
class OrvainUploadFieldBlock extends StatefulWidget {
  /// A photo upload field.
  const OrvainUploadFieldBlock({
    super.key,
    this.photos = orvainUploadFieldDemoPhotos,
    this.label = 'Listing photos',
    this.hint = 'Add at least two. The first one is the cover.',
    this.required = true,
    this.note = 'Photos stay private until you publish.',
    this.limits = const ['PNG, JPG or WEBP', 'Up to 25 MB each'],
    this.simulate = true,
    this.onPickFiles,
    this.onReplace,
    this.onFilesAdded,
    this.onRemove,
    this.onUndoRemove,
  });

  /// The photos in the field. New values replace the list.
  final List<OrvainUploadFile> photos;

  /// The field label.
  final String label;

  /// The line under the label.
  final String hint;

  /// Marks the label with a red star.
  final bool required;

  /// The line under the previews.
  final String note;

  /// Limits stated in the zone.
  final List<String> limits;

  /// Moves sending photos on by itself (a demo transport).
  final bool simulate;

  /// Opens a picker; the photos it returns are added.
  final Future<List<OrvainUploadFile>?> Function()? onPickFiles;

  /// Opens a picker for one photo that takes the place of the one with this
  /// id.
  final Future<OrvainUploadFile?> Function(String id)? onReplace;

  /// Called with photos that were added.
  final ValueChanged<List<OrvainUploadFile>>? onFilesAdded;

  /// Called with the id of a removed photo.
  final ValueChanged<String>? onRemove;

  /// Called with the photo Undo put back.
  final ValueChanged<OrvainUploadFile>? onUndoRemove;

  @override
  State<OrvainUploadFieldBlock> createState() => _OrvainUploadFieldBlockState();
}

class _OrvainUploadFieldBlockState extends State<OrvainUploadFieldBlock> {
  late final OrvainUploadSimulation _sim =
      OrvainUploadSimulation(widget.photos, enabled: widget.simulate)
        ..addListener(_changed);
  (OrvainUploadFile, int)? _removed;
  String _said = '';
  final _undoFocus = FocusNode();

  void _changed() => setState(() {});

  @override
  void didUpdateWidget(OrvainUploadFieldBlock old) {
    super.didUpdateWidget(old);
    if (!identical(old.photos, widget.photos)) _sim.replaceAll(widget.photos);
  }

  @override
  void dispose() {
    _sim.dispose();
    _undoFocus.dispose();
    super.dispose();
  }

  Future<void> _pick() async {
    final picked = await widget.onPickFiles?.call();
    if (!mounted || picked == null || picked.isEmpty) return;
    _sim.add(picked);
    setState(() => _said =
        picked.length == 1 ? '1 photo added' : '${picked.length} photos added');
    widget.onFilesAdded?.call(picked);
  }

  Future<void> _replace(OrvainUploadFile f) async {
    final next = await widget.onReplace?.call(f.id);
    if (!mounted || next == null) return;
    final gone = _sim.remove(f.id);
    _sim.add([next], index: gone?.$2);
    setState(() => _said = 'Replaced with ${next.name}');
  }

  void _remove(OrvainUploadFile f) {
    final gone = _sim.remove(f.id);
    setState(() {
      _removed = gone;
      _said = '${f.name} removed';
    });
    widget.onRemove?.call(f.id);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _undoFocus.requestFocus();
    });
  }

  void _undo() {
    final r = _removed;
    if (r == null) return;
    _sim.add([r.$1], index: r.$2);
    setState(() => _removed = null);
    widget.onUndoRemove?.call(r.$1);
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final photos = _sim.files;
    final meta = theme.text.bodySm.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: c.contentSecondary,
    );
    String short(String n) => n.length > 26 ? '${n.substring(0, 24)}…' : n;

    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 480;
      final cols = box.maxWidth < 420 ? 2 : 3;
      final pad = narrow ? OrvainSpacing.space4 : OrvainSpacing.space6;
      return Container(
        padding: EdgeInsets.all(pad),
        decoration: BoxDecoration(
          color: c.surfaceLight,
          borderRadius: BorderRadius.circular(OrvainRadius.xxl),
          border:
              Border.all(color: c.borderSubtle, width: OrvainBorderWidth.sm),
          boxShadow: theme.shadows.soft,
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space4,
          children: [
            OrvainFieldLabel(
              label: widget.label,
              required: widget.required,
              hint: widget.hint,
            ),
            OrvainFileDropZone(
              label: 'Drop photos here or browse',
              caption: widget.limits.join(' · '),
              icon: CustomPaint(
                size: const Size.square(22),
                painter: _ImageGlyph(c.contentPrimary),
              ),
              onTap: _pick,
            ),
            if (photos.isNotEmpty)
              Semantics(
                label: 'Attached photos',
                explicitChildNodes: true,
                child: LayoutBuilder(builder: (context, grid) {
                  const gap = OrvainSpacing.space3;
                  final w = (grid.maxWidth - gap * (cols - 1)) / cols;
                  return Wrap(
                    spacing: gap,
                    runSpacing: OrvainSpacing.space4,
                    children: [
                      for (final (i, f) in photos.indexed)
                        SizedBox(
                          width: math.max(0, w),
                          child: _Preview(
                            key: ValueKey(f.id),
                            file: f,
                            index: i,
                            secondsLeft: _sim.secondsLeft(f),
                            touch: narrow,
                            onReplace: () => _replace(f),
                            onRemove: () => _remove(f),
                          ),
                        ),
                    ],
                  );
                }),
              ),
            Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              spacing: OrvainSpacing.space3,
              children: [
                Expanded(
                  child: _removed == null
                      ? Text(widget.note, style: meta)
                      : Wrap(
                          crossAxisAlignment: WrapCrossAlignment.center,
                          spacing: OrvainSpacing.space1,
                          children: [
                            Text('${short(_removed!.$1.name)} removed ·',
                                style: meta),
                            OrvainLink(
                              label: 'Undo',
                              fontSize: 14,
                              focusNode: _undoFocus,
                              onPressed: _undo,
                            ),
                          ],
                        ),
                ),
                Semantics(
                  liveRegion: true,
                  child: Text('${photos.length} attached', style: meta),
                ),
              ],
            ),
            if (_said.isNotEmpty)
              Semantics(
                liveRegion: true,
                label: _said,
                child: const SizedBox.shrink(),
              ),
          ],
        ),
      );
    });
  }
}

class _Preview extends StatefulWidget {
  const _Preview({
    super.key,
    required this.file,
    required this.index,
    required this.secondsLeft,
    required this.touch,
    required this.onReplace,
    required this.onRemove,
  });

  final OrvainUploadFile file;
  final int index;
  final double secondsLeft;
  final bool touch;
  final VoidCallback onReplace;
  final VoidCallback onRemove;

  @override
  State<_Preview> createState() => _PreviewState();
}

class _PreviewState extends State<_Preview> {
  bool _hover = false;
  bool _focusInside = false;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final f = widget.file;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    final pct = (f.progress * 100).round();
    final sending = f.state == OrvainUploadState.uploading ||
        f.state == OrvainUploadState.paused;
    final failed = f.state == OrvainUploadState.failed;
    final metaText = switch (f.state) {
      OrvainUploadState.done => OrvainUploadFile.formatBytes(f.size),
      OrvainUploadState.failed => 'Failed · ${f.reason}',
      OrvainUploadState.paused => '$pct% · Paused',
      OrvainUploadState.uploading =>
        '$pct% · ${orvainUploadEta(widget.secondsLeft)}',
    };
    final showActions = widget.touch || _hover || _focusInside;

    // A tinted tile stands in for a photo the app has not given.
    final tints = [
      c.brandSurfaceTint,
      c.successSurfaceTint,
      c.warningSurfaceTint,
      c.surfaceMuted,
    ];
    final tile = f.image != null
        ? Image(image: f.image!, fit: BoxFit.cover)
        : Container(
            color: tints[widget.index % tints.length],
            alignment: Alignment.center,
            child: CustomPaint(
              size: const Size.square(28),
              painter: _ImageGlyph(c.contentMuted),
            ),
          );

    return Semantics(
      container: true,
      label: '${f.name}, $metaText',
      child: MouseRegion(
        onEnter: (_) => setState(() => _hover = true),
        onExit: (_) => setState(() => _hover = false),
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (v) => setState(() => _focusInside = v),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              AspectRatio(
                aspectRatio: 3 / 2,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(OrvainRadius.lg),
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      ExcludeSemantics(child: tile),
                      if (sending || failed)
                        ExcludeSemantics(
                          child: Container(
                            color: c.overlayMedium,
                            alignment: Alignment.center,
                            child: SizedBox.square(
                              dimension: 44,
                              child: CustomPaint(
                                painter: _Ring(
                                  f.progress,
                                  c.contentOnDark,
                                  c.overlayWhiteSoft,
                                ),
                                child: Center(
                                  child: Text(
                                    '$pct%',
                                    style: theme.text.labelSmSemiBold.copyWith(
                                      fontSize: 12,
                                      fontWeight: FontWeight.w700,
                                      color: c.contentOnDark,
                                      fontFeatures: const [
                                        FontFeature.tabularFigures()
                                      ],
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      PositionedDirectional(
                        top: OrvainSpacing.space2,
                        end: OrvainSpacing.space2,
                        child: AnimatedOpacity(
                          opacity: showActions ? 1 : 0,
                          alwaysIncludeSemantics: true,
                          duration:
                              still ? Duration.zero : OrvainMotion.durationFast,
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            spacing: OrvainSpacing.space1,
                            children: [
                              _Frosted(
                                glyph: _PvGlyph.refresh,
                                label: 'Replace ${f.name}',
                                onPressed: widget.onReplace,
                              ),
                              _Frosted(
                                glyph: _PvGlyph.trash,
                                label: 'Remove ${f.name}',
                                onPressed: widget.onRemove,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: OrvainSpacing.space2),
              ExcludeSemantics(
                child: Text(
                  f.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: theme.text.labelMdMedium.copyWith(
                    fontSize: 15,
                    fontWeight: FontWeight.w600,
                    color: c.contentPrimary,
                  ),
                ),
              ),
              ExcludeSemantics(
                child: Text(
                  metaText,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: theme.text.bodyXs.copyWith(
                    fontSize: 13,
                    fontWeight: FontWeight.w500,
                    color: failed ? c.errorContentDefault : c.contentMuted,
                    fontFeatures: const [FontFeature.tabularFigures()],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Ring extends CustomPainter {
  _Ring(this.value, this.color, this.track);
  final double value;
  final Color color;
  final Color track;

  @override
  void paint(Canvas canvas, Size size) {
    final r = Rect.fromLTWH(1.5, 1.5, size.width - 3, size.height - 3);
    final p = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(r, 0, math.pi * 2, false, p..color = track);
    canvas.drawArc(
        r, -math.pi / 2, math.pi * 2 * value, false, p..color = color);
  }

  @override
  bool shouldRepaint(_Ring old) =>
      old.value != value || old.color != color || old.track != track;
}

enum _PvGlyph { refresh, trash }

class _Frosted extends StatelessWidget {
  const _Frosted({
    required this.glyph,
    required this.label,
    required this.onPressed,
  });
  final _PvGlyph glyph;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return OrvainTooltip(
      message: glyph == _PvGlyph.refresh ? 'Replace' : 'Remove',
      child: OrvainInteractive(
        onPressed: onPressed,
        semanticLabel: label,
        builder: (context, states) => OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 14,
          child: Container(
            width: 28,
            height: 28,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: states.contains(WidgetState.hovered)
                  ? c.surfaceLight
                  : c.overlayWhite,
            ),
            child: CustomPaint(
              size: const Size.square(16),
              painter: _PvPainter(glyph, c.contentPrimary),
            ),
          ),
        ),
      ),
    );
  }
}

class _PvPainter extends CustomPainter {
  _PvPainter(this.glyph, this.color);
  final _PvGlyph glyph;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.7
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (glyph) {
      case _PvGlyph.refresh:
        canvas.drawArc(Rect.fromCircle(center: const Offset(10, 10), radius: 6),
            -math.pi * 0.25, math.pi * 1.5, false, p);
        canvas.drawPath(
            Path()
              ..moveTo(14.2, 2.8)
              ..lineTo(14.4, 6)
              ..lineTo(11.2, 6.2),
            p);
      case _PvGlyph.trash:
        canvas.drawLine(const Offset(3.5, 5.5), const Offset(16.5, 5.5), p);
        canvas.drawPath(
            Path()
              ..moveTo(7.5, 5.5)
              ..lineTo(7.5, 3.5)
              ..lineTo(12.5, 3.5)
              ..lineTo(12.5, 5.5)
              ..moveTo(5, 5.5)
              ..lineTo(6, 16.5)
              ..lineTo(14, 16.5)
              ..lineTo(15, 5.5),
            p);
    }
  }

  @override
  bool shouldRepaint(_PvPainter old) =>
      old.glyph != glyph || old.color != color;
}

/// A picture glyph: a frame, a sun and a hill.
class _ImageGlyph extends CustomPainter {
  _ImageGlyph(this.color);
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.drawRRect(
        RRect.fromLTRBR(3, 3, 17, 17, const Radius.circular(4)), p);
    canvas.drawCircle(const Offset(8, 8), 1.6, p);
    canvas.drawPath(
        Path()
          ..moveTo(3.5, 14.5)
          ..quadraticBezierTo(9, 9.5, 16.5, 14),
        p);
  }

  @override
  bool shouldRepaint(_ImageGlyph old) => old.color != color;
}
