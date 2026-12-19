import 'dart:math' as math;

import 'package:flutter/widgets.dart';

import '../orvain_theme.dart';

/// The colour families of [OrvainFileTypeIcon] (the tile hue).
enum OrvainFileTypeFamily {
  /// PDF files (red).
  pdf,

  /// Text documents (blue).
  doc,

  /// Spreadsheets and CSV (green).
  sheet,

  /// Slide decks (orange).
  slides,

  /// Images (teal).
  image,

  /// Audio (amber).
  audio,

  /// Video (violet).
  video,

  /// Archives and unknown files (warm grey).
  archive,

  /// Design files (purple).
  design,

  /// Links and folders (slate).
  slate,

  /// Code (near-black; a soft grey in the dark theme).
  code,
}

/// The Orvain file icon: a rounded tile in the file type's hue with a big
/// glyph pressed in a step darker.
///
/// ```dart
/// OrvainFileTypeIcon(type: 'pdf')
/// OrvainFileTypeIcon(type: 'report.xlsx', size: 24)
/// ```
///
/// [type] is a format ("PDF", "mp3"), an extension or a file name; an
/// unknown type draws a plain page. From 32 up the icon draws the large
/// glyph; smaller sizes draw simpler glyphs that stay crisp.
///
/// The icon is decorative unless [semanticLabel] is given.
class OrvainFileTypeIcon extends StatelessWidget {
  /// A file icon for [type].
  const OrvainFileTypeIcon({
    super.key,
    this.type = 'PDF',
    this.size = 40,
    this.radius,
    this.semanticLabel,
  });

  /// A format, an extension or a file name ("PDF", "docx", "notes.md").
  final String type;

  /// Width and height. Defaults to 40.
  final double size;

  /// Corner radius. Defaults to the icon set's own radius for the size.
  final double? radius;

  /// A name for screen readers. Without it the icon is hidden from them.
  final String? semanticLabel;

  /// The colour family [type] belongs to.
  static OrvainFileTypeFamily familyOf(String type) =>
      _familyByName[_fam[_kind(type)]]!;

  @override
  Widget build(BuildContext context) {
    final theme = context.orvain;
    final family = familyOf(type);
    var colors = _palette[family]!;
    if (family == OrvainFileTypeFamily.code &&
        theme.brightness == Brightness.dark) {
      // A near-black glyph vanishes on the dark code tile: go light instead.
      final c = theme.colors;
      colors = _Hues(
          c.surfaceSoft, c.surfaceSoft, c.contentPrimary, c.contentSecondary);
    }
    final icon = SizedBox.square(
      dimension: size,
      child: CustomPaint(
        painter: _FileIconPainter(
          kind: _kind(type),
          hues: colors,
          radius: radius,
        ),
      ),
    );
    if (semanticLabel == null || semanticLabel!.isEmpty) {
      return ExcludeSemantics(child: icon);
    }
    return Semantics(label: semanticLabel, image: true, child: icon);
  }
}

@immutable
class _Hues {
  const _Hues(this.top, this.base, this.glyph, this.glyphSmall);

  final Color top;
  final Color base;
  final Color glyph;
  final Color glyphSmall;

  @override
  bool operator ==(Object other) =>
      other is _Hues &&
      other.top == top &&
      other.base == base &&
      other.glyph == glyph &&
      other.glyphSmall == glyphSmall;

  @override
  int get hashCode => Object.hash(top, base, glyph, glyphSmall);
}

