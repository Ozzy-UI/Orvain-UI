<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/LinkButton/LinkButton.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type LinkButtonIntent =
  | 'neutral'
  | 'inverseOnDark'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'placeholder';
/** Forced visual state — for docs / visual tests only, not product code. */
export type LinkButtonState = 'default' | 'hover' | 'focused' | 'pressed';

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
const { ariaLabel } = useAriaLabel();

const stateClassMap: Record<Exclude<LinkButtonState, 'default'>, string> = {
  hover: styles.stateHover ?? '',
  focused: styles.stateFocused ?? '',
  pressed: styles.statePressed ?? '',
};

defineSlots<{
  default?(): unknown;
  swapLeftIcon?(): unknown;
  swapRightIcon?(): unknown;
}>();

const emit = defineEmits<{
  click: [event: MouseEvent];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
  keydown: [event: KeyboardEvent];
  mousedown: [event: MouseEvent];
  mouseup: [event: MouseEvent];
}>();

const slots = useSlots();

const isLink = computed(() => props.href !== undefined);

const intentClass = computed(() => {
  switch (props.intent) {
    case 'inverseOnDark': return styles.intentInverseOnDark;
    case 'brand':         return styles.intentBrand;
    case 'success':       return styles.intentSuccess;
    case 'warning':       return styles.intentWarning;
    case 'error':         return styles.intentError;
    case 'placeholder':   return styles.intentPlaceholder;
    default:              return undefined;
  }
});

const classes = computed(() =>
  clsx(
    styles.button,
    intentClass.value,
    props.defaultUnderline && styles.underline,
    props.disabled && styles.disabled,
    props.state !== 'default' && stateClassMap[props.state as Exclude<LinkButtonState, 'default'>],
  ),
);

const showLeftIcon = computed(() => props.leftIcon || !!slots.swapLeftIcon);
const showRightIcon = computed(() => props.rightIcon || !!slots.swapRightIcon);

function onClick(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('click', event);
}
function onFocus(event: FocusEvent) { emit('focus', event); }
function onBlur(event: FocusEvent) { emit('blur', event); }
function onKeydown(event: KeyboardEvent) { emit('keydown', event); }
function onMousedown(event: MouseEvent) {
  if (props.disabled) return;
  emit('mousedown', event);
}
function onMouseup(event: MouseEvent) {
  if (props.disabled) return;
  emit('mouseup', event);
}
</script>

<!-- Disabled link: drop href (not followable) but keep the link role. -->
<template>
  <component
    :is="isLink ? 'a' : 'button'"
    :class="classes"
    :type="isLink ? undefined : type"
    :href="isLink && !disabled ? href : undefined"
    :target="isLink ? target : undefined"
    :rel="isLink ? rel : undefined"
    :role="isLink && disabled ? 'link' : undefined"
    :aria-disabled="disabled || undefined"
    :aria-label="ariaLabel"
    :tabindex="disabled ? -1 : undefined"
    @click="onClick"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeydown"
    @mousedown="onMousedown"
    @mouseup="onMouseup"
  >
    <span v-if="showLeftIcon" :class="styles.iconSlot" aria-hidden="true">
      <slot name="swapLeftIcon">
        <!-- Figma chevron: 12-unit viewBox, 0.8 stroke (≈1.9px at 28px), round caps. -->
        <svg width="28" height="28" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M7 3.5L4.854 5.646a.5.5 0 000 .708L7 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </slot>
    </span>
    <span :class="styles.label"><slot>{{ label }}</slot></span>
    <span v-if="showRightIcon" :class="styles.iconSlot" aria-hidden="true">
      <slot name="swapRightIcon">
        <svg width="28" height="28" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M5 3.5L7.146 5.646a.5.5 0 010 .708L5 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </slot>
    </span>
  </component>
</template>
