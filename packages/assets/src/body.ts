import type { AssetDefinition } from './types';

/** True for an asset definition (`logoGoogle`), false for icon definitions, names and other values. */
export function isAssetDefinition(value: unknown): value is AssetDefinition {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as AssetDefinition).body === 'string' &&
    typeof (value as AssetDefinition).viewBox === 'string' &&
    // Icon definitions share body + viewBox but carry no natural size; treating one
    // as an asset would draw it at width NaN.
    typeof (value as AssetDefinition).width === 'number' &&
    typeof (value as AssetDefinition).height === 'number' &&
    !('styles' in value)
  );
}

/**
 * The asset's markup with its ids made unique for one rendered instance.
 * Gradients, masks and clip paths are referenced by id; two copies of the same
 * asset on a page would otherwise share them, and hiding the first copy breaks
 * the second. `instanceId` must be a valid id fragment (React `useId()` output
 * works once its colons are stripped).
 */
export function assetMarkup(asset: AssetDefinition, instanceId: string): string {
  if (!asset.body.includes('id="')) return asset.body;
  return asset.body.replace(/odsa-/g, `odsa-${instanceId.replace(/[^a-zA-Z0-9_-]/g, '')}-`);
}
