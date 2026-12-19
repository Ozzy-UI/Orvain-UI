/**
 * The approved file icons (direction A, Tone): a same-hue tile with a top
 * highlight and a big glyph (no outline), drawn as inline SVG markup. Internal
 * block art for the list blocks' attachment tiles; the tile and glyph colours
 * come from CSS custom properties (--fi-top, --fi-base, --fi-gl, --fi-gs,
 * --fi-hi) set by the wrapper, see ListParts/FileTile.
 */

// Glyph tables: per type, the 24-unit glyph (GB), the 12-unit (G.S, GBS.S)
// and 8-unit (G.M, GBS.M) glyphs, as `kind:shape args|…` specs.
const G: Record<string, Record<string, string>> = {
  pdf: {
    L: 'g:rect 8.5 3 12 15 3|k:rect 3.5 6 12 15 3 1|g:rect 3.5 6 12 15 3',
    S: 'g:rect 4 1 7 8 1.5|k:rect 0 2 9 10 2.5|g:rect 1 3 7 8 1.5',
    M: 'g:rect 3 0 5 6 1|k:rect -1 1 7 8 1.5|g:rect 0 2 5 6 1' },
  doc: {
    L: 'g:rect 4 4 16 5.4 2.7|g:rect 4 9.3 16 5.4 2.7|g:rect 4 14.6 10 5.4 2.7|z:M6 9.3H18M6 14.6H14',
    S: 'g:rect 1 2 10 2 1|g:rect 1 5 10 2 1|g:rect 1 8 6 2 1',
    M: 'g:rect 0 1 8 2 1|g:rect 0 5 5 2 1' },
  txt: {
    L: 'g:rect 4 4 16 6 3|g:rect 9 4 6 16 3|z:M9.9 10H14.1',
    S: 'g:rect 1 1 10 3 1.5|g:rect 4 1 4 10 1.5',
    M: 'g:rect 0 0 8 2 1|g:rect 3 0 2 8 1' },
  xls: {
    L: 'g:rect 4 4 16 16 4|z:M9.5 4V20M4 9.5H20M4 14.75H20',
    S: 'g:rect 1 1 10 10 2|k:rect 4 1 1 10 0|k:rect 1 4 10 1 0|k:rect 1 7 10 1 0',
    M: 'g:rect 0 0 8 8 1.5|k:rect 3 0 1 8 0|k:rect 0 3 8 1 0' },
  csv: {
    L: 'g:rect 4 4 6.5 5 2.5|g:rect 10.5 4 9.5 5 2.5|g:rect 4 9.5 6.5 5 2.5|g:rect 10.5 9.5 9.5 5 2.5|g:rect 4 15 6.5 5 2.5|g:rect 10.5 15 9.5 5 2.5|z:M10.5 4.6V8.4M10.5 10.1V13.9M10.5 15.6V19.4',
    S: 'g:rect 1 2 3 2 1|g:rect 5 2 6 2 1|g:rect 1 5 3 2 1|g:rect 5 5 6 2 1|g:rect 1 8 3 2 1|g:rect 5 8 6 2 1',
    M: 'g:rect 0 0 2 2 1|g:rect 3 0 5 2 1|g:rect 0 3 2 2 1|g:rect 3 3 5 2 1|g:rect 0 6 2 2 1|g:rect 3 6 5 2 1' },
  ppt: {
    L: 'g:path M11.3 12.7V5.2A7.5 7.5 0 1 0 18.8 12.7Z|g:path M12.7 11.3V3.8A7.5 7.5 0 0 1 20.2 11.3Z',
    S: 'g:path M5 7V2A5 5 0 1 0 10 7Z|g:path M6 6V1A5 5 0 0 1 11 6Z',
    M: 'g:path M3.5 4.5V1A3.5 3.5 0 1 0 7 4.5Z|g:path M4.5 3.5V0A3.5 3.5 0 0 1 8 3.5Z' },
  jpg: {
    L: 'r2:path M3.5 19 L9.5 9.5 L14 16 L16 13.2 L20.5 19Z|g:circle 16.5 7 2.75',
    S: 'g:path M1 10.5 L4.5 5 L7.5 9 L8.5 7.5 L11 10.5Z|g:circle 9 3 1.6',
    M: 'g:path M0 7.5 L3 3 L5 6 L6 4.8 L8 7.5Z|g:circle 6.5 1.5 1.3' },
  gif: {
    L: 'g:rect 3 6 18 12 3.5|z:M9 6V18M15 6V18',
    S: 'g:rect 1 2 10 8 2|k:rect 4 2 1 8 0|k:rect 7 2 1 8 0',
    M: 'g:rect 0 1 8 6 1.5|k:rect 2 1 1 6 0|k:rect 5 1 1 6 0' },
  svg: {
    L: 'g:circle 9 9 5.5|k:rect 10 10 10 10 2.5 1|g:rect 10 10 10 10 2.5',
    S: 'g:circle 4.5 4.5 3.5|k:rect 4 4 8 8 2.5|g:rect 5 5 6 6 1.5',
    M: 'g:circle 2.75 2.75 2.75|k:rect 2 2 7 7 2|g:rect 3 3 5 5 1' },
  ai: {
    L: 'r2:path M12 4 L18 11.5 L14.3 20 H9.7 L6 11.5Z|k:circle 12 12.5 1.9|z:M12 3V10.6',
    S: 'g:path M6 1 L10.5 6 L8 11 H4 L1.5 6Z|k:circle 6 6.5 1.3',
    M: 'g:path M4 0 L7.5 3.5 L5.5 8 H2.5 L0.5 3.5Z|k:circle 4 4.2 1' },
  psd: {
    L: 'r2:path M12 9.5 L20 14 L12 18.5 L4 14Z|k:path M12 3 L21.8 9 L12 15 L2.2 9Z|r2:path M12 4.5 L20 9 L12 13.5 L4 9Z',
    S: 'g:path M6 5 L11 8 L6 11 L1 8Z|k:path M6 0 L12.6 4 L6 8 L-0.6 4Z|g:path M6 1 L11 4 L6 7 L1 4Z',
    M: 'g:path M4 3.5 L8 5.5 L4 7.5 L0 5.5Z|k:path M4 -0.5 L9.4 2.5 L4 5.5 L-1.4 2.5Z|g:path M4 0.5 L8 2.5 L4 4.5 L0 2.5Z' },
  fig: {
    L: 'g:path M12 3H9a3 3 0 0 0 0 6h3Z|g:path M12 3h3a3 3 0 0 1 0 6h-3Z|g:path M12 9H9a3 3 0 0 0 0 6h3Z|g:circle 15 12 3|g:path M12 15H9a3 3 0 1 0 3 3Z|z:M12 3V15M6.5 9H17.5M6.5 15H12',
    S: 'g:path M6 1.5H4.5a1.5 1.5 0 0 0 0 3H6Z|g:path M6 1.5h1.5a1.5 1.5 0 0 1 0 3H6Z|g:path M6 4.5H4.5a1.5 1.5 0 0 0 0 3H6Z|g:circle 7.5 6 1.5|g:path M6 7.5H4.5a1.5 1.5 0 1 0 1.5 1.5Z',
    M: 'g:path M4 .5H3a1 1 0 0 0 0 2h1Z|g:path M4 .5h1a1 1 0 0 1 0 2H4Z|g:path M4 2.5H3a1 1 0 0 0 0 2h1Z|g:circle 5 3.5 1|g:path M4 4.5H3a1 1 0 1 0 1 1Z' },
  mp3: {
    L: 'g:circle 7 17.5 3.25|g:circle 16.5 15.5 3.25|g:rect 7.75 6.2 2.5 11.3 0|g:rect 17.25 4.2 2.5 11.3 0|g:path M7.75 6.2 L19.75 3.6 V7.4 L7.75 10Z',
    S: 'g:circle 3 9 2|g:circle 9 8 2|g:rect 4 2.5 1 6.5 0|g:rect 10 1.5 1 6.5 0|g:path M4 2.5 L11 1.5 V3.5 L4 4.5Z',
    M: 'g:circle 1.75 6.25 1.75|g:circle 6.25 5.5 1.75|g:rect 2.5 1.5 1 4.75 0|g:rect 7 .75 1 4.75 0|g:path M2.5 1.5 L8 .5 V2 L2.5 3Z' },
  wav: {
    L: 'g:rect 3.7 9 2.6 6 1.3|g:rect 7.2 6 2.6 12 1.3|g:rect 10.7 4 2.6 16 1.3|g:rect 14.2 7 2.6 10 1.3|g:rect 17.7 9 2.6 6 1.3',
    S: 'g:rect 1 3 2 6 1|g:rect 5 1 2 10 1|g:rect 9 3 2 6 1',
    M: 'g:rect 0 2 2 4 1|g:rect 3 0 2 8 1|g:rect 6 2 2 4 1' },
  avi: {
    L: 'g:rect 3 6.5 12 11 3|r2:path M17 12 L20.5 9.2 V14.8Z',
    S: 'g:rect 1 3 7 6 1.5|g:path M8.5 6 L11 4 V8Z',
    M: 'g:rect 0 1.5 5 5 1|g:path M5.5 4 L8 2 V6Z' },
  mkv: {
    L: 'r3:path M8.5 6 L18 12 L8.5 18Z',
    S: 'g:path M3 1.5 L10.5 6 L3 10.5Z',
    M: 'g:path M1.5 .5 L7.5 4 L1.5 7.5Z' },
  zip: {
    L: 'g:rect 3 4 18 5 2|g:rect 4.5 9 15 11 2.5|z:M5 9H19|k:rect 9.5 12 5 2 1',
    S: 'g:rect 1 1 10 3 1|g:rect 2 5 8 6 1.5|k:rect 4 6 4 1 0',
    M: 'g:rect 0 0 8 2 1|g:rect 1 3 6 5 1|k:rect 3 4 2 1 0' },
  file: {
    L: 'g:rect 5 3 14 18 3.5|z:M14 3V8.5H19',
    S: 'g:rect 2 1 8 10 2',
    M: 'g:rect 1 0 6 8 1.5' },
  code: {
    L: 's3:path M9 6.5L3.5 12L9 17.5|s3:path M15 6.5L20.5 12L15 17.5',
    S: 's1.6:path M4 3L1.5 6L4 9|s1.6:path M8 3L10.5 6L8 9',
    M: 's1.3:path M2.6 1.5L.6 4L2.6 6.5|s1.3:path M5.4 1.5L7.4 4L5.4 6.5' },
  link: {
    L: 's2.6:rect 2.5 8 11.5 8 4|s2.6:rect 10 8 11.5 8 4',
    S: 's1.4:rect 1 3.75 6 4.5 2.25|s1.4:rect 5 3.75 6 4.5 2.25',
    M: 's1.1:rect .55 2.4 4.2 3.2 1.6|s1.1:rect 3.25 2.4 4.2 3.2 1.6' },
  folder: {
    L: 'g:path M3 7a2 2 0 0 1 2-2h4.6l2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z|z:M3 10H21',
    S: 'g:path M1 3a1 1 0 0 1 1-1h3l1 1.5h4a1 1 0 0 1 1 1V10a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1Z',
    M: 'g:path M0 1.5a1 1 0 0 1 1-1h2l1 1h3a1 1 0 0 1 1 1V6.5a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1Z' },
};
const GB: Record<string, string> = {
  pdf: 'g:path M7.5 3H14l5.5 5.5v10A2.5 2.5 0 0 1 17 21H7.5A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3Z|l1.3:path M14 3.3V6.5a2 2 0 0 0 2 2h3.2|l1.7:path M8.6 13.2H15.4|l1.7:path M8.6 16.8H12.4',
  file: 'g:path M7.5 3H14l5.5 5.5v10A2.5 2.5 0 0 1 17 21H7.5A2.5 2.5 0 0 1 5 18.5v-13A2.5 2.5 0 0 1 7.5 3Z|l1.3:path M14 3.3V6.5a2 2 0 0 0 2 2h3.2',
  doc: 'g:rect 4 4 16 4.5 2.25|g:rect 4 9.75 16 4.5 2.25|g:rect 4 15.5 10 4.5 2.25',
  txt: 'g:path M6.5 4h11a2.5 2.5 0 0 1 0 5h-3v8.5a2.5 2.5 0 0 1-5 0V9h-3a2.5 2.5 0 0 1 0-5Z',
  xls: 'g:rect 3.5 3.5 17 17 3.5|l1.3:path M9.6 2.5V21.5|l1.3:path M2.5 9.4H21.5|l1.3:path M2.5 14.9H21.5',
  csv: 'g:rect 3.5 4 6 4.5 2.25|g:rect 11 4 9.5 4.5 2.25|g:rect 3.5 9.75 6 4.5 2.25|g:rect 11 9.75 9.5 4.5 2.25|g:rect 3.5 15.5 6 4.5 2.25|g:rect 11 15.5 9.5 4.5 2.25',
  ppt: 'g:path M11.2 12.8V4.8A8 8 0 1 0 19.2 12.8Z|g:path M12.8 11.2V3.2A8 8 0 0 1 20.8 11.2Z',
  jpg: 'g:rect 3.5 4.5 17 15 3.5|c:rect 5.75 6.75 12.5 10.5 1.5|g:path M5.75 17.25L9.4 12.3a.9 .9 0 0 1 1.45 0L13.3 15.6l1.5-1.7a.9 .9 0 0 1 1.4 0l2.05 3.35Z|g:circle 15 9.7 1.6',
  gif: 'g:rect 3 4.5 18 15 3.5|c:rect 5.25 6.75 13.5 10.5 1.5|r1.6:path M10.4 9.3L14.6 12L10.4 14.7Z',
  svg: 's2.6:path M4.5 19.5C6 12 8.6 8 12 8S18 12 19.5 19.5|s1.4:path M4.5 8H19.5|g:circle 4.5 8 1.9|g:circle 19.5 8 1.9|c1.4:rect 9 5 6 6 1.6|g:rect 9 5 6 6 1.6|c:rect 10.9 6.9 2.2 2.2 .6',
  ai: 'r2:path M12 3.8L18.3 11.2L14.5 20H9.5L5.7 11.2Z|c:circle 12 12.4 2|l1.3:path M12 2.5V10.4',
  psd: 'r2:path M12 10L20 14.5L12 19L4 14.5Z|c3.6:path M12 4.5L20 9L12 13.5L4 9Z|r2:path M12 4.5L20 9L12 13.5L4 9Z',
  fig: 'g:path M12 3H9a3 3 0 0 0 0 6h3Z|g:path M12 3h3a3 3 0 0 1 0 6h-3Z|g:path M12 9H9a3 3 0 0 0 0 6h3Z|g:circle 15 12 3|g:path M12 15H9a3 3 0 1 0 3 3Z|l1:path M12 3V15|l1:path M6 9H18|l1:path M6 15H12',
  mp3: 'g:circle 7.2 17.3 3.4|g:circle 16.8 15.3 3.4|g:rect 8.1 6.4 2.5 11 .6|g:rect 17.7 4.4 2.5 11 .6|r1:path M8.6 6.4L19.7 4V7.6L8.6 10Z',
  wav: 'g:rect 3 9 2.8 6 1.4|g:rect 6.8 6 2.8 12 1.4|g:rect 10.6 3.5 2.8 17 1.4|g:rect 14.4 6.5 2.8 11 1.4|g:rect 18.2 9 2.8 6 1.4',
  avi: 'g:rect 3 6.5 12.5 11 3|r2:path M17.6 12L20.6 9.6V14.4Z',
  mkv: 'g:rect 3 4.5 18 15 3|c:rect 4.6 6.4 1.9 1.9 .5|c:rect 4.6 11.05 1.9 1.9 .5|c:rect 4.6 15.7 1.9 1.9 .5|c:rect 17.5 6.4 1.9 1.9 .5|c:rect 17.5 11.05 1.9 1.9 .5|c:rect 17.5 15.7 1.9 1.9 .5|l1:path M8.2 4.5V19.5|l1:path M15.8 4.5V19.5|c1.4:path M10.4 9.3L14.5 12L10.4 14.7Z',
  zip: 'g:rect 4 3.5 16 17 3.5|c:rect 9.8 3 2.2 2.1 0|c:rect 12 5.1 2.2 2 0|c:rect 9.8 7.1 2.2 2 0|c:rect 12 9.1 2.2 2 0|c:rect 9.3 11.8 5.4 6.6 1.6|g:rect 10.8 13.3 2.4 2.6 .7',
  code: 's2.8:path M8.3 7L3.8 12L8.3 17|s2.8:path M15.7 7L20.2 12L15.7 17|s2.4:path M13.4 5.5L10.6 18.5',
  link: 's2.8:rect 2.8 7.8 11.4 8.4 4.2|s2.8:rect 9.8 7.8 11.4 8.4 4.2',
  folder: 'g:path M3 7.5A2.5 2.5 0 0 1 5.5 5h4.2l2.2 2.3h6.6A2.5 2.5 0 0 1 21 9.8V18a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18Z|l1.2:path M2 10.6H22',
};
const GBS: Record<string, Record<string, string>> = {
  pdf: { S: 'g:path M3 1h4.5L10 3.5V10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Z|c:rect 4 6 4 1 0|c:rect 4 8 3 1 0',
         M: 'g:path M2 0h3l2 2v5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1Z|c:rect 2 4 3 1 0' },
  file: { S: 'g:path M3 1h4.5L10 3.5V10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Z', M: 'g:path M2 0h3l2 2v5a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V1a1 1 0 0 1 1-1Z' },
  gif: { S: 'g:rect 1 2 10 8 2|c:rect 2 3 8 6 1|g:path M5 4L8 6L5 8Z', M: 'g:rect 0 1 8 6 1.5|c:rect 1 2 6 4 .5|g:path M3 3L5 4L3 5Z' },
  mkv: { S: 'g:rect 1 2 10 8 1.5|c:rect 2 3 1 1 0|c:rect 2 5.5 1 1 0|c:rect 2 8 1 1 0|c:rect 9 3 1 1 0|c:rect 9 5.5 1 1 0|c:rect 9 8 1 1 0|c:path M5 4L7.5 6L5 8Z', M: 'g:rect 0 1 8 6 1|c:rect 1 2 1 1 0|c:rect 1 5 1 1 0|c:rect 6 2 1 1 0|c:rect 6 5 1 1 0|c:path M3.2 2.6L5.2 4L3.2 5.4Z' },
  zip: { S: 'g:rect 2 1 8 10 2|c:rect 5 1 1 1 0|c:rect 6 2 1 1 0|c:rect 5 3 1 1 0|c:rect 6 4 1 1 0|c:rect 4 6 4 4 1|g:rect 5 7 2 2 0',
         M: 'g:rect 1 0 6 8 1.5|c:rect 3 0 1 1 0|c:rect 4 1 1 1 0|c:rect 3 2 1 1 0|c:rect 3 4 2 3 .5' },
};
const FAM: Record<string, string> = { pdf: 'pdf', doc: 'doc', txt: 'doc', xls: 'sheet', csv: 'sheet', ppt: 'slides', jpg: 'image', png: 'image', gif: 'image', svg: 'image',
    ai: 'design', psd: 'design', fig: 'design', mp3: 'audio', wav: 'audio', avi: 'video', mkv: 'video', zip: 'archive', file: 'archive',
    code: 'code', link: 'slate', folder: 'slate' };
