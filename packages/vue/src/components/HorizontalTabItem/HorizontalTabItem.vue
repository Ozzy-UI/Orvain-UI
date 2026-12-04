<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconArrowDownRounded, iconArrowRightSm, iconDashboard } from '@orvain/icons';
import Badge from '../Badge/Badge.vue';
import RollText from '../RollText/RollText.vue';
import { rollingCountClass } from '../../internal/rollingCount';
import styles from '@orvain/styles/components/HorizontalTabItem/HorizontalTabItem.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🔳 Weight" axis — drives the active indicator only. */
export type HorizontalTabItemWeight = 'default' | 'thick';

/** Visual-state override for design parity. `hover` also fires via real
 *  `:hover` on a non-active tab; `active` is the real `active` prop. */
export type HorizontalTabItemState = 'default' | 'hover';

/**
 * Look of the tab. `line` (default) is Figma's: a brand underline 14px below the row, in a
 * ruled strip. `underline` is the quiet text tab (34px, ink text, a 2px ink line directly under
 * the active tab, a wash on hover). `pill` is a 32px tab whose active tab sits on a soft pill
 * that slides between tabs. In both, a count is a muted figure, not the red badge.
 */
export type HorizontalTabItemLook = 'line' | 'underline' | 'pill';

/**
 * How the count of an `underline` or `pill` tab is drawn: `plain` a muted figure (default),
 * `pill` a small grey pill, `brand` the same pill in the brand fill. The `line` look always
 * draws Figma's red badge.
 */
export type HorizontalTabItemCountLook = 'plain' | 'pill' | 'brand';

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
  /** Look of the tab, see {@link HorizontalTabItemLook}. Default `line`. */
  look?: HorizontalTabItemLook;
  /** How the count is drawn in the `underline` and `pill` looks, see {@link HorizontalTabItemCountLook}. Default `plain`. */
  countLook?: HorizontalTabItemCountLook;
  /**
   * A 5px dot after the label, for a tab that holds something (a section with text). `true`
   * shows it, `false` keeps its place empty so the tab does not change width when it appears,
   * omitted draws no dot. Decoration: name the state in the label or the panel.
   */
  dot?: boolean;
  /** The count rolls: its digits slide to the new figure. Needs `count`. */
  rollCount?: boolean;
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
  /**
   * Menu trigger (a navbar link that opens a panel): no `role="tab"`, the trailing mark is a
   * small chevron that turns over while `open`, and `open` is exposed as `aria-expanded`.
   * For the `underline` and `pill` looks; pass `:left-icon="false"` for a text link.
   */
  menu?: boolean;
  /** With `menu`: the panel it opens is showing. Holds the hover ink and turns the chevron. */
  open?: boolean | undefined;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <HorizontalTabItem :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<HorizontalTabItemProps>(), {
  active: false,
  weight: 'default',
  leftIcon: true,
  rightIcon: true,
  look: 'line',
  countLook: 'plain',
  dot: undefined,
  rollCount: false,
  state: 'default',
  type: 'button',
  disabled: false,
  nav: false,
  menu: false,
  open: undefined,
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
    props.look === 'underline' && styles.appearanceUnderline,
    props.look === 'pill' && styles.appearancePill,
    props.state === 'hover' && styles.stateHover,
    props.menu && styles.menuTrigger,
  ),
);

const dataState = computed(() => (props.active ? 'active' : props.state));
const isLink = computed(() => props.href != null);

// Tabs expose the selection as aria-selected; navigation items as aria-current.
// Links get href / aria-disabled; buttons get type / native disabled.
const elementAttrs = computed(() => ({
  ...(props.menu
    ? { 'aria-expanded': props.open ?? false }
    : props.nav || isLink.value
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
      <template v-if="count != null">
        <Badge v-if="look === 'line'" :class="styles.countBadge" intent="error" appearance="fill" type="numberOnly" pill :count="count" :roll-count="rollCount" />
        <span v-else :class="clsx(styles.badge, countLook === 'pill' && styles.countPill, countLook === 'brand' && styles.countBrand)">
          <RollText v-if="rollCount" look="digits" :value="count" :class="rollingCountClass" />
          <template v-else>{{ count }}</template>
        </span>
      </template>
    </span>
    <span v-if="dot !== undefined" :class="clsx(styles.dot, dot && styles.dotOn)" aria-hidden="true" />
    <span v-if="rightIcon" :class="styles.arrow" aria-hidden="true">
      <slot name="trailingIcon">
        <IconBase v-if="menu" :icon="iconArrowDownRounded" :size="14" :stroke-width="1.6" v-bind="iconProps ?? {}" />
        <IconBase v-else :icon="iconArrowRightSm" :size="16" :stroke-width="1" v-bind="iconProps ?? {}" />
      </slot>
    </span>
    <span v-if="active" :class="styles.indicator" data-tab-indicator="" aria-hidden="true" />
  </component>
</template>
