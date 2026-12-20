import 'dart:async';
import 'dart:math' as math;

import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import 'package:orvain_ui/orvain_ui.dart';

/// How an [OrvainColorPickerBlock] paints: one colour or a gradient.
enum OrvainPaintType {
  /// One flat colour.
  solid,

  /// A straight gradient.
  linear,

  /// A round gradient from the centre.
  radial,

  /// A gradient that turns around the centre.
  conic,
}

/// A colour in the recent or saved row of an [OrvainColorPickerBlock].
@immutable
class OrvainColorSwatch {
  /// A swatch of [color], with an optional [name] for screen readers.
  const OrvainColorSwatch(this.color, {this.name});

  /// The colour.
  final Color color;

  /// A name, such as "Brand primary". Screen readers read the hex without
  /// it.
  final String? name;
}

/// The value format the picker's field shows.
enum OrvainColorFormat {
  /// `#005CF8`.
  hex,

  /// `rgb(0, 92, 248)`.
  rgb,

  /// `hsl(218, 100%, 49%)`.
  hsl,
}

/// The starting colour of the demo (the web's `#005CF8`). Picked colours are
/// content, like text, so they are plain values rather than theme tokens.
const Color orvainColorPickerDemoColor = Color(0xFF005CF8);

/// The recent row of the demo.
const List<OrvainColorSwatch> orvainColorPickerRecentDemo = [
  OrvainColorSwatch(Color(0xFF005CF8)),
  OrvainColorSwatch(Color(0xFFFF8A1E)),
  OrvainColorSwatch(Color(0xFFEC0D33)),
  OrvainColorSwatch(Color(0xFF22C55E)),
  OrvainColorSwatch(Color(0xFFFACC15)),
  OrvainColorSwatch(Color(0xFF8B5CF6)),
  OrvainColorSwatch(Color(0xFF38BDF8)),
  OrvainColorSwatch(Color(0xFF4C4C4C)),
];

/// The saved row of the demo.
const List<OrvainColorSwatch> orvainColorPickerSavedDemo = [
  OrvainColorSwatch(Color(0xFF005CF8), name: 'Brand primary'),
  OrvainColorSwatch(Color(0xFF0B1F6B), name: 'Navy'),
  OrvainColorSwatch(Color(0xFFFF9AC4), name: 'Blush'),
];

/// A colour picker panel: paint type, gradient stops, the saturation area,
/// an eyedropper beside hue and opacity, the value field with copy, contrast
/// against a background you choose, and recent and saved colours.
///
/// ```dart
/// OrvainColorPickerBlock(
///   onColorChange: (color, opacity) => setState(() => fill = color),
/// )
/// ```
///
/// Flutter cannot read pixels off the screen, so the eyedropper calls
/// [onEyedropper]; return a colour from it to apply one.
class OrvainColorPickerBlock extends StatefulWidget {
  /// A colour picker starting at [initialColor].
  const OrvainColorPickerBlock({
    super.key,
    this.initialColor = orvainColorPickerDemoColor,
    this.initialPaintType = OrvainPaintType.linear,
    this.recent = orvainColorPickerRecentDemo,
    this.saved = orvainColorPickerSavedDemo,
    this.width = 340,
    this.onColorChange,
    this.onPaintTypeChange,
    this.onStopsChange,
    this.onSave,
    this.onCopy,
    this.onEyedropper,
  });

  /// The starting colour (its alpha is the starting opacity).
  final Color initialColor;

  /// The starting paint type.
  final OrvainPaintType initialPaintType;

  /// The recent colours row.
  final List<OrvainColorSwatch> recent;

  /// The saved colours row; "Save" adds to it.
  final List<OrvainColorSwatch> saved;

  /// The panel's widest width. On a narrower screen it fills the width.
  final double width;

  /// Called with the picked colour (opaque) and its opacity, 0 to 1.
  final void Function(Color color, double opacity)? onColorChange;

  /// Called when the paint type changes.
  final ValueChanged<OrvainPaintType>? onPaintTypeChange;

  /// Called with the gradient stops (colour and position, 0 to 1).
  final ValueChanged<List<(Color, double)>>? onStopsChange;

  /// Called when "Save" adds the current colour to the saved row.
  final ValueChanged<OrvainColorSwatch>? onSave;

  /// Called with the text the copy button put on the clipboard.
  final ValueChanged<String>? onCopy;

  /// Picks a colour from the screen. Return null to keep the current one.
  final Future<Color?> Function()? onEyedropper;

  @override
  State<OrvainColorPickerBlock> createState() => _OrvainColorPickerBlockState();
}

class _Stop {
  _Stop(this.hsv, this.pos);
  HSVColor hsv;
  double pos;
}

/// Hex text for [c], `#RRGGBB`.
String _hex(Color c) {
  final v = c.toARGB32() & 0xFFFFFF;
  return '#${v.toRadixString(16).padLeft(6, '0').toUpperCase()}';
}

