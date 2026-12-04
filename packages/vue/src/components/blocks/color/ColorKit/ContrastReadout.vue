<script setup lang="ts">
import { computed } from 'vue';
import { iconCheck, iconClose } from '@orvain/icons';
import { CONTRAST_BACKGROUNDS, type Rgb, contrastRatio, enDataColor, gradeContrast, hexToRgb, overBackground, ratioText } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import Badge from '../../../Badge/Badge.vue';
import { useMessages } from '../../../../internal/useMessages';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

/** The contrast readout: ratio, a sentence, AA and AAA, on a background you chose. */
const props = defineProps<{ model: ColorModel; bg: number }>();
const t = useMessages(enDataColor);
const b = computed(() => CONTRAST_BACKGROUNDS[props.bg] ?? CONTRAST_BACKGROUNDS[0]!);
const r = computed(() => {
  const bc = hexToRgb(b.value.hex) as Rgb;
  return contrastRatio(overBackground(props.model.rgb, props.model.c.a, bc), bc);
});
const g = computed(() => gradeContrast(r.value));
</script>

<template>
  <div :class="styles.con">
    <div :class="styles.conS" aria-hidden="true" :style="{ background: b.hex }">
      <span :style="{ color: model.css() }">Aa</span>
    </div>
    <div :class="styles.conT" role="status">
      <b :class="styles.tn">{{ ratioText(r) }}:1</b>
      <span>{{ g.aa ? t('data.color.readsWell', { name: b.name }) : g.large ? t('data.color.largeOnly', { name: b.name }) : t('data.color.tooFaint', { name: b.name }) }}</span>
    </div>
    <div :class="styles.bdgs">
      <Badge size="2xs" type="leftIcon" appearance="soft" :intent="g.aa ? 'success' : 'error'" pill>
        <template #leadingIcon><IconBase :icon="g.aa ? iconCheck : iconClose" :size="12" /></template>AA
      </Badge>
      <Badge size="2xs" type="leftIcon" appearance="soft" :intent="g.aaa ? 'success' : 'error'" pill>
        <template #leadingIcon><IconBase :icon="g.aaa ? iconCheck : iconClose" :size="12" /></template>AAA
      </Badge>
    </div>
  </div>
</template>
