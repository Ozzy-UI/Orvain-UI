<script lang="ts">
import type { AiMarkSize, AiMarkState } from '../../../AiMark';
import type { AiModelTintSource } from './aiModelTint';

export interface AiModelMarkProps {
  /** The model (or its tint) whose colour the star takes. Default `sky`. */
  model?: AiModelTintSource;
  /** Default `sm`. */
  size?: AiMarkSize;
  /** What the star is doing. Default `idle`. */
  state?: AiMarkState;
  /** The star inside a circle, the shape of a face next to people. Default true (`false` draws the tile). */
  round?: boolean;
  /** Accessible name when the mark stands alone. Without it the mark is decorative. */
  label?: string;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';
import { AiMark } from '../../../AiMark';
import { aiModelTint } from './aiModelTint';

/**
 * AiModelMark — the Rising star in a model's colour: `<AiMark appearance="star">` tinted with
 * `aiModelTint(model)`. Use it wherever a model is shown (picker rows, usage, headers).
 */
const props = withDefaults(defineProps<AiModelMarkProps>(), { model: undefined, size: 'sm', state: undefined, round: true, label: undefined });
const tint = computed(() => aiModelTint(props.model));
</script>

<template>
  <AiMark appearance="star" :size="size" :state="state" :tint="tint" :shape="round ? 'round' : 'tile'" :label="label" />
</template>
