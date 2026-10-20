<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import PremiumBanner from '../PremiumBanner/PremiumBanner.vue';
import type { PremiumBannerProps } from '../PremiumBanner/PremiumBanner.vue';

/** Alert intended for inline use (e.g. inside a form). Static unless a `@dismiss` listener is bound. */
export type InlineAlertProps = Omit<PremiumBannerProps, 'action'>;

const props = defineProps<InlineAlertProps>();

/** `dismiss`: the × was pressed. Bind `@dismiss` to show the dismiss button. */
const emit = defineEmits<{ (e: 'dismiss'): void }>();
// Declared emits leave $attrs, so read the raw vnode props to tell whether a
// listener is bound (the banner only draws its × when one is).
const instance = getCurrentInstance();
const dismissible = () => Boolean(instance?.vnode.props?.onDismiss);

// `action` is intentionally omitted from InlineAlertProps (the alert has no
// action slot), so it isn't a slot either; the filter keeps a caller from
// smuggling one through. A bound `@dismiss` listener is forwarded to the banner,
// which then shows its dismiss button.
const slots = defineSlots<{
  /** Body content; mirrors React `children`. */
  default?(): unknown;
  /** Overrides the composition's glyph (`icon`). */
  icon?(): unknown;
  /** Replaces `title`. */
  title?(): unknown;
}>();
const forwardedSlotNames = computed(
  () => Object.keys(slots).filter((name) => name !== 'action') as (keyof typeof slots)[],
);
</script>

<template>
  <PremiumBanner v-bind="props" v-on="dismissible() ? { dismiss: () => emit('dismiss') } : {}">
    <template v-for="name in forwardedSlotNames" :key="name" #[name]><slot :name="name" /></template>
  </PremiumBanner>
</template>
