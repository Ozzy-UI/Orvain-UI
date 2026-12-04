<script setup lang="ts">
import FlatButton from '../FlatButton/FlatButton.vue';

/** @deprecated Use `FlatButton depth="raised"`. The unused `tertiary` look is gone. */
export type SkeuomorphicButtonVariant = 'primary' | 'secondary';
/** @deprecated Use `FlatButton depth="raised"` with `FlatButtonIntent`. */
export type SkeuomorphicButtonIntent = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'inverseOnDark';
/** @deprecated Use `FlatButton depth="raised"`. */
export type SkeuomorphicButtonState = 'default' | 'hover' | 'focused' | 'pressed';
/** @deprecated Use `FlatButton depth="raised"` with `size` (2xs 24 · xs 32 · sm 40 · md 48 · lg 60 · xl 72). */
export type SkeuomorphicButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

/** @deprecated Use `FlatButton depth="raised"`. */
export interface SkeuomorphicButtonProps {
  label?: string;
  variant?: SkeuomorphicButtonVariant;
  intent?: SkeuomorphicButtonIntent;
  pill?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  onlyIcon?: boolean;
  disabled?: boolean;
  state?: SkeuomorphicButtonState;
  size?: SkeuomorphicButtonSize;
  translucent?: boolean;
  as?: 'button' | 'a';
  href?: string;
  type?: 'button' | 'submit' | 'reset';
}

/**
 * @deprecated Use `<FlatButton depth="raised">`: the same face, now an option of FlatButton.
 * This wrapper maps the old props (`onlyIcon`, `as="a"`, default intent `neutral`) and will be removed in a later major.
 */
withDefaults(defineProps<SkeuomorphicButtonProps>(), {
  variant: 'primary',
  intent: 'neutral',
  pill: false,
  leftIcon: true,
  rightIcon: true,
  onlyIcon: false,
  disabled: false,
  state: 'default',
  size: undefined,
  translucent: false,
  as: 'button',
  href: undefined,
  type: 'button',
});

defineSlots<{
  default?(): unknown;
  swapLeftIcon?(): unknown;
  swapRightIcon?(): unknown;
}>();
</script>

<template>
  <FlatButton
    depth="raised"
    :variant="variant"
    :intent="intent"
    :label="label"
    :pill="pill"
    :left-icon="leftIcon"
    :right-icon="rightIcon"
    :icon-only="onlyIcon"
    :disabled="disabled"
    :state="state"
    :size="size"
    :translucent="translucent"
    :href="as === 'a' ? (href ?? '') : undefined"
    :type="type"
  >
    <template v-if="$slots.default" #default><slot /></template>
    <template v-if="$slots.swapLeftIcon" #swapLeftIcon><slot name="swapLeftIcon" /></template>
    <template v-if="$slots.swapRightIcon" #swapRightIcon><slot name="swapRightIcon" /></template>
  </FlatButton>
</template>