const ALIAS: Record<string, string> = { docx: 'doc', rtf: 'doc', odt: 'doc', pages: 'doc', md: 'txt', xlsx: 'xls', numbers: 'xls', tsv: 'csv', pptx: 'ppt', key: 'ppt',
    jpeg: 'jpg', webp: 'png', heic: 'png', bmp: 'png', tiff: 'png', m4a: 'mp3', aac: 'mp3', ogg: 'wav', flac: 'wav', aiff: 'wav',
    mp4: 'avi', mov: 'avi', webm: 'mkv', rar: 'zip', '7z': 'zip', gz: 'zip', tar: 'zip', sketch: 'fig', eps: 'ai', url: 'link',
    srt: 'txt', vtt: 'txt', sql: 'code', parquet: 'csv', js: 'code', ts: 'code', tsx: 'code', jsx: 'code', json: 'code', html: 'code', css: 'code', py: 'code', go: 'code', rs: 'code', sh: 'code', vue: 'code' };
const RADIUS: Record<number, number> = { 16: 4, 20: 5, 24: 6, 32: 7, 40: 9, 56: 12, 80: 16 };

export type FileIconFamily =
  | 'pdf' | 'doc' | 'sheet' | 'slides' | 'image' | 'audio' | 'video' | 'archive' | 'design' | 'slate' | 'code';

