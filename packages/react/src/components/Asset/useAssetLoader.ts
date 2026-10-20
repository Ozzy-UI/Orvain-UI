import { useEffect, useState } from 'react';
import type { AssetDefinition, AssetLoader } from '@orvain/assets';

const loaded = new WeakMap<AssetLoader, AssetDefinition>();

/** Loads one asset by name through its kind's lazy loaders; `undefined` until it is in. */
export function useAssetLoader<Name extends string>(
  loaders: Record<Name, AssetLoader>,
  name: Name,
): AssetDefinition | undefined {
  const loader = loaders[name] as AssetLoader | undefined;
  const [definition, setDefinition] = useState(() => (loader ? loaded.get(loader) : undefined));

  useEffect(() => {
    if (!loader) {
      setDefinition(undefined);
      return undefined;
    }
    const cached = loaded.get(loader);
    if (cached) {
      setDefinition(cached);
      return undefined;
    }
    let active = true;
    loader().then((def) => {
      loaded.set(loader, def);
      if (active) setDefinition(def);
    });
    return () => {
      active = false;
    };
  }, [loader]);

  // Never show the previous name's artwork under a new name.
  return definition?.name === name ? definition : undefined;
}
