<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/FlatTertiaryButton/FlatTertiaryButton.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type FlatTertiaryButtonIntent =
  | 'neutral'
  | 'inverseOnDark'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error';

export type FlatTertiaryButtonState =
  | 'default'
  | 'hover'
  | 'focused'
  | 'active'
  | 'active-tint'
  | 'disabled';

/** Figma "Component Tokens" size modes: 2xs 24 · xs 32 · sm 40 · md 44 · lg 48 · xl 52. */
export type FlatTertiaryButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface FlatTertiaryButtonProps {
  label?: string;
  intent?: FlatTertiaryButtonIntent;
  state?: FlatTertiaryButtonState;
  /** Defaults to `xl` (52px). */
  size?: FlatTertiaryButtonSize;
  /** Icon-only buttons have no visible label — pass `aria-label`. */
  onlyIcon?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  disabled?: boolean;
  as?: 'button' | 'a';
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<FlatTertiaryButtonProps>(), {
  intent: 'neutral',
  state: 'default',
  size: 'xl',
  onlyIcon: false,
  leftIcon: true,
  rightIcon: true,
  disabled: false,
  as: 'button',
  type: 'button',
});
const { ariaLabel } = useAriaLabel();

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

const intentClassMap: Record<FlatTertiaryButtonIntent, string> = {
  neutral: styles.intentNeutral as string,
  inverseOnDark: styles.intentInverseOnDark as string,
  brand: styles.intentBrand as string,
  success: styles.intentSuccess as string,
  warning: styles.intentWarning as string,
  error: styles.intentError as string,
};

const stateClassMap: Record<Exclude<FlatTertiaryButtonState, 'default'>, string> = {
  hover: styles.stateHover as string,
  focused: styles.stateFocused as string,
  active: styles.stateActive as string,
  'active-tint': styles.stateActiveTint as string,
  disabled: styles.disabled as string,
};

// xl is the .root default — no class needed.
const sizeClassMap: Record<Exclude<FlatTertiaryButtonSize, 'xl'>, string> = {
  '2xs': styles.sizeXxs as string,
  xs: styles.sizeXs as string,
  sm: styles.sizeSm as string,
  md: styles.sizeMd as string,
  lg: styles.sizeLg as string,
};

const effectiveState = computed<FlatTertiaryButtonState>(() =>
  props.disabled ? 'disabled' : props.state,
);
const isVisuallyDisabled = computed(() => effectiveState.value === 'disabled');
const stateForced = computed(() => effectiveState.value !== 'default');

const classes = computed(() =>
  clsx(
    styles.root,
    intentClassMap[props.intent],
    props.size !== 'xl' && sizeClassMap[props.size],
    props.onlyIcon && styles.onlyIcon,
    stateForced.value && effectiveState.value !== 'disabled' && styles.stateForced,
    effectiveState.value !== 'default' && stateClassMap[effectiveState.value],
  ),
);

const showLeftIcon = computed(
  () => !props.onlyIcon && (props.leftIcon || !!slots.swapLeftIcon),
);
const showRightIcon = computed(
  () => !props.onlyIcon && (props.rightIcon || !!slots.swapRightIcon),
);

function onClick(event: MouseEvent) {
  if (isVisuallyDisabled.value) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('click', event);
}
function onFocus(event: FocusEvent) {
  emit('focus', event);
}
function onBlur(event: FocusEvent) {
  emit('blur', event);
}
function onKeydown(event: KeyboardEvent) {
  emit('keydown', event);
}
function onMousedown(event: MouseEvent) {
  if (isVisuallyDisabled.value) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('mousedown', event);
}
function onMouseup(event: MouseEvent) {
  if (isVisuallyDisabled.value) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  emit('mouseup', event);
}
</script>

<template>
  <component
    :is="as"
    :class="classes"
    :type="as === 'button' ? type : undefined"
    :href="as === 'a' && !isVisuallyDisabled ? href : undefined"
    :target="as === 'a' ? target : undefined"
    :rel="as === 'a' ? rel : undefined"
    :aria-disabled="isVisuallyDisabled || undefined"
    :aria-label="ariaLabel ?? (onlyIcon ? label : undefined)"
    :tabindex="isVisuallyDisabled ? -1 : undefined"
    @click="onClick"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeydown"
    @mousedown="onMousedown"
    @mouseup="onMouseup"
  >
    <template v-if="onlyIcon">
      <!-- The icon is always decorative — the button's name comes from `aria-label`.
           Previously `:aria-hidden="ariaLabel ? undefined : true"`, which hid the
           only content precisely when no label was supplied. -->
      <span :class="styles.iconSlot" aria-hidden="true">
        <slot name="swapLeftIcon">
          <slot>
            <svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M3.5 5L5.64645 7.14645C5.8417 7.3417 6.1583 7.3417 6.35355 7.14645L8.5 5" stroke="currentColor" stroke-width="0.857" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </slot>
        </slot>
      </span>
    </template>
    <template v-else>
      <span v-if="showLeftIcon" :class="styles.iconSlot" aria-hidden="true">
        <slot name="swapLeftIcon">
          <svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M7 3.5L4.85356 5.64645C4.65829 5.8417 4.65829 6.1583 4.85356 6.35355L7 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </slot>
      </span>
      <span :class="styles.label"><slot>{{ label }}</slot></span>
      <span v-if="showRightIcon" :class="styles.iconSlot" aria-hidden="true">
        <slot name="swapRightIcon">
          <svg viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M5 3.5L7.14645 5.64645C7.3417 5.8417 7.3417 6.1583 7.14645 6.35355L5 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </slot>
      </span>
    </template>
  </component>
</template>
