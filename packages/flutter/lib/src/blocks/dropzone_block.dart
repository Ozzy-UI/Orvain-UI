import 'dart:async';

import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

export 'upload_files.dart';

const int _mb = 1024 * 1024;

/// The files [OrvainDropzoneBlock] starts with: a finished report and a
/// spreadsheet still sending that drops at 64%.
const List<OrvainUploadFile> orvainDropzoneDemoFiles = [
  OrvainUploadFile(
    id: 'q3',
    name: 'Q3-financial-report.pdf',
    size: (2.4 * _mb) ~/ 1,
    sent: (2.4 * _mb) ~/ 1,
    state: OrvainUploadState.done,
  ),
  OrvainUploadFile(
    id: 'summary',
    name: 'File summary.xlsx',
    size: (12.8 * _mb) ~/ 1,
    sent: (8.0 * _mb) ~/ 1,
    failAt: 0.64,
  ),
];

/// Attach files to a form: a zone that states its limits, one row per file
/// (progress, pause, cancel, and a failure that retries from where it
/// stopped), and a footer that keeps Save off until every file is in.
/// Clear asks in place.
///
/// Flutter has no file dialog, so the zone calls [onPickFiles]: open your
/// picker there and return the files to add. Without a transport the block
/// simulates sending; set [simulate] to false and pass new [files] to report
/// real progress.
///
/// ```dart
/// OrvainDropzoneBlock(
///   onPickFiles: () async => [OrvainUploadFile(id: 'a', name: 'a.pdf', size: 1000)],
///   onSave: (files) => submit(files),
/// )
/// ```
class OrvainDropzoneBlock extends StatefulWidget {
  /// A dropzone card.
  const OrvainDropzoneBlock({
    super.key,
    this.files = orvainDropzoneDemoFiles,
    this.title = 'Attach files',
    this.description = 'Add the documents for this request.',
    this.limits = const ['PDF, DOCX, XLSX, PNG, JPG, ZIP', 'Up to 25 MB each'],
    this.quotaOf = '2 GB',
    this.saveLabel = 'Save attachments',
    this.simulate = true,
    this.onPickFiles,
    this.onFilesAdded,
    this.onRemove,
    this.onPause,
    this.onResume,
    this.onClear,
    this.onSave,
  });

  /// The files in the list. New values replace the list.
  final List<OrvainUploadFile> files;

  /// The card title.
  final String title;

  /// The line under the title.
  final String description;

  /// Limits stated in the zone before anything is chosen.
  final List<String> limits;

  /// The allowance in the footer ("2 GB").
  final String quotaOf;

  /// The Save button's label.
  final String saveLabel;

  /// Moves sending files on by itself (a demo transport).
  final bool simulate;

  /// Opens a file picker; the files it returns are added.
  final Future<List<OrvainUploadFile>?> Function()? onPickFiles;

  /// Called with files that were added.
  final ValueChanged<List<OrvainUploadFile>>? onFilesAdded;

  /// Called with the id of a removed or cancelled file.
  final ValueChanged<String>? onRemove;

  /// Called with the id of a paused file.
  final ValueChanged<String>? onPause;

  /// Called with the id of a resumed or retried file.
  final ValueChanged<String>? onResume;

  /// Called after "Remove all".
  final VoidCallback? onClear;

  /// Called by Save, with every file in.
  final ValueChanged<List<OrvainUploadFile>>? onSave;

  @override
  State<OrvainDropzoneBlock> createState() => _OrvainDropzoneBlockState();
}

class _OrvainDropzoneBlockState extends State<OrvainDropzoneBlock> {
  late final OrvainUploadSimulation _sim =
      OrvainUploadSimulation(widget.files, enabled: widget.simulate)
        ..addListener(_changed);
  bool _asking = false;
  bool _saved = false;
  String _said = '';
  Timer? _savedTimer;

  void _changed() => setState(() {});

  @override
  void didUpdateWidget(OrvainDropzoneBlock old) {
    super.didUpdateWidget(old);
    if (!identical(old.files, widget.files)) _sim.replaceAll(widget.files);
  }

  @override
  void dispose() {
    _savedTimer?.cancel();
    _sim.dispose();
    super.dispose();
  }

  void _say(String s) => setState(() => _said = s);

  Future<void> _pick() async {
    final picked = await widget.onPickFiles?.call();
    if (!mounted || picked == null || picked.isEmpty) return;
    _sim.add(picked);
    _say(picked.length == 1 ? '1 file added' : '${picked.length} files added');
    widget.onFilesAdded?.call(picked);
  }