// The file icon "data colours" (@orvain/tokens fileTypeIcon.*): the same in
// light and dark, like a brand colour.
const Map<OrvainFileTypeFamily, _Hues> _palette = {
  OrvainFileTypeFamily.pdf: _Hues(Color(0xFFD73E53), Color(0xFFCD2A40),
      Color(0xFF901D2D), Color(0xFF771825)),
  OrvainFileTypeFamily.doc: _Hues(Color(0xFF4B78E0), Color(0xFF3164DC),
      Color(0xFF22469A), Color(0xFF1C3A80)),
  OrvainFileTypeFamily.sheet: _Hues(Color(0xFF199655), Color(0xFF157C46),
      Color(0xFF0F5731), Color(0xFF0C4829)),
  OrvainFileTypeFamily.slides: _Hues(Color(0xFFD85018), Color(0xFFBC4615),
      Color(0xFF84310F), Color(0xFF6D290C)),
  OrvainFileTypeFamily.image: _Hues(Color(0xFF0E958E), Color(0xFF0B7973),
      Color(0xFF085550), Color(0xFF064643)),
  OrvainFileTypeFamily.audio: _Hues(Color(0xFFBF6E00), Color(0xFFA05C00),
      Color(0xFF704000), Color(0xFF5D3500)),
  OrvainFileTypeFamily.video: _Hues(Color(0xFF7A73E1), Color(0xFF625ADC),
      Color(0xFF453F9A), Color(0xFF393480)),
  OrvainFileTypeFamily.archive: _Hues(Color(0xFF7F7C75), Color(0xFF6F6C66),
      Color(0xFF4E4C47), Color(0xFF403F3B)),
  OrvainFileTypeFamily.design: _Hues(Color(0xFFA05ED9), Color(0xFF9145D3),
      Color(0xFF663094), Color(0xFF54287A)),
  OrvainFileTypeFamily.slate: _Hues(Color(0xFF667D9E), Color(0xFF596E8D),
      Color(0xFF3E4D63), Color(0xFF344052)),
  OrvainFileTypeFamily.code: _Hues(Color(0xFF45454C), Color(0xFF323238),
      Color(0xFF141416), Color(0xFF0D0D0E)),
};

final Map<String, OrvainFileTypeFamily> _familyByName = {
  for (final f in OrvainFileTypeFamily.values) f.name: f,
};

// ── Glyph tables, the same specs as @orvain/utils `fileIconMarkup`. Each part
// is `kind:shape args`; kinds: g fill, r<w> fill + round stroke, s<w> stroke,
// c<w> / k cut (fill, optional halo), l<w> cut line. A cut removes what the
// glyph drew before it. 24-unit large glyphs (_gb), 12-unit (S) and 8-unit
// (M) small glyphs (_g, _gbs).

