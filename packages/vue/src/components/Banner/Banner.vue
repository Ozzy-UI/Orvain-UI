<script setup lang="ts">
import { computed } from 'vue';
import Alert from '../Alert/Alert.vue';
import type { AlertIntent } from '../Alert/Alert.vue';
import type { BannerIntent, BannerProps } from '../Alert/AlertBar.vue';

export type { BannerIntent, BannerAppearance, BannerShape, BannerProps } from '../Alert/AlertBar.vue';

/**
 * @deprecated Use `<Alert look="bar">` (intents `information` → `info`, `feature` → `update`). Kept as a wrapper:
 * it draws exactly the same banner.
 */
const props = withDefaults(defineProps<BannerProps>(), {
  intent: 'error',
  appearance: 'filled',
  leftIcon: true,
  description: true,
  linkButton: true,
  dismissIcon: true,
  dismissAriaLabel: undefined,
  shape: 'bar',
});

const slots = defineSlots<{
  /** Override the intent's default left icon. */
  swapLeftIcon?(): unknown;
  /** Replaces `title` (after the visually hidden intent prefix). */
  title?(): unknown;
  /** Replaces `descriptionText`; shown when `description` is on. */
  descriptionText?(): unknown;
  /** Replaces `actionLabel`; the link renders when `linkButton` is on. */
  actionLabel?(): unknown;
  /** Any action after the text, e.g. a round icon button (↗) instead of the text link. */
  action?(): unknown;
}>();
const slotNames = () => Object.keys(slots) as (keyof typeof slots)[];

const INTENT: Record<BannerIntent, AlertIntent> = {
  error: 'error',
  warning: 'warning',
  success: 'success',
  information: 'info',
  feature: 'update',
  insight: 'insight',
};
const alertProps = computed(() => {
  const out: Record<string, unknown> = { look: 'bar' };
  for (const [k, v] of Object.entries(props)) if (v !== undefined) out[k] = v;
  out.intent = INTENT[props.intent];
  return out;
});
</script>

<template>
  <Alert v-bind="alertProps">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </Alert>
</template>