const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

/** The glyph a file type or name draws ("report.xlsx" is xls; unknown is file). */
function fileIconKind(type: string): string {
  let k = String(type || '').toLowerCase().trim();
  if (k.includes('.')) k = k.slice(k.lastIndexOf('.') + 1);
  // Own keys only: a type like "constructor" or "__proto__" must not reach the prototype.
  if (own(FAM, k)) return k;
  return own(ALIAS, k) ? (ALIAS[k] as string) : 'file';
}

/** The colour family of a file type (drives the tile hue). */
export function fileIconFamily(type: string): FileIconFamily {
  return FAM[fileIconKind(type)] as FileIconFamily;
}

function glyph(spec: string, fill: string, ns: string): string {
  let body = '';
  let n = 0;
  for (const p of spec.split('|')) {
    const i = p.indexOf(':');
    const kd = p.slice(0, i);
    const rest = p.slice(i + 1);
    const sp = rest.indexOf(' ');
    const el = rest.slice(0, sp);
    const a = rest.slice(sp + 1).split(' ');
    let halo = 0;
    let attr: string;
    if (el === 'rect') {
      halo = +(a[5] || 0);
      attr = `x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" rx="${a[4]}"`;
    } else if (el === 'circle') attr = `cx="${a[0]}" cy="${a[1]}" r="${a[2]}"`;
    else attr = `d="${a.join(' ')}"`;
    const w = parseFloat(kd.slice(1)) || 0;
    if (kd[0] === 'c' || kd[0] === 'l' || kd === 'k') {
      const hw = kd === 'k' ? halo : w;
      const cut =
        kd[0] === 'l'
          ? `<${el} ${attr} fill="none" stroke="#000" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
          : `<${el} ${attr} fill="#000"${hw ? ` stroke="#000" stroke-width="${hw}" stroke-linejoin="round"` : ''}/>`;
      const id = `${ns}m${++n}`;
      body = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="44" height="44"><rect x="-10" y="-10" width="44" height="44" fill="#fff"/>${cut}</mask><g mask="url(#${id})">${body}</g>`;
    } else if (kd === 'g') body += `<${el} ${attr} style="fill:${fill}"/>`;
    else if (kd[0] === 'r') body += `<${el} ${attr} style="fill:${fill};stroke:${fill}" stroke-width="${w}" stroke-linejoin="round"/>`;
    else if (kd[0] === 's') body += `<${el} ${attr} fill="none" style="stroke:${fill}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  return body;
}

/**
 * The inline SVG of a file icon: `type` is a glyph name or a file name,
 * `size` the tile in px, `radius` overrides the tile radius, `idPrefix` makes
 * its gradient and mask ids unique on the page (pass a stable id so server
 * and client markup match), `familyClass` puts `fi fi-<family>` on the svg so a
 * stylesheet can set the `--fi-*` colours per family. Decorative: aria-hidden.
 */
export function fileIconMarkup(
  type: string,
  size = 40,
  opts: { radius?: number; idPrefix?: string; familyClass?: boolean } = {},
): string {
  const k = fileIconKind(type);
  const g = k === 'png' ? 'jpg' : k;
  const px = Math.max(12, Math.round(+size || 40));
  const mode = px <= 16 ? 'M' : px < 32 ? 'S' : 'L';
  const ns = `fi${opts.idPrefix ?? 'x'}`;
  const r = opts.radius ?? RADIUS[px] ?? Math.round(px * 0.22);
  let inner: string;
  if (mode === 'L') {
    const box = px * 0.72;
    const s = (box / 24).toFixed(4);
    const o = ((px - box) / 2).toFixed(2);
    const oe = ((px - box) / 2 - 1).toFixed(2);
    inner =
      `<g transform="translate(${o} ${oe}) scale(${s})" class="fi-edge" style="opacity:.2">${glyph(GB[g] as string, '#fff', ns + 'e')}</g>` +
      `<g transform="translate(${o} ${o}) scale(${s})">${glyph(GB[g] as string, 'var(--fi-gl)', ns + 'f')}</g>`;
  } else {
    const grid = mode === 'M' ? 8 : 12;
    const off = (px - grid) / 2;
    const spec = GBS[g]?.[mode] ?? (G[g] as Record<string, string>)[mode];
    inner = `<g transform="translate(${off} ${off})">${glyph(spec as string, 'var(--fi-gs)', ns)}</g>`;
  }
  return (
    `<svg${opts.familyClass ? ` class="fi fi-${FAM[k]}"` : ''} data-type="${k}" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" style="display:block">` +
    `<defs><linearGradient id="${ns}g" x1="0" y1="0" x2="0" y2="${px}" gradientUnits="userSpaceOnUse"><stop offset="0" style="stop-color:var(--fi-top)"/><stop offset=".7" style="stop-color:var(--fi-base)"/></linearGradient>` +
    `<linearGradient id="${ns}h" x1="0" y1="0" x2="0" y2="${px}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" style="stop-opacity:var(--fi-hi)"/><stop offset="${(1.6 / px).toFixed(4)}" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
    `<rect width="${px}" height="${px}" rx="${r}" fill="url(#${ns}g)"/><rect width="${px}" height="${px}" rx="${r}" fill="url(#${ns}h)"/>` +
    inner +
    `</svg>`
  );
}