const Map<String, Map<String, String>> _g = {
  'pdf': {
    'S': 'g:rect 4 1 7 8 1.5|k:rect 0 2 9 10 2.5|g:rect 1 3 7 8 1.5',
    'M': 'g:rect 3 0 5 6 1|k:rect -1 1 7 8 1.5|g:rect 0 2 5 6 1',
  },
  'doc': {
    'S': 'g:rect 1 2 10 2 1|g:rect 1 5 10 2 1|g:rect 1 8 6 2 1',
    'M': 'g:rect 0 1 8 2 1|g:rect 0 5 5 2 1',
  },
  'txt': {
    'S': 'g:rect 1 1 10 3 1.5|g:rect 4 1 4 10 1.5',
    'M': 'g:rect 0 0 8 2 1|g:rect 3 0 2 8 1',
  },
  'xls': {
    'S':
        'g:rect 1 1 10 10 2|k:rect 4 1 1 10 0|k:rect 1 4 10 1 0|k:rect 1 7 10 1 0',
    'M': 'g:rect 0 0 8 8 1.5|k:rect 3 0 1 8 0|k:rect 0 3 8 1 0',
  },
  'csv': {
    'S':
        'g:rect 1 2 3 2 1|g:rect 5 2 6 2 1|g:rect 1 5 3 2 1|g:rect 5 5 6 2 1|g:rect 1 8 3 2 1|g:rect 5 8 6 2 1',
    'M':
        'g:rect 0 0 2 2 1|g:rect 3 0 5 2 1|g:rect 0 3 2 2 1|g:rect 3 3 5 2 1|g:rect 0 6 2 2 1|g:rect 3 6 5 2 1',
  },
  'ppt': {
    'S': 'g:path M5 7V2A5 5 0 1 0 10 7Z|g:path M6 6V1A5 5 0 0 1 11 6Z',
    'M':
        'g:path M3.5 4.5V1A3.5 3.5 0 1 0 7 4.5Z|g:path M4.5 3.5V0A3.5 3.5 0 0 1 8 3.5Z',
  },
  'jpg': {
    'S': 'g:path M1 10.5 L4.5 5 L7.5 9 L8.5 7.5 L11 10.5Z|g:circle 9 3 1.6',
    'M': 'g:path M0 7.5 L3 3 L5 6 L6 4.8 L8 7.5Z|g:circle 6.5 1.5 1.3',
  },
  'gif': {
    'S': 'g:rect 1 2 10 8 2|k:rect 4 2 1 8 0|k:rect 7 2 1 8 0',
    'M': 'g:rect 0 1 8 6 1.5|k:rect 2 1 1 6 0|k:rect 5 1 1 6 0',
  },
  'svg': {
    'S': 'g:circle 4.5 4.5 3.5|k:rect 4 4 8 8 2.5|g:rect 5 5 6 6 1.5',
    'M': 'g:circle 2.75 2.75 2.75|k:rect 2 2 7 7 2|g:rect 3 3 5 5 1',
  },
  'ai': {
    'S': 'g:path M6 1 L10.5 6 L8 11 H4 L1.5 6Z|k:circle 6 6.5 1.3',
    'M': 'g:path M4 0 L7.5 3.5 L5.5 8 H2.5 L0.5 3.5Z|k:circle 4 4.2 1',
  },
  'psd': {
    'S':
        'g:path M6 5 L11 8 L6 11 L1 8Z|k:path M6 0 L12.6 4 L6 8 L-0.6 4Z|g:path M6 1 L11 4 L6 7 L1 4Z',
    'M':
        'g:path M4 3.5 L8 5.5 L4 7.5 L0 5.5Z|k:path M4 -0.5 L9.4 2.5 L4 5.5 L-1.4 2.5Z|g:path M4 0.5 L8 2.5 L4 4.5 L0 2.5Z',
  },
  'fig': {
    'S':
        'g:path M6 1.5H4.5a1.5 1.5 0 0 0 0 3H6Z|g:path M6 1.5h1.5a1.5 1.5 0 0 1 0 3H6Z|g:path M6 4.5H4.5a1.5 1.5 0 0 0 0 3H6Z|g:circle 7.5 6 1.5|g:path M6 7.5H4.5a1.5 1.5 0 1 0 1.5 1.5Z',
    'M':
        'g:path M4 .5H3a1 1 0 0 0 0 2h1Z|g:path M4 .5h1a1 1 0 0 1 0 2H4Z|g:path M4 2.5H3a1 1 0 0 0 0 2h1Z|g:circle 5 3.5 1|g:path M4 4.5H3a1 1 0 1 0 1 1Z',
  },
  'mp3': {
    'S':
        'g:circle 3 9 2|g:circle 9 8 2|g:rect 4 2.5 1 6.5 0|g:rect 10 1.5 1 6.5 0|g:path M4 2.5 L11 1.5 V3.5 L4 4.5Z',
    'M':
        'g:circle 1.75 6.25 1.75|g:circle 6.25 5.5 1.75|g:rect 2.5 1.5 1 4.75 0|g:rect 7 .75 1 4.75 0|g:path M2.5 1.5 L8 .5 V2 L2.5 3Z',
  },
  'wav': {
    'S': 'g:rect 1 3 2 6 1|g:rect 5 1 2 10 1|g:rect 9 3 2 6 1',
    'M': 'g:rect 0 2 2 4 1|g:rect 3 0 2 8 1|g:rect 6 2 2 4 1',
  },
  'avi': {
    'S': 'g:rect 1 3 7 6 1.5|g:path M8.5 6 L11 4 V8Z',
    'M': 'g:rect 0 1.5 5 5 1|g:path M5.5 4 L8 2 V6Z',
  },
  'mkv': {
    'S': 'g:path M3 1.5 L10.5 6 L3 10.5Z',
    'M': 'g:path M1.5 .5 L7.5 4 L1.5 7.5Z',
  },
  'zip': {
    'S': 'g:rect 1 1 10 3 1|g:rect 2 5 8 6 1.5|k:rect 4 6 4 1 0',
    'M': 'g:rect 0 0 8 2 1|g:rect 1 3 6 5 1|k:rect 3 4 2 1 0',
  },
  'file': {
    'S': 'g:rect 2 1 8 10 2',
    'M': 'g:rect 1 0 6 8 1.5',
  },
  'code': {
    'S': 's1.6:path M4 3L1.5 6L4 9|s1.6:path M8 3L10.5 6L8 9',
    'M': 's1.3:path M2.6 1.5L.6 4L2.6 6.5|s1.3:path M5.4 1.5L7.4 4L5.4 6.5',
  },
  'link': {
    'S': 's1.4:rect 1 3.75 6 4.5 2.25|s1.4:rect 5 3.75 6 4.5 2.25',
    'M': 's1.1:rect .55 2.4 4.2 3.2 1.6|s1.1:rect 3.25 2.4 4.2 3.2 1.6',
  },
  'folder': {
    'S':
        'g:path M1 3a1 1 0 0 1 1-1h3l1 1.5h4a1 1 0 0 1 1 1V10a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1Z',
    'M':
        'g:path M0 1.5a1 1 0 0 1 1-1h2l1 1h3a1 1 0 0 1 1 1V6.5a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1Z',
  },
};