int _ch(Color c, int shift) => (c.toARGB32() >> shift) & 0xFF;

Color? _parseHex(String text) {
  var t = text.trim().replaceFirst('#', '');
  if (t.length == 3) t = t.split('').map((ch) => '$ch$ch').join();
  if (t.length != 6) return null;
  final v = int.tryParse(t, radix: 16);
  return v == null ? null : Color(0xFF000000 | v);
}

class _OrvainColorPickerBlockState extends State<OrvainColorPickerBlock> {
  late OrvainPaintType _type = widget.initialPaintType;
  late final List<_Stop> _stops = _startStops();
  late int _sel = _stops.length - 1;
  late List<OrvainColorSwatch> _saved = List.of(widget.saved);
  OrvainColorFormat _format = OrvainColorFormat.hex;
  int _bg = 0;
  bool _copied = false;
  Timer? _copyTimer;
  final _field = TextEditingController();
  final _fieldFocus = FocusNode();

  List<_Stop> _startStops() {
    final hsv = HSVColor.fromColor(widget.initialColor);
    final tint = HSVColor.fromAHSV(
        hsv.alpha, hsv.hue, hsv.saturation * 0.1, math.max(hsv.value, 0.98));
    return [_Stop(tint, 0), _Stop(hsv, 1)];
  }

  HSVColor get _hsv => _stops[_sel].hsv;
  Color get _opaque => _hsv.withAlpha(1).toColor();

  @override
  void initState() {
    super.initState();
    _field.text = _valueText();
    _fieldFocus.addListener(() {
      if (!_fieldFocus.hasFocus) _commitField();
    });
  }

  @override
  void dispose() {
    _copyTimer?.cancel();
    _field.dispose();
    _fieldFocus.dispose();
    super.dispose();
  }

  String _valueText() {
    final c = _opaque;
    switch (_format) {
      case OrvainColorFormat.hex:
        return _hex(c);
      case OrvainColorFormat.rgb:
        return 'rgb(${_ch(c, 16)}, ${_ch(c, 8)}, ${_ch(c, 0)})';
      case OrvainColorFormat.hsl:
        final hsl = HSLColor.fromColor(c);
        return 'hsl(${hsl.hue.round()}, ${(hsl.saturation * 100).round()}%, '
            '${(hsl.lightness * 100).round()}%)';
    }
  }

  void _set(HSVColor hsv) {
    setState(() => _stops[_sel].hsv = hsv);
    if (!_fieldFocus.hasFocus) _field.text = _valueText();
    widget.onColorChange?.call(_opaque, hsv.alpha);
    _emitStops();
  }

  void _emitStops() {
    widget.onStopsChange
        ?.call([for (final s in _stops) (s.hsv.toColor(), s.pos)]);
  }

  void _setColor(Color c) {
    final hsv = HSVColor.fromColor(c);
    _set(HSVColor.fromAHSV(_hsv.alpha, hsv.hue, hsv.saturation, hsv.value));
  }

  void _commitField() {
    final c = _parseHex(_field.text);
    if (c != null) {
      _setColor(c);
    } else {
      _field.text = _valueText();
    }
  }

  void _copy() {
    final text = _hsv.alpha < 1
        ? 'rgba(${_ch(_opaque, 16)}, ${_ch(_opaque, 8)}, ${_ch(_opaque, 0)}, '
            '${_hsv.alpha.toStringAsFixed(2)})'
        : _valueText();
    Clipboard.setData(ClipboardData(text: text));
    widget.onCopy?.call(text);
    _copyTimer?.cancel();
    setState(() => _copied = true);
    _copyTimer = Timer(const Duration(milliseconds: 1400), () {
      if (mounted) setState(() => _copied = false);
    });
  }

  Future<void> _sample() async {
    final picked = await widget.onEyedropper?.call();
    if (picked != null && mounted) _setColor(picked);
  }

