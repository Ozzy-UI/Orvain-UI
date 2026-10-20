<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/SkeuomorphicButton/SkeuomorphicButton.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type SkeuomorphicButtonVariant = 'primary' | 'secondary' | 'tertiary';
export type SkeuomorphicButtonIntent =
  | 'neutral'
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'inverseOnDark';
export type SkeuomorphicButtonState = 'default' | 'hover' | 'focused' | 'pressed';
/**
 * Pins the Figma button scale (Button/Scale-Primary+Secondary) instead of
 * following the viewport: 2xs 24 · xs 32 · sm 40 · md 48 · lg 60 · xl 72.
 * Without it the button follows the Figma breakpoints: mobile (<768px) xs 32,
 * tablet (≥768px) sm 40, desktop (≥1024px) md 48. The 24/60/72px scales are
 * only reachable through this prop.
 */
export type SkeuomorphicButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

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
  /**
   * Fixed Figma scale. Omit (default) to keep the viewport-driven scale
   * (32px mobile · 40px tablet · 48px desktop). E.g. `md` = 48px, the
   * Profile Stats card button; `lg` / `xl` for 60 / 72px hero CTAs.
   */
  size?: SkeuomorphicButtonSize;
  /**
   * Translucent Neutrals/Overlays/White face with no ring, for use on photos
   * (the "$650" button on the Vacation cards). Pair with `intent="inverseOnDark"`.
   */
  translucent?: boolean;
  as?: 'button' | 'a';
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<SkeuomorphicButtonProps>(), {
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
  type: 'button',
});
const { ariaLabel } = useAriaLabel();

const sizeClassMap: Record<SkeuomorphicButtonSize, string> = {
  '2xs': styles.sizeXxs ?? '',
  xs: styles.sizeXs ?? '',
  sm: styles.sizeSm ?? '',
  md: styles.sizeMd ?? '',
  lg: styles.sizeLg ?? '',
  xl: styles.sizeXl ?? '',
};

const stateClassMap: Record<Exclude<SkeuomorphicButtonState, 'default'>, string> = {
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

const classes = computed(() =>
  clsx(
    styles.button,
    styles[`variant${props.variant.charAt(0).toUpperCase()}${props.variant.slice(1)}` as keyof typeof styles],
    styles[`intent${props.intent.charAt(0).toUpperCase()}${props.intent.slice(1)}` as keyof typeof styles],
    props.pill && styles.pill,
    props.size && sizeClassMap[props.size],
    props.translucent && styles.translucent,
    props.onlyIcon && styles.onlyIcon,
    props.disabled && styles.disabled,
    props.state !== 'default' && stateClassMap[props.state as Exclude<SkeuomorphicButtonState, 'default'>],
  ),
);

const showLeftIcon = computed(() => !props.onlyIcon && (props.leftIcon || !!slots.swapLeftIcon));
const showRightIcon = computed(() => !props.onlyIcon && (props.rightIcon || !!slots.swapRightIcon));

function onClick(event: MouseEvent) {
  if (props.disabled) {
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
  if (props.disabled) return;
  emit('mousedown', event);
}
function onMouseup(event: MouseEvent) {
  if (props.disabled) return;
  emit('mouseup', event);
}
</script>

<template>
  <component
    :is="as"
    :class="classes"
    :type="as === 'button' ? type : undefined"
    :href="as === 'a' && !disabled ? href : undefined"
    :target="as === 'a' ? target : undefined"
    :rel="as === 'a' ? rel : undefined"
    :aria-disabled="disabled || undefined"
    :aria-label="ariaLabel ?? (onlyIcon ? label : undefined)"
    :tabindex="disabled ? -1 : undefined"
    @click="onClick"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeydown"
    @mousedown="onMousedown"
    @mouseup="onMouseup"
  >
    <!-- Figma chevron glyphs (28-unit viewBox, stroke 2, rounded tip). The SVG
         has no fixed size: `.iconSlot svg` makes it follow the slot. -->
    <span :class="styles.face">
      <span v-if="onlyIcon" :class="styles.iconSlot" aria-hidden="true">
        <slot name="swapLeftIcon">
          <!-- Figma 'arrow-down' — the default only-icon glyph -->
          <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M8.1665 11.6667L13.1749 16.6751C13.6305 17.1306 14.3692 17.1306 14.8248 16.6751L19.8332 11.6667" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </slot>
      </span>
      <template v-else>
        <span v-if="showLeftIcon" :class="styles.iconSlot" aria-hidden="true">
          <slot name="swapLeftIcon">
            <!-- Figma 'arrow-left' -->
            <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M16.3335 8.16667L11.3251 13.1751C10.8695 13.6306 10.8695 14.3694 11.3251 14.825L16.3335 19.8333" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </slot>
        </span>
        <span :class="styles.label"><slot>{{ label }}</slot></span>
        <span v-if="showRightIcon" :class="styles.iconSlot" aria-hidden="true">
          <slot name="swapRightIcon">
            <!-- Figma 'arrow-right' -->
            <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M11.6665 8.16667L16.6749 13.1751C17.1305 13.6306 17.1305 14.3694 16.6749 14.825L11.6665 19.8333" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </slot>
        </span>
      </template>
    </span>
  </component>
</template>
