<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconArrowRightSm, iconDashboard } from '@orvain/icons';
import styles from '@orvain/styles/components/HorizontalTabItem/HorizontalTabItem.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🔳 Weight" axis — drives the active indicator only. */
export type HorizontalTabItemWeight = 'default' | 'thick';

/** Visual-state override for design parity. `hover` also fires via real
 *  `:hover` on a non-active tab; `active` is the real `active` prop. */
export type HorizontalTabItemState = 'default' | 'hover';

export interface HorizontalTabItemProps {
  /** Label text (Figma "edit text"). Overridden by the default slot when provided. */
  label?: string;
  /** Figma "🖱️ State = Active" — the currently selected tab. Reflected as `aria-selected`. */
  active?: boolean;
  /** Figma "🔳 Weight" — thin underline (`default`) vs thick top-rounded bar (`thick`). */
  weight?: HorizontalTabItemWeight;
  /** Figma "left icon" — render the leading glyph. */
  leftIcon?: boolean;
  /** Figma "right icon" — render the trailing chevron. */
  rightIcon?: boolean;
  /** Figma "number" — count rendered in the red badge. Shown when provided. */
  count?: number;
  /** Force a transient visual state (stories / design parity). */
  state?: HorizontalTabItemState;
  type?: 'button' | 'submit' | 'reset';
  /** Native disabled (or `aria-disabled` on a link) — muted, no hover. */
  disabled?: boolean;
  /** Renders the item as a link (`<a href>`) for page navigation — implies
   *  `nav`. A disabled link drops its `href` and is exposed as `aria-disabled`. */
  href?: string;
  /** Navigation semantics (page-nav use): no `role="tab"` / `aria-selected`;
   *  `active` is exposed as `aria-current="page"` instead. Implied by `href`. */
  nav?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <HorizontalTabItem :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<HorizontalTabItemProps>(), {
  active: false,
  weight: 'default',
  leftIcon: true,
  rightIcon: true,
  state: 'default',
  type: 'button',
  disabled: false,
  nav: false,
});
const { ariaLabel } = useAriaLabel();

defineSlots<{
  /** Label override. */
  default?(): unknown;
  /** Figma "swap left" — leading glyph override (defaults to the dashboard icon). */
  leadingIcon?(): unknown;
  /** Figma "swap right" — trailing glyph override (defaults to the flat chevron). */
  trailingIcon?(): unknown;
}>();

const classes = computed(() =>
  clsx(
    styles.root,
    props.active && styles.active,
    props.state === 'hover' && styles.stateHover,
  ),
);

const dataState = computed(() => (props.active ? 'active' : props.state));
const isLink = computed(() => props.href != null);

// Tabs expose the selection as aria-selected; navigation items as aria-current.
// Links get href / aria-disabled; buttons get type / native disabled.
const elementAttrs = computed(() => ({
  ...(props.nav || isLink.value
    ? { 'aria-current': props.active ? 'page' : undefined }
    : { role: 'tab', 'aria-selected': props.active }),
  ...(isLink.value
    ? { href: props.disabled ? undefined : props.href, 'aria-disabled': props.disabled || undefined }
    : { type: props.type, disabled: props.disabled }),
}));
</script>

<template>
  <component
    :is="isLink ? 'a' : 'button'"
    :class="classes"
    v-bind="elementAttrs"
    :aria-label="ariaLabel"
    :data-state="dataState"
    :data-weight="weight"
  >
    <template v-if="leftIcon">
      <slot name="leadingIcon">
        <IconBase :icon="iconDashboard" :size="20" :stroke-width="1.5" :class="styles.leadingIcon" v-bind="iconProps ?? {}" />
      </slot>
    </template>
    <span :class="styles.text">
      <span :class="styles.label"><slot>{{ label }}</slot></span>
      <span v-if="count != null" :class="styles.badge">{{ count }}</span>
    </span>
    <span v-if="rightIcon" :class="styles.arrow" aria-hidden="true">
      <slot name="trailingIcon">
        <IconBase :icon="iconArrowRightSm" :size="16" :stroke-width="1" v-bind="iconProps ?? {}" />
      </slot>
    </span>
    <span v-if="active" :class="styles.indicator" data-tab-indicator="" aria-hidden="true" />
  </component>
</template>
