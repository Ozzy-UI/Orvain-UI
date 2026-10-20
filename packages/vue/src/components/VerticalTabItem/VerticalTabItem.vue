<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconArrowRightSm, iconDashboard } from '@orvain/icons';
import { moduleClass } from '@orvain/utils';
import styles from '@orvain/styles/components/VerticalTabItem/VerticalTabItem.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🧩 Type" axis — Fill (rounded card) vs Outline (left accent rail, square). */
export type VerticalTabItemVariant = 'fill' | 'outline';

/** Figma "🎨 Appearance" axis — drives active/hover surface + raised ring colour. */
export type VerticalTabItemAppearance = 'grey' | 'light' | 'brand';

/** Figma "↔️ Alignment" axis — Left (fixed width, label grows) vs Centered (hug, centred). */
export type VerticalTabItemAlignment = 'left' | 'centered';

/** Figma "🖱️ State" axis. `hover` also fires via real `:hover` on a non-active item;
 *  `default` is the resting state. (Active is the separate `active` prop.) */
export type VerticalTabItemState = 'default' | 'hover';

export interface VerticalTabItemProps {
  /** Label text (Figma "edit text"). Overridden by the default slot when provided. */
  label?: string;
  /** Figma "🧩 Type" — `fill` rounded card or `outline` left-rail box. */
  variant?: VerticalTabItemVariant;
  /** Figma "🎨 Appearance" — grey / light / brand. */
  appearance?: VerticalTabItemAppearance;
  /** Figma "↔️ Alignment" — `left` (fills width, label grows) or `centered` (hug). */
  alignment?: VerticalTabItemAlignment;
  /** Figma "✨ Fancy Style" — adds the skeuomorphic drop shadow to hover + active. */
  fancy?: boolean;
  /** Figma "💊 Pill" — fully-rounded (999px) corners. */
  pill?: boolean;
  /** Figma "🟢 Active" — the currently selected item. Reflected as `aria-selected`. */
  active?: boolean;
  /** Figma "🖱️ State" — force a transient visual state (stories / design parity). */
  state?: VerticalTabItemState;
  /** Figma "left icon" — render the leading glyph (default true). */
  leftIcon?: boolean;
  /** Figma "right icon" — render the trailing arrow in its white circle (default false). */
  rightIcon?: boolean;
  /** Figma "number" — count rendered in the red badge. Shown when provided. */
  count?: number;
  type?: 'button' | 'submit' | 'reset';
  /** Native disabled (or `aria-disabled` on a link) — muted, no hover. */
  disabled?: boolean;
  /** Renders the item as a link (`<a href>`) for sidebar navigation — implies
   *  `nav`. A disabled link drops its `href` and is exposed as `aria-disabled`. */
  href?: string;
  /** Navigation semantics (sidebar use): no `role="tab"` / `aria-selected`;
   *  `active` is exposed as `aria-current="page"` instead. Implied by `href`. */
  nav?: boolean;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <VerticalTabItem :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<VerticalTabItemProps>(), {
  variant: 'fill',
  appearance: 'grey',
  alignment: 'left',
  fancy: false,
  pill: false,
  active: false,
  state: 'default',
  leftIcon: true,
  rightIcon: false,
  disabled: false,
  nav: false,
  type: 'button',
});
const { ariaLabel } = useAriaLabel();

defineSlots<{
  /** Label override. */
  default?(): unknown;
  /** Figma "swap left" — leading glyph override (defaults to the dashboard icon). */
  leadingIcon?(): unknown;
  /** Figma "swap right" — trailing glyph override (defaults to the flat arrow). */
  trailingIcon?(): unknown;
}>();

const classes = computed(() =>
  clsx(
    styles.root,
    moduleClass(styles, props.variant),
    styles[props.appearance],
    props.alignment === 'centered' && styles.centered,
    props.fancy && styles.fancy,
    props.pill && styles.pill,
    props.active && styles.active,
    props.state === 'hover' && styles.stateHover,
  ),
);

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
    :data-state="active ? 'active' : state"
  >
    <span v-if="active && variant !== 'outline'" :class="styles.surface" data-tab-indicator="" aria-hidden="true" />
    <template v-if="leftIcon">
      <slot name="leadingIcon">
        <IconBase :icon="iconDashboard" :size="20" :stroke-width="1.5" :class="styles.leadingIcon" v-bind="iconProps ?? {}" />
      </slot>
    </template>
    <span :class="styles.label"><slot>{{ label }}</slot></span>
    <span v-if="count != null" :class="styles.badge">{{ count }}</span>
    <span v-if="rightIcon" :class="styles.arrow" aria-hidden="true">
      <slot name="trailingIcon">
        <IconBase :icon="iconArrowRightSm" :size="14" :stroke-width="16 / 14" v-bind="iconProps ?? {}" />
      </slot>
    </span>
  </component>
</template>
