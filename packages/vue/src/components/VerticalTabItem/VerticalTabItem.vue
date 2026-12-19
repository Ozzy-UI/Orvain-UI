<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import Badge from '../Badge/Badge.vue';
import TooltipTrigger from '../Tooltip/TooltipTrigger.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { iconDashboard } from '@orvain/icons';
import styles from '@orvain/styles/components/VerticalTabItem/VerticalTabItem.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🎨 Appearance" axis — drives active/hover surface.
 *  `inverse` (not in Figma) fills the active item with the inverse surface:
 *  black on light themes, white in dark mode (the filled page pill). `onDark`
 *  (code-only) sits on a dark band: clear items with a faint light edge and
 *  light labels, the active one a white pill. */
export type VerticalTabItemAppearance = 'grey' | 'light' | 'inverse' | 'onDark';

/** Item scale: `md` (Figma, default) or `lg` — a 40px item with a 16px label, for top page navigation. */
export type VerticalTabItemSize = 'md' | 'lg';

/** Row shape: `default` (the Figma item), `sidebar` (the row of an app sidebar: full width,
 *  40px, 14px semi-bold label in the primary colour, 18px glyph) or `sidebarSm` (the 36px
 *  project or team row: medium weight, one-line label). */
export type VerticalTabItemRow = 'default' | 'sidebar' | 'sidebarSm';

/** Who paints the hover and active fill: the item itself (`own`, default) or its container
 *  (`shared`: one highlight slides from row to row, the item stays clear). */
export type VerticalTabItemHighlight = 'own' | 'shared';

/** Label colour of a resting item: `secondary` (Figma, default) or `primary`. */
export type VerticalTabItemLabelTone = 'secondary' | 'primary';

/** Look of the `count`, always the soft Badge: `alert` (default) in the error intent;
 *  `muted` neutral, for plain totals in a sidebar. */
export type VerticalTabItemCountTone = 'alert' | 'muted';

/** Figma "↔️ Alignment" axis — Left (fixed width, label grows) vs Centered (hug, centred). */
export type VerticalTabItemAlignment = 'left' | 'centered';

export interface VerticalTabItemProps {
  /** Label text (Figma "edit text"). Overridden by the default slot when provided. */
  label?: string;
  /** Figma "🎨 Appearance" — grey / light, plus inverse / onDark. */
  appearance?: VerticalTabItemAppearance;
  /** Figma "↔️ Alignment" — `left` (fills width, label grows) or `centered` (hug). */
  alignment?: VerticalTabItemAlignment;
  /** Figma "💊 Pill" — fully-rounded corners. Only for a hugging item (`alignment="centered"`):
   *  a full-width row keeps its default radius. */
  pill?: boolean;
  /** Figma "🟢 Active" — the currently selected item. Reflected as `aria-selected`. */
  active?: boolean;
  /** Figma "left icon" — render the leading glyph (default true). */
  leftIcon?: boolean;
  /** Figma "number" — count rendered in a soft Badge. Shown when provided. */
  count?: number;
  /** Look of the `count`: `alert` error badge (default) or `muted` neutral badge. */
  countTone?: VerticalTabItemCountTone;
  /** `md` (default) or `lg` (40px, 16px label). */
  size?: VerticalTabItemSize;
  /** `default`, `sidebar` (40px sidebar row) or `sidebarSm` (36px project row). */
  row?: VerticalTabItemRow;
  /** `own` (default): the item paints its hover and active fill. `shared`: it paints none,
   *  the container draws one sliding highlight behind the rows. */
  highlight?: VerticalTabItemHighlight;
  /** The bar is folded to an icon rail: the label folds away (it stays the accessible
   *  name), the `trailing` slot goes and the row is a square around the glyph. Unlike
   *  `iconOnly` it adds no tooltip of its own. */
  collapsed?: boolean;
  /** Label colour while the item rests: `secondary` (default) or `primary`. */
  labelTone?: VerticalTabItemLabelTone;
  /** Icon rail item: only the leading glyph shows. The label is visually hidden
   *  but stays the accessible name, and shows in a tooltip on hover and keyboard
   *  focus; a `count` becomes a dot (its number is still read). */
  iconOnly?: boolean;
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
  appearance: 'grey',
  alignment: 'left',
  pill: false,
  active: false,
  leftIcon: true,
  countTone: 'alert',
  size: 'md',
  row: 'default',
  highlight: 'own',
  collapsed: false,
  labelTone: 'secondary',
  iconOnly: false,
  disabled: false,
  nav: false,
  type: 'button',
});
const { ariaLabel } = useAriaLabel();
// Attributes go on the item itself, also when `iconOnly` wraps it in a tooltip
// (icon rail: the hidden label shows in a tooltip beside the item).
defineOptions({ inheritAttrs: false });

