import { forwardRef } from 'react';
import { emojiLoaders, type EmojiName } from '@orvain/assets';
import { AssetBase, type AssetProps } from './Asset';
import { useAssetLoader } from './useAssetLoader';

export interface EmojiProps extends Omit<AssetProps, 'asset'> {
  /** Emoji name (`red-heart`, `grinning`). */
  name: EmojiName;
}

/** A colour emoji, loaded by name (only that emoji is downloaded). For synchronous
 *  rendering pass the definition to `<Asset asset={emojiRedHeart} />`. */
export const Emoji = forwardRef<SVGSVGElement, EmojiProps>(({ name, ...rest }, ref) => {
  const asset = useAssetLoader(emojiLoaders, name);
  return <AssetBase ref={ref} asset={asset} placeholder={{ width: 24, height: 24 }} {...rest} />;
});

Emoji.displayName = 'Emoji';
