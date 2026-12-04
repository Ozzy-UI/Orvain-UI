<script setup lang="ts">
import { getCurrentInstance } from 'vue';
import Alert from '../../../Alert/Alert.vue';
import type { PremiumBannerProps } from '../../../Alert/AlertTint.vue';

export type {
  PremiumBannerProps,
  PremiumBannerIntent,
  PremiumBannerAppearance,
  PremiumBannerComposition,
  PremiumBannerShape,
  PremiumBannerAction,
} from '../../../Alert/AlertTint.vue';

/**
 * @deprecated Use `<Alert>` (its default `tint` look is this inline alert). Kept as a wrapper: it draws exactly the
 * same alert.
 */
const props = withDefaults(defineProps<PremiumBannerProps>(), {
  intent: 'info',
  appearance: 'tint',
  composition: 'content',
});

const slots = defineSlots<{
  /** Body content — mirrors the React `children` prop. */
  default?(): unknown;
  /** Optional action slot (right side) — mirrors the React `action` prop.
   *  Ignored for `composition="label"`. */
  action?(): unknown;
  /** Leading icon override (defaults to Figma's composition glyph: inbox for Label, XLS document for Content Heavy). */
  icon?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
}>();
const slotNames = () => Object.keys(slots) as (keyof typeof slots)[];

/** `dismiss`: the × was pressed (after the exit animation). A `@dismiss`
 *  listener is what renders the × in the top-right. */
const emit = defineEmits<{ (e: 'dismiss'): void }>();
const instance = getCurrentInstance();
// Read on each render: whether a listener is there is not reactive.
const alertProps = () => {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) if (v !== undefined) out[k] = v;
  out.onDismiss = instance?.vnode.props?.onDismiss ? () => emit('dismiss') : undefined;
  return out;
};
</script>

<template>
  <Alert v-bind="alertProps()">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </Alert>
</template>