defineSlots<{
  /** Label override. */
  default?(): unknown;
  /** Figma "swap left" — leading glyph override (defaults to the dashboard icon). */
  leadingIcon?(): unknown;
  /** Code only: a thin line under the label row, as wide as the item, for how
   *  far along the item is (a chapter read, a step done). Pass a `ProgressBar`
   *  (`size="2"`). Not drawn on an `iconOnly` item. */
  progress?(): unknown;
  /** Free slot at the end of the row, after the label: a count, a plain chevron.
   *  It folds away with the label when `collapsed`. */
  trailing?(): unknown;
  /** Shown in place of `trailing` while the row is `collapsed` (a dot for a count). */
  trailingCollapsed?(): unknown;
}>();
const slots = useSlots();

const classes = computed(() =>
  clsx(
    styles.root,
    styles[props.appearance],
    props.alignment === 'centered' && styles.centered,
    props.pill && styles.pill,
    props.iconOnly && styles.iconOnly,
    !!slots.progress && !props.iconOnly && styles.hasProgress,
    props.active && styles.active,
    props.size === 'lg' && styles.sizeLg,
    props.row === 'sidebar' && styles.rowSidebar,
    props.row === 'sidebarSm' && styles.rowSidebarSm,
    props.highlight === 'shared' && styles.sharedHighlight,
    props.collapsed && styles.collapsed,
    props.labelTone === 'primary' && styles.labelPrimary,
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
  <TooltipTrigger v-if="iconOnly" :content="label" side="right" :wrapper-class="styles.tooltipTrigger">
    <template v-if="$slots.default" #content><slot /></template>
    <component
      :is="isLink ? 'a' : 'button'"
      :class="classes"
      v-bind="{ ...elementAttrs, 'aria-label': ariaLabel, 'data-state': active ? 'active' : 'default', ...$attrs }"
    >
      <span v-if="active && highlight !== 'shared'" :class="styles.surface" data-tab-indicator="" aria-hidden="true" />
      <template v-if="leftIcon">
        <slot name="leadingIcon">
          <IconBase :icon="iconDashboard" :size="20" :class="styles.leadingIcon" v-bind="iconProps ?? {}" />
        </slot>
      </template>
      <span :class="styles.label"><slot>{{ label }}</slot></span>
      <span v-if="count != null" :class="clsx(styles.badgeDot, countTone === 'muted' && styles.badgeDotMuted)">
        <span :class="styles.srOnly">{{ count }}</span>
      </span>
    </component>
  </TooltipTrigger>
  <component
    :is="isLink ? 'a' : 'button'"
    v-else
    :class="classes"
    v-bind="{ ...elementAttrs, 'aria-label': ariaLabel, 'data-state': active ? 'active' : 'default', ...$attrs }"
  >
    <span v-if="active && highlight !== 'shared'" :class="styles.surface" data-tab-indicator="" aria-hidden="true" />
    <template v-if="leftIcon">
      <slot name="leadingIcon">
        <IconBase :icon="iconDashboard" :size="20" :class="styles.leadingIcon" v-bind="iconProps ?? {}" />
      </slot>
    </template>
    <span :class="styles.label" @pointerenter="titleWhenCut"><slot>{{ label }}</slot></span>
    <Badge
      v-if="count != null"
      :class="styles.badge"
      :intent="countTone === 'muted' ? 'neutral' : 'error'"
      appearance="soft"
      type="numberOnly"
      size="2xs"
      pill
      :count="count"
    />
    <span v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
    <span v-if="$slots.trailingCollapsed" :class="styles.trailingCollapsed"><slot name="trailingCollapsed" /></span>
    <span v-if="$slots.progress" :class="styles.progress"><slot name="progress" /></span>
  </component>
</template>
