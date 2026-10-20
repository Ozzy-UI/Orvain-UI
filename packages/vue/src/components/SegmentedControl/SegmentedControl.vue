<script setup lang="ts">
import { computed, useId, type ComponentPublicInstance } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "Scale" axis: Lg 52 · Md 48 · Sm 44 · Xs 40 · Xxs 32 (`2xs`). */
export type SegmentedControlSize = 'lg' | 'md' | 'sm' | 'xs' | '2xs';

export interface SegmentedControlItem {
  value: string;
  label?: string;
  /**
   * Registry icon rendered before the label (or alone, for icon-only items)
   * through `<Icon>` at the Figma glyph size/stroke (e.g. `'home-rounded'`,
   * Figma "Icons/home"). The `icon` slot overrides it.
   */
  icon?: IconSource;
  disabled?: boolean;
  /** Accessible name for icon-only items. */
  'aria-label'?: string;
  /** DOM id of the item's button, so a tab panel can name itself after its tab. */
  id?: string;
  /** With `tabs`: id of the panel this tab controls (`aria-controls`). */
  panelId?: string;
}

export interface SegmentedControlProps {
  items: SegmentedControlItem[];
  /** Selected value (controlled, `v-model`). */
  modelValue?: string;
  /** Initially selected value when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  /** Figma "Scale" axis. Defaults to `2xs` (32px). */
  size?: SegmentedControlSize;
  pill?: boolean;
  shadow?: boolean;
  disabled?: boolean;
  /**
   * Fills the width of its container (Figma "Segmented Control [1.0]": the track
   * spans the field, items share it equally). `false` hugs the content, as the
   * "Grouped Toggle Button/Tabs" looks do.
   */
  fullWidth?: boolean;
  /** Phones (viewport ≤ 767px, `breakpoint.mobile.max`): the track wraps into
   *  this many equal columns instead of one row, e.g. `2` lays four tabs out
   *  2 × 2 (orvain.dev "Grouped tabs", design-approved). Unset = one row. */
  mobileColumns?: number;
  /**
   * Switches the semantics from a radio group (a value picker) to the WAI-ARIA
   * tabs pattern (tablist / tab / `aria-selected`), for a track that swaps the
   * panel beneath it. Give each item an `id` and a `panelId`, and label each
   * panel with its tab's id. Keyboard and visuals are unchanged: arrows move
   * focus and select (automatic activation).
   */
  tabs?: boolean;
  /** Field label rendered above the track. */
  label?: string;
  /** Hint text rendered below the label row. */
  hint?: string;
  /** Shows a required asterisk next to the label. */
  required?: boolean;
  /** Shows an "(Optional)" marker next to the label. */
  optional?: boolean;
}

const props = withDefaults(defineProps<SegmentedControlProps>(), {
  size: '2xs',
  pill: false,
  shadow: true,
  disabled: false,
  fullWidth: true,
  tabs: false,
  required: false,
  optional: false,
});
const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  'update:modelValue': [value: string];
  valueChange: [value: string, details: { item: SegmentedControlItem }];
}>();

const slots = defineSlots<{
  /** Overrides `label`; the group is then named by the slot content. */
  label?(): unknown;
  /** Overrides `hint`; it still describes the group. */
  hint?(): unknown;
  item?(props: { item: SegmentedControlItem; isActive: boolean; index: number }): unknown;
  /** Icon rendered before the label for a given item (or alone, for icon-only items). */
  icon?(props: { item: SegmentedControlItem; isActive: boolean; index: number }): unknown;
}>();

/* Figma "Icons/home" is a 28-unit vector with a 0.8 stroke; the registry glyph
   is on a 20-unit viewBox, so 0.8 × 20/28 keeps the rendered stroke at 0.8px. */
const ITEM_ICON_SIZE = 28;
const ITEM_ICON_STROKE = (0.8 * 20) / 28;

// Two possible root nodes (plain track vs. field wrapper + track) mean Vue
// can't auto-forward fallthrough attrs — bind them onto the track manually.
defineOptions({ inheritAttrs: false });

