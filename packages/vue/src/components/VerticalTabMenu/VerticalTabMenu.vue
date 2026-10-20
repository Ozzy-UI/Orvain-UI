<script setup lang="ts">
import { computed, useId, watchEffect } from 'vue';
import type { IconSource } from '@orvain/icons';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { VerticalTabItem, type VerticalTabItemProps } from '../VerticalTabItem';
import styles from '@orvain/styles/components/VerticalTabMenu/VerticalTabMenu.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "🧩 Type" axis — Card (bordered, padded, rounded, shadowed) vs List (bare stack). */
export type VerticalTabMenuType = 'card' | 'list';

/** Semantics: `tabs` (APG vertical tabs — switch views) or `nav` (sidebar page
 *  navigation — a `<nav>` list of links with `aria-current="page"`). */
export type VerticalTabMenuAs = 'tabs' | 'nav';

/** An item described as an object — for a per-item icon, count, tooltip, link or
 *  a disabled item. */
export interface VerticalTabMenuEntry {
  /** Visible label. */
  label: string;
  /** Figma "swap left" — leading glyph (defaults to the item's dashboard glyph). */
  icon?: IconSource;
  /** Figma "number" — count rendered in the red badge. */
  count?: number;
  /** Figma "tooltip" — full text shown on hover (native `title`), e.g. for a
   *  wrapped label. */
  tooltip?: string;
  /** Link target — `as="nav"` only; the item renders as `<a href>`. */
  href?: string;
  /** Greys the item out; arrow keys and Home/End skip it. */
  disabled?: boolean;
}

export interface VerticalTabMenuProps {
  /** Figma "🧩 Type" — `card` framed container or `list` bare stack. */
  type?: VerticalTabMenuType;
  /** `tabs` (default) — role=tablist with arrow-key roving, optionally linked to
   *  panels. `nav` — sidebar navigation: `<nav>` + list, Tab between items, no
   *  arrow keys, active item exposed as `aria-current="page"`. */
  as?: VerticalTabMenuAs;
  /** Figma "divider" — render the overline label header. It names the tablist /
   *  nav; without it, pass `aria-label` or `aria-labelledby`. */
  divider?: boolean;
  /** Header label text (Figma "OR"). Rendered uppercase via CSS; it is also the
   *  menu's accessible name, so give it a real name. */
  label?: string;
  /** The items, top-to-bottom (Figma "✌️ Quantity" = `items.length`). A string
   *  is a label-only item; an object adds an icon, count, tooltip, link or
   *  `disabled`. */
  items: (string | VerticalTabMenuEntry)[];
  /** Active item index (`v-model`). Left unbound, the component owns it (starts at 0). */
  modelValue?: number;
  /** Initial active index when uncontrolled. Defaults to `0`. */
  defaultValue?: number;
  /** Id of the element labelling the tablist / nav (overrides the header). */
  ariaLabelledby?: string;
  /** Prefix for the generated tab / panel / header ids (`${idPrefix}-tab-0`,
   *  `${idPrefix}-panel-0`, …) — for linking panels or labels rendered
   *  elsewhere. Defaults to a `useId()` value. */
  idPrefix?: string;
  /** Overrides forwarded to every inner `<VerticalTabItem>` (variant,
   *  appearance, fancy, pill, …).
   *  @example <VerticalTabMenu :tab-menu-vertical-item-props="{ variant: 'outline', appearance: 'brand' }" /> */
  tabMenuVerticalItemProps?: Partial<VerticalTabItemProps>;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <VerticalTabMenu :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<VerticalTabMenuProps>(), {
  defaultValue: 0,
  type: 'card',
  as: 'tabs',
  divider: true,
  label: 'Menu',
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

// Without the header the menu has no accessible name unless the caller gives one.
watchEffect(() => {
  if (!import.meta.env?.DEV) return;
  if (!props.divider && ariaLabel.value == null && props.ariaLabelledby == null) {
    console.warn(
      '[VerticalTabMenu] `divider` is false and neither `aria-label` nor `aria-labelledby` is set — the menu has no accessible name.',
    );
  }
});

const slots = defineSlots<{
  /** Renders the tab panel (`role="tabpanel"`) for the active tab, beside the
   *  menu. When provided, each tab is linked to its panel via `aria-controls` /
   *  `aria-labelledby`. Ignored when `as="nav"`. */
  panel?(props: { index: number; item: VerticalTabMenuEntry }): unknown;
}>();

const emit = defineEmits<{ 'update:modelValue': [index: number]; valueChange: [index: number] }>();

const [active, setActive] = useControllableState<number>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue,
  onChange: (index) => {
    emit('update:modelValue', index);
    emit('valueChange', index);
  },
  name: 'VerticalTabMenu modelValue',
});

