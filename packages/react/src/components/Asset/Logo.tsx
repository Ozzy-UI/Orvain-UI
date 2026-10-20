import { forwardRef } from 'react';
import { logoLoaders, type LogoName } from '@orvain/assets';
import { AssetBase, type AssetProps } from './Asset';
import { useAssetLoader } from './useAssetLoader';

export interface LogoProps extends Omit<AssetProps, 'asset'> {
  /** Brand logo name (`google`, `card-visa`). */
  name: LogoName;
}

/** A brand logo, loaded by name (only that logo is downloaded). For synchronous
 *  rendering pass the definition to `<Asset asset={logoGoogle} />`. */
export const Logo = forwardRef<SVGSVGElement, LogoProps>(({ name, ...rest }, ref) => {
  const asset = useAssetLoader(logoLoaders, name);
  return <AssetBase ref={ref} asset={asset} placeholder={{ width: 28, height: 28 }} {...rest} />;
});

Logo.displayName = 'Logo';
