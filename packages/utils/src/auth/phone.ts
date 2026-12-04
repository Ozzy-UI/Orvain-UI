/**
 * Maths of the sign-in blocks' phone field: the country list, how a national number is grouped as
 * you type, a pasted "+44 …" moving the flag, and the masked number the verify blocks show.
 * Plain TypeScript: React and Vue render the results.
 */

export interface AuthCountry {
  /** Lower-case ISO 3166-1 alpha-2 code: the flag. */
  code: string;
  name: string;
  /** A shorter name for messages ("Saint Vincent"). */
  short?: string;
  /** Digits of the dial code ("44"; "1784" for Saint Vincent). */
  dial: string;
  /** How the dial code reads ("1 784"), when it differs from the digits. */
  dialText?: string;
  /** How the national number is grouped: [4, 6] draws "7400 123456". */
  groups: readonly number[];
  /** The national number the placeholder shows. */
  example: string;
  /** Shares its dial code with a bigger country: never detected from a pasted "+1…". */
  alt?: boolean;
}

export const AUTH_COUNTRIES: readonly AuthCountry[] = [
  { code: 'us', name: 'United States', dial: '1', groups: [3, 3, 4], example: '415 555 0134' },
  { code: 'gb', name: 'United Kingdom', short: 'UK', dial: '44', groups: [4, 6], example: '7400 123456' },
  { code: 'ca', name: 'Canada', dial: '1', groups: [3, 3, 4], example: '604 555 0198', alt: true },
  { code: 'fr', name: 'France', dial: '33', groups: [1, 2, 2, 2, 2], example: '6 12 34 56 78' },
  { code: 'de', name: 'Germany', dial: '49', groups: [4, 7], example: '1512 3456789' },
  { code: 'es', name: 'Spain', dial: '34', groups: [3, 3, 3], example: '612 345 678' },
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
  { code: 'vc', name: 'Saint Vincent and the Grenadines', short: 'Saint Vincent', dial: '1784', dialText: '1 784', groups: [3, 4], example: '430 1234' },
];

export const AUTH_DEFAULT_COUNTRY = 'gb';

export const authCountry = (code: string, list: readonly AuthCountry[] = AUTH_COUNTRIES): AuthCountry => list.find((c) => c.code === code) ?? list[0]!;
/** "+44", "+1 784". */
export const authDial = (c: AuthCountry) => `+${c.dialText ?? c.dial}`;
/** How many digits a national number has. */
export const authNeed = (c: AuthCountry) => c.groups.reduce((a, b) => a + b, 0);
/** "74001 23456" becomes "7400 123456", following the country's grouping. */
export function authGroup(digits: string, groups: readonly number[]): string {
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
/** Digits only, never more than the country takes. */
export const authDigits = (raw: string, c: AuthCountry) => raw.replace(/\D/g, '').slice(0, authNeed(c));
/** The national number the placeholder shows, as digits. */
export const authSample = (c: AuthCountry) => c.example.replace(/\D/g, '');

/** A number typed or pasted as "+44 7400 123456": the country its dial code names, and what follows. Longest code first: +1 784 is Saint Vincent, not the US. */
export function authFromPaste(raw: string, list: readonly AuthCountry[] = AUTH_COUNTRIES): { country: AuthCountry; digits: string } | null {
  if (!/^\s*\+/.test(raw)) return null;
  const d = raw.replace(/\D/g, '');
  const hit = [...list]
    .filter((c) => !c.alt)
    .sort((a, b) => b.dial.length - a.dial.length)
    .find((c) => d.startsWith(c.dial));
  return hit ? { country: hit, digits: d.slice(hit.dial.length).slice(0, authNeed(hit)) } : null;
}

/** "+44 •••• ••••45": every digit but the last two hidden. */
export function authMask(c: AuthCountry, digits = authSample(c)): string {
  const m = digits.slice(0, -2).replace(/\d/g, '•') + digits.slice(-2);
  return `${authDial(c)} ${authGroup(m, c.groups)}`;
}
/** "the UK", "the US", "France": how a message names the country. */
export const authInName = (c: AuthCountry, the: string) => (['us', 'gb', 'nl'].includes(c.code) ? `${the} ` : '') + (c.code === 'gb' ? 'UK' : c.code === 'us' ? 'US' : c.name);