const autoId = useId();
// Plain getters, not computed: slot presence isn't reactive, so a cached value could go stale.
const labelId = () => (props.label || slots.label ? `ods-gtb-label-${autoId}` : undefined);
const hintId = () => (props.hint || slots.hint ? `ods-gtb-hint-${autoId}` : undefined);
const trackId = `ods-gtb-${autoId}`;

const itemRefs = new Map<string, HTMLButtonElement | null>();
function setItemRef(value: string, el: Element | ComponentPublicInstance | null) {
  itemRefs.set(value, (el as HTMLButtonElement | null) ?? null);
}

const sizeClass = computed(() => {
  switch (props.size) {
    case 'md':  return styles.scaleMd;
    case 'sm':  return styles.scaleSm;
    case 'xs':  return styles.scaleXs;
    case '2xs': return styles.scaleXxs;
    case 'lg':
    default:    return styles.scaleLg;
  }
});

const rootClass = computed(() =>
  clsx(
    styles.root,
    sizeClass.value,
    props.pill && styles.pill,
    props.shadow && styles.shadowed,
    props.disabled && styles.disabled,
    props.fullWidth && styles.fullWidth,
    props.mobileColumns != null && styles.mobileWrap,
  ),
);

/** `mobileColumns` → the column count the phone grid reads. */
const rootStyle = computed(() =>
  props.mobileColumns != null ? { '--gtb-mobile-cols': String(props.mobileColumns) } : undefined,
);

const [selectedValue, setSelectedValue] = useControllableState<string | undefined>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue,
  onChange: (next) => {
    const item = props.items.find((it) => it.value === next);
    if (next === undefined || !item) return;
    emit('update:modelValue', next);
    emit('valueChange', next, { item });
  },
  name: 'SegmentedControl value',
});
const activeValue = computed(() => selectedValue.value ?? props.items[0]?.value);

function select(item: SegmentedControlItem) {
  setSelectedValue(item.value);
}

function isActive(item: SegmentedControlItem): boolean {
  return item.value === activeValue.value;
}

// Slides the selected face from the previous item to the new one.
useTabIndicatorSlide(
  () => props.items.map((it) => itemRefs.get(it.value)),
  computed(() => props.items.findIndex((it) => it.value === activeValue.value)),
);

function isItemDisabled(item: SegmentedControlItem): boolean {
  return props.disabled || !!item.disabled;
}

// Roving tab stop: the checked item, or the first enabled one when it is disabled / missing.
const tabStopValue = computed(
  () =>
    props.items.find((it) => it.value === activeValue.value && !isItemDisabled(it))?.value ??
    props.items.find((it) => !isItemDisabled(it))?.value,
);

function itemClass(item: SegmentedControlItem) {
  return clsx(styles.item, isActive(item) && styles.itemActive, isItemDisabled(item) && styles.itemDisabled);
}

function handleClick(event: MouseEvent, item: SegmentedControlItem) {
  if (isItemDisabled(item)) {
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  if (item.value === activeValue.value) return;
  select(item);
}

function handleKeyDown(event: KeyboardEvent) {
  const enabled = props.items.filter((it) => !isItemDisabled(it));
  if (enabled.length === 0) return;
  const currentIndex = enabled.findIndex((it) => it.value === activeValue.value);

  let nextIndex: number | null = null;
  if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
    nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % enabled.length;
  } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
    nextIndex = currentIndex === -1 ? enabled.length - 1 : (currentIndex - 1 + enabled.length) % enabled.length;
  } else if (event.key === 'Home') {
    nextIndex = 0;
  } else if (event.key === 'End') {
    nextIndex = enabled.length - 1;
  }

  if (nextIndex === null) return;
  event.preventDefault();
  const nextItem = enabled[nextIndex];
  if (!nextItem) return;
  select(nextItem);
  itemRefs.get(nextItem.value)?.focus();
}
</script>

