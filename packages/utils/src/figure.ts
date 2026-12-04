/**
 * Splits a formatted figure into its whole part, its decimal fraction and any
 * trailing text, so the fraction can be set smaller or dimmer ("12,480" +
 * ".32"). The fraction is the last `.` or `,` followed by one or two digits,
 * which tells a decimal apart from a thousands separator ("12,480" has no
 * fraction). Returns `null` when the figure has no fraction.
 *
 * @example splitFigureFraction('$12,480.32') // { whole: '$12,480', fraction: '.32', suffix: '' }
 * @example splitFigureFraction('4,5 %')      // { whole: '4', fraction: ',5', suffix: ' %' }
 */
export function splitFigureFraction(
  value: string,
): { whole: string; fraction: string; suffix: string } | null {
  const match = /^(.*\d)([.,]\d{1,2})(\D*)$/.exec(value);
  if (!match) return null;
  return { whole: match[1]!, fraction: match[2]!, suffix: match[3]! };
}

/**
 * The text of a count badge: the number itself, or `"<max>+"` above `max`.
 * Returns `null` for 0, negative or non-finite counts, which show no badge.
 *
 * @example formatCount(3)       // '3'
 * @example formatCount(120)     // '99+'
 * @example formatCount(12, 9)   // '9+'
 */
export function formatCount(count: number | undefined, max = 99): string | null {
  if (count === undefined || !Number.isFinite(count)) return null;
  const whole = Math.floor(count);
  if (whole <= 0) return null;
  return whole > max ? `${max}+` : `${whole}`;
}

/** A figure taken apart for a table cell: its sign, then the parts that can sit back (currency sign, decimals, unit). */
export interface FigureParts {
  /** `'+'`, `'−'` (U+2212) or `''`. A positive figure only carries `'+'` when `signed` is set or the text had one. */
  sign: '+' | '−' | '';
  /** `-1`, `0` or `1`: the sign of the figure's value (all zeros, or no digits, is `0`). */
  direction: -1 | 0 | 1;
  /** Text before the digits: a currency sign such as "$". */
  prefix: string;
  /** The digits up to the decimal separator, with their grouping ("12,480"). */
  whole: string;
  /** The decimal separator and up to two decimals (".32"); `''` when there are none. */
  fraction: string;
  /** Text after the digits: "%", " €", " mmol/L". */
  suffix: string;
}

export interface FigureOptions {
  /** ISO 4217 code ("USD"): a number is then written as an amount of money. */
  currency?: string | undefined;
  /** BCP 47 locale for a number (default `en-US`, so server and browser agree). */
  locale?: string | undefined;
  /** Fixed number of decimals for a number (default 2 for a currency, otherwise up to 3). */
  decimals?: number | undefined;
  /** Show `+` before a positive figure. A negative figure always shows `−`. */
  signed?: boolean | undefined;
}

const SIGN_CHARS = /^[+\-−–]/u;
// Lazy "whole" so the decimals split off the end: "1,284.00" is "1,284" and ".00".
const FIGURE = /^(\P{Nd}*?)(\p{Nd}(?:.*?\p{Nd})??)([.,\u066b]\p{Nd}{1,2})?(\P{Nd}*)$/u;

/**
 * Takes a figure apart: a number is written with `Intl.NumberFormat`, a string
 * is read as written ("$1,284.00", "-4.2%", "5.8 mmol/L"). A string with no
 * digits comes back whole in `prefix`.
 *
 * @example figureParts(-1284.5, { currency: 'USD' }) // sign '−', prefix '$', whole '1,284', fraction '.50'
 * @example figureParts('+4.2%')                      // sign '+', whole '4', fraction '.2', suffix '%'
 */
export function figureParts(value: number | string, options: FigureOptions = {}): FigureParts {
  let negative = false;
  let plus = false;
  let text: string;
  let zero: boolean;
  if (typeof value === 'number') {
    const finite = Number.isFinite(value);
    negative = finite && value < 0;
    zero = finite && value === 0;
    const { currency, decimals } = options;
    text = finite
      ? new Intl.NumberFormat(options.locale ?? 'en-US', {
          ...(currency ? { style: 'currency', currency } : {}),
          ...(decimals !== undefined ? { minimumFractionDigits: decimals, maximumFractionDigits: decimals } : {}),
          ...(decimals === undefined && !currency ? { maximumFractionDigits: 3 } : {}),
        }).format(Math.abs(value))
      : String(value);
  } else {
    text = value.trim();
    const lead = SIGN_CHARS.exec(text);
    if (lead) {
      negative = lead[0] !== '+';
      plus = !negative;
      text = text.slice(1).trimStart();
    }
    zero = /\p{Nd}/u.test(text) && !/[1-9]/u.test(text);
  }
  const m = FIGURE.exec(text);
  const [prefix, whole, fraction, suffix] = m ? [m[1]!, m[2]!, m[3] ?? '', m[4]!] : [text, '', '', ''];
  const direction = !m || zero ? 0 : negative ? -1 : 1;
  const sign = direction < 0 ? '−' : direction > 0 && (options.signed || plus) ? '+' : '';
  return { sign, direction, prefix, whole, fraction, suffix };
}
