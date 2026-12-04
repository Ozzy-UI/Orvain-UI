<script setup lang="ts">
import { computed, h, onBeforeUnmount, ref, useId, useSlots, watch, type FunctionalComponent } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../Icon/IconBase.vue';
import type { IconProps } from '../../Icon/Icon.vue';
import { iconFlatChevronDown, iconHomeRounded } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import { Tooltip, type TooltipProps } from '../../Tooltip';
import base from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemBase.module.css';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemV1.module.css';
import { useAriaLabel } from '../../../internal/useAriaLabel';

/** Force a transient visual state (stories / design parity). `hover` also fires via
 *  real `:hover`; `active` is the real `active` prop. */
export type BreadcrumbItemV1State = 'default' | 'hover';

export interface BreadcrumbItemV1Props {
  /** Figma "edit text" — breadcrumb label (shown when `text`). */
  label?: string;
  /** Figma "📝 Text" axis — render the label. */
  text?: boolean;
  /** Figma "☄️ Icon" axis — render the leading glyph. */
  icon?: boolean;
  /** Leading glyph (defaults to the rounded "home-rounded" house). */
  iconName?: IconSource;
  /** Accessible name AND name tooltip text when the item is icon-only
   *  (Figma "Icon + Hover Style = Attribute"). */
  iconLabel?: string;
  /** Figma "rightChevron" — render the trailing dropdown chevron.
   *  Defaults to `true`, except for icon-only items (Figma: no chevron). */
  rightChevron?: boolean;
  /** Figma "🎨 Fill" axis — pad + round the row and reveal the hover pill. */
  fill?: boolean;
  /** Figma "🖱️ State = Active" — the current page. Reflected as `aria-current="page"`. */
  active?: boolean;
  /** Force the hover visual (stories / design parity). */
  state?: BreadcrumbItemV1State;
  /** Render as a navigation link, a button, or plain text (`span`, the current
   *  page — not a Tab stop). */
  as?: 'button' | 'a' | 'span';
  /** Destination when rendered as an anchor. */
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <BreadcrumbItemV1 :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<Tooltip>` (icon-only crumbs).
   *  @example <BreadcrumbItemV1 :tooltip-props="{ size: '2xs', placement: 'top-left' }" /> */
  tooltipProps?: Partial<TooltipProps>;
}

const props = withDefaults(defineProps<BreadcrumbItemV1Props>(), {
  text: true,
  icon: true,
  iconName: () => iconHomeRounded,
  // `undefined` (not Vue's boolean-cast `false`) so the icon-only default can apply.
  rightChevron: undefined,
  fill: false,
  active: false,
  state: 'default',
  as: 'button',
  type: 'button',
});
const { ariaLabel } = useAriaLabel();

defineSlots<{
  /** Item content; overrides `label`. */
  default?(): unknown;
}>();

// $attrs go on the interactive element, not on the icon-only tooltip wrapper.
defineOptions({ inheritAttrs: false });

const slots = useSlots();
const tooltipId = useId();
const labelEl = ref<HTMLSpanElement | null>(null);
// Escape hides the tooltip without moving focus (APG tooltip); reset on leave/blur.
const tooltipDismissed = ref(false);
// While the pointer is over the crumb, Escape must dismiss the tooltip even though
// the crumb has no keyboard focus (WCAG 1.4.13 dismissible): listen on the document.
const hovered = ref(false);
function onDocumentKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape') tooltipDismissed.value = true;
}
watch(hovered, (isHovered) => {
  if (isHovered) document.addEventListener('keydown', onDocumentKeyDown);
  else document.removeEventListener('keydown', onDocumentKeyDown);
});
onBeforeUnmount(() => document.removeEventListener('keydown', onDocumentKeyDown));
// Full label as a native title only when the label is visibly truncated.
const labelTruncated = ref(false);

// withDefaults guarantees a value at runtime; this also narrows the type for <Icon>.
const glyph = computed<IconSource>(() => props.iconName ?? iconHomeRounded);
const showLabel = computed(
  () => props.text && props.label != null && props.label !== '',
);
const iconOnly = computed(() => props.icon && !showLabel.value);
// Figma: icon-only items carry no dropdown chevron.
const showChevron = computed(() => props.rightChevron ?? !iconOnly.value);
// Icon-only items have no visible text, so they need an explicit accessible name.
const accessibleName = computed(
  () => ariaLabel.value ?? (showLabel.value ? undefined : props.iconLabel),
);
// `title` only for the plain-string label (slot content is arbitrary markup).
const labelTitle = computed(() =>
  labelTruncated.value && !slots.default ? props.label : undefined,
);

const rootClass = computed(() =>
  clsx(
    base.root,
    styles.root,
    props.fill && [base.fill, styles.fill],
    props.active && base.active,
    props.as === 'span' && base.static,
    props.state === 'hover' && [base.stateHover, styles.stateHover],
  ),
);

function measureLabel() {
  const el = labelEl.value;
  labelTruncated.value = el != null && el.scrollWidth > el.clientWidth;
}

function handleMouseEnter() {
  hovered.value = true;
  measureLabel();
}

function handleMouseLeave() {
  hovered.value = false;
  resetTooltip();
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape') tooltipDismissed.value = true;
}

function resetTooltip() {
  tooltipDismissed.value = false;
}

// Figma "Icon + Hover Style = Attribute": the name tooltip is for icon-only crumbs.
// It is a sibling of the interactive element (a <div> is not valid inside
// <button>/<a>) and repeats the accessible name, so it stays out of the a11y tree.
const TooltipAnchor: FunctionalComponent = (_, { slots: inner }) =>
  iconOnly.value
    ? h('span', { class: styles.tooltipAnchor }, [
        inner.default?.(),
        h(
          Tooltip,
          {
            id: tooltipId,
            class: [styles.tooltip, tooltipDismissed.value && styles.tooltipDismissed],
            placement: 'bottom-center',
            theme: 'dark',
            size: '2xs',
            'aria-hidden': 'true',
            ...props.tooltipProps,
          },
          () => props.iconLabel,
        ),
      ])
    : inner.default?.();
</script>

<template>
  <TooltipAnchor>
    <component
      v-bind="$attrs"
      :is="as"
      :class="rootClass"
      :type="as === 'button' ? type : undefined"
      :href="as === 'a' ? href : undefined"
      :aria-label="accessibleName"
      :aria-current="active ? 'page' : undefined"
      @keydown="handleKeyDown"
      @mouseenter="handleMouseEnter"
      @focus="measureLabel"
      @mouseleave="handleMouseLeave"
      @blur="resetTooltip"
    >
      <span v-if="icon" :class="base.iconWrap">
        <IconBase
          :icon="glyph"
          :size="20"
          :stroke-width="1.5"
          :class="base.icon"
          aria-hidden="true"
          v-bind="iconProps ?? {}"
        />
      </span>
      <span v-if="showLabel" ref="labelEl" :class="base.label" :title="labelTitle">
        <slot>{{ label }}</slot>
      </span>
      <span v-if="showChevron" :class="clsx(base.chevron, styles.chevron)" aria-hidden="true">
        <!-- Website-blocks fix: the site's flat chevron (was Figma's filled arrow-down-01). --><IconBase :icon="iconFlatChevronDown" :size="20" v-bind="iconProps ?? {}" />
      </span>
    </component>
  </TooltipAnchor>
</template>
