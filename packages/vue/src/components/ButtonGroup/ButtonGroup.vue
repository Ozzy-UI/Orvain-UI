<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, ref } from 'vue';
import { buttonGroupAppearanceKey, buttonGroupDisabledKey } from './keys';
import { clsx } from 'clsx';
import { slideTabIndicator } from '../../internal/tabIndicatorSlide';
import styles from '@orvain/styles/components/ButtonGroup/ButtonGroup.module.css';

/** Figma "Size" axis — `sm` = Small (36), `xs` = X-Small (32), `2xs` = 2X-Small (28). */
export type ButtonGroupSize = 'sm' | 'xs' | '2xs';

/**
 * Visual family.
 * - `default` — Figma "Button Group [1.0]" (5158:17180): connected items in one outlined box.
 * - `v2` — Figma "Button Group v2 [1.0]" (5166:10658): pill items on a grey track,
 *   with optional `start` / `end` actions, `separated` and `fancy` axes.
 */
export type ButtonGroupVariant = 'default' | 'v2';

export interface ButtonGroupProps {
  /** Figma "Size" axis. Defaults to `sm` (Small, 36px). */
  size?: ButtonGroupSize;
  /** Disables every child item. Equivalent to setting `disabled` on each `ButtonGroupItem`. */
  disabled?: boolean;
  /** Visual family. Defaults to `default` (Figma Button Group [1.0]). */
  variant?: ButtonGroupVariant;
  /** `v2` only — Figma "Separated": `start` / `end` sit outside the grey track, 12px apart. */
  separated?: boolean;
  /** `v2` only — Figma "Fancy": skeuomorphic shadows on active items and enabled actions. */
  fancy?: boolean;
  /** `v2` only — Figma "Neutral Grey/Dark" item appearance (dark active item). */
  neutral?: boolean;
  /** The selected item's fill slides over from the previously selected item
   *  (sliding view tabs). Selection still comes from each item's `selected`. */
  slide?: boolean;
}

const props = withDefaults(defineProps<ButtonGroupProps>(), {
  size: 'sm',
  disabled: false,
  variant: 'default',
  separated: false,
  fancy: false,
  neutral: false,
  slide: false,
});

provide(buttonGroupDisabledKey, computed(() => props.disabled));

const isV2 = computed(() => props.variant === 'v2');
const isSeparated = computed(() => isV2.value && props.separated);

provide(
  buttonGroupAppearanceKey,
  computed(() => ({
    variant: props.variant,
    neutral: isV2.value && props.neutral,
    fancy: isV2.value && props.fancy,
    slide: props.slide,
  })),
);

/* Items update their own `aria-pressed` without re-rendering the group, so the
   group watches the DOM: when the pressed item changes, its fill slides over. */
const rootEl = ref<HTMLElement | null>(null);
let selected: Element | null = null;
let observer: MutationObserver | null = null;
onMounted(() => {
  const root = rootEl.value;
  if (!props.slide || !root || typeof MutationObserver === 'undefined') return;
  selected = root.querySelector('[aria-pressed="true"]');
  observer = new MutationObserver(() => {
    const current = root.querySelector('[aria-pressed="true"]');
    const previous = selected;
    selected = current;
    if (previous && current && previous !== current && previous.isConnected) {
      slideTabIndicator(previous, current);
    }
  });
  observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed'] });
});
onBeforeUnmount(() => observer?.disconnect());

defineSlots<{
  default?(): unknown;
  /** Rendered before the items — in `v2`, the Figma "Previous" action
   *  (`<ButtonGroupItem kind="secondaryAction">`). */
  start?(): unknown;
  /** Rendered after the items — in `v2`, the Figma "Next" action
   *  (`<ButtonGroupItem kind="primaryAction">`). */
  end?(): unknown;
}>();

const rootClass = computed(() =>
  clsx(
    styles.root,
    isV2.value && styles.v2,
    isSeparated.value && styles.separated,
    props.disabled && styles.disabled,
    props.slide && styles.slide,
  ),
);
</script>

<template>
  <div
    ref="rootEl"
    :class="rootClass"
    role="group"
    :data-size="size"
    :aria-disabled="disabled || undefined"
  >
    <slot name="start" />
    <div v-if="isSeparated" :class="styles.track"><slot /></div>
    <slot v-else />
    <slot name="end" />
  </div>
</template>
