<script setup lang="ts">
import { computed, ref, useSlots } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../Icon/IconBase.vue';
import type { IconProps } from '../../Icon/Icon.vue';
import { iconFlatChevronDown, iconHomeRounded } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemBase.module.css';
import { useAriaLabel } from '../../../internal/useAriaLabel';

/** Force a transient visual state (stories / design parity). `hover` also fires via
 *  real `:hover`; `active` is the real `active` prop. */
export type BreadcrumbItemV2State = 'default' | 'hover';

export interface BreadcrumbItemV2Props {
  /** Figma "edit text" — breadcrumb label (shown when `text`). */
  label?: string;
  /** Figma "📝 Text" axis — render the label. */
  text?: boolean;
  /** Figma "☄️ Icon" axis — render the leading glyph. */
  icon?: boolean;
  /** Leading glyph (defaults to the rounded "home-rounded" house). */
  iconName?: IconSource;
  /** Accessible name when the item is icon-only (no visible label). */
  iconLabel?: string;
  /** Figma "rightChevron" — render the trailing dropdown chevron.
   *  Defaults to `true`, except for icon-only items (Figma: no chevron). */
  rightChevron?: boolean;
  /** Figma "🎨 Fill" axis — pad + round the row and reveal the hover pill. */
  fill?: boolean;
  /** Figma "🖱️ State = Active" — the current page. Reflected as `aria-current="page"`. */
  active?: boolean;
  /** Force the hover visual (stories / design parity). */
  state?: BreadcrumbItemV2State;
  /** Render as a navigation link, a button, or plain text (`span`, the current
   *  page — not a Tab stop). */
  as?: 'button' | 'a' | 'span';
  /** Destination when rendered as an anchor. */
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <BreadcrumbItemV2 :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<BreadcrumbItemV2Props>(), {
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

const slots = useSlots();
const labelEl = ref<HTMLSpanElement | null>(null);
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
    styles.root,
    props.fill && styles.fill,
    props.active && styles.active,
    props.as === 'span' && styles.static,
    props.state === 'hover' && styles.stateHover,
  ),
);

function measureLabel() {
  const el = labelEl.value;
  labelTruncated.value = el != null && el.scrollWidth > el.clientWidth;
}
</script>

<template>
  <component
    :is="as"
    :class="rootClass"
    :type="as === 'button' ? type : undefined"
    :href="as === 'a' ? href : undefined"
    :aria-label="accessibleName"
    :aria-current="active ? 'page' : undefined"
    @mouseenter="measureLabel"
    @focus="measureLabel"
  >
    <span v-if="icon" :class="styles.iconWrap">
      <IconBase
        :icon="glyph"
        :size="20"
        :stroke-width="1.5"
        :class="styles.icon"
        aria-hidden="true"
        v-bind="iconProps ?? {}"
      />
    </span>
    <span v-if="showLabel" ref="labelEl" :class="styles.label" :title="labelTitle">
      <slot>{{ label }}</slot>
    </span>
    <span v-if="showChevron" :class="styles.chevron" aria-hidden="true">
      <!-- Website-blocks fix: the site's flat chevron (was Figma's filled arrow-down-01). --><IconBase :icon="iconFlatChevronDown" :size="20" v-bind="iconProps ?? {}" />
    </span>
  </component>
</template>
