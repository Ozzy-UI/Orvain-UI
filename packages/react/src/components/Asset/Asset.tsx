import { forwardRef, useId, type SVGAttributes } from 'react';
import { assetMarkup, type AssetDefinition } from '@orvain/assets';

export interface AssetProps extends Omit<SVGAttributes<SVGSVGElement>, 'width' | 'height'> {
  /** The artwork (`import { logoGoogle } from '@orvain/assets'`). Only imported assets are bundled. */
  asset: AssetDefinition | undefined;
  /** Rendered height in px; the width follows the artwork's aspect ratio. Defaults to the natural size. */
  size?: number | undefined;
  /** Explicit box width in px. With `height` (or `size`) the artwork is centred and scaled to fit. */
  width?: number | undefined;
  /** Explicit box height in px. Wins over `size`. */
  height?: number | undefined;
  /** Accessible name, for artwork that carries meaning on its own (a flag without the country name next to it).
   *  Without it the artwork is decorative (`aria-hidden`). */
  label?: string | undefined;
}

/** Natural size used while a lazily loaded asset is on its way, so layout does not jump. */
interface AssetSize {
  width: number;
  height: number;
}

const renderedSize = (
  natural: AssetSize,
  { size, width, height }: { size?: number | undefined; width?: number | undefined; height?: number | undefined },
): AssetSize => {
  const h = height ?? size ?? (width !== undefined ? (width * natural.height) / natural.width : natural.height);
  const w = width ?? (h * natural.width) / natural.height;
  return { width: w, height: h };
};

/** Shared renderer: `<Asset>` plus the name-based `<Flag>`, `<Logo>` and `<Emoji>`. */
export const AssetBase = forwardRef<SVGSVGElement, AssetProps & { placeholder?: AssetSize }>(
  ({ asset, size, width, height, label, placeholder, ...rest }, ref) => {
    const instanceId = useId();
    const natural = asset ?? placeholder ?? { width: 24, height: 24 };
    const box = renderedSize(natural, { size, width, height });
    const hasAccessibleName =
      Boolean(label) || rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined;

    return (
      <svg
        ref={ref}
        width={box.width}
        height={box.height}
        viewBox={asset?.viewBox ?? `0 0 ${natural.width} ${natural.height}`}
        fill="none"
        focusable="false"
        role={hasAccessibleName ? 'img' : undefined}
        aria-hidden={hasAccessibleName ? undefined : true}
        aria-label={label}
        data-orvain-asset={asset?.name}
        xmlns="http://www.w3.org/2000/svg"
        {...rest}
        dangerouslySetInnerHTML={{ __html: asset ? assetMarkup(asset, instanceId) : '' }}
      />
    );
  },
);

AssetBase.displayName = 'AssetBase';

/**
 * Draws one multi-colour asset (logo, flag, emoji, file-type badge) from its
 * definition. Ids inside the artwork are made unique per instance, so the same
 * gradient logo can appear several times on a page.
 */
export const Asset = forwardRef<SVGSVGElement, AssetProps>((props, ref) => <AssetBase ref={ref} {...props} />);

Asset.displayName = 'Asset';
