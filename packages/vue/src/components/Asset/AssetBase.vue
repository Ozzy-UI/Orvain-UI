<script setup lang="ts">
// Shared renderer behind <Asset> and the name-based <Flag>, <Logo> and <Emoji>.
// Ids inside the artwork are made unique per instance, so the same gradient
// logo can appear several times on a page.
import { computed, useAttrs, useId } from 'vue';
import { assetMarkup, type AssetDefinition } from '@orvain/assets';

export interface AssetBaseProps {
  asset: AssetDefinition | undefined;
  size?: number | undefined;
  width?: number | undefined;
  height?: number | undefined;
  label?: string | undefined;
  /** Natural size used while a lazily loaded asset is on its way, so layout does not jump. */
  placeholder?: { width: number; height: number } | undefined;
}

const props = defineProps<AssetBaseProps>();
const instanceId = useId();

const natural = computed(() => props.asset ?? props.placeholder ?? { width: 24, height: 24 });
const box = computed(() => {
  const n = natural.value;
  const h =
    props.height ?? props.size ?? (props.width !== undefined ? (props.width * n.height) / n.width : n.height);
  const w = props.width ?? (h * n.width) / n.height;
  return { width: w, height: h };
});
const viewBox = computed(
  () => props.asset?.viewBox ?? `0 0 ${natural.value.width} ${natural.value.height}`,
);
const markup = computed(() => (props.asset ? assetMarkup(props.asset, instanceId) : ''));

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
    :width="box.width"
    :height="box.height"
    :viewBox="viewBox"
    fill="none"
    focusable="false"
    :role="hasAccessibleName ? 'img' : undefined"
    :aria-hidden="hasAccessibleName ? undefined : 'true'"
    :aria-label="label"
    :data-orvain-asset="asset?.name"
    xmlns="http://www.w3.org/2000/svg"
    v-html="markup"
  />
</template>
