<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, useSlots } from 'vue';
import { slotText } from '../../internal/slotContent';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/FlatButton/FlatButtonRaised.module.css';
import mirror from '@orvain/styles/components/Icon/IconBase.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Intents the raised face draws. */
export type FlatButtonRaisedIntent = 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'inverseOnDark';
/** Fixed scale of the raised face: 2xs 24 · xs 32 · sm 40 · md 48 · lg 60 · xl 72. Omit to follow the viewport (32 / 40 / 48px). */
export type FlatButtonRaisedSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
type RaisedState = 'default' | 'hover' | 'focused' | 'pressed';

/**
 * The raised (skeuomorphic) face of `FlatButton depth="raised"`: a solid fill with a
 * highlight and soft drops, flat on press. Internal; reach it through FlatButton.
 */
export interface FlatButtonRaisedProps {
  label?: string;
  variant: 'primary' | 'secondary';
  intent: FlatButtonRaisedIntent;
  pill?: boolean;
  leftIcon?: boolean;
  rightIcon?: boolean;
  onlyIcon?: boolean;
  disabled?: boolean;
  state?: RaisedState;
  size?: FlatButtonRaisedSize | undefined;
  translucent?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  type?: 'button' | 'submit' | 'reset';
}

const props = withDefaults(defineProps<FlatButtonRaisedProps>(), {
  pill: false,
  leftIcon: true,
  rightIcon: true,
  onlyIcon: false,
  disabled: false,
  state: 'default',
  size: undefined,
  translucent: false,
  href: undefined,
  type: 'button',
});
const { ariaLabel } = useAriaLabel();

const sizeClassMap: Record<FlatButtonRaisedSize, string> = {
  '2xs': styles.sizeXxs ?? '',
  xs: styles.sizeXs ?? '',
  sm: styles.sizeSm ?? '',
  md: styles.sizeMd ?? '',
  lg: styles.sizeLg ?? '',
  xl: styles.sizeXl ?? '',
};

const stateClassMap: Record<Exclude<RaisedState, 'default'>, string> = {
  hover: styles.stateHover ?? '',
  focused: styles.stateFocused ?? '',
  pressed: styles.statePressed ?? '',
};

defineSlots<{
  default?(): unknown;
  swapLeftIcon?(): unknown;
  swapRightIcon?(): unknown;
  swapSoloIcon?(): unknown;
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

/* Plain label text (the `label` prop or a text-only default slot): it ends in "…" when cut, and its full text is the tooltip. */
function labelText(): string | undefined {
    const nodes = slots.default?.();
    if (!nodes) return props.label || undefined;
    return slotText(nodes)?.trim() || undefined;
}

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
    props.state !== 'default' && stateClassMap[props.state as Exclude<RaisedState, 'default'>],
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
    :is="href !== undefined ? 'a' : 'button'"
    :class="classes"
    :type="href === undefined ? type : undefined"
    :href="href !== undefined && !disabled ? href : undefined"
    :target="href !== undefined ? target : undefined"
    :rel="href !== undefined ? rel : undefined"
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
        <slot name="swapSoloIcon">
          <slot name="swapLeftIcon">
            <!-- Figma 'arrow-down' — the default only-icon glyph -->
            <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M8.1665 11.6667L13.1749 16.6751C13.6305 17.1306 14.3692 17.1306 14.8248 16.6751L19.8332 11.6667" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </slot>
        </slot>
      </span>
      <template v-else>
        <span v-if="showLeftIcon" :class="styles.iconSlot" aria-hidden="true">
          <slot name="swapLeftIcon">
            <!-- Figma 'arrow-left' -->
            <svg :class="mirror.mirrorRtl" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M16.3335 8.16667L11.3251 13.1751C10.8695 13.6306 10.8695 14.3694 11.3251 14.825L16.3335 19.8333" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </slot>
        </span>
        <span :class="[styles.label, labelText() && styles.labelText]" @pointerenter="titleWhenCut"><slot>{{ label }}</slot></span>
        <span v-if="showRightIcon" :class="styles.iconSlot" aria-hidden="true">
          <slot name="swapRightIcon">
            <!-- Figma 'arrow-right' -->
            <svg :class="mirror.mirrorRtl" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M11.6665 8.16667L16.6749 13.1751C17.1305 13.6306 17.1305 14.3694 16.6749 14.825L11.6665 19.8333" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </slot>
        </span>
      </template>
    </span>
  </component>
</template>
