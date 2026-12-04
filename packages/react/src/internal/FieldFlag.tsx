import { flagNames, type FlagCode } from '@orvain/assets';
import { Flag } from '../components/Asset/Flag';

const FLAG_CODES: ReadonlySet<string> = new Set(flagNames);

/** The `@orvain/assets` flag for a country code in any case (`US`, `gb`), or
 *  `undefined` when there is no artwork for it. */
export function toFlagCode(code: string | undefined): FlagCode | undefined {
  const key = code?.toLowerCase();
  return key && FLAG_CODES.has(key) ? (key as FlagCode) : undefined;
}

/** ISO 4217 codes start with the issuer's ISO 3166 code (`USD` → `us`,
 *  `EUR` → `eu`), which is the flag a currency picker shows. */
export function currencyFlagCode(currency: string): FlagCode | undefined {
  return toFlagCode(currency.slice(0, 2));
}

/** Round 20 × 20 country flag (Figma "Rounded Flags") for the field dropdowns.
 *  Renders nothing for a code without artwork rather than a made-up badge. */
export function FieldFlag({ code }: { code: string | undefined }) {
  const flag = toFlagCode(code);
  return flag ? <Flag code={flag} size={20} /> : null;
}
