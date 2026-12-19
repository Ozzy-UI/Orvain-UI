import 'dart:math' as math;
import 'dart:ui' show ImageFilter;

import 'package:flutter/widgets.dart';

import '../generated/foundations.g.dart';
import '../orvain_theme.dart';
import 'button.dart';
import 'dialog.dart';
import 'icons.dart';

/// The status of an [OrvainToast].
enum OrvainToastIntent {
  /// Blue info glyph.
  info,

  /// Green tick.
  success,

  /// Orange warning triangle.
  warning,

  /// Red alert glyph. Error toasts have no timer line.
  error,
}

/// A button inside an [OrvainToast]. Pressing it also closes the toast.
class OrvainToastAction {
  /// An action reading [label].
  const OrvainToastAction({required this.label, required this.onPressed});

  /// The button text.
  final String label;

  /// Called on press.
  final VoidCallback onPressed;
}

/// A handle to a shown toast.
class OrvainToastHandle {
  OrvainToastHandle._(this._host, this._entry);

  final _ToastHost _host;
  final _ToastData _entry;

  /// Closes the toast early.
  void dismiss() => _host.dismiss(_entry);
}

/// Short messages that slide in at the bottom of the screen and close
/// themselves after a few seconds.
///
/// ```dart
/// OrvainToast.show(context, title: 'Saved', intent: OrvainToastIntent.success);
/// OrvainToast.show(
///   context,
///   title: 'Message archived',
///   action: OrvainToastAction(label: 'Undo', onPressed: undo),
/// );
/// ```
///
/// Up to five show at once; the newest is lowest. A toast with an action
/// stays until it is closed. The timer pauses while the pointer is over the
/// toast or it has keyboard focus.
abstract final class OrvainToast {
  /// Shows a toast in the nearest [Overlay].
  ///
  /// [duration] defaults to five seconds, or no limit when there is an
  /// [action]. Pass [Duration.zero] for a toast that stays.
  static OrvainToastHandle show(
    BuildContext context, {
    required String title,
    String? description,
    OrvainToastIntent intent = OrvainToastIntent.info,
    OrvainToastAction? action,
    Duration? duration,
  }) {
    final overlay = Overlay.of(context, rootOverlay: true);
    final host = _hosts[overlay] ??= _ToastHost(overlay);
    final entry = _ToastData(
      title: title,
      description: description,
      intent: intent,
      action: action,
      duration: duration ??
          (action == null ? const Duration(seconds: 5) : Duration.zero),
      theme: OrvainTheme.of(context),
    );
    host.add(entry);
    return OrvainToastHandle._(host, entry);
  }

  /// The most toasts on screen at once.
  static int max = 5;

  static final Expando<_ToastHost> _hosts = Expando('OrvainToast');
}

class _ToastData {
  _ToastData({
    required this.title,
    required this.description,
    required this.intent,
    required this.action,
    required this.duration,
    required this.theme,
  });

  final String title;
  final String? description;
  final OrvainToastIntent intent;
  final OrvainToastAction? action;
  final Duration duration;
  final OrvainThemeData theme;
  final key = GlobalKey<_ToastCardState>();
  bool leaving = false;
}

class _ToastHost extends ChangeNotifier {
  _ToastHost(this.overlay);

  final OverlayState overlay;
  final List<_ToastData> toasts = [];
  OverlayEntry? _entry;

  void add(_ToastData data) {
    toasts.add(data);
    final live = toasts.where((t) => !t.leaving).toList();
    for (var i = 0; i < live.length - OrvainToast.max; i++) {
      dismiss(live[i]);
    }
    if (_entry == null) {
      _entry = OverlayEntry(builder: (_) => _ToastViewport(host: this));
      overlay.insert(_entry!);
    }
    notifyListeners();
  }

  void dismiss(_ToastData data) {
    if (data.leaving) return;
    data.leaving = true;
    final card = data.key.currentState;
    if (card == null) {
      remove(data);
    } else {
      card.leave();
    }
  }

