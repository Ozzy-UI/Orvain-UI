<script setup lang="ts">
// Draws one multi-colour asset (logo, flag, emoji, file-type badge) from its definition.
import type { AssetDefinition } from '@orvain/assets';
import AssetBase from './AssetBase.vue';

export interface AssetProps {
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

defineProps<AssetProps>();
</script>

<template>
  <AssetBase :asset="asset" :size="size" :width="width" :height="height" :label="label" />
</template>
