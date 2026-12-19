<script setup lang="ts">
import ModelTile from '../../../ModelTile/ModelTile.vue';
import type { ModelTileModel, ModelTileSize } from '../../../ModelTile/ModelTile.vue';
import AiMark from '../../../AiMark/AiMark.vue';
import type { AiMarkSize } from '../../../AiMark/AiMark.vue';

/** The Star's diameter at each tile size: 20, 24, 28, 32px. */
const STAR: Record<ModelTileSize, AiMarkSize> = { xs: 'xs', sm: 'xsm', md: 'sm', lg: 'md' };

/** A model's face in the dropdown blocks: a provider is its logo tile; Auto is the AI avatar, the Star in a full circle. */
withDefaults(defineProps<{ model: ModelTileModel; size?: ModelTileSize }>(), { size: 'lg' });
</script>

<template>
  <AiMark v-if="model === 'auto'" appearance="star" shape="round" :size="STAR[size]" />
  <ModelTile v-else :model="model" :size="size" />
</template>