  void remove(_ToastData data) {
    toasts.remove(data);
    if (toasts.isEmpty) {
      _entry?.remove();
      _entry = null;
    } else {
      notifyListeners();
    }
  }
}

class _ToastViewport extends StatelessWidget {
  const _ToastViewport({required this.host});

  final _ToastHost host;

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width > 600;
    return SafeArea(
      child: Align(
        alignment: wide ? Alignment.bottomRight : Alignment.bottomCenter,
        child: Padding(
          padding: const EdgeInsets.all(OrvainSpacing.space4),
          child: Semantics(
            container: true,
            label: 'Notifications',
            child: ListenableBuilder(
              listenable: host,
              builder: (context, _) => Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment:
                    wide ? CrossAxisAlignment.end : CrossAxisAlignment.center,
                children: [
                  for (final t in host.toasts)
                    _ToastCard(key: t.key, data: t, host: host),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _ToastCard extends StatefulWidget {
  const _ToastCard({super.key, required this.data, required this.host});

  final _ToastData data;
  final _ToastHost host;

  @override
  State<_ToastCard> createState() => _ToastCardState();
}

class _ToastCardState extends State<_ToastCard> with TickerProviderStateMixin {
  late final AnimationController _presence = AnimationController(
    vsync: this,
    duration: OrvainMotion.durationSlower,
    reverseDuration: OrvainMotion.durationSlow,
  );
  late final AnimationController _timer = AnimationController(
    vsync: this,
    duration: widget.data.duration,
  );
  bool _hovered = false;
  bool _focused = false;

  bool get _still => MediaQuery.maybeDisableAnimationsOf(context) ?? false;

  @override
  void initState() {
    super.initState();
    _timer.addStatusListener((s) {
      if (s == AnimationStatus.completed) {
        widget.host.dismiss(widget.data);
      }
    });
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;
      if (_still) {
        _presence.value = 1;
      } else {
        _presence.forward();
      }
      _resume();
    });
  }

  void _resume() {
    if (widget.data.duration == Duration.zero || widget.data.leaving) return;
    if (_hovered || _focused) return;
    _timer.forward();
  }

  void _pause() => _timer.stop();

  void leave() {
    _timer.stop();
    if (!mounted) return;
    if (_still) {
      widget.host.remove(widget.data);
      return;
    }
    setState(() {});
    _presence.reverse().whenComplete(() => widget.host.remove(widget.data));
  }

  @override
  void dispose() {
    _presence.dispose();
    _timer.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final data = widget.data;
    return OrvainTheme(
      data: data.theme,
      child: Builder(builder: _build),
    );
  }

  Widget _build(BuildContext context) {
    final data = widget.data;
    final theme = context.orvain;
    final c = theme.colors;
    final screen = MediaQuery.sizeOf(context);
    final narrow = screen.width <= 600;
    final width = math.min(440.0, screen.width - 32);

    final glyphColor = switch (data.intent) {
      OrvainToastIntent.info => c.brandContentOnTint,
      OrvainToastIntent.success => c.successContentOnTint,
      OrvainToastIntent.warning => c.warningContentOnTint,
      OrvainToastIntent.error => c.errorContentOnTint,
    };
    final glyph = switch (data.intent) {
      OrvainToastIntent.info => OrvainGlyph.info,
      OrvainToastIntent.success => OrvainGlyph.success,
      OrvainToastIntent.warning => OrvainGlyph.warning,
      OrvainToastIntent.error => OrvainGlyph.error,
    };

    final action = data.action == null
        ? null
        : OrvainButton(
            label: data.action!.label,
            variant: OrvainButtonVariant.soft,
            size: OrvainButtonSize.xs,
            pill: true,
            onPressed: () {
              data.action!.onPressed();
              widget.host.dismiss(data);
            },
          );

    final text = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      spacing: 2,
      children: [
        Text(
          data.title,
          style: theme.text.labelMdMedium.copyWith(
            fontWeight: FontWeight.w600,
            height: 1.4,
            letterSpacing: 0,
            color: c.contentPrimary,
          ),
        ),
        if (data.description != null)
          Text(
            data.description!,
            style: theme.text.labelMdMedium.copyWith(
              height: 1.4,
              color: c.contentMutedOnFill,
            ),
          ),
        if (action != null && narrow)
          Padding(padding: const EdgeInsets.only(top: 10), child: action),
      ],
    );

    final card = Container(
      width: width,
      padding: const EdgeInsets.fromLTRB(14, 14, 12, 14),
      decoration: BoxDecoration(
        color: c.surfaceDefault,
        borderRadius: BorderRadius.circular(OrvainRadius.xl),
        boxShadow: [
          BoxShadow(color: c.borderSubtle, spreadRadius: 1),
          ...theme.shadows.soft,
        ],
      ),
      child: Stack(
        clipBehavior: Clip.none,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            spacing: OrvainSpacing.space3,
            children: [
              Container(
                width: 32,
                height: 32,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: c.surfaceSofter,
                  borderRadius: BorderRadius.circular(OrvainRadius.md),
                ),
                child: OrvainGlyphIcon(glyph, size: 18, color: glyphColor),
              ),
              Expanded(
                child: ConstrainedBox(
                  constraints: const BoxConstraints(minHeight: 32),
                  child: Align(
                    alignment: AlignmentDirectional.centerStart,
                    child: text,
                  ),
                ),
              ),
              if (action != null && !narrow)
                Padding(
                  padding: const EdgeInsets.only(left: 4),
                  child: action,
                ),
              OrvainCloseButton(
                size: 32,
                round: true,
                semanticLabel: 'Dismiss',
                onPressed: () => widget.host.dismiss(data),
              ),
            ],
          ),
          if (data.duration != Duration.zero &&
              data.intent != OrvainToastIntent.error &&
              !_still)
            Positioned(
              left: 2,
              right: 4,
              bottom: -14,
              height: 2,
              child: AnimatedBuilder(
                animation: _timer,
                builder: (context, _) => FractionallySizedBox(
                  alignment: AlignmentDirectional.centerStart,
                  widthFactor: 1 - _timer.value,
                  child: DecoratedBox(
                    decoration: BoxDecoration(
                      color: c.borderSubtle,
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
              ),
            ),
        ],
      ),
    );

    final interactive = Semantics(
      liveRegion: true,
      container: true,
      child: Actions(
        actions: {
          DismissIntent: CallbackAction<DismissIntent>(
            onInvoke: (_) => widget.host.dismiss(data),
          ),
        },
        child: Focus(
          canRequestFocus: false,
          skipTraversal: true,
          onFocusChange: (f) {
            _focused = f;
            f ? _pause() : _resume();
          },
          child: MouseRegion(
            onEnter: (_) {
              _hovered = true;
              _pause();
            },
            onExit: (_) {
              _hovered = false;
              _resume();
            },
            child: IgnorePointer(ignoring: data.leaving, child: card),
          ),
        ),
      ),
    );

    // Enter from 16px below, scaled to 0.97 and blurred, then the others
    // make room. Leaving plays the same in reverse.
    final curve = CurvedAnimation(
      parent: _presence,
      curve: OrvainMotion.standard,
    );
    return SizeTransition(
      sizeFactor: CurvedAnimation(
        parent: _presence,
        curve: const Interval(0, 0.6, curve: OrvainMotion.standard),
      ),
      child: Padding(
        padding: const EdgeInsets.only(top: 10),
        child: AnimatedBuilder(
          animation: curve,
          child: interactive,
          builder: (context, child) {
            final t = curve.value;
            final blur = (1 - t) * 2;
            Widget out = Opacity(
              opacity: t.clamp(0.0, 1.0),
              child: Transform.translate(
                offset: Offset(0, (1 - t) * 16),
                child: Transform.scale(
                  scale: OrvainMotion.pressScale + 0.03 * t,
                  child: child,
                ),
              ),
            );
            if (blur > 0.05) {
              out = ImageFiltered(
                imageFilter: ImageFilter.blur(sigmaX: blur, sigmaY: blur),
                child: out,
              );
            }
            return out;
          },
        ),
      ),
    );
  }
}
