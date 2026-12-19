<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, useId, type ComponentPublicInstance } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import { useControllableState } from '../../internal/useControllableState';
import RollText from '../RollText/RollText.vue';
import SegmentedTip from '../../internal/SegmentedTip.vue';
import Badge from '../Badge/Badge.vue';
import { rollingCountClass } from '../../internal/rollingCount';
import styles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/**
 * Figma "Scale" axis: Lg 52 · Md 48 · Sm 44 · Xs 40 · Xxs 32 (`2xs`) · 28 (`3xs`).
 * `36` is the capsule of the website blocks: a 36px track (3px padding) holding 30px
 * items, fully round, on a quiet track, so the whole control is 36px tall. `40` is the same
 * capsule at field height: 34px items, 16px side padding. `24` is a small inline track: 24px items, radius 9.
 */
export type SegmentedControlSize = 'lg' | 'md' | 'sm' | 'xs' | '2xs' | '3xs' | '36' | '40' | '24';

/** Colour of an item's status dot. `true` is `neutral`. */
/** Look of the track: `default` is the filled grey track; `quiet` an unfilled track with a hairline around it and a flat chip as the thumb; `tinted` a translucent wash of the text colour, so the track still shows on a grey or photographic surface; `bare` no track at all, just the raised thumb behind the chosen label; `ink` a light-on-dark track for the ink header of the agent blocks. */
export type SegmentedControlAppearance = 'default' | 'quiet' | 'tinted' | 'bare' | 'ink';

/** Colour of the thumb: `default` is the white face; `ink` the dark surface with light text, for a bar that is dark itself. */
export type SegmentedControlTone = 'default' | 'ink';

/** How the items share the track: an `equal` share of the width (default) or the width of their `content`. */
export type SegmentedControlFit = 'equal' | 'content';

/** Lift of the thumb: the Figma `full` stack (default), or the `soft` one-pixel lift the capsule sizes use. */
export type SegmentedControlThumbShadow = 'full' | 'soft';

export type SegmentedControlDot = boolean | 'neutral' | 'brand' | 'success' | 'warning' | 'error';

export interface SegmentedControlItem {
  value: string;
  label?: string;
  /** A count after the label, as in "All 141": muted, tabular, one weight lighter. */
  count?: string | number;
  /** A small tag after the label ("2 months free"), drawn as a Badge (2xs, soft neutral pill). */
  tag?: string;
  /**
   * Registry icon rendered before the label (or alone, for icon-only items)
   * through `<Icon>` at the Figma glyph size/stroke (e.g. `'home-rounded'`,
   * Figma "Icons/home"). The `icon` slot overrides it.
   */
  icon?: IconSource;
  /** A small second line under the label ("2 of 5"). The item grows to its two lines. */
  note?: string;
  disabled?: boolean;
  /**
   * A 7px status dot before the label (a status switch: open, merged, closed). It is
   * decoration: the label (or `aria-label`) names the item.
   */
  dot?: SegmentedControlDot;
  /**
   * Text that unfolds after the label only while this item is chosen ("20" then "20 rows"). Give
   * the item an `aria-label` when the unfolded words are part of its name.
   */
  reveal?: string;
  /**
   * The item is being renamed: it draws the `editor` slot (a text field) in place of its button, in the
   * same thumb. The field owns its own keys.
   */
  editing?: boolean;
  /** Accessible name for icon-only items. */
  'aria-label'?: string;
  /** DOM id of the item's button, so a tab panel can name itself after its tab. */
  id?: string;
  /** With `tabs`: id of the panel this tab controls (`aria-controls`). */
  panelId?: string;
  /** A small dark tooltip over the item (it waits 350ms; keyboard focus shows it at once): its words and
   *  the keys of a shortcut, drawn as keycaps. Handy on icon-only items. */
  tip?: SegmentedControlTip;
  /** Shortcut announced with the item (`aria-keyshortcuts`), e.g. `Meta+1`. */
  keyshortcuts?: string;
  /**
   * Extra `data-*` attributes for the item's button, keys without the `data-` prefix
   * (`{ 'drop-target': 'todo' }` renders `data-drop-target="todo"`). For a block that finds the
   * items in the page, such as a board whose tabs also take drops.
   */
  dataset?: Record<string, string>;
}

