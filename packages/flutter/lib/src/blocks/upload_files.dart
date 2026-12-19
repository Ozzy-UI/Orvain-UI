import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/widgets.dart';

/// Where one file of an upload block is.
enum OrvainUploadState {
  /// Sending.
  uploading,

  /// Stopped by the person; Resume carries on.
  paused,

  /// Stopped by an error; Retry carries on from where it stopped.
  failed,

  /// All in.
  done,
}

/// One file in an upload block ([OrvainDropzoneBlock],
/// [OrvainUploadFieldBlock]).
@immutable
class OrvainUploadFile {
  /// A file of [size] bytes, [sent] of them already sent.
  const OrvainUploadFile({
    required this.id,
    required this.name,
    required this.size,
    this.sent = 0,
    this.state = OrvainUploadState.uploading,
    this.failAt,
    this.reason = 'Connection dropped',
    this.image,
  });

  /// A key that stays the same while the file is in the list.
  final String id;

  /// The file name, with its extension ("report.pdf").
  final String name;

  /// The size in bytes.
  final int size;

  /// Bytes sent so far.
  final int sent;

  /// Where it is.
  final OrvainUploadState state;

  /// Demo only: the share (0 to 1) at which the simulated upload fails once.
  final double? failAt;

  /// Why it failed.
  final String reason;

  /// A picture to preview (upload field). Without it a tinted tile shows.
  final ImageProvider? image;

  /// Share sent, 0 to 1.
  double get progress => size <= 0 ? 1 : (sent / size).clamp(0.0, 1.0);

  /// A copy with the given parts replaced. [failAt] can only be cleared.
  OrvainUploadFile copyWith({
    int? sent,
    OrvainUploadState? state,
    String? reason,
    bool clearFailAt = false,
  }) {
    return OrvainUploadFile(
      id: id,
      name: name,
      size: size,
      sent: sent ?? this.sent,
      state: state ?? this.state,
      failAt: clearFailAt ? null : failAt,
      reason: reason ?? this.reason,
      image: image,
    );
  }

  /// "2.4 MB", "640 KB": a byte count the way the upload blocks write it.
  static String formatBytes(num bytes) {
    const kb = 1024, mb = kb * 1024, gb = mb * 1024;
    if (bytes >= gb) return '${_one(bytes / gb)} GB';
    if (bytes >= mb) return '${_one(bytes / mb)} MB';
    if (bytes >= kb) return '${(bytes / kb).round()} KB';
    return '${bytes.round()} B';
  }

  static String _one(double v) =>
      v >= 100 ? v.round().toString() : v.toStringAsFixed(1);
}

/// Simulates sending: the upload blocks use it when no transport is given.
/// Each tick moves every sending file on by [bytesPerSecond].
class OrvainUploadSimulation extends ChangeNotifier {
  /// A simulation over [files].
  OrvainUploadSimulation(
    Iterable<OrvainUploadFile> files, {
    this.bytesPerSecond = 2.4 * 1024 * 1024,
    this.enabled = true,
    this.onDone,
  }) : _files = List.of(files) {
    _kick();
  }

  /// Bytes a sending file moves on per second.
  final double bytesPerSecond;

  /// When false, nothing moves on its own (the parent reports progress).
  final bool enabled;

  /// Called once per file that finishes.
  final ValueChanged<OrvainUploadFile>? onDone;

  List<OrvainUploadFile> _files;
  Timer? _timer;
  static const _tick = Duration(milliseconds: 100);

  /// The files, in order.
  List<OrvainUploadFile> get files => List.unmodifiable(_files);

  /// Seconds left for [f] at the simulated speed.
  double secondsLeft(OrvainUploadFile f) =>
      math.max(0, f.size - f.sent) / bytesPerSecond;

  void _kick() {
    final busy = _files.any((f) => f.state == OrvainUploadState.uploading);
    if (!enabled || !busy) {
      _timer?.cancel();
      _timer = null;
      return;
    }
    _timer ??= Timer.periodic(_tick, (_) => _step());
  }

  void _step() {
    final add = (bytesPerSecond * _tick.inMilliseconds / 1000).round();
    _files = [
      for (final f in _files)
        if (f.state != OrvainUploadState.uploading) f else _advance(f, add),
    ];
    notifyListeners();
    _kick();
  }

  OrvainUploadFile _advance(OrvainUploadFile f, int add) {
    var sent = f.sent + add;
    final failAt = f.failAt;
    if (failAt != null && sent >= f.size * failAt) {
      return f.copyWith(
        sent: (f.size * failAt).round(),
        state: OrvainUploadState.failed,
        clearFailAt: true,
      );
    }
    if (sent >= f.size) {
      final done = f.copyWith(sent: f.size, state: OrvainUploadState.done);
      onDone?.call(done);
      return done;
    }
    return f.copyWith(sent: sent);
  }

  void _update(String id, OrvainUploadFile Function(OrvainUploadFile) fn) {
    _files = [for (final f in _files) f.id == id ? fn(f) : f];
    notifyListeners();
    _kick();
  }

  /// Replaces every file (a parent reporting its own progress).
  void replaceAll(Iterable<OrvainUploadFile> files) {
    _files = List.of(files);
    notifyListeners();
    _kick();
  }

  /// Adds files at the end, or at [index].
  void add(Iterable<OrvainUploadFile> files, {int? index}) {
    final at = (index ?? _files.length).clamp(0, _files.length);
    _files = [..._files]..insertAll(at, files);
    notifyListeners();
    _kick();
  }

  /// Removes a file; returns it and where it was, for an undo.
  (OrvainUploadFile, int)? remove(String id) {
    final i = _files.indexWhere((f) => f.id == id);
    if (i < 0) return null;
    final f = _files[i];
    _files = [..._files]..removeAt(i);
    notifyListeners();
    _kick();
    return (f, i);
  }

  /// Removes every file.
  void clear() {
    _files = [];
    notifyListeners();
    _kick();
  }

  /// Pauses a sending file.
  void pause(String id) =>
      _update(id, (f) => f.copyWith(state: OrvainUploadState.paused));

  /// Carries on with a paused or failed file from where it stopped.
  void resume(String id) =>
      _update(id, (f) => f.copyWith(state: OrvainUploadState.uploading));

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }
}

/// "2 s left", "3 min left", "Almost done".
String orvainUploadEta(double seconds) {
  if (seconds < 1) return 'Almost done';
  if (seconds < 60) return '${seconds.ceil()} s left';
  return '${(seconds / 60).ceil()} min left';
}
