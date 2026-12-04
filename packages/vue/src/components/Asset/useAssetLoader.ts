import { computed, ref, watch, type Ref } from 'vue';
import type { AssetDefinition, AssetLoader } from '@orvain/assets';

const loaded = new WeakMap<AssetLoader, AssetDefinition>();

/** Loads one asset by name through its kind's lazy loaders; `undefined` until it is in. */
export function useAssetLoader<Name extends string>(
  loaders: Record<Name, AssetLoader>,
  name: () => Name,
): Ref<AssetDefinition | undefined> {
  const definition = ref<AssetDefinition>();

  watch(
    name,
    (current) => {
      const loader = loaders[current] as AssetLoader | undefined;
      if (!loader) {
        definition.value = undefined;
        return;
      }
      const cached = loaded.get(loader);
      if (cached) {
        definition.value = cached;
        return;
      }
      loader().then((def) => {
        loaded.set(loader, def);
        // Ignore a stale response if the name changed while loading.
        if (name() === current) definition.value = def;
      });
    },
    { immediate: true },
  );

  // Never show the previous name's artwork under a new name.
  return computed(() => (definition.value?.name === name() ? definition.value : undefined));
}