const Map<String, String> _gb = {
  'pdf':
      'g:path M7.5 3H14l5.5 5.5v10A2.5 2.5 0 0 1 17 21H7.5A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3Z|l1.3:path M14 3.3V6.5a2 2 0 0 0 2 2h3.2|l1.7:path M8.6 13.2H15.4|l1.7:path M8.6 16.8H12.4',
  'file':
      'g:path M7.5 3H14l5.5 5.5v10A2.5 2.5 0 0 1 17 21H7.5A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3Z|l1.3:path M14 3.3V6.5a2 2 0 0 0 2 2h3.2',
  'doc':
      'g:rect 4 4 16 4.5 2.25|g:rect 4 9.75 16 4.5 2.25|g:rect 4 15.5 10 4.5 2.25',
  'txt':
      'g:path M6.5 4h11a2.5 2.5 0 0 1 0 5h-3v8.5a2.5 2.5 0 0 1-5 0V9h-3a2.5 2.5 0 0 1 0-5Z',
  'xls':
      'g:rect 3.5 3.5 17 17 3.5|l1.3:path M9.6 2.5V21.5|l1.3:path M2.5 9.4H21.5|l1.3:path M2.5 14.9H21.5',
  'csv':
      'g:rect 3.5 4 6 4.5 2.25|g:rect 11 4 9.5 4.5 2.25|g:rect 3.5 9.75 6 4.5 2.25|g:rect 11 9.75 9.5 4.5 2.25|g:rect 3.5 15.5 6 4.5 2.25|g:rect 11 15.5 9.5 4.5 2.25',
  'ppt':
      'g:path M11.2 12.8V4.8A8 8 0 1 0 19.2 12.8Z|g:path M12.8 11.2V3.2A8 8 0 0 1 20.8 11.2Z',
  'jpg':
      'g:rect 3.5 4.5 17 15 3.5|c:rect 5.75 6.75 12.5 10.5 1.5|g:path M5.75 17.25L9.4 12.3a.9 .9 0 0 1 1.45 0L13.3 15.6l1.5-1.7a.9 .9 0 0 1 1.4 0l2.05 3.35Z|g:circle 15 9.7 1.6',
  'gif':
      'g:rect 3 4.5 18 15 3.5|c:rect 5.25 6.75 13.5 10.5 1.5|r1.6:path M10.4 9.3L14.6 12L10.4 14.7Z',
  'svg':
      's2.6:path M4.5 19.5C6 12 8.6 8 12 8S18 12 19.5 19.5|s1.4:path M4.5 8H19.5|g:circle 4.5 8 1.9|g:circle 19.5 8 1.9|c1.4:rect 9 5 6 6 1.6|g:rect 9 5 6 6 1.6|c:rect 10.9 6.9 2.2 2.2 .6',
  'ai':
      'r2:path M12 3.8L18.3 11.2L14.5 20H9.5L5.7 11.2Z|c:circle 12 12.4 2|l1.3:path M12 2.5V10.4',
  'psd':
      'r2:path M12 10L20 14.5L12 19L4 14.5Z|c3.6:path M12 4.5L20 9L12 13.5L4 9Z|r2:path M12 4.5L20 9L12 13.5L4 9Z',
  'fig':
      'g:path M12 3H9a3 3 0 0 0 0 6h3Z|g:path M12 3h3a3 3 0 0 1 0 6h-3Z|g:path M12 9H9a3 3 0 0 0 0 6h3Z|g:circle 15 12 3|g:path M12 15H9a3 3 0 1 0 3 3Z|l1:path M12 3V15|l1:path M6 9H18|l1:path M6 15H12',
  'mp3':
      'g:circle 7.2 17.3 3.4|g:circle 16.8 15.3 3.4|g:rect 8.1 6.4 2.5 11 .6|g:rect 17.7 4.4 2.5 11 .6|r1:path M8.6 6.4L19.7 4V7.6L8.6 10Z',
  'wav':
      'g:rect 3 9 2.8 6 1.4|g:rect 6.8 6 2.8 12 1.4|g:rect 10.6 3.5 2.8 17 1.4|g:rect 14.4 6.5 2.8 11 1.4|g:rect 18.2 9 2.8 6 1.4',
  'avi': 'g:rect 3 6.5 12.5 11 3|r2:path M17.6 12L20.6 9.6V14.4Z',
  'mkv':
      'g:rect 3 4.5 18 15 3|c:rect 4.6 6.4 1.9 1.9 .5|c:rect 4.6 11.05 1.9 1.9 .5|c:rect 4.6 15.7 1.9 1.9 .5|c:rect 17.5 6.4 1.9 1.9 .5|c:rect 17.5 11.05 1.9 1.9 .5|c:rect 17.5 15.7 1.9 1.9 .5|l1:path M8.2 4.5V19.5|l1:path M15.8 4.5V19.5|c1.4:path M10.4 9.3L14.5 12L10.4 14.7Z',
  'zip':
      'g:rect 4 3.5 16 17 3.5|c:rect 9.8 3 2.2 2.1 0|c:rect 12 5.1 2.2 2 0|c:rect 9.8 7.1 2.2 2 0|c:rect 12 9.1 2.2 2 0|c:rect 9.3 11.8 5.4 6.6 1.6|g:rect 10.8 13.3 2.4 2.6 .7',
  'code':
      's2.8:path M8.3 7L3.8 12L8.3 17|s2.8:path M15.7 7L20.2 12L15.7 17|s2.4:path M13.4 5.5L10.6 18.5',
  'link': 's2.8:rect 2.8 7.8 11.4 8.4 4.2|s2.8:rect 9.8 7.8 11.4 8.4 4.2',
  'folder':
      'g:path M3 7.5A2.5 2.5 0 0 1 5.5 5h4.2l2.2 2.3h6.6A2.5 2.5 0 0 1 21 9.8V18a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18Z|l1.2:path M2 10.6H22',
};