<template>
  <div v-if="labelId() || hintId()" :class="styles.field">
    <div :class="styles.header">
      <div v-if="labelId()" :class="styles.titleRow">
        <span :id="labelId()" :class="styles.title"><slot name="label">{{ label }}</slot></span>
        <span v-if="required" :class="styles.required" aria-hidden="true">*</span>
        <span v-if="optional" :class="styles.optional">(Optional)</span>
        <!-- Neutrals/Content/Faint -->
        <IconBase :icon="iconInfoCircle" :size="16" color="var(--orvain-color-content-disabled)" :class="styles.infoIcon" />
      </div>
      <p v-if="hintId()" :id="hintId()" :class="styles.hint"><slot name="hint">{{ hint }}</slot></p>
    </div>

    <div
      :id="trackId"
      v-bind="$attrs"
      :class="rootClass"
      :style="rootStyle"
      :role="tabs ? 'tablist' : 'radiogroup'"
      :aria-label="ariaLabel"
      :aria-labelledby="!ariaLabel ? labelId() : undefined"
      :aria-describedby="hintId()"
      :aria-disabled="disabled || undefined"
    >
      <button
        v-for="(item, index) in items"
        :id="item.id"
        :key="item.value"
        :ref="(el) => setItemRef(item.value, el)"
        type="button"
        :role="tabs ? 'tab' : 'radio'"
        :class="itemClass(item)"
        :aria-checked="tabs ? undefined : isActive(item)"
        :aria-selected="tabs ? isActive(item) : undefined"
        :aria-controls="tabs ? item.panelId : undefined"
        :aria-disabled="isItemDisabled(item) || undefined"
        :aria-label="item['aria-label']"
        :tabindex="item.value === tabStopValue ? 0 : -1"
        :data-value="item.value"
        :title="item.label"
        @click="(event) => handleClick(event, item)"
        @keydown="handleKeyDown"
      >
        <span v-if="isActive(item)" :class="styles.face" data-tab-indicator="" aria-hidden="true" />
        <slot name="item" :item="item" :is-active="isActive(item)" :index="index">
          <span v-if="$slots.icon || item.icon" :class="styles.itemIcon" aria-hidden="true">
            <slot name="icon" :item="item" :is-active="isActive(item)" :index="index">
              <IconBase v-if="item.icon" :icon="item.icon" :size="ITEM_ICON_SIZE" :stroke-width="ITEM_ICON_STROKE" />
            </slot>
          </span>
          <span v-if="item.label" :class="styles.itemLabel">{{ item.label }}</span>
        </slot>
      </button>
    </div>
  </div>

  <div
    v-else
    :id="trackId"
    v-bind="$attrs"
    :class="rootClass"
    :style="rootStyle"
    :role="tabs ? 'tablist' : 'radiogroup'"
    :aria-label="ariaLabel"
    :aria-disabled="disabled || undefined"
  >
    <button
      v-for="(item, index) in items"
      :id="item.id"
      :key="item.value"
      :ref="(el) => setItemRef(item.value, el)"
      type="button"
      :role="tabs ? 'tab' : 'radio'"
      :class="itemClass(item)"
      :aria-checked="tabs ? undefined : isActive(item)"
      :aria-selected="tabs ? isActive(item) : undefined"
      :aria-controls="tabs ? item.panelId : undefined"
      :aria-disabled="isItemDisabled(item) || undefined"
      :aria-label="item['aria-label']"
      :tabindex="item.value === tabStopValue ? 0 : -1"
      :data-value="item.value"
      :title="item.label"
      @click="(event) => handleClick(event, item)"
      @keydown="handleKeyDown"
    >
      <span v-if="isActive(item)" :class="styles.face" data-tab-indicator="" aria-hidden="true" />
      <slot name="item" :item="item" :is-active="isActive(item)" :index="index">
        <span v-if="$slots.icon || item.icon" :class="styles.itemIcon" aria-hidden="true">
          <slot name="icon" :item="item" :is-active="isActive(item)" :index="index">
            <IconBase v-if="item.icon" :icon="item.icon" :size="ITEM_ICON_SIZE" :stroke-width="ITEM_ICON_STROKE" />
          </slot>
        </span>
        <span v-if="item.label" :class="styles.itemLabel">{{ item.label }}</span>
      </slot>
    </button>
  </div>
</template>
