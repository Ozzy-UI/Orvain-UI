import type { AuthCountry } from '@orvain/utils';
import type { FlagCode } from '@orvain/assets';
import { Flag } from '../../../Asset/Flag';

export interface CountryFlagProps {
  country: AuthCountry;
  size?: number;
}

/** The round flag of a country. */
export function CountryFlag({ country, size = 20 }: CountryFlagProps) {
  return <Flag code={country.code as FlagCode} size={size} />;
}