/** A per-item tooltip, see `SegmentedControlItem.tip`. */
export interface SegmentedControlTip {
  label: string;
  /** Keys shown as keycaps after the words, e.g. `['⌘', '1']`. */
  keys?: string[];
}

export interface SegmentedControlProps {
  items: SegmentedControlItem[];
  /** Selected value (controlled, `v-model`). */
  modelValue?: string;
  /** Initially selected value when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  /** Figma "Scale" axis. Defaults to `2xs` (32px). */
  size?: SegmentedControlSize;
  /** Fully round track and thumb. Defaults to `true`, or `false` when `fullWidth` (a bar spanning its block keeps rounded corners). */
  pill?: boolean;
  shadow?: boolean;
  /** Colour of the thumb, see {@link SegmentedControlTone}. Default `default`. */
  tone?: SegmentedControlTone;
  /** Lift of the thumb while `shadow` is on, see {@link SegmentedControlThumbShadow}. Default `full`. */
  thumbShadow?: SegmentedControlThumbShadow;
  /** Look of the track, see {@link SegmentedControlAppearance}. Default `default`. */
  appearance?: SegmentedControlAppearance;
  /** Sets the item labels in the mono face (values, codes). */
  mono?: boolean;
  /** `36` (radius 9) and `40` (radius 14) only: a rounded-rectangle track and thumb instead of fully round ones. */
  rounded?: boolean;
  /**
   * `content` (default) sizes each item to its own words (a hugging track that wraps when it runs out of
   * room); `equal` gives every item an equal share of the track (the default when `fullWidth`).
   */
  fit?: SegmentedControlFit;
  /**
   * The pointer keeps focus where it is (a field's input beside the control) and the items stay out of
   * the Tab order; the arrow keys still work once an item has focus.
   */
  keepFocus?: boolean;
  disabled?: boolean;
  /**
   * Fills the width of its container (Figma "Segmented Control [1.0]": the track
   * spans the field, items share it equally, rounded not pill corners). Default `false`
   * (`true` with `rounded`): the track hugs its labels and is fully round.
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
  /**
   * Item counts roll: each digit slides to its new value when the count changes (a count that
   * follows a search). Screen readers read the plain figure. No motion under `prefers-reduced-motion`.
   */
  rollCount?: boolean;
  /**
   * Items of a `rounded` 36 or 40 track stack their `count` over the label, both left-aligned (a facet bar:
   * "6" over "All"). The item grows to its two lines; the count is the figure, the label the caption.
   */
  stacked?: boolean;
  /**
   * With `stacked`: which line is on top. `count` (default) keeps the figure over its caption; `label`
   * puts the label (and its status dot) over a large figure, the `count` (a totals switch).
   */
  stackOrder?: 'count' | 'label';
  /**
   * Every item is a square the height of the thumb that holds only its icon or `media` slot (a rail of
   * faces). Give each item an `aria-label`. Use with `fit="content"` to let the squares wrap.
   */
  iconOnly?: boolean;
  /**
   * Only the chosen item shows its label; the others show their icon and count and keep their own
   * width, so the chosen one takes the room that is left (a column switch on a phone). A hidden
   * label still names its item for screen readers.
   */
  labelWhenSelected?: boolean;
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
  // undefined = follow fullWidth (see pillOn / fitOn below)
  pill: undefined,
  shadow: true,
  tone: 'default',
  appearance: 'default',
  mono: false,
  thumbShadow: 'full',
  rounded: false,
  fit: undefined,
  keepFocus: false,
  disabled: false,
  fullWidth: undefined,
  tabs: false,
  rollCount: false,
  stacked: false,
  stackOrder: 'count',
  iconOnly: false,
  labelWhenSelected: false,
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
  /** The field of an item that is `editing` (a rename), drawn in place of its button. */
  editor?(props: { item: SegmentedControlItem }): unknown;
  /** Icon rendered before the label for a given item (or alone, for icon-only items). */
  icon?(props: { item: SegmentedControlItem; isActive: boolean; index: number }): unknown;
  /** Replaces the figure of an item's `count` (still shown only when the item has a `count`), e.g. a Badge. */
  count?(props: { item: SegmentedControlItem; isActive: boolean; index: number }): unknown;
  /**
   * A face, a flag or an icon tile shown at its own size before the label (over it in a `stacked`
   * item, alone in an `iconOnly` one). It is decoration: the label (or `aria-label`) names the item.
   */
  media?(props: { item: SegmentedControlItem; isActive: boolean; index: number }): unknown;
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
    case '3xs': return styles.scale3xs;
    case '36':  return styles.scale36;
    case '40':  return styles.scale40;
    case '24':  return styles.scale24;
    case 'lg':
    default:    return styles.scaleLg;
  }
});

