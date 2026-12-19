<script setup lang="ts">
import { onMounted, ref } from 'vue';
import IconButton from '../../../IconButton/IconButton.vue';
import { iconEyedropper } from '@orvain/icons';
import { enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTip } from './colorRoot';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
const NUDGE_MS = 400;

/** The browser's EyeDropper where it exists, an honest message where not. */
const props = defineProps<{ model: ColorModel }>();
const t = useMessages(enDataColor);
const { say, showTip } = useColorRoot();
const tip = useTip();
const nudge = ref(false);
// Known only in the browser: the server draws the button as if the picker were there.
const has = ref(true);
onMounted(() => (has.value = 'EyeDropper' in window));
const onClickCapture = (e: MouseEvent) => {
  if (has.value) return;
  nudge.value = true;
  setTimeout(() => (nudge.value = false), NUDGE_MS);
  showTip(e.currentTarget as HTMLElement, 0, t('data.color.needsChrome'));
  say(t('data.color.needsChromeLong'));
};
const onClick = async () => {
  try {
    const r = await new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper().open();
    props.model.setHex(r.sRGBHex, null, 'drop');
    props.model.commit('drop');
    say(t('data.color.pickedHex', { hex: r.sRGBHex.toUpperCase() }));
  } catch {
    /* dismissed */
  }
};
</script>

<template>
  <IconButton :icon="iconEyedropper" look="soft" shape="round" :class="nudge && styles.nudge" :soft-disabled="!has" :aria-label="t('data.color.pickFromScreen')" v-bind="tip(has ? t('data.color.pickFromScreenTip') : t('data.color.needsChrome'))" @click.capture="onClickCapture" @click="onClick" />
</template>
