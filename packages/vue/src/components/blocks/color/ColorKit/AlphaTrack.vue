<script setup lang="ts">
import { enDataColor, hsvaCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import ColorTrack from './ColorTrack.vue';
import type { ColorModel } from './useColorModel';

/** The opacity track of a colour model. */
const props = defineProps<{ model: ColorModel }>();
const t = useMessages(enDataColor);
</script>

<template>
  <ColorTrack
    :label="t('data.color.opacity')"
    :value="props.model.c.a * 100"
    :value-text="(v: number) => `${Math.round(v)}%`"
    type="opacity"
    :color="hsvaCss(props.model.c, 1)"
    @change="(v: number) => props.model.set({ a: v / 100 }, 'alpha')"
    @end="props.model.commit('alpha')"
  />
</template>
