import { forwardRef } from 'react';
import { flagLoaders, type FlagCode } from '@orvain/assets';
import { AssetBase, type AssetProps } from './Asset';
import { useAssetLoader } from './useAssetLoader';

export interface FlagProps extends Omit<AssetProps, 'asset'> {
  /** ISO 3166-1 alpha-2 country code, lowercase (`us`, `br`). */
  code: FlagCode;
}

/** A round country flag, loaded by code (only that flag is downloaded). For synchronous
 *  rendering pass the definition to `<Asset asset={flagUs} />`. */
export const Flag = forwardRef<SVGSVGElement, FlagProps>(({ code, ...rest }, ref) => {
  const asset = useAssetLoader(flagLoaders, code);
  return <AssetBase ref={ref} asset={asset} placeholder={{ width: 20, height: 20 }} {...rest} />;
});

Flag.displayName = 'Flag';