const Map<String, Map<String, String>> _gbs = {
  'pdf': {
    'S':
        'g:path M3 1h4.5L10 3.5V10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Z|c:rect 4 6 4 1 0|c:rect 4 8 3 1 0',
    'M':
        'g:path M2 0h3l2 2v5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1Z|c:rect 2 4 3 1 0',
  },
  'file': {
    'S':
        'g:path M3 1h4.5L10 3.5V10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Z',
    'M': 'g:path M2 0h3l2 2v5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1Z',
  },
  'gif': {
    'S': 'g:rect 1 2 10 8 2|c:rect 2 3 8 6 1|g:path M5 4L8 6L5 8Z',
    'M': 'g:rect 0 1 8 6 1.5|c:rect 1 2 6 4 .5|g:path M3 3L5 4L3 5Z',
  },
  'mkv': {
    'S':
        'g:rect 1 2 10 8 1.5|c:rect 2 3 1 1 0|c:rect 2 5.5 1 1 0|c:rect 2 8 1 1 0|c:rect 9 3 1 1 0|c:rect 9 5.5 1 1 0|c:rect 9 8 1 1 0|c:path M5 4L7.5 6L5 8Z',
    'M':
        'g:rect 0 1 8 6 1|c:rect 1 2 1 1 0|c:rect 1 5 1 1 0|c:rect 6 2 1 1 0|c:rect 6 5 1 1 0|c:path M3.2 2.6L5.2 4L3.2 5.4Z',
  },
  'zip': {
    'S':
        'g:rect 2 1 8 10 2|c:rect 5 1 1 1 0|c:rect 6 2 1 1 0|c:rect 5 3 1 1 0|c:rect 6 4 1 1 0|c:rect 4 6 4 4 1|g:rect 5 7 2 2 0',
    'M':
        'g:rect 1 0 6 8 1.5|c:rect 3 0 1 1 0|c:rect 4 1 1 1 0|c:rect 3 2 1 1 0|c:rect 3 4 2 3 .5',
  },
};

