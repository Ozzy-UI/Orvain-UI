<script setup lang="ts">
import { computed } from 'vue';
import Link, { type LinkTone } from '../Link/Link.vue';

/**
 * @deprecated Use `Link` with `variant="standalone"` and `tone`: `neutral` → `muted`,
 * `inverseOnDark` → `inverse`; the others keep their name.
 */
export type LinkButtonIntent =
  | 'neutral'
  | 'ink'
  | 'inverseOnDark'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'placeholder';
/** @deprecated Use `LinkState`. Forced visual state — for docs / visual tests only, not product code. */
export type LinkButtonState = 'default' | 'hover' | 'focused' | 'pressed';

/**
 * @deprecated Use `Link` with `variant="standalone"`: `intent` → `tone` (`neutral` →
 * `muted`, `inverseOnDark` → `inverse`), `defaultUnderline` → `underline="always"`,
 * `leftIcon` / `#swapLeftIcon` → `leadingIcon` / `#leadingIcon`, `rightIcon` /
 * `#swapRightIcon` → `trailingIcon` / `#trailingIcon`, `label` → the default slot.
 * It draws exactly what `Link` draws.
 */
export interface LinkButtonProps {
  label?: string;
  intent?: LinkButtonIntent;
  /** Figma "Default Underline?" — underline always on, plus a hover surface. */
  defaultUnderline?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  disabled?: boolean;
  state?: LinkButtonState;
  /**
   * When set, renders a real `<a href>` (navigation: middle-click, open in new
   * tab, link role). Without it, renders `<button>` (in-page action).
   */
  href?: string;
  /** Anchor only. */
  target?: string;
  /** Anchor only. */
  rel?: string;
  /** Button only. */
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<LinkButtonProps>(), {
  intent: 'neutral',
  defaultUnderline: false,
  leftIcon: true,
  rightIcon: true,
  disabled: false,
  state: 'default',
  type: 'button',
});

defineSlots<{
  default?(): unknown;
  swapLeftIcon?(): unknown;
  swapRightIcon?(): unknown;
}>();

/* Re-emitted from Link, which only emits these when not disabled. */
const emit = defineEmits<{
  click: [event: MouseEvent];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
  mousedown: [event: MouseEvent];
  mouseup: [event: MouseEvent];
}>();

const TONE: Record<LinkButtonIntent, LinkTone> = {
  neutral: 'muted',
  ink: 'ink',
  inverseOnDark: 'inverse',
  brand: 'brand',
  success: 'success',
  warning: 'warning',
  error: 'error',
  placeholder: 'placeholder',
};
const tone = computed(() => TONE[props.intent]);
</script>

<template>
  <Link
    variant="standalone"
    :tone="tone"
    :underline="defaultUnderline ? 'always' : 'hover'"
    :leading-icon="leftIcon ? 'chevron' : 'none'"
    :trailing-icon="rightIcon ? 'chevron' : 'none'"
    :disabled="disabled"
    :state="state"
    :href="href"
    :target="target"
    :rel="rel"
    :type="type"
    @click="emit('click', $event)"
    @focus="emit('focus', $event)"
    @blur="emit('blur', $event)"
    @keydown="emit('keydown', $event)"
    @mousedown="emit('mousedown', $event)"
    @mouseup="emit('mouseup', $event)"
  >
    <template v-if="$slots.swapLeftIcon" #leadingIcon><slot name="swapLeftIcon" /></template>
    <slot>{{ label }}</slot>
    <template v-if="$slots.swapRightIcon" #trailingIcon><slot name="swapRightIcon" /></template>
  </Link>
</template>
