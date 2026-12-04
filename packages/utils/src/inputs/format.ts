import { inpAmtFormat, inpAmtSanitize, inpCardFmt, inpCardSan, inpDigits, inpGroup, inpNeed, type InpCountry, type InpCurrency } from './index';

/**
 * The rewrite hook of the text fields (card number, phone number, amount).
 * A formatter gets the raw text after every edit and returns the text the field
 * shows. `significant` names the characters that carry meaning (the digits), so
 * the caret stays on the same one while separators come and go.
 */
export interface InputFormatSpec {
  format: (raw: string) => string;
  /** Characters that count when the caret is placed again. Default: letters and digits. */
  significant?: RegExp;
}
export type InputFormat = ((raw: string) => string) | InputFormatSpec;

const DEFAULT_SIGNIFICANT = /[\p{L}\p{N}]/u;
const last = new WeakMap<object, string>();

export function resolveInputFormat(f: InputFormat): { format: (raw: string) => string; significant: RegExp } {
  return typeof f === 'function' ? { format: f, significant: DEFAULT_SIGNIFICANT } : { format: f.format, significant: f.significant ?? DEFAULT_SIGNIFICANT };
}

/**
 * Rewrites the text of a live input through `format` and puts the caret back on the
 * character it was on. A deletion that only removed a separator ("4242 |4" and
 * Backspace) takes the digit before it instead of leaving the field stuck.
 * Returns the text now shown. Call it first in the change handler.
 */
export function applyInputFormat(el: HTMLInputElement | HTMLTextAreaElement, input: InputFormat | undefined): string {
  if (!input) return el.value;
  const { format, significant } = resolveInputFormat(input);
  const prev = last.get(el);
  let src = el.value;
  let caret = el.selectionStart ?? src.length;
  if (prev !== undefined && src.length < prev.length && format(src) === prev) {
    let i = caret - 1;
    while (i >= 0 && !significant.test(src[i]!)) i--;
    if (i >= 0) {
      src = src.slice(0, i) + src.slice(i + 1);
      caret = i;
    }
  }
  const before = [...src.slice(0, caret)].filter((c) => significant.test(c)).length;
  const next = format(src);
  if (next !== el.value) el.value = next;
  last.set(el, next);
  if (typeof document !== 'undefined' && document.activeElement === el) {
    let c = 0;
    let p = 0;
    while (p < next.length && c < before) {
      if (significant.test(next[p]!)) c++;
      p++;
    }
    try {
      el.setSelectionRange(p, p);
    } catch {
      /* email and number inputs have no caret to place */
    }
  }
  return next;
}

/** Ready-made formatters: `format={inputFormats.card}`. */
export const inputFormats = {
  /** 4242 4242 4242 4242, grouped for the brand (Amex 4-6-5), at most the brand's length. */
  card: { format: (raw: string) => inpCardFmt(inpCardSan(raw)), significant: /\d/ } satisfies InputFormatSpec,
  /** National digits of a country, grouped by its pattern and cut at the length a number needs. */
  phone: (country: InpCountry): InputFormatSpec => ({
    format: (raw) => inpGroup(inpDigits(raw).slice(0, inpNeed(country)), country.groups),
    significant: /\d/,
  }),
  /** An amount with thousands separators and the currency's decimals. */
  currency: (currency: Pick<InpCurrency, 'digits'>): InputFormatSpec => ({
    format: (raw) => inpAmtFormat(inpAmtSanitize(raw, currency.digits)),
    significant: /[\d.]/,
  }),
};