  void _save() {
    _savedTimer?.cancel();
    setState(() => _saved = true);
    _say('Attachments saved');
    widget.onSave?.call(_sim.files);
    _savedTimer = Timer(const Duration(milliseconds: 1600), () {
      if (mounted) setState(() => _saved = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final files = _sim.files;
    final busy = files.where((f) => f.state != OrvainUploadState.done).length;
    final bytes = files.fold<int>(0, (a, f) => a + f.size);
    final count = files.length == 1 ? '1 file' : '${files.length} files';

    return LayoutBuilder(builder: (context, box) {
      final narrow = box.maxWidth < 480;
      final pad = narrow ? OrvainSpacing.space4 : OrvainSpacing.space6;
      return Container(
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
          children: [
            Padding(
              padding: EdgeInsets.all(pad),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                spacing: OrvainSpacing.space3,
                children: [
                  Semantics(
                    header: true,
                    child: Text(
                      widget.title,
                      style: theme.text.h6.copyWith(
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                        color: c.contentPrimary,
                      ),
                    ),
                  ),
                  Padding(
                    padding:
                        const EdgeInsets.only(bottom: OrvainSpacing.space2),
                    child: Text(
                      widget.description,
                      style: theme.text.bodySm.copyWith(
                        fontSize: 15,
                        fontWeight: FontWeight.w500,
                        color: c.contentSecondary,
                      ),
                    ),
                  ),
                  OrvainFileDropZone(
                    label: 'Drop files here or browse',
                    caption: widget.limits.join(' · '),
                    onTap: _pick,
                  ),
                  Semantics(
                    label: widget.title,
                    explicitChildNodes: true,
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      spacing: OrvainSpacing.space3,
                      children: [
                        for (final f in files)
                          _UploadRow(
                            key: ValueKey(f.id),
                            file: f,
                            secondsLeft: _sim.secondsLeft(f),
                            onPause: () {
                              _sim.pause(f.id);
                              _say('${f.name} paused at '
                                  '${(f.progress * 100).round()} percent');
                              widget.onPause?.call(f.id);
                            },
                            onResume: () {
                              _sim.resume(f.id);
                              widget.onResume?.call(f.id);
                            },
                            onRemove: () {
                              _sim.remove(f.id);
                              _say('${f.name} removed');
                              widget.onRemove?.call(f.id);
                            },
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
            Container(height: OrvainBorderWidth.sm, color: c.borderSubtle),
            Padding(
              padding: EdgeInsets.symmetric(
                  horizontal: pad, vertical: OrvainSpacing.space4),
              child: _asking
                  ? _confirm(theme, files.length)
                  : Wrap(
                      alignment: WrapAlignment.spaceBetween,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      runSpacing: OrvainSpacing.space3,
                      spacing: OrvainSpacing.space3,
                      children: [
                        Semantics(
                          liveRegion: true,
                          child: Text.rich(
                            TextSpan(children: [
                              TextSpan(
                                text: count,
                                style: const TextStyle(
                                    fontWeight: FontWeight.w700),
                              ),
                              TextSpan(
                                  text: ' · '
                                      '${OrvainUploadFile.formatBytes(bytes)} '
                                      'of ${widget.quotaOf}'),
                            ]),
                            style: theme.text.bodySm.copyWith(
                              fontWeight: FontWeight.w500,
                              color: c.contentSecondary,
                              fontFeatures: const [
                                FontFeature.tabularFigures()
                              ],
                            ),
                          ),
                        ),
                        Wrap(
                          spacing: OrvainSpacing.space2,
                          runSpacing: OrvainSpacing.space2,
                          children: [
                            OrvainButton(
                              label: 'Clear',
                              variant: OrvainButtonVariant.quiet,
                              intent: OrvainButtonIntent.neutral,
                              size: OrvainButtonSize.sm,
                              pill: true,
                              onPressed: files.isEmpty
                                  ? null
                                  : () => setState(() => _asking = true),
                            ),
                            _maybeTip(
                              busy,
                              OrvainButton(
                                label: _saved ? 'Saved' : widget.saveLabel,
                                intent: OrvainButtonIntent.neutral,
                                size: OrvainButtonSize.sm,
                                pill: true,
                                onPressed:
                                    files.isEmpty || busy > 0 ? null : _save,
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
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

  Widget _maybeTip(int busy, Widget child) {
    if (busy == 0) return child;
    return OrvainTooltip(
      message: busy == 1 ? 'Waiting for 1 upload' : 'Waiting for $busy uploads',
      child: child,
    );
  }

  Widget _confirm(OrvainThemeData theme, int n) {
    final c = theme.colors;
    return Wrap(
      alignment: WrapAlignment.spaceBetween,
      crossAxisAlignment: WrapCrossAlignment.center,
      spacing: OrvainSpacing.space3,
      runSpacing: OrvainSpacing.space3,
      children: [
        Semantics(
          liveRegion: true,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                'Remove all $n files?',
                style: theme.text.labelMdMedium.copyWith(
                  fontWeight: FontWeight.w600,
                  color: c.contentPrimary,
                ),
              ),
              Text(
                'Uploaded ones are deleted too.',
                style: theme.text.bodyXs.copyWith(
                  fontSize: 13,
                  color: c.contentSecondary,
                ),
              ),
            ],
          ),
        ),
        Row(
          mainAxisSize: MainAxisSize.min,
          spacing: OrvainSpacing.space2,
          children: [
            OrvainButton(
              label: 'Cancel',
              variant: OrvainButtonVariant.quiet,
              intent: OrvainButtonIntent.neutral,
              size: OrvainButtonSize.sm,
              pill: true,
              autofocus: true,
              onPressed: () => setState(() => _asking = false),
            ),
            OrvainButton(
              label: 'Remove all',
              intent: OrvainButtonIntent.error,
              size: OrvainButtonSize.sm,
              pill: true,
              onPressed: () {
                _sim.clear();
                setState(() => _asking = false);
                _say('All files removed');
                widget.onClear?.call();
              },
            ),
          ],
        ),
      ],
    );
  }
}

class _UploadRow extends StatelessWidget {
  const _UploadRow({
    super.key,
    required this.file,
    required this.secondsLeft,
    required this.onPause,
    required this.onResume,
    required this.onRemove,
  });

  final OrvainUploadFile file;
  final double secondsLeft;
  final VoidCallback onPause;
  final VoidCallback onResume;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    final f = file;
    final pct = (f.progress * 100).round();
    final meta = theme.text.bodySm.copyWith(
      fontSize: 14,
      fontWeight: FontWeight.w500,
      color: c.contentSecondary,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
    final String metaText;
    Widget? badge;
    switch (f.state) {
      case OrvainUploadState.done:
        metaText = OrvainUploadFile.formatBytes(f.size);
        badge = const OrvainBadge(
          label: 'Uploaded',
          intent: OrvainBadgeIntent.success,
          size: OrvainBadgeSize.sm,
        );
      case OrvainUploadState.failed:
        metaText = 'Failed at $pct% · ${f.reason}';
      case OrvainUploadState.paused:
        metaText = 'Paused · ${OrvainUploadFile.formatBytes(f.sent)} of '
            '${OrvainUploadFile.formatBytes(f.size)}';
      case OrvainUploadState.uploading:
        metaText = '${OrvainUploadFile.formatBytes(f.sent)} of '
            '${OrvainUploadFile.formatBytes(f.size)} · '
            '${orvainUploadEta(secondsLeft)}';
    }
    final failed = f.state == OrvainUploadState.failed;
    final sending = f.state == OrvainUploadState.uploading ||
        f.state == OrvainUploadState.paused;

    final actions = <Widget>[
      if (sending || failed)
        Text('$pct%',
            style: theme.text.labelMdMedium.copyWith(
              fontSize: 16,
              fontWeight: FontWeight.w700,
              color: failed ? c.errorContentDefault : c.contentPrimary,
              fontFeatures: const [FontFeature.tabularFigures()],
            )),
      if (f.state == OrvainUploadState.uploading)
        _RowIcon(_RowGlyph.pause, 'Pause ${f.name}', onPause),
      if (f.state == OrvainUploadState.paused)
        _RowIcon(_RowGlyph.play, 'Resume ${f.name}', onResume),
      if (failed)
        OrvainButton(
          label: 'Retry',
          variant: OrvainButtonVariant.secondary,
          intent: OrvainButtonIntent.neutral,
          size: OrvainButtonSize.xs,
          pill: true,
          onPressed: onResume,
        ),
      if (f.state == OrvainUploadState.done)
        _RowIcon(_RowGlyph.trash, 'Delete ${f.name}', onRemove)
      else
        _RowIcon(_RowGlyph.close,
            sending ? 'Cancel ${f.name}' : 'Remove ${f.name}', onRemove),
    ];

    return Semantics(
      container: true,
      label: '${f.name}, $metaText',
      child: Container(
        padding: const EdgeInsets.all(OrvainSpacing.space4),
        decoration: BoxDecoration(
          color: failed ? c.errorSurfaceSubtle : c.surfaceSofter,
          borderRadius: BorderRadius.circular(OrvainRadius.xl),
        ),
        child: Row(
          spacing: OrvainSpacing.space4,
          children: [
            OrvainFileTypeIcon(type: f.name, size: 40),
            Expanded(
              child: ExcludeSemantics(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  spacing: 2,
                  children: [
                    Text(
                      f.name,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: theme.text.labelMdMedium.copyWith(
                        fontSize: 16,
                        fontWeight: FontWeight.w600,
                        color: c.contentPrimary,
                      ),
                    ),
                    Wrap(
                      spacing: OrvainSpacing.space2,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        Text(metaText,
                            style: failed
                                ? meta.copyWith(color: c.errorContentDefault)
                                : meta),
                        if (badge != null) badge,
                      ],
                    ),
                    if (sending || failed)
                      Padding(
                        padding: const EdgeInsets.only(top: 4),
                        child: _Bar(
                          value: f.progress,
                          color: failed
                              ? c.errorSurfaceSolid
                              : f.state == OrvainUploadState.paused
                                  ? c.contentMuted
                                  : c.brandSurfaceBase,
                          track: c.surfaceMuted,
                        ),
                      ),
                  ],
                ),
              ),
            ),
            Row(
              mainAxisSize: MainAxisSize.min,
              spacing: OrvainSpacing.space1,
              children: actions,
            ),
          ],
        ),
      ),
    );
  }
}

class _Bar extends StatelessWidget {
  const _Bar({required this.value, required this.color, required this.track});
  final double value;
  final Color color;
  final Color track;

  @override
  Widget build(BuildContext context) {
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return SizedBox(
      height: 4,
      child: LayoutBuilder(builder: (context, box) {
        return Stack(children: [
          Container(
            decoration: BoxDecoration(
              color: track,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
            ),
          ),
          AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            width: box.maxWidth * value.clamp(0.0, 1.0),
            decoration: BoxDecoration(
              color: color,
              borderRadius: BorderRadius.circular(OrvainRadius.full),
            ),
          ),
        ]);
      }),
    );
  }
}

enum _RowGlyph { pause, play, close, trash }

class _RowIcon extends StatelessWidget {
  const _RowIcon(this.glyph, this.label, this.onPressed);
  final _RowGlyph glyph;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: label,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: 16,
          child: Container(
            width: 32,
            height: 32,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: hovered ? c.surfaceMuted : null,
            ),
            alignment: Alignment.center,
            child: CustomPaint(
              size: const Size.square(18),
              painter: _RowPainter(
                  glyph, hovered ? c.contentPrimary : c.contentSecondary),
            ),
          ),
        );
      },
    );
  }
}

class _RowPainter extends CustomPainter {
  _RowPainter(this.glyph, this.color);
  final _RowGlyph glyph;
  final Color color;

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 20;
    canvas.scale(s, s);
    final p = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    switch (glyph) {
      case _RowGlyph.pause:
        canvas.drawRRect(
            RRect.fromLTRBR(6, 5, 8.6, 15, const Radius.circular(1)), p);
        canvas.drawRRect(
            RRect.fromLTRBR(11.4, 5, 14, 15, const Radius.circular(1)), p);
      case _RowGlyph.play:
        canvas.drawPath(
            Path()
              ..moveTo(7, 5)
              ..lineTo(15, 10)
              ..lineTo(7, 15)
              ..close(),
            p);
      case _RowGlyph.close:
        canvas.drawLine(const Offset(5.5, 5.5), const Offset(14.5, 14.5), p);
        canvas.drawLine(const Offset(14.5, 5.5), const Offset(5.5, 14.5), p);
      case _RowGlyph.trash:
        canvas.drawLine(const Offset(3.5, 5.5), const Offset(16.5, 5.5), p);
        canvas.drawPath(
            Path()
              ..moveTo(7.5, 5.5)
              ..lineTo(7.5, 3.5)
              ..lineTo(12.5, 3.5)
              ..lineTo(12.5, 5.5),
            p);
        canvas.drawPath(
            Path()
              ..moveTo(5, 5.5)
              ..lineTo(6, 16.5)
              ..lineTo(14, 16.5)
              ..lineTo(15, 5.5),
            p);
        canvas.drawLine(const Offset(8.5, 8.5), const Offset(8.5, 13.5), p);
        canvas.drawLine(const Offset(11.5, 8.5), const Offset(11.5, 13.5), p);
    }
  }

  @override
  bool shouldRepaint(_RowPainter old) =>
      old.glyph != glyph || old.color != color;
}
