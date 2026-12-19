/**
 * Run figures for the agent blocks: money, time and token counts written for a
 * locale through Intl, so "$0.151" / "2.6s" / "2.6k" in English and the
 * matching digits and units in Arabic or French.
 */

export interface RunFormatOptions {
  /** A BCP 47 tag ("en", "ar", "fr-FR"). Default: the runtime's. */
  locale?: string | undefined;
}

export interface RunMoneyOptions extends RunFormatOptions {
  /** An ISO 4217 code. Default `USD`. */
  currency?: string | undefined;
  /** Decimals. Default: three under one unit ("$0.151"), two above ("$3.67"). */
  digits?: number | undefined;
}

/** `0.151` → `"$0.151"`, `3.672` → `"$3.67"`; the locale picks the symbol's place and the digits. */
export function formatRunMoney(value: number, options: RunMoneyOptions = {}): string {
  const { locale, currency = 'USD', digits } = options;
  const d = digits ?? (Math.abs(value) < 1 ? 3 : 2);
  const parts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  }).formatToParts(value === 0 ? 0 : value); // never "-$0"
  // Some locales spell the symbol with Latin letters ("US$" in Arabic), which right-to-left text turns
  // into "$US"; the plain symbol ("$") reads the same in both directions.
  const plain = narrowSymbol(currency);
  return parts.map((p) => (p.type === 'currency' && /[A-Za-z]/.test(p.value) && !/[A-Za-z]/.test(plain) ? plain : p.value)).join('');
}

function narrowSymbol(currency: string): string {
  return new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;
}

/** A whole number in the locale's digits ("14", "١٤"): every count and percentage in a run block goes through here, so one block never mixes digit sets. */
export function formatRunCount(n: number, options: RunFormatOptions = {}): string {
  return new Intl.NumberFormat(options.locale, { maximumFractionDigits: 0 }).format(n === 0 ? 0 : n);
}

/** `2.64` → `"2.6s"` (English), the locale's short second unit elsewhere. */
export function formatRunTime(seconds: number, options: RunFormatOptions = {}): string {
  return new Intl.NumberFormat(options.locale, {
    style: 'unit',
    unit: 'second',
    unitDisplay: 'narrow',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(seconds);
}

/** `640` → `"640"`, `2600` → `"2.6k"`; a thousand and over is compact in the locale. */
export function formatTokens(n: number, options: RunFormatOptions = {}): string {
  const { locale } = options;
  if (Math.abs(n) < 1000) return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(n);
  const out = new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
  const lang = new Intl.NumberFormat(locale).resolvedOptions().locale;
  return lang.startsWith('en') ? out.replace(/K$/, 'k') : out;
}