// Default look (Ozzy 2026-12-09): round and hugging its labels. A bar that spans its block
// (`fullWidth`, which a `rounded` 36/40 track is by default) keeps rounded corners and equal
// cells unless it asks otherwise.
const fullOn = computed(() => props.fullWidth ?? props.rounded);
const pillOn = computed(() => props.pill ?? !(fullOn.value || props.rounded));
const fitOn = computed(() => props.fit ?? (fullOn.value ? 'equal' : 'content'));

const rootClass = computed(() =>
  clsx(
    styles.root,
    sizeClass.value,
    pillOn.value && styles.pill,
    props.shadow && styles.shadowed,
    props.tone === 'ink' && styles.toneInk,
    props.appearance === 'quiet' && styles.appearanceQuiet,
    props.appearance === 'tinted' && styles.appearanceTinted,
    props.appearance === 'bare' && styles.appearanceBare,
    props.appearance === 'ink' && styles.ink,
    props.mono && styles.mono,
    props.thumbShadow === 'soft' && styles.thumbSoft,
    props.rounded && styles.rounded,
    props.stacked && styles.stacked,
    props.stacked && props.stackOrder === 'label' && styles.stackLabel,
    props.items.some((it) => it.note) && styles.twoLine,
    props.iconOnly && styles.iconOnly,
    props.labelWhenSelected && styles.labelWhenSelected,
    fitOn.value === 'content' && styles.fitContent,
    props.disabled && styles.disabled,
    fullOn.value && styles.fullWidth,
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

function dotClass(dot: SegmentedControlDot | undefined) {
  switch (dot) {
    case 'brand': return styles.dotBrand;
    case 'success': return styles.dotSuccess;
    case 'warning': return styles.dotWarning;
    case 'error': return styles.dotError;
    default: return undefined;
  }
}

function dataAttributes(dataset: Record<string, string> | undefined) {
  return dataset ? Object.fromEntries(Object.entries(dataset).map(([key, v]) => [`data-${key}`, v])) : undefined;
}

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
      <SegmentedTip v-for="(item, index) in items" :key="item.value" :tip="item.tip" :wrapper-class="styles.tipWrap" :key-class="styles.tipKey">
      <span v-if="item.editing && $slots.editor" role="presentation" :class="[styles.item, styles.itemActive, styles.itemEditing]">
        <span v-if="isActive(item)" :class="styles.face" aria-hidden="true" />
        <slot name="editor" :item="item" />
      </span>
      <button
        v-else
        :id="item.id"
        :ref="(el) => setItemRef(item.value, el)"
        type="button"
        :role="tabs ? 'tab' : 'radio'"
        :class="itemClass(item)"
        :aria-checked="tabs ? undefined : isActive(item)"
        :aria-selected="tabs ? isActive(item) : undefined"
        :aria-controls="tabs ? item.panelId : undefined"
        :aria-disabled="isItemDisabled(item) || undefined"
        :aria-label="item['aria-label'] ?? (labelWhenSelected && !isActive(item) ? item.label : undefined)"
        :title="!item.label && item['aria-label'] ? item['aria-label'] : undefined"
        :aria-keyshortcuts="item.keyshortcuts"
        :tabindex="!keepFocus && item.value === tabStopValue ? 0 : -1"
        v-bind="dataAttributes(item.dataset)"
        :data-value="item.value"
        @pointerenter="titleWhenCut"
        @click="(event) => handleClick(event, item)"
        @mousedown="keepFocus ? $event.preventDefault() : undefined"
        @keydown="handleKeyDown"
      >
        <span v-if="isActive(item)" :class="styles.face" data-tab-indicator="" aria-hidden="true" />
        <slot name="item" :item="item" :is-active="isActive(item)" :index="index">
          <span v-if="$slots.media" :class="styles.itemMedia" aria-hidden="true"><slot name="media" :item="item" :is-active="isActive(item)" :index="index" /></span>
          <span v-if="$slots.icon || item.icon" :class="styles.itemIcon" aria-hidden="true">
            <slot name="icon" :item="item" :is-active="isActive(item)" :index="index">
              <IconBase v-if="item.icon" :icon="item.icon" :size="ITEM_ICON_SIZE" :stroke-width="ITEM_ICON_STROKE" />
            </slot>
          </span>
          <span v-if="item.dot" :class="clsx(styles.itemDot, dotClass(item.dot))" aria-hidden="true" />
          <span v-if="item.label" :class="styles.itemLabel">{{ item.label }}<span v-if="item.reveal" :class="styles.itemReveal" :aria-hidden="item['aria-label'] ? true : undefined"><span>{{ item.reveal }}</span></span></span>
          <span v-if="item.note" :class="styles.itemNote">{{ item.note }}</span>
          <Badge v-if="item.tag" :class="styles.itemTag" size="2xs" appearance="soft" intent="neutral" pill :label="item.tag" />
          <template v-if="item.count != null">{{ ' ' }}</template>
          <span v-if="item.count != null" :class="styles.itemCount">
            <slot name="count" :item="item" :is-active="isActive(item)" :index="index">
              <RollText v-if="rollCount" look="digits" :value="item.count" :class="rollingCountClass" />
              <template v-else>{{ item.count }}</template>
            </slot>
          </span>
        </slot>
      </button>
      </SegmentedTip>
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
    <SegmentedTip v-for="(item, index) in items" :key="item.value" :tip="item.tip" :wrapper-class="styles.tipWrap" :key-class="styles.tipKey">
    <span v-if="item.editing && $slots.editor" role="presentation" :class="[styles.item, styles.itemActive, styles.itemEditing]">
      <span v-if="isActive(item)" :class="styles.face" aria-hidden="true" />
      <slot name="editor" :item="item" />
    </span>
    <button
      v-else
      :id="item.id"
      :ref="(el) => setItemRef(item.value, el)"
      type="button"
      :role="tabs ? 'tab' : 'radio'"
      :class="itemClass(item)"
      :aria-checked="tabs ? undefined : isActive(item)"
      :aria-selected="tabs ? isActive(item) : undefined"
      :aria-controls="tabs ? item.panelId : undefined"
      :aria-disabled="isItemDisabled(item) || undefined"
      :aria-label="item['aria-label']"
      :aria-keyshortcuts="item.keyshortcuts"
      :tabindex="!keepFocus && item.value === tabStopValue ? 0 : -1"
      v-bind="dataAttributes(item.dataset)"
      :data-value="item.value"
      @pointerenter="titleWhenCut"
      @click="(event) => handleClick(event, item)"
        @mousedown="keepFocus ? $event.preventDefault() : undefined"
      @keydown="handleKeyDown"
    >
      <span v-if="isActive(item)" :class="styles.face" data-tab-indicator="" aria-hidden="true" />
      <slot name="item" :item="item" :is-active="isActive(item)" :index="index">
        <span v-if="$slots.media" :class="styles.itemMedia" aria-hidden="true"><slot name="media" :item="item" :is-active="isActive(item)" :index="index" /></span>
        <span v-if="$slots.icon || item.icon" :class="styles.itemIcon" aria-hidden="true">
          <slot name="icon" :item="item" :is-active="isActive(item)" :index="index">
            <IconBase v-if="item.icon" :icon="item.icon" :size="ITEM_ICON_SIZE" :stroke-width="ITEM_ICON_STROKE" />
          </slot>
        </span>
        <span v-if="item.dot" :class="clsx(styles.itemDot, dotClass(item.dot))" aria-hidden="true" />
        <span v-if="item.label" :class="styles.itemLabel">{{ item.label }}<span v-if="item.reveal" :class="styles.itemReveal" :aria-hidden="item['aria-label'] ? true : undefined"><span>{{ item.reveal }}</span></span></span>
        <span v-if="item.note" :class="styles.itemNote">{{ item.note }}</span>
        <Badge v-if="item.tag" :class="styles.itemTag" size="2xs" appearance="soft" intent="neutral" pill :label="item.tag" />
        <template v-if="item.count != null">{{ ' ' }}</template>
        <span v-if="item.count != null" :class="styles.itemCount">
          <slot name="count" :item="item" :is-active="isActive(item)" :index="index">
            <RollText v-if="rollCount" look="digits" :value="item.count" :class="rollingCountClass" />
            <template v-else>{{ item.count }}</template>
          </slot>
        </span>
      </slot>
    </button>
    </SegmentedTip>
  </div>
</template>
