<script setup lang="ts">
import { ref } from 'vue';
import { enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import BackgroundPick from './BackgroundPick.vue';
import ContrastReadout from './ContrastReadout.vue';
import type { ColorModel } from './useColorModel';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** A contrast section: overline, background pick, readout. */
defineProps<{ model: ColorModel }>();
const t = useMessages(enDataColor);
const bg = ref(0);
</script>

<template>
  <div :class="styles.col">
    <div :class="styles.hd">
      <Text :size="14" weight="medium" tone="secondary" leading="inherit" :class="styles.grow">{{ t('data.color.contrast') }}</Text>
      <BackgroundPick :value="bg" :label="t('data.color.checkAgainst')" @change="(i: number) => (bg = i)" />
    </div>
    <ContrastReadout :model="model" :bg="bg" />
  </div>
</template>