  void _addStop() {
    // A new stop halfway along the widest gap, in the colour between.
    final sorted = List.of(_stops)..sort((a, b) => a.pos.compareTo(b.pos));
    var a = sorted.first, b = sorted.last;
    var gap = -1.0;
    for (var i = 0; i < sorted.length - 1; i++) {
      final g = sorted[i + 1].pos - sorted[i].pos;
      if (g > gap) {
        gap = g;
        a = sorted[i];
        b = sorted[i + 1];
      }
    }
    final s = _Stop(HSVColor.lerp(a.hsv, b.hsv, 0.5)!, (a.pos + b.pos) / 2);
    setState(() {
      _stops.add(s);
      _sel = _stops.length - 1;
    });
    _field.text = _valueText();
    _emitStops();
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return LayoutBuilder(builder: (context, box) {
      final w = math.min(
          widget.width, box.maxWidth.isFinite ? box.maxWidth : widget.width);
      return Center(
        child: Container(
          width: w,
          decoration: BoxDecoration(
            color: c.surfaceLight,
            borderRadius: BorderRadius.circular(OrvainRadius.xxl),
            border:
                Border.all(color: c.borderSubtle, width: OrvainBorderWidth.sm),
            boxShadow: theme.shadows.soft,
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              Padding(
                padding: const EdgeInsets.all(OrvainSpacing.space3),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: OrvainSpacing.space4,
                  children: [
                    _paintTypes(),
                    if (_type != OrvainPaintType.solid) _stopsSection(theme),
                    _SvArea(hsv: _hsv, onChanged: _set),
                    _sliders(theme),
                    _valueField(theme),
                  ],
                ),
              ),
              _hr(c),
              Padding(
                padding: const EdgeInsets.all(OrvainSpacing.space3),
                child: _contrast(theme),
              ),
              _hr(c),
              Padding(
                padding: const EdgeInsets.all(OrvainSpacing.space3),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  spacing: OrvainSpacing.space4,
                  children: [
                    _swatchRow(theme, 'Recent', widget.recent),
                    _swatchRow(theme, 'Saved', _saved, save: true),
                  ],
                ),
              ),
            ],
          ),
        ),
      );
    });
  }

  Widget _hr(OrvainColors c) =>
      Container(height: OrvainBorderWidth.sm, color: c.borderSubtle);

  Gradient _gradient(OrvainPaintType type, List<_Stop> stops) {
    final sorted = List.of(stops)..sort((a, b) => a.pos.compareTo(b.pos));
    final colors = [for (final s in sorted) s.hsv.toColor()];
    final pos = [for (final s in sorted) s.pos];
    return switch (type) {
      OrvainPaintType.radial =>
        RadialGradient(colors: colors.reversed.toList(), stops: pos),
      OrvainPaintType.conic => SweepGradient(colors: [
          ...colors,
          colors.first
        ], stops: [
          ...pos.map((p) => p * 0.99),
          1,
        ]),
      _ => LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: colors,
          stops: pos),
    };
  }

  Widget _paintTypes() {
    Widget chip(OrvainPaintType t) {
      final c = context.orvain.colors;
      return Container(
        width: 20,
        height: 20,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(OrvainRadius.tag),
          color: t == OrvainPaintType.solid ? _opaque : null,
          gradient: t == OrvainPaintType.solid ? null : _gradient(t, _stops),
          border: Border.all(color: c.borderSubtle, width: 0.5),
        ),
      );
    }

    return OrvainSegmentedControl<OrvainPaintType>(
      expand: true,
      segments: [
        for (final t in OrvainPaintType.values)
          OrvainSegment(
            value: t,
            icon: chip(t),
            semanticLabel: switch (t) {
              OrvainPaintType.solid => 'Solid',
              OrvainPaintType.linear => 'Linear gradient',
              OrvainPaintType.radial => 'Radial gradient',
              OrvainPaintType.conic => 'Conic gradient',
            },
          ),
      ],
      value: _type,
      onChanged: (t) {
        setState(() => _type = t);
        widget.onPaintTypeChange?.call(t);
      },
    );
  }

  Widget _label(OrvainThemeData theme, String text) => Text(
        text,
        style: theme.text.labelMdMedium.copyWith(
          fontSize: 15,
          fontWeight: FontWeight.w500,
          color: theme.colors.contentSecondary,
        ),
      );

  Widget _stopsSection(OrvainThemeData theme) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OrvainSpacing.space2,
      children: [
        Row(
          children: [
            Expanded(child: _label(theme, 'Stops')),
            _IconPress(
              glyph: _Glyph.plus,
              label: 'Add a stop',
              onPressed: _stops.length < 5 ? _addStop : null,
            ),
          ],
        ),
        _Track(
          semanticLabel: 'Gradient stop',
          paint: LinearGradient(colors: [
            for (final s
                in (List.of(_stops)..sort((a, b) => a.pos.compareTo(b.pos))))
              s.hsv.toColor(),
          ], stops: [
            for (final s
                in (List.of(_stops)..sort((a, b) => a.pos.compareTo(b.pos))))
              s.pos,
          ]),
          thumbs: [for (final s in _stops) s.pos],
          thumbColors: [for (final s in _stops) s.hsv.withAlpha(1).toColor()],
          selected: _sel,
          height: 12,
          thumbSize: 28,
          valueText: (v) => '${(v * 100).round()}%',
          onSelect: (i) {
            setState(() => _sel = i);
            _field.text = _valueText();
          },
          onChanged: (i, v) {
            setState(() {
              _sel = i;
              _stops[i].pos = v;
            });
            _emitStops();
          },
        ),
      ],
    );
  }

  Widget _sliders(OrvainThemeData theme) {
    final hues = [
      for (var h = 0; h <= 360; h += 60)
        HSVColor.fromAHSV(1, (h % 360).toDouble(), 1, 1).toColor(),
    ];
    return Row(
      spacing: OrvainSpacing.space3,
      children: [
        _IconPress(
          glyph: _Glyph.dropper,
          label: 'Pick a colour from the screen',
          onPressed: widget.onEyedropper == null ? null : _sample,
          size: 40,
          filled: true,
        ),
        Expanded(
          child: Column(
            spacing: OrvainSpacing.space3,
            children: [
              _Track(
                semanticLabel: 'Hue',
                paint: LinearGradient(colors: hues),
                thumbs: [_hsv.hue / 360],
                thumbColors: [
                  HSVColor.fromAHSV(1, _hsv.hue, 1, 1).toColor(),
                ],
                selected: 0,
                valueText: (v) => '${(v * 360).round()} degrees',
                onChanged: (_, v) => _set(_hsv.withHue(v * 359.9)),
              ),
              _Track(
                semanticLabel: 'Opacity',
                checker: true,
                paint: LinearGradient(colors: [
                  _opaque.withValues(alpha: 0),
                  _opaque,
                ]),
                thumbs: [_hsv.alpha],
                thumbColors: [_opaque],
                selected: 0,
                valueText: (v) => '${(v * 100).round()}%',
                onChanged: (_, v) => _set(_hsv.withAlpha(v)),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _valueField(OrvainThemeData theme) {
    final c = theme.colors;
    final style = theme.text.labelMdMedium.copyWith(
      fontSize: 15,
      fontWeight: FontWeight.w500,
      color: c.contentPrimary,
      fontFeatures: const [FontFeature.tabularFigures()],
    );
    final formatName = switch (_format) {
      OrvainColorFormat.hex => 'Hex',
      OrvainColorFormat.rgb => 'RGB',
      OrvainColorFormat.hsl => 'HSL',
    };
    return Container(
      height: 48,
      padding: const EdgeInsets.symmetric(horizontal: OrvainSpacing.space1),
      decoration: BoxDecoration(
        color: c.surfaceLight,
        borderRadius: BorderRadius.circular(OrvainRadius.full),
        border: Border.all(color: c.borderSubtle, width: OrvainBorderWidth.sm),
      ),
      child: Row(
        children: [
          OrvainButton(
            label: formatName,
            variant: OrvainButtonVariant.soft,
            size: OrvainButtonSize.xs,
            pill: true,
            trailing: const _GlyphIcon(_Glyph.chevronDown, size: 14),
            onPressed: () {
              setState(() {
                _format = OrvainColorFormat.values[
                    (_format.index + 1) % OrvainColorFormat.values.length];
              });
              _field.text = _valueText();
            },
          ),
          const SizedBox(width: OrvainSpacing.space3),
          Expanded(
            child: Semantics(
              textField: true,
              label: 'Colour value',
              child: EditableText(
                controller: _field,
                focusNode: _fieldFocus,
                readOnly: _format != OrvainColorFormat.hex,
                style: style,
                cursorColor: c.contentPrimary,
                backgroundCursorColor: c.contentDisabled,
                selectionColor: c.overlayMedium,
                maxLines: 1,
                inputFormatters: [LengthLimitingTextInputFormatter(24)],
                onSubmitted: (_) => _commitField(),
              ),
            ),
          ),
          Container(width: 1, height: 28, color: c.borderSubtle),
          SizedBox(
            width: 64,
            child: Text(
              '${(_hsv.alpha * 100).round()}%',
              textAlign: TextAlign.center,
              style: style,
            ),
          ),
          _IconPress(
            glyph: _copied ? _Glyph.check : _Glyph.copy,
            label: _copied ? 'Copied' : 'Copy value',
            onPressed: _copy,
          ),
        ],
      ),
    );
  }

  List<(String, Color)> _backgrounds(OrvainColors c) => [
        ('White', c.surfaceLight),
        ('Light grey', c.surfaceSoft),
        ('Black', c.surfaceDark),
        ('Brand', c.brandSurfaceBase),
      ];

  static double _ratio(Color a, Color b) {
    final la = a.computeLuminance(), lb = b.computeLuminance();
    return (math.max(la, lb) + 0.05) / (math.min(la, lb) + 0.05);
  }

  Widget _contrast(OrvainThemeData theme) {
    final c = theme.colors;
    final bgs = _backgrounds(c);
    final (bgName, bg) = bgs[_bg.clamp(0, bgs.length - 1)];
    final ratio = _ratio(_opaque, bg);
    final verdict = ratio >= 4.5
        ? 'reads well'
        : ratio >= 3
            ? 'reads at large sizes'
            : 'is hard to read';
    Widget pass(String name, bool ok) => OrvainBadge(
          label: name,
          size: OrvainBadgeSize.sm,
          intent: ok ? OrvainBadgeIntent.success : OrvainBadgeIntent.error,
          icon: _GlyphIcon(ok ? _Glyph.check : _Glyph.cross, size: 12),
        );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OrvainSpacing.space3,
      children: [
        Row(
          children: [
            Expanded(child: _label(theme, 'Contrast')),
            for (var i = 0; i < bgs.length; i++)
              Padding(
                padding: const EdgeInsetsDirectional.only(start: 4),
                child: _SwatchDot(
                  color: bgs[i].$2,
                  size: 32,
                  selected: i == _bg,
                  label: 'Background: ${bgs[i].$1}',
                  onPressed: () => setState(() => _bg = i),
                ),
              ),
          ],
        ),
        Container(
          padding: const EdgeInsets.all(OrvainSpacing.space3),
          decoration: BoxDecoration(
            color: c.surfaceSofter,
            borderRadius: BorderRadius.circular(OrvainRadius.lg),
          ),
          child: Row(
            spacing: OrvainSpacing.space3,
            children: [
              Container(
                width: 48,
                height: 48,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: bg,
                  borderRadius: BorderRadius.circular(OrvainRadius.md),
                  border: Border.all(
                      color: c.borderSubtle, width: OrvainBorderWidth.sm),
                ),
                child: Text(
                  'Aa',
                  style: theme.text.labelMdMedium.copyWith(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: _hsv.toColor(),
                  ),
                ),
              ),
              Expanded(
                child: Semantics(
                  liveRegion: true,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${ratio.toStringAsFixed(1)}:1',
                        style: theme.text.labelMdMedium.copyWith(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: c.contentPrimary,
                        ),
                      ),
                      Text(
                        'Text on $bgName $verdict',
                        style: theme.text.bodyXs.copyWith(
                          fontSize: 13,
                          fontWeight: FontWeight.w500,
                          color: c.contentSecondary,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Wrap(
                spacing: OrvainSpacing.space1,
                runSpacing: OrvainSpacing.space1,
                children: [pass('AA', ratio >= 4.5), pass('AAA', ratio >= 7)],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _swatchRow(
      OrvainThemeData theme, String title, List<OrvainColorSwatch> list,
      {bool save = false}) {
    final current = _hex(_opaque);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      spacing: OrvainSpacing.space2,
      children: [
        Row(
          children: [
            Expanded(child: _label(theme, title)),
            if (save)
              OrvainButton(
                label: 'Save',
                variant: OrvainButtonVariant.quiet,
                size: OrvainButtonSize.xs,
                pill: true,
                leading: const _GlyphIcon(_Glyph.plus, size: 14),
                onPressed: () {
                  final s = OrvainColorSwatch(_opaque);
                  setState(() => _saved = [..._saved, s]);
                  widget.onSave?.call(s);
                },
              ),
          ],
        ),
        Wrap(
          spacing: OrvainSpacing.space2,
          runSpacing: OrvainSpacing.space2,
          children: [
            for (final s in list)
              _SwatchDot(
                color: s.color,
                size: 32,
                selected: _hex(s.color) == current,
                label: s.name ?? _hex(s.color),
                onPressed: () => _setColor(s.color),
              ),
          ],
        ),
      ],
    );
  }
}

/// The saturation (across) and brightness (down) square.
class _SvArea extends StatefulWidget {
  const _SvArea({required this.hsv, required this.onChanged});

  final HSVColor hsv;
  final ValueChanged<HSVColor> onChanged;

  @override
  State<_SvArea> createState() => _SvAreaState();
}

class _SvAreaState extends State<_SvArea> {
  bool _focused = false;

  void _at(Offset p, Size size) {
    final s = (p.dx / size.width).clamp(0.0, 1.0);
    final v = 1 - (p.dy / size.height).clamp(0.0, 1.0);
    widget.onChanged(widget.hsv.withSaturation(s).withValue(v));
  }

  void _nudge(double ds, double dv) {
    final h = widget.hsv;
    widget.onChanged(h
        .withSaturation((h.saturation + ds).clamp(0.0, 1.0))
        .withValue((h.value + dv).clamp(0.0, 1.0)));
  }

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final h = widget.hsv;
    const step = 0.01;
    return FocusableActionDetector(
      onShowFocusHighlight: (v) => setState(() => _focused = v),
      shortcuts: const {
        SingleActivator(LogicalKeyboardKey.arrowLeft): _Nudge(-step, 0),
        SingleActivator(LogicalKeyboardKey.arrowRight): _Nudge(step, 0),
        SingleActivator(LogicalKeyboardKey.arrowUp): _Nudge(0, step),
        SingleActivator(LogicalKeyboardKey.arrowDown): _Nudge(0, -step),
      },
      actions: {
        _Nudge: CallbackAction<_Nudge>(onInvoke: (n) => _nudge(n.ds, n.dv)),
      },
      child: Semantics(
        label: 'Saturation and brightness',
        value: 'Saturation ${(h.saturation * 100).round()}%, '
            'brightness ${(h.value * 100).round()}%',
        child: OrvainFocusRing(
          visible: _focused,
          color: c.focusRing,
          radius: OrvainRadius.lg,
          child: AspectRatio(
            aspectRatio: 2,
            child: LayoutBuilder(builder: (context, box) {
              final size = box.biggest;
              return GestureDetector(
                onPanDown: (d) => _at(d.localPosition, size),
                onPanUpdate: (d) => _at(d.localPosition, size),
                child: CustomPaint(
                  painter: _SvPainter(h.hue, c.borderSubtle),
                  child: Stack(
                    clipBehavior: Clip.none,
                    children: [
                      Positioned(
                        left: h.saturation * size.width - 12,
                        top: (1 - h.value) * size.height - 12,
                        child:
                            _Thumb(color: h.withAlpha(1).toColor(), size: 24),
                      ),
                    ],
                  ),
                ),
              );
            }),
          ),
        ),
      ),
    );
  }
}

class _Nudge extends Intent {
  const _Nudge(this.ds, this.dv);
  final double ds;
  final double dv;
}

class _SvPainter extends CustomPainter {
  _SvPainter(this.hue, this.edge);
  final double hue;
  final Color edge;

  @override
  void paint(Canvas canvas, Size size) {
    final r = RRect.fromRectAndRadius(
        Offset.zero & size, const Radius.circular(OrvainRadius.lg));
    final rect = Offset.zero & size;
    canvas.save();
    canvas.clipRRect(r);
    canvas.drawRect(
        rect, Paint()..color = HSVColor.fromAHSV(1, hue, 1, 1).toColor());
    final white = HSVColor.fromAHSV(1, 0, 0, 1).toColor();
    final black = HSVColor.fromAHSV(1, 0, 0, 0).toColor();
    canvas.drawRect(
      rect,
      Paint()
        ..shader = LinearGradient(colors: [white, white.withValues(alpha: 0)])
            .createShader(rect),
    );
    canvas.drawRect(
      rect,
      Paint()
        ..shader = LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [black.withValues(alpha: 0), black]).createShader(rect),
    );
    canvas.restore();
    canvas.drawRRect(
        r,
        Paint()
          ..style = PaintingStyle.stroke
          ..color = edge
          ..strokeWidth = 1);
  }

  @override
  bool shouldRepaint(_SvPainter old) => old.hue != hue || old.edge != edge;
}

/// A ring thumb: a white rim with the colour inside.
class _Thumb extends StatelessWidget {
  const _Thumb({required this.color, required this.size, this.ring = false});
  final Color color;
  final double size;
  final bool ring;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final c = theme.colors;
    return IgnorePointer(
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          shape: BoxShape.circle,
          color: color,
          border: Border.all(color: c.surfaceLight, width: size > 24 ? 3 : 2.5),
          boxShadow: [
            ...theme.shadows.soft,
            if (ring) BoxShadow(color: c.brandBorderFocused, spreadRadius: 1.5),
          ],
        ),
      ),
    );
  }
}

/// A slider track painted with [paint], with one or more round thumbs.
class _Track extends StatefulWidget {
  const _Track({
    required this.semanticLabel,
    required this.paint,
    required this.thumbs,
    required this.thumbColors,
    required this.selected,
    required this.onChanged,
    required this.valueText,
    this.onSelect,
    this.checker = false,
    this.height = 14,
    this.thumbSize = 24,
  });

  final String semanticLabel;
  final Gradient paint;
  final List<double> thumbs;
  final List<Color> thumbColors;
  final int selected;
  final void Function(int index, double value) onChanged;
  final ValueChanged<int>? onSelect;
  final String Function(double) valueText;
  final bool checker;
  final double height;
  final double thumbSize;

  @override
  State<_Track> createState() => _TrackState();
}

class _TrackState extends State<_Track> {
  bool _focused = false;
  int? _drag;

  double _value(Offset p, double width) {
    final half = widget.thumbSize / 2;
    return ((p.dx - half) / (width - widget.thumbSize)).clamp(0.0, 1.0);
  }

  int _nearest(double v) {
    var best = widget.selected;
    var d = double.infinity;
    for (var i = 0; i < widget.thumbs.length; i++) {
      final dd = (widget.thumbs[i] - v).abs();
      if (dd < d) {
        d = dd;
        best = i;
      }
    }
    return best;
  }

  void _step(double by) {
    final i = widget.selected;
    widget.onChanged(i, (widget.thumbs[i] + by).clamp(0.0, 1.0));
  }

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final v = widget.thumbs[widget.selected];
    return FocusableActionDetector(
      onShowFocusHighlight: (f) => setState(() => _focused = f),
      shortcuts: const {
        SingleActivator(LogicalKeyboardKey.arrowLeft): _Nudge(-0.01, 0),
        SingleActivator(LogicalKeyboardKey.arrowDown): _Nudge(-0.01, 0),
        SingleActivator(LogicalKeyboardKey.arrowRight): _Nudge(0.01, 0),
        SingleActivator(LogicalKeyboardKey.arrowUp): _Nudge(0.01, 0),
        SingleActivator(LogicalKeyboardKey.pageDown): _Nudge(-0.1, 0),
        SingleActivator(LogicalKeyboardKey.pageUp): _Nudge(0.1, 0),
      },
      actions: {
        _Nudge: CallbackAction<_Nudge>(onInvoke: (n) => _step(n.ds)),
      },
      child: Semantics(
        slider: true,
        label: widget.semanticLabel,
        value: widget.valueText(v),
        increasedValue: widget.valueText((v + 0.01).clamp(0, 1)),
        decreasedValue: widget.valueText((v - 0.01).clamp(0, 1)),
        onIncrease: () => _step(0.01),
        onDecrease: () => _step(-0.01),
        child: SizedBox(
          height: widget.thumbSize,
          child: LayoutBuilder(builder: (context, box) {
            final w = box.maxWidth;
            final travel = w - widget.thumbSize;
            return GestureDetector(
              behavior: HitTestBehavior.opaque,
              onPanDown: (d) {
                final val = _value(d.localPosition, w);
                final i = _nearest(val);
                _drag = i;
                widget.onSelect?.call(i);
                if (widget.thumbs.length == 1) widget.onChanged(i, val);
              },
              onPanUpdate: (d) {
                final i = _drag ?? widget.selected;
                widget.onChanged(i, _value(d.localPosition, w));
              },
              onPanEnd: (_) => _drag = null,
              child: Stack(
                clipBehavior: Clip.none,
                alignment: Alignment.centerLeft,
                children: [
                  Positioned(
                    left: 0,
                    right: 0,
                    top: (widget.thumbSize - widget.height) / 2,
                    height: widget.height,
                    child: OrvainFocusRing(
                      visible: _focused,
                      color: c.focusRing,
                      radius: OrvainRadius.full,
                      child: CustomPaint(
                        painter: _TrackPainter(
                          widget.paint,
                          widget.checker ? c.surfaceSoft : null,
                          c.surfaceLight,
                          c.borderSubtle,
                        ),
                        size: Size(w, widget.height),
                      ),
                    ),
                  ),
                  for (var i = 0; i < widget.thumbs.length; i++)
                    Positioned(
                      left: widget.thumbs[i] * travel,
                      top: 0,
                      child: _Thumb(
                        color: widget.thumbColors[i],
                        size: widget.thumbSize,
                        ring: widget.thumbs.length > 1 && i == widget.selected,
                      ),
                    ),
                ],
              ),
            );
          }),
        ),
      ),
    );
  }
}

class _TrackPainter extends CustomPainter {
  _TrackPainter(this.gradient, this.checker, this.base, this.edge);
  final Gradient gradient;
  final Color? checker;
  final Color base;
  final Color edge;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final r = RRect.fromRectAndRadius(rect, Radius.circular(size.height / 2));
    canvas.save();
    canvas.clipRRect(r);
    if (checker != null) {
      canvas.drawRect(rect, Paint()..color = base);
      final cell = size.height / 2;
      final p = Paint()..color = checker!;
      for (var x = 0.0; x < size.width; x += cell) {
        for (var y = 0.0; y < size.height; y += cell) {
          if (((x / cell).round() + (y / cell).round()).isEven) {
            canvas.drawRect(Rect.fromLTWH(x, y, cell, cell), p);
          }
        }
      }
    }
    canvas.drawRect(rect, Paint()..shader = gradient.createShader(rect));
    canvas.restore();
    canvas.drawRRect(
        r,
        Paint()
          ..style = PaintingStyle.stroke
          ..color = edge
          ..strokeWidth = 1);
  }

  @override
  bool shouldRepaint(_TrackPainter old) =>
      old.gradient != gradient ||
      old.checker != checker ||
      old.base != base ||
      old.edge != edge;
}

/// A round colour swatch button.
class _SwatchDot extends StatelessWidget {
  const _SwatchDot({
    required this.color,
    required this.size,
    required this.selected,
    required this.label,
    required this.onPressed,
  });

  final Color color;
  final double size;
  final bool selected;
  final String label;
  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    final still = MediaQuery.maybeDisableAnimationsOf(context) ?? false;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: label,
      selected: selected,
      builder: (context, states) {
        final focused = states.contains(WidgetState.focused);
        final hovered = states.contains(WidgetState.hovered);
        return OrvainFocusRing(
          visible: focused,
          color: c.focusRing,
          radius: size,
          child: AnimatedContainer(
            duration: still ? Duration.zero : OrvainMotion.durationFast,
            curve: OrvainMotion.standard,
            width: size,
            height: size,
            padding: EdgeInsets.all(selected ? 3 : 0),
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              border: Border.all(
                color: selected ? c.brandBorderFocused : c.borderSubtle,
                width: selected ? 2 : 1,
              ),
            ),
            child: AnimatedScale(
              scale: hovered && !still ? 1.06 : 1,
              duration: still ? Duration.zero : OrvainMotion.durationFast,
              child: DecoratedBox(
                decoration: BoxDecoration(shape: BoxShape.circle, color: color),
              ),
            ),
          ),
        );
      },
    );
  }
}

enum _Glyph { plus, chevronDown, copy, check, cross, dropper }

class _GlyphIcon extends StatelessWidget {
  const _GlyphIcon(this.glyph, {this.size, this.color});
  final _Glyph glyph;
  final double? size;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final icons = IconTheme.of(context);
    final color =
        this.color ?? icons.color ?? context.orvain.colors.contentPrimary;
    return SizedBox.square(
      dimension: size ?? icons.size ?? 20,
      child: CustomPaint(painter: _GlyphPainter(glyph, color)),
    );
  }
}

class _GlyphPainter extends CustomPainter {
  _GlyphPainter(this.glyph, this.color);
  final _Glyph glyph;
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
      case _Glyph.plus:
        canvas.drawLine(const Offset(10, 4.5), const Offset(10, 15.5), p);
        canvas.drawLine(const Offset(4.5, 10), const Offset(15.5, 10), p);
      case _Glyph.chevronDown:
        canvas.drawPath(
            Path()
              ..moveTo(5.5, 8)
              ..lineTo(10, 12.5)
              ..lineTo(14.5, 8),
            p);
      case _Glyph.copy:
        canvas.drawRRect(
            RRect.fromLTRBR(7, 7, 16, 16, const Radius.circular(2.5)), p);
        canvas.drawPath(
            Path()
              ..moveTo(13, 4.6)
              ..lineTo(13, 4.4)
              ..arcToPoint(const Offset(11, 4),
                  radius: const Radius.circular(2))
              ..lineTo(6, 4)
              ..arcToPoint(const Offset(4, 6), radius: const Radius.circular(2))
              ..lineTo(4, 11)
              ..arcToPoint(const Offset(6, 13),
                  radius: const Radius.circular(2)),
            p);
      case _Glyph.check:
        canvas.drawPath(
            Path()
              ..moveTo(5, 10.4)
              ..lineTo(8.4, 13.6)
              ..lineTo(15, 6.6),
            p);
      case _Glyph.cross:
        canvas.drawLine(const Offset(6, 6), const Offset(14, 14), p);
        canvas.drawLine(const Offset(14, 6), const Offset(6, 14), p);
      case _Glyph.dropper:
        canvas.drawPath(
            Path()
              ..moveTo(11.5, 6.5)
              ..lineTo(4.5, 13.5)
              ..lineTo(4, 16)
              ..lineTo(6.5, 15.5)
              ..lineTo(13.5, 8.5),
            p);
        canvas.drawLine(const Offset(10, 5), const Offset(15, 10), p);
        canvas.drawPath(
            Path()
              ..moveTo(12.5, 7.5)
              ..lineTo(14.6, 5.4)
              ..arcToPoint(const Offset(14.6, 2.6),
                  radius: const Radius.circular(2), clockwise: false)
              ..arcToPoint(const Offset(17.4, 5.4),
                  radius: const Radius.circular(2), clockwise: true)
              ..lineTo(15.3, 7.5),
            p);
    }
  }

  @override
  bool shouldRepaint(_GlyphPainter old) =>
      old.glyph != glyph || old.color != color;
}

/// A small round icon button.
class _IconPress extends StatelessWidget {
  const _IconPress({
    required this.glyph,
    required this.label,
    required this.onPressed,
    this.size = 32,
    this.filled = false,
  });

  final _Glyph glyph;
  final String label;
  final VoidCallback? onPressed;
  final double size;
  final bool filled;

  @override
  Widget build(BuildContext context) {
    final c = context.orvain.colors;
    return OrvainInteractive(
      onPressed: onPressed,
      semanticLabel: label,
      builder: (context, states) {
        final hovered = states.contains(WidgetState.hovered);
        final disabled = states.contains(WidgetState.disabled);
        return OrvainFocusRing(
          visible: states.contains(WidgetState.focused),
          color: c.focusRing,
          radius: size,
          child: Container(
            width: size,
            height: size,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: filled || hovered ? c.surfaceSofter : null,
              border:
                  filled ? Border.all(color: c.borderSubtle, width: 1) : null,
            ),
            child: _GlyphIcon(
              glyph,
              size: 18,
              color: disabled ? c.contentDisabled : c.contentSecondary,
            ),
          ),
        );
      },
    );
  }
}
