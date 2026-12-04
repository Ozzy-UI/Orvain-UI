<script setup lang="ts">
import { iconCopy } from '@orvain/icons';
import { COPY_DONE_MS, enDataColor } from '@orvain/utils';
import IconButton from '../../../IconButton/IconButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTip } from './colorRoot';

/** Copy (IconButton `copy`): the icon turns into a tick for the copy time, the block's tip says "Copied" and its live region the value. */
const props = withDefaults(defineProps<{ get: () => string; label?: string; tip?: string; small?: boolean }>(), { label: undefined, tip: undefined, small: false });
const t = useMessages(enDataColor);
const { say, showTip } = useColorRoot();
const tipProps = useTip();
</script>

<template>
  <IconButton
    :icon="iconCopy"
    shape="round"
    :size="small ? 28 : 32"
    :aria-label="label ?? t('data.color.copy')"
    v-bind="tipProps(tip ?? t('data.color.copy'))"
    :copy="props.get"
    :copy-announce="false"
    @copied="(v: string) => say(t('data.color.copiedValue', { value: v }))"
    @click="(e: MouseEvent) => showTip(e.currentTarget as HTMLElement, 0, t('data.color.copied'), COPY_DONE_MS)"
  />
</template>
