<script setup lang="ts">
// A colour emoji, loaded by name (only that emoji is downloaded). For synchronous
// rendering pass the definition to `<Asset :asset="emojiRedHeart" />`.
import { emojiLoaders, type EmojiName } from '@orvain/assets';
import AssetBase from './AssetBase.vue';
import { useAssetLoader } from './useAssetLoader';

export interface EmojiProps {
  /** Emoji name (`red-heart`, `grinning`). */
  name: EmojiName;
  /** Rendered height in px; the width follows the artwork's aspect ratio. */
  size?: number | undefined;
  /** Explicit box width in px. */
  width?: number | undefined;
  /** Explicit box height in px. Wins over `size`. */
  height?: number | undefined;
  /** Accessible name. Without it the artwork is decorative (`aria-hidden`). */
  label?: string | undefined;
}

const props = defineProps<EmojiProps>();
const asset = useAssetLoader(emojiLoaders, () => props.name);
</script>

<template>
  <AssetBase
    :asset="asset"
    :placeholder="{ width: 24, height: 24 }"
    :size="size"
    :width="width"
    :height="height"
    :label="label"
  />
</template>
