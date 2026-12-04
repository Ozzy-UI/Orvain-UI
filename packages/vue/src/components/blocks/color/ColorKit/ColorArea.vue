<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { enDataColor, hsvaCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ColorSpectrum from '../../../ColorSpectrum/ColorSpectrum.vue';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The saturation/brightness area of a colour model: Color Spectrum in its panel look, a slider pair on one handle. */
const props = withDefaults(defineProps<{ model: ColorModel; height?: number; dimmed?: boolean; glide?: boolean }>(), { height: 176, dimmed: false, glide: false });
defineSlots<{ overlay?: () => unknown; default?: () => unknown }>();
const emit = defineEmits<{ size: [w: number, h: number] }>();
const t = useMessages(enDataColor);
const field = ref<InstanceType<typeof ColorSpectrum> | null>(null);
const sv = computed(() => Math.round(props.model.c.s * 100));
const vv = computed(() => Math.round(props.model.c.v * 100));
let ro: ResizeObserver | undefined;
onMounted(() => {
  const el = field.value?.$el as HTMLElement | undefined;
  if (!el) return;
  ro = new ResizeObserver(() => emit('size', el.clientWidth, el.clientHeight));
  ro.observe(el);
  emit('size', el.clientWidth, el.clientHeight);
});
onBeforeUnmount(() => ro?.disconnect());
// A key the field took (it stops the default) is a change: commit after a pause.
const onValueChange = (p: { x: number; y: number }) => props.model.set({ s: p.x, v: 1 - p.y }, 'area');
const onKeydown = (e: KeyboardEvent) => {
  if (e.defaultPrevented) props.model.commitSoon();
};
</script>

<template>
  <ColorSpectrum
    ref="field"
    look="panel"
    sliders="pair"
    :height="height"
    :hue="model.c.h"
    :handle-color="hsvaCss(model.c, 1)"
    :glide="glide"
    :class="dimmed && styles.dim"
    :model-value="{ x: model.c.s, y: 1 - model.c.v }"
    :saturation-label="t('data.color.saturation')"
    :brightness-label="t('data.color.brightness')"
    :saturation-value-text="t('data.color.saturationValue', { s: sv, v: vv })"
    :brightness-value-text="t('data.color.brightnessValue', { v: vv, s: sv })"
    @value-change="onValueChange"
    @drag-end="model.commit('area')"
    @keydown="onKeydown"
  >
    <template #overlay><slot name="overlay" /></template>
    <slot />
  </ColorSpectrum>
</template>
