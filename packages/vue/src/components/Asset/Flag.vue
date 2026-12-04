<script setup lang="ts">
// A round country flag, loaded by code (only that flag is downloaded). For synchronous
// rendering pass the definition to `<Asset :asset="flagUs" />`.
import { flagLoaders, type FlagCode } from '@orvain/assets';
import AssetBase from './AssetBase.vue';
import { useAssetLoader } from './useAssetLoader';

export interface FlagProps {
  /** ISO 3166-1 alpha-2 country code, lowercase (`us`, `br`). */
  code: FlagCode;
  /** Rendered height in px; the width follows the artwork's aspect ratio. */
  size?: number | undefined;
  /** Explicit box width in px. */
  width?: number | undefined;
  /** Explicit box height in px. Wins over `size`. */
  height?: number | undefined;
  /** Accessible name. Without it the artwork is decorative (`aria-hidden`). */
  label?: string | undefined;
}

const props = defineProps<FlagProps>();
const asset = useAssetLoader(flagLoaders, () => props.code);
</script>

<template>
  <AssetBase
    :asset="asset"
    :placeholder="{ width: 20, height: 20 }"
    :size="size"
    :width="width"
    :height="height"
    :label="label"
  />
</template>
