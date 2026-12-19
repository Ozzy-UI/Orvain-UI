// @ts-check
// Rounds the geometry of an SVG body for the generated icon and asset modules.
// Figma exports coordinates with up to 5 decimals (and the odd `-7.59e-05`);
// the precision here scales with the viewBox: 2 decimals on the 24 grid
// (≤ 0.005 units, under 1/200 px at 24px), 1 on a 400-unit artboard.
//
// Only the coordinates of shape elements are rounded. Gradients, masks,
// filters and patterns can use bounding-box units (fractions of 1) and are
// left as authored, as are transforms, stroke widths and opacities.
//
// Path data is re-serialised token by token, because minified paths glue
// numbers together (`7.03.08` is 7.03 then .08); a separator is put back
// wherever rounded numbers would run together.
// Relative commands are rounded against the rounded pen position (as svgo
// does), so rounding errors don't add up along a long relative path. Paths
// with an elliptical arc are kept as authored: an arc whose radius is half its
// chord (every svgo-converted circle) moves its centre by √(r·ε) when an
// endpoint moves by ε, so even 0.005 units can visibly shift the curve.

const SHAPE = /<(?:path|circle|ellipse|rect|line|polyline|polygon)\b[^>]*>/g;
const GEOMETRY = /(?<=\s)(d|points|cx|cy|r|rx|ry|x|y|x1|y1|x2|y2|width|height)="([^"]*)"/g;
const NUMBER = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i;
const COMMAND = /[MmZzLlHhVvCcSsQqTtAa]/;
/** Arguments per command, and which of them are x / y coordinates. */
const ARGS = {
  m: 'xy',
  l: 'xy',
  t: 'xy',
  h: 'x',
  v: 'y',
  c: 'xyxyxy',
  s: 'xyxy',
  q: 'xyxy',
  z: '',
};

/**
 * @param {string} body SVG markup inside `<svg>`
 * @param {string} viewBox the `viewBox` the body is drawn in
 * @returns {string}
 */
export function roundSvgBody(body, viewBox) {
  const size = Math.max(
    ...viewBox
      .trim()
      .split(/[\s,]+/)
      .slice(2)
      .map(Number),
  );
  const digits = Math.max(1, Math.round(2 - Math.log10(size / 24)));
  /** @param {number} n */
  const round = (n) => Number(n.toFixed(digits));
  return body.replace(SHAPE, (tag) =>
    tag.replace(GEOMETRY, (whole, attr, value) => {
      const rounded = attr === 'd' ? roundPath(value, round) : roundNumbers(value, round);
      return rounded === null ? whole : `${attr}="${rounded}"`;
    }),
  );
}

/** @param {number} n */
const show = (n) => {
  const out = String(n);
  return out === '-0' ? '0' : out.replace(/^(-?)0\./, '$1.');
};

/** Appends a token, adding a separator only where the two would run together. */
class Writer {
  out = '';
  prev = '';
  /** @param {string} token @param {boolean} [isCommand] */
  push(token, isCommand = false) {
    const glued =
      isCommand ||
      this.prev === '' ||
      COMMAND.test(this.prev) ||
      token.startsWith('-') ||
      (token.startsWith('.') && this.prev.includes('.'));
    this.out += glued ? token : ` ${token}`;
    this.prev = token;
  }
}

/**
 * A plain number list (`points`, `cx`, …). Null for anything else, such as a
 * unit (`100%`), which is then kept as authored.
 *
 * @param {string} value
 * @param {(n: number) => number} round
 * @returns {string | null}
 */
function roundNumbers(value, round) {
  const w = new Writer();
  let rest = value.trim();
  while (rest) {
    const m = rest.match(NUMBER);
    if (!m) return null;
    w.push(show(round(Number(m[0]))));
    rest = rest.slice(m[0].length).replace(/^[\s,]+/, '');
  }
  return w.out;
}

/**
 * @param {string} d
 * @param {(n: number) => number} round
 * @returns {string | null}
 */
function roundPath(d, round) {
  const w = new Writer();
  // Pen position as authored and as written, and the subpath start of each.
  let x = 0,
    y = 0,
    rx = 0,
    ry = 0,
    sx = 0,
    sy = 0,
    srx = 0,
    sry = 0;
  let cmd = '';
  let i = 0;
  const skip = () => {
    while (i < d.length && /[\s,]/.test(d[i])) i++;
  };
  skip();
  while (i < d.length) {
    if (COMMAND.test(d[i])) {
      cmd = d[i++];
      w.push(cmd, true);
      if (cmd === 'Z' || cmd === 'z') {
        [x, y, rx, ry] = [sx, sy, srx, sry];
      }
      skip();
      continue;
    }
    if (!cmd || cmd === 'Z' || cmd === 'z') return null;
    const lower = cmd.toLowerCase();
    if (lower === 'a') return null;
    const relative = cmd === lower;
    const spec = ARGS[/** @type {keyof typeof ARGS} */ (lower)];
    const [bx, by, brx, bry] = [x, y, rx, ry];
    for (const kind of spec) {
      skip();
      const m = d.slice(i).match(NUMBER);
      if (!m) return null;
      i += m[0].length;
      const n = Number(m[0]);
      // A coordinate: relative ones are written against the rounded pen.
      const abs = relative ? (kind === 'x' ? bx : by) + n : n;
      const written = relative ? round(abs - (kind === 'x' ? brx : bry)) : round(abs);
      w.push(show(written));
      const writtenAbs = relative ? (kind === 'x' ? brx : bry) + written : written;
      if (kind === 'x') [x, rx] = [abs, writtenAbs];
      else [y, ry] = [abs, writtenAbs];
    }
    if (lower === 'm') {
      [sx, sy, srx, sry] = [x, y, rx, ry];
      // Further pairs after a moveto are linetos.
      cmd = relative ? 'l' : 'L';
    }
    skip();
  }
  return w.out;
}
