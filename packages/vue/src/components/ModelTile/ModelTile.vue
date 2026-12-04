<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { iconMagicWandRounded } from '@orvain/icons';
import styles from '@orvain/styles/components/ModelTile/ModelTile.module.css';
import Logo from '../Asset/Logo.vue';
import IconTile from '../IconTile/IconTile.vue';

/** The model: `auto` (Orvain picks per message), `gpt` (OpenAI), `claude` (Anthropic) or `gemini` (Google). */
export type ModelTileModel = 'auto' | 'gpt' | 'claude' | 'gemini';
/** `xs` 20px, `sm` 24px, `md` 28px, `lg` 32px. */
export type ModelTileSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ModelTileProps {
  /** Which model the tile stands for. */
  model: ModelTileModel;
  /** Tile size (default `lg`, 32px). */
  size?: ModelTileSize;
  /** Accessible name (`GPT-5.3`). Without it the tile is decorative (`aria-hidden`): the row or button beside it names the model. */
  label?: string;
}

const props = withDefaults(defineProps<ModelTileProps>(), { size: 'lg', label: undefined });

/** The logo set's model logos. */
const MODEL_LOGO: Record<Exclude<ModelTileModel, 'auto'>, LogoName> = { gpt: 'openai', claude: 'claude', gemini: 'google-gemini' };

const SIZE_CLASS: Record<ModelTileSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
};

/**
 * ModelTile: the square that stands for an AI model in a model menu or a
 * prompt box. A provider is its logo on the logo set's tile (`Logo
 * appearance="tile"`); Auto is the magic wand on the brand-blue `IconTile`.
 * Decorative by default; pass `label` when the tile is the only thing that
 * names the model.
 */
const classes = computed(() => clsx(styles.root, SIZE_CLASS[props.size]));
const logo = computed(() => (props.model === 'auto' ? null : MODEL_LOGO[props.model]));
</script>

<template>
  <span
    :role="label ? 'img' : undefined"
    :aria-label="label || undefined"
    :aria-hidden="label ? undefined : 'true'"
    :class="classes"
    :data-model="model"
  >
    <IconTile v-if="!logo" :icon="iconMagicWandRounded" appearance="flat" intent="brand" :class="styles.auto" />
    <Logo v-else :name="logo" appearance="tile" tile-size="fill" />
  </span>
</template>
