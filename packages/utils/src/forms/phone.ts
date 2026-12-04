/**
 * Phone numbers for the application form: the countries a number can start in, how their digits
 * group, and how many a number needs. Plain data and string maths, no markup.
 */
export interface FormCountry {
  /** Lower-case ISO 3166-1 alpha-2, which is also the flag's name. */
  code: string;
  name: string;
  /** A shorter name for tight places (a phone error). */
  short?: string;
  /** Digits after the plus sign: "351". */
  dial: string;
  /** How the number groups: [3, 3, 3] reads "912 345 678". */
  groups: readonly number[];
  example: string;
  /** Shares its dial code with another country: typing "+1" picks the first one. */
  alt?: boolean;
}

export const FORM_COUNTRIES: readonly FormCountry[] = [
  { code: 'us', name: 'United States', dial: '1', groups: [3, 3, 4], example: '415 555 0134' },
  { code: 'gb', name: 'United Kingdom', short: 'UK', dial: '44', groups: [4, 6], example: '7400 123456' },
  { code: 'ca', name: 'Canada', dial: '1', groups: [3, 3, 4], example: '604 555 0198', alt: true },
  { code: 'fr', name: 'France', dial: '33', groups: [1, 2, 2, 2, 2], example: '6 12 34 56 78' },
  { code: 'de', name: 'Germany', dial: '49', groups: [4, 7], example: '1512 3456789' },
  { code: 'es', name: 'Spain', dial: '34', groups: [3, 3, 3], example: '612 345 678' },
  { code: 'pt', name: 'Portugal', dial: '351', groups: [3, 3, 3], example: '912 345 678' },
  { code: 'it', name: 'Italy', dial: '39', groups: [3, 3, 4], example: '312 345 6789' },
  { code: 'nl', name: 'Netherlands', dial: '31', groups: [1, 8], example: '6 12345678' },
  { code: 'ie', name: 'Ireland', dial: '353', groups: [2, 3, 4], example: '85 123 4567' },
  { code: 'se', name: 'Sweden', dial: '46', groups: [2, 3, 2, 2], example: '70 123 45 67' },
  { code: 'jp', name: 'Japan', dial: '81', groups: [2, 4, 4], example: '90 1234 5678' },
  { code: 'in', name: 'India', dial: '91', groups: [5, 5], example: '98765 43210' },
  { code: 'br', name: 'Brazil', dial: '55', groups: [2, 5, 4], example: '11 91234 5678' },
  { code: 'mx', name: 'Mexico', dial: '52', groups: [2, 4, 4], example: '55 1234 5678' },
  { code: 'au', name: 'Australia', dial: '61', groups: [3, 3, 3], example: '412 345 678' },
  { code: 'sg', name: 'Singapore', dial: '65', groups: [4, 4], example: '8123 4567' },
  { code: 'za', name: 'South Africa', dial: '27', groups: [2, 3, 4], example: '71 123 4567' },
  { code: 'vc', name: 'Saint Vincent and the Grenadines', short: 'Saint Vincent', dial: '1784', groups: [3, 4], example: '430 1234' },
];

export const formCountry = (code: string): FormCountry => FORM_COUNTRIES.find((c) => c.code === code) ?? FORM_COUNTRIES[0]!;
/** "+351", "+1 784": the dial code as it is written. */
export const formDialText = (c: FormCountry) => '+' + (c.code === 'vc' ? '1 784' : c.dial);
/** How many digits a number needs after the dial code. */
export const formPhoneNeed = (c: FormCountry) => c.groups.reduce((a, b) => a + b, 0);

/** "912345678" with [3, 3, 3] reads "912 345 678"; digits past the pattern follow in one run. */
export function formPhoneGroup(digits: string, groups: readonly number[]): string {
  const out: string[] = [];
  let i = 0;
  for (const n of groups) {
    if (i >= digits.length) break;
    out.push(digits.slice(i, i + n));
    i += n;
  }
  if (i < digits.length) out.push(digits.slice(i));
  return out.join(' ');
}

/**
 * Typing or pasting "+351 912 345 678" picks Portugal and keeps the rest; null when the text does not
 * start with a plus and a known dial code.
 */
export function formPhoneFromText(raw: string): { code: string; digits: string } | null {
  if (!/^\s*\+/.test(raw)) return null;
  const d = raw.replace(/\D/g, '');
  const k = [...FORM_COUNTRIES]
    .filter((x) => !x.alt)
    .sort((a, b) => b.dial.length - a.dial.length)
    .find((x) => d.startsWith(x.dial));
  return k ? { code: k.code, digits: d.slice(k.dial.length).slice(0, formPhoneNeed(k)) } : null;
}