const Map<String, String> _fam = {
  'pdf': 'pdf',
  'doc': 'doc',
  'txt': 'doc',
  'xls': 'sheet',
  'csv': 'sheet',
  'ppt': 'slides',
  'jpg': 'image',
  'png': 'image',
  'gif': 'image',
  'svg': 'image',
  'ai': 'design',
  'psd': 'design',
  'fig': 'design',
  'mp3': 'audio',
  'wav': 'audio',
  'avi': 'video',
  'mkv': 'video',
  'zip': 'archive',
  'file': 'archive',
  'code': 'code',
  'link': 'slate',
  'folder': 'slate',
};

const Map<String, String> _alias = {
  'docx': 'doc', 'rtf': 'doc', 'odt': 'doc', 'pages': 'doc', 'md': 'txt',
  'xlsx': 'xls', 'numbers': 'xls', 'tsv': 'csv', 'pptx': 'ppt', 'key': 'ppt',
  'jpeg': 'jpg', 'webp': 'png', 'heic': 'png', 'bmp': 'png', 'tiff': 'png',
  'm4a': 'mp3', 'aac': 'mp3', 'ogg': 'wav', 'flac': 'wav', 'aiff': 'wav',
  'mp4': 'avi', 'mov': 'avi', 'webm': 'mkv', 'rar': 'zip', '7z': 'zip',
  'gz': 'zip', 'tar': 'zip', 'sketch': 'fig', 'eps': 'ai', 'url': 'link',
  'srt': 'txt', 'vtt': 'txt', 'sql': 'code', 'parquet': 'csv', 'js': 'code',
  'ts': 'code', 'tsx': 'code', 'jsx': 'code', 'json': 'code', 'html': 'code',
  'css': 'code', 'py': 'code', 'go': 'code', 'rs': 'code', 'sh': 'code',
  'vue': 'code', //
};

const Map<int, double> _radii = {
  16: 4,
  20: 5,
  24: 6,
  32: 7,
  40: 9,
  56: 12,
  80: 16
};

/// The glyph a type or file name draws ("report.xlsx" is xls; unknown is
/// file).
String _kind(String type) {
  var k = type.toLowerCase().trim();
  final dot = k.lastIndexOf('.');
  if (dot >= 0) k = k.substring(dot + 1);
  if (_fam.containsKey(k)) return k;
  return _alias[k] ?? 'file';
}

class _FileIconPainter extends CustomPainter {
  _FileIconPainter({
    required this.kind,
    required this.hues,
    required this.radius,
  });

  final String kind;
  final _Hues hues;
  final double? radius;

