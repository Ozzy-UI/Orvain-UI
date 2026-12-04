<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import { illustrationLoaders, type IllustrationName } from '@orvain/assets';
import { useAssetLoader } from '../Asset/useAssetLoader';
import styles from '@orvain/styles/components/Illustration/Illustration.module.css';

export interface IllustrationProps {
  /** Registry key, e.g. `search-filled-floor` (Figma set + Style + Background). */
  name: IllustrationName;
  /** Rendered width in px; height follows the artwork's aspect ratio. Defaults to the Figma size. */
  size?: number | undefined;
  /** Alias of `size`. Wins when both are given. */
  width?: number | undefined;
  /** Accessible name. Without it the illustration is decorative (`aria-hidden`). */
  label?: string | undefined;
}

const props = defineProps<IllustrationProps>();

// Shown (empty) until the illustration's own chunk has loaded, so layout does not jump.
const FALLBACK_WIDTH = 320;
const FALLBACK_HEIGHT = 260;

const current = useAssetLoader(illustrationLoaders, () => props.name);
const naturalWidth = computed(() => current.value?.width ?? FALLBACK_WIDTH);
const naturalHeight = computed(() => current.value?.height ?? FALLBACK_HEIGHT);
const renderedWidth = computed(() => props.width ?? props.size ?? naturalWidth.value);
const renderedHeight = computed(
  () => (renderedWidth.value * naturalHeight.value) / naturalWidth.value,
);
const viewBox = computed(
  () => current.value?.viewBox ?? `0 0 ${FALLBACK_WIDTH} ${FALLBACK_HEIGHT}`,
);
const body = computed(() => current.value?.body ?? '');

const attrs = useAttrs();
const hasAccessibleName = computed(
  () =>
    Boolean(props.label) ||
    attrs['aria-label'] !== undefined ||
    attrs['aria-labelledby'] !== undefined,
);
</script>

<template>
  <svg
    :class="styles.root"
    :width="renderedWidth"
    :height="renderedHeight"
    :viewBox="viewBox"
    fill="none"
    focusable="false"
    :role="hasAccessibleName ? 'img' : undefined"
    :aria-hidden="hasAccessibleName ? undefined : 'true'"
    :aria-label="label"
    :data-orvain-illustration="name"
    xmlns="http://www.w3.org/2000/svg"
    v-html="body"
  />
</template>
