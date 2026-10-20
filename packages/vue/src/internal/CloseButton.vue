<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { iconPopoverClose } from '@orvain/icons';
import FlatButton from '../components/FlatButton/FlatButton.vue';
import IconBase from '../components/Icon/IconBase.vue';
import styles from '@orvain/styles/internal/CloseButton.module.css';

/** The one × used by overlays, banners and toasts (FlatButton tertiary, icon-only). */
const props = withDefaults(
  defineProps<{
    /** Accessible name. Defaults to "Close". */
    label?: string;
    /** Tertiary icon-only scale: 2xs 24 · xs 28 · sm 36 · md 44. */
    size?: '2xs' | 'xs' | 'sm' | 'md';
    /** Glyph size; defaults to 16px at `2xs`, 20px otherwise. */
    glyph?: 16 | 20;
    /** `inverseOnDark` on dark surfaces (Lightbox). */
    intent?: 'neutral' | 'inverseOnDark';
    disabled?: boolean;
  }>(),
  { label: 'Close', size: 'xs', glyph: undefined, intent: 'neutral', disabled: false },
);

const g = computed(() => props.glyph ?? (props.size === '2xs' ? 16 : 20));
const btn = ref<InstanceType<typeof FlatButton> | null>(null);
defineExpose({ el: computed(() => (btn.value?.$el as HTMLButtonElement | undefined) ?? null) });
</script>

<template>
  <FlatButton
    ref="btn"
    variant="tertiary"
    :intent="intent"
    :size="size"
    icon-only
    :label="label"
    :disabled="disabled"
    :class="clsx(styles.close, g === 16 ? styles.glyph16 : styles.glyph20)"
  >
    <template #swapSoloIcon><IconBase :icon="iconPopoverClose" :size="g" /></template>
  </FlatButton>
</template>
