<script setup lang="ts">
import { useId } from 'vue';
import ColorSwatch from '../../../ColorSwatch/ColorSwatch.vue';
import ColorSwatchGroup from '../../../ColorSwatchGroup/ColorSwatchGroup.vue';
import { CONTRAST_BACKGROUNDS, enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTipWithin } from './colorRoot';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The four backgrounds contrast is checked against, as a radio group of small circles. */
defineProps<{ value: number; label: string }>();
const emit = defineEmits<{ change: [i: number] }>();
const t = useMessages(enDataColor);
const tip = useTipWithin();
const name = useId();
const { say } = useColorRoot();
const set = (i: number) => {
  emit('change', i);
  say(t('data.color.checkingAgainst', { name: CONTRAST_BACKGROUNDS[i]?.name ?? '' }));
};
</script>

<template>
  <ColorSwatchGroup gap="sm" :class="styles.swGroup" :aria-label="label" @move="set">
    <ColorSwatch v-for="(b, i) in CONTRAST_BACKGROUNDS" :key="b.name" ring="ink" :name="name" :fill="b.hex" :checked="i === value" :aria-label="b.name" v-bind="tip(b.name)" @click="set(i)" />
  </ColorSwatchGroup>
</template>
