<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { iconPopoverClose } from '@orvain/icons';
import IconButton from '../components/IconButton/IconButton.vue';
import IconBase from '../components/Icon/IconBase.vue';
import { enCommon } from '@orvain/utils';
import { useMessages } from './useMessages';
import styles from '@orvain/styles/internal/CloseButton.module.css';

/** The one × used by overlays, banners and toasts (a tertiary IconButton matched to the FlatButton scale). */
const props = withDefaults(
  defineProps<{
    /** Accessible name. Defaults to `common.close` ("Close"). */
    label?: string;
    /** Tertiary icon-only scale: 2xs 24 · xs 28 · sm 36 · md 44. */
    size?: '2xs' | 'xs' | 'sm' | 'md';
    /** Glyph size; defaults to 16px at `2xs`, 20px otherwise. */
    glyph?: 16 | 20;
    /** `inverseOnDark` on dark surfaces (Lightbox). */
    intent?: 'neutral' | 'inverseOnDark';
    disabled?: boolean;
    /** The block draws the button itself (its own size and colours); only the × and the name are shared. */
    unstyled?: boolean;
    /** A class for the × glyph itself, where a block sizes it with its own rule. */
    iconClassName?: string;
  }>(),
  { label: undefined, size: 'xs', glyph: undefined, intent: 'neutral', disabled: false, unstyled: false, iconClassName: undefined },
);

const t = useMessages(enCommon);
const g = computed(() => props.glyph ?? (props.size === '2xs' ? 16 : 20));
const btn = ref<InstanceType<typeof IconButton> | null>(null);
defineExpose({ el: computed(() => (btn.value?.$el as HTMLButtonElement | undefined) ?? null) });
</script>

<template>
  <IconButton
    ref="btn"
    look="tertiary"
    :intent="intent"
    :size="size"
    :aria-label="label ?? t('common.close')"
    :disabled="disabled"
    :unstyled="unstyled"
    :class="clsx(styles.close, g === 16 ? styles.glyph16 : styles.glyph20)"
  >
    <slot />
    <IconBase :icon="iconPopoverClose" :size="g" :class="iconClassName" />
  </IconButton>
</template>
