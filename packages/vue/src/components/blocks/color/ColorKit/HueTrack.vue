<script setup lang="ts">
import { ref } from 'vue';
import { enDataColor, hueName } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ColorTrack from './ColorTrack.vue';
import type { ColorModel } from './useColorModel';

/** The hue track of a colour model. */
const props = defineProps<{ model: ColorModel }>();
const emit = defineEmits<{ enter: [] }>();
const t = useMessages(enDataColor);
const track = ref<InstanceType<typeof ColorTrack> | null>(null);
defineExpose({ focus: () => track.value?.focus() });
</script>

<template>
  <ColorTrack
    ref="track"
    :label="t('data.color.hue')"
    :min="0"
    :max="360"
    :value="props.model.c.h"
    :value-text="(v: number) => t('data.color.degrees', { n: Math.round(v), name: hueName(v) })"
    @change="(v: number) => props.model.set({ h: v }, 'hue')"
    @end="props.model.commit('hue')"
    @enter="emit('enter')"
  />
</template>
