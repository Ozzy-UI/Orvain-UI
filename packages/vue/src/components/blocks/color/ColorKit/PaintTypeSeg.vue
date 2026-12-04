<script setup lang="ts">
import { computed } from 'vue';
import { enDataColor, gradientCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ColorSeg from './ColorSeg.vue';
import type { PaintApi, PaintType } from './usePaintStops';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The paint-type capsule: its marks preview your own stops as solid, linear, radial and conic. */
const props = defineProps<{ paint: PaintApi; model: ColorModel }>();
const t = useMessages(enDataColor);
const TYPES: PaintType[] = ['solid', 'linear', 'radial', 'conic'];
const names = computed<Record<PaintType, string>>(() => ({ solid: t('data.color.solid'), linear: t('data.color.linearGradient'), radial: t('data.color.radialGradient'), conic: t('data.color.conicGradient') }));
const items = computed(() => TYPES.map((k) => ({ k, aria: names.value[k], tip: names.value[k] })));
const mark = (k: PaintType) => (k === 'solid' ? props.model.css() : gradientCss({ type: k, angle: k === 'linear' ? 180 : 90, space: 'srgb', stops: props.paint.state.stops }));
</script>

<template>
  <ColorSeg :label="t('data.color.paintType')" :value="paint.state.type" :items="items" @change="(k: string) => paint.setType(k as PaintType)">
    <template v-for="k in TYPES" #[`item-${k}`] :key="k"><span :class="styles.pt" :style="{ background: mark(k) }" /></template>
  </ColorSeg>
</template>