const generatedId = useId();
const baseId = props.idPrefix ?? generatedId;
const headerId = `${baseId}-label`;
const tabId = (index: number) => `${baseId}-tab-${index}`;
const panelId = (index: number) => `${baseId}-panel-${index}`;

const entries = computed<VerticalTabMenuEntry[]>(() =>
  props.items.map((item) => (typeof item === 'string' ? { label: item } : item)),
);
const isNav = computed(() => props.as === 'nav');
const withPanels = computed(() => !isNav.value && !!slots.panel);

const menuClass = computed(() => clsx(styles.menu, styles[props.type]));

// The header names the menu unless the caller names it explicitly.
const nameAttrs = computed(() => ({
  'aria-label':
    ariaLabel.value ?? (!props.divider && props.ariaLabelledby == null ? props.label : undefined),
  'aria-labelledby':
    props.ariaLabelledby ?? (ariaLabel.value == null && props.divider ? headerId : undefined),
}));

// Per-item semantics: tabs get an id, aria-controls and a roving tabindex;
// nav items get nav semantics (and render as <a> when they have an href).
// `tabMenuVerticalItemProps` is spread last, so it can override any of these.
function itemAttrs(entry: VerticalTabMenuEntry, index: number) {
  const semantics = isNav.value
    ? { nav: true, href: entry.href }
    : {
        id: tabId(index),
        'aria-controls': withPanels.value ? panelId(index) : undefined,
        ...nav.getItemProps(index),
      };
  return { ...semantics, ...props.tabMenuVerticalItemProps };
}

function select(index: number) {
  if (entries.value[index]?.disabled) return;
  setActive(index);
}

// Vertical tablist keyboard model (WAI-ARIA): Up/Down roves + selects
// (automatic activation), Home/End jump to the ends. Selection follows
// focus; disabled tabs are skipped.
const nav = useListNavigation({
  count: () => entries.value.length,
  isDisabled: (i) => !!entries.value[i]?.disabled,
  activeIndex: () => active.value,
  onActiveIndexChange: select,
});
// On each tab (not the tablist): focus always sits on a tab (roving tabindex).
function onKeyDown(event: KeyboardEvent) {
  if ((event.target as HTMLElement).getAttribute('role') !== 'tab') return;
  nav.onKeyDown(event);
}
</script>

<template>
  <div :class="styles.root" v-bind="restAttrs()">
    <component :is="isNav ? 'nav' : 'div'" :data-type="type" :class="menuClass" v-bind="isNav ? nameAttrs : {}">
      <div v-if="divider" :id="headerId" :class="styles.header">{{ label }}</div>
      <ul v-if="isNav" role="list" :class="styles.tabs">
        <li v-for="(entry, index) in entries" :key="index">
          <VerticalTabItem
            :class="styles.item"
            :label="entry.label"
            :title="entry.tooltip"
            :count="entry.count"
            :disabled="entry.disabled"
            :active="index === active"
            v-bind="itemAttrs(entry, index)"
            @click="select(index)"
          >
            <template v-if="entry.icon != null" #leadingIcon>
              <IconBase :icon="entry.icon" :size="20" :stroke-width="1.5" :class="styles.icon" v-bind="iconProps ?? {}" />
            </template>
          </VerticalTabItem>
        </li>
      </ul>
      <div
        v-else
        role="tablist"
        aria-orientation="vertical"
        v-bind="nameAttrs"
        :class="styles.tabs"
      >
        <VerticalTabItem
          v-for="(entry, index) in entries"
          :key="index"
          :class="styles.item"
          :label="entry.label"
          :title="entry.tooltip"
          :count="entry.count"
          :disabled="entry.disabled"
          :active="index === active"
          v-bind="itemAttrs(entry, index)"
          @click="select(index)"
          @keydown="onKeyDown"
        >
          <template v-if="entry.icon != null" #leadingIcon>
            <IconBase :icon="entry.icon" :size="20" :stroke-width="1.5" :class="styles.icon" v-bind="iconProps ?? {}" />
          </template>
        </VerticalTabItem>
      </div>
    </component>
    <template v-if="withPanels">
      <div
        v-for="(entry, index) in entries"
        :id="panelId(index)"
        :key="index"
        role="tabpanel"
        :aria-labelledby="tabId(index)"
        :hidden="index !== active"
        tabindex="0"
        :class="styles.panel"
      >
        <slot v-if="index === active" name="panel" :index="index" :item="entry" />
      </div>
    </template>
  </div>
</template>