  @override
  void paint(Canvas canvas, Size size) {
    final px = math.max(12, size.shortestSide.round()).toDouble();
    // Draw on the px grid, then fit it to the box.
    final fit = size.shortestSide / px;
    canvas.save();
    canvas.scale(fit, fit);

    final g = kind == 'png' ? 'jpg' : kind;
    final r = radius ?? _radii[px.round()] ?? (px * 0.22).roundToDouble();
    final tile = RRect.fromRectAndRadius(
        Rect.fromLTWH(0, 0, px, px), Radius.circular(r));
    canvas.drawRRect(
      tile,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [hues.top, hues.base, hues.base],
          stops: const [0, 0.7, 1],
        ).createShader(tile.outerRect),
    );
    // A faint 1.6px highlight along the top edge.
    final hi = (1.6 / px).clamp(0.0, 1.0);
    final white = hues.top.withValues(red: 1, green: 1, blue: 1);
    canvas.drawRRect(
      tile,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            white.withValues(alpha: 0.24),
            white.withValues(alpha: 0),
            white.withValues(alpha: 0),
          ],
          stops: [0, hi, 1],
        ).createShader(tile.outerRect),
    );

    final mode = px <= 16
        ? 'M'
        : px < 32
            ? 'S'
            : 'L';
    if (mode == 'L') {
      final box = px * 0.72;
      final s = box / 24;
      final o = (px - box) / 2;
      final spec = _gb[g]!;
      // The pressed-in edge: the glyph in white at 20%, 1px higher.
      canvas.save();
      canvas.translate(o, o - 1);
      canvas.scale(s, s);
      _drawGlyph(canvas, spec, white, opacity: 0.2);
      canvas.restore();
      canvas.save();
      canvas.translate(o, o);
      canvas.scale(s, s);
      _drawGlyph(canvas, spec, hues.glyph);
      canvas.restore();
    } else {
      final grid = mode == 'M' ? 8.0 : 12.0;
      final off = (px - grid) / 2;
      final spec = _gbs[g]?[mode] ?? _g[g]![mode]!;
      canvas.save();
      canvas.translate(off, off);
      _drawGlyph(canvas, spec, hues.glyphSmall);
      canvas.restore();
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(_FileIconPainter old) =>
      old.kind != kind || old.hues != hues || old.radius != radius;
}

/// Draws one glyph spec in [color] on its own layer, so cuts only remove
/// what this glyph drew.
void _drawGlyph(Canvas canvas, String spec, Color color, {double opacity = 1}) {
  canvas.saveLayer(
    const Rect.fromLTWH(-10, -10, 44, 44),
    Paint()..color = Color.fromRGBO(0, 0, 0, opacity),
  );
  for (final part in spec.split('|')) {
    final colon = part.indexOf(':');
    final kd = part.substring(0, colon);
    final rest = part.substring(colon + 1);
    final sp = rest.indexOf(' ');
    final el = rest.substring(0, sp);
    final args = rest.substring(sp + 1);
    final w = double.tryParse(kd.substring(1)) ?? 0;

    var halo = 0.0;
    Path shape;
    if (el == 'rect') {
      final a = args.split(' ').map(double.parse).toList();
      halo = a.length > 5 ? a[5] : 0;
      shape = Path()
        ..addRRect(RRect.fromRectAndRadius(
          Rect.fromLTWH(a[0], a[1], a[2], a[3]),
          Radius.circular(a[4]),
        ));
    } else if (el == 'circle') {
      final a = args.split(' ').map(double.parse).toList();
      shape = Path()
        ..addOval(Rect.fromCircle(center: Offset(a[0], a[1]), radius: a[2]));
    } else {
      shape = _parseSvgPath(args);
    }

    final k = kd[0];
    if (k == 'c' || k == 'l' || kd == 'k') {
      final cut = Paint()
        ..blendMode = BlendMode.dstOut
        ..color = const Color(0xFF000000);
      if (k == 'l') {
        canvas.drawPath(
          shape,
          Paint()
            ..blendMode = BlendMode.dstOut
            ..color = const Color(0xFF000000)
            ..style = PaintingStyle.stroke
            ..strokeWidth = w
            ..strokeCap = StrokeCap.round
            ..strokeJoin = StrokeJoin.round,
        );
      } else {
        canvas.drawPath(shape, cut);
        final hw = kd == 'k' ? halo : w;
        if (hw > 0) {
          canvas.drawPath(
            shape,
            Paint()
              ..blendMode = BlendMode.dstOut
              ..color = const Color(0xFF000000)
              ..style = PaintingStyle.stroke
              ..strokeWidth = hw
              ..strokeJoin = StrokeJoin.round,
          );
        }
      }
    } else if (k == 'g') {
      canvas.drawPath(shape, Paint()..color = color);
    } else if (k == 'r') {
      canvas.drawPath(shape, Paint()..color = color);
      canvas.drawPath(
        shape,
        Paint()
          ..color = color
          ..style = PaintingStyle.stroke
          ..strokeWidth = w
          ..strokeJoin = StrokeJoin.round,
      );
    } else if (k == 's') {
      canvas.drawPath(
        shape,
        Paint()
          ..color = color
          ..style = PaintingStyle.stroke
          ..strokeWidth = w
          ..strokeJoin = StrokeJoin.round
          ..strokeCap = StrokeCap.round,
      );
    }
  }
  canvas.restore();
}

