<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted } from 'vue';
import { clsx } from 'clsx';
import { iconCheckStraight, type IconSource } from '@orvain/icons';
import Badge from '../Badge/Badge.vue';
import IconBase from '../Icon/IconBase.vue';
import { DropdownFieldContextKey } from './context';
import styles from '@orvain/styles/components/SelectOption/SelectOption.module.css';

export type SelectOptionTone = 'brand' | 'neutral';
export type SelectOptionHighlight = 'own' | 'shared';

export interface SelectOptionProps {
  /** Stable value used for selection matching + keyboard navigation. */
  value: string;
  /** Visible label. Falls back to `value` when omitted. */
  label?: string;
  /** Disables the option — skipped during keyboard navigation, unclickable. */
  disabled?: boolean;
  /** Leading glyph (Icon name). Also shown in the trigger once selected (single-select). */
  icon?: IconSource;
  /** Inline grey secondary text after the label (Figma "subLabel", e.g. "(Sublabel)").
   *  Also shown in the trigger once selected (single-select). */
  subLabel?: string;
  /** Secondary line under the label (Figma "Dropdown Items [1.0] / Description"). */
  description?: string;
  /** Trailing badge chip (Figma "Dropdown Items [1.0]" rightBadge). */
  badge?: string;
  /** Forces the selected visual (standalone preview only — ignored inside `<DropdownField>`). */
  selected?: boolean;
  /** Forces the keyboard-active visual (standalone preview only — ignored inside `<DropdownField>`). */
  active?: boolean;
  /** Forces the checkbox layout (standalone preview only — ignored inside `<DropdownField>`). */
  multiple?: boolean;
  /** Highlight and tick: `neutral` (default, the shared menu look: surface-softer fill, dark tick) or `brand` (opt-in brand tint token, brand label and tick). */
  tone?: SelectOptionTone;
  /** `shared` leaves the row unpainted, for a list that slides one highlight behind its rows. */
  highlight?: SelectOptionHighlight;
}

const props = withDefaults(defineProps<SelectOptionProps>(), {
  tone: 'neutral',
  highlight: 'own',
  disabled: false,
  selected: false,
  active: false,
  multiple: false,
});

defineSlots<{
  /** Overrides the default label/description layout with custom content. */
  default?(): unknown;
  /** Overrides the shown `label`; filtering and the trigger still use `label ?? value`. */
  label?(): unknown;
  /** Overrides `description`. */
  description?(): unknown;
  /** Overrides `badge`. */
  badge?(): unknown;
  /** Content before the tick (a count, a range). The tick then keeps its place on every row. */
  trailing?(): unknown;
}>();

const ctx = inject(DropdownFieldContextKey, null);
const resolvedLabel = computed(() => props.label ?? props.value);

onMounted(() => {
  ctx?.register({
    value: props.value,
    label: resolvedLabel.value,
    disabled: props.disabled,
    ...(props.icon !== undefined ? { icon: props.icon } : {}),
    ...(props.subLabel !== undefined ? { subLabel: props.subLabel } : {}),
  });
});
onBeforeUnmount(() => {
  ctx?.unregister(props.value);
});

const isSelected = computed(() => (ctx ? ctx.selectedValues.value.includes(props.value) : props.selected));
const isActive = computed(() => (ctx ? ctx.activeValue.value === props.value : props.active));
const isMultiple = computed(() => (ctx ? ctx.multiple.value : props.multiple));
const isVisible = computed(() => (ctx ? ctx.isVisible(props.value, resolvedLabel.value) : true));
const optionId = computed(() => (ctx ? `${ctx.selectId}-opt-${props.value}` : undefined));

const rootClass = computed(() =>
  clsx(
    styles.root,
    isActive.value && !props.disabled && styles.active,
    isSelected.value && !props.disabled && styles.selected,
    props.tone === 'brand' && styles.brand,
    props.highlight === 'shared' && styles.sharedHighlight,
    props.disabled && styles.disabled,
  ),
);

function onClick() {
  ctx?.select(props.value, props.disabled);
}
// Keep focus on the combobox input — a click on a (non-focusable) row would
// otherwise blur it (APG select-only combobox).
function onMouseDown(e: MouseEvent) {
  if (ctx) e.preventDefault();
}
function onMouseEnter() {
  if (!props.disabled) ctx?.setActive(props.value);
}
// Focus normally stays on the combobox (aria-activedescendant); the row is
// focusable only so assistive tech that moves focus onto it can activate it.
function onKeyDown(e: KeyboardEvent) {
  if (!ctx) return;
  e.preventDefault();
  e.stopPropagation();
  onClick();
}
</script>

<template>
  <li
    v-if="isVisible"
    :id="optionId"
    role="option"
    :aria-selected="isSelected"
    :aria-disabled="disabled || undefined"
    :data-value="value"
    :class="rootClass"
    tabindex="-1"
    @mousedown="onMouseDown"
    @click="onClick"
    @keydown.enter.space="onKeyDown"
    @mouseenter="onMouseEnter"
    @focus="onMouseEnter"
  >
    <slot>
      <span v-if="icon" :class="styles.icon" aria-hidden="true">
        <IconBase :icon="icon" :size="20" />
      </span>
      <span :class="styles.content">
        <span :class="styles.titleRow">
          <span :class="styles.label"><slot name="label">{{ resolvedLabel }}</slot></span>
          <span v-if="subLabel != null" :class="styles.subLabel">{{ subLabel }}</span>
          <Badge v-if="badge != null || $slots.badge" :intent="disabled ? 'disabled' : 'brand'" appearance="lighter" size="xs" pill>
            <slot name="badge">{{ badge }}</slot>
          </Badge>
        </span>
        <span v-if="description != null || $slots.description" :class="styles.description">
          <slot name="description">{{ description }}</slot>
        </span>
      </span>
      <span v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></span>
      <span v-if="isMultiple" :class="[styles.checkbox, isSelected && styles.checkboxChecked]" aria-hidden="true">
        <IconBase :class="styles.checkboxIcon" :icon="iconCheckStraight" :size="16" :stroke-width="2" />
      </span>
      <span v-else-if="isSelected || $slots.trailing" :class="[styles.check, !isSelected && styles.checkHidden]" aria-hidden="true">
        <IconBase :icon="iconCheckStraight" :size="16" :stroke-width="2" />
      </span>
    </slot>
  </li>
</template>