/// A small SVG path-data reader: M L H V C S A Z, absolute and relative.
Path _parseSvgPath(String d) {
  final tokens = RegExp(r'[MmLlHhVvCcSsAaZz]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?')
      .allMatches(d)
      .map((m) => m.group(0)!)
      .toList();
  final path = Path();
  var i = 0;
  var cmd = '';
  var x = 0.0, y = 0.0, sx = 0.0, sy = 0.0;
  double? lcx, lcy; // last cubic control point, for S
  bool isCmd(String t) => RegExp(r'^[A-Za-z]$').hasMatch(t);
  double n() => double.parse(tokens[i++]);

  while (i < tokens.length) {
    if (isCmd(tokens[i])) {
      cmd = tokens[i++];
    } else if (cmd == 'M') {
      cmd = 'L';
    } else if (cmd == 'm') {
      cmd = 'l';
    }
    final rel = cmd == cmd.toLowerCase();
    final ox = rel ? x : 0.0;
    final oy = rel ? y : 0.0;
    switch (cmd.toUpperCase()) {
      case 'M':
        x = ox + n();
        y = oy + n();
        sx = x;
        sy = y;
        path.moveTo(x, y);
        lcx = null;
      case 'L':
        x = ox + n();
        y = oy + n();
        path.lineTo(x, y);
        lcx = null;
      case 'H':
        x = ox + n();
        path.lineTo(x, y);
        lcx = null;
      case 'V':
        y = oy + n();
        path.lineTo(x, y);
        lcx = null;
      case 'C':
        final x1 = ox + n(), y1 = oy + n();
        final x2 = ox + n(), y2 = oy + n();
        x = ox + n();
        y = oy + n();
        path.cubicTo(x1, y1, x2, y2, x, y);
        lcx = x2;
        lcy = y2;
      case 'S':
        final x1 = lcx == null ? x : 2 * x - lcx;
        final y1 = lcx == null ? y : 2 * y - lcy!;
        final x2 = ox + n(), y2 = oy + n();
        x = ox + n();
        y = oy + n();
        path.cubicTo(x1, y1, x2, y2, x, y);
        lcx = x2;
        lcy = y2;
      case 'A':
        final rx = n(), ry = n(), rot = n();
        final large = n() != 0;
        final sweep = n() != 0;
        x = ox + n();
        y = oy + n();
        path.arcToPoint(
          Offset(x, y),
          radius: Radius.elliptical(rx, ry),
          rotation: rot,
          largeArc: large,
          clockwise: sweep,
        );
        lcx = null;
      case 'Z':
        path.close();
        x = sx;
        y = sy;
        lcx = null;
      default:
        i++;
    }
  }
  return path;
}
