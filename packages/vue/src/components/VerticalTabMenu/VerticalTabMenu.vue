<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, ref, useId, watchEffect } from 'vue';
import type { IconSource } from '@orvain/icons';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import { navEntryItemAttrs } from '../../internal/navEntry';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { VerticalTabItem, type VerticalTabItemProps } from '../VerticalTabItem';
import styles from '@orvain/styles/components/VerticalTabMenu/VerticalTabMenu.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { glideHostClass, glideLayerClass, useGlideHighlight } from '../../internal/useGlideHighlight';
import { enNavigationTabs } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import NavTrack from '../../internal/NavTrack.vue';
import type { NavTrackIndicator } from '../../internal/navTrack';

/** Figma "🧩 Type" axis — Card (bordered, padded, rounded, shadowed) vs List (bare stack). */
export type VerticalTabMenuType = 'card' | 'list';

/** Semantics: `tabs` (APG vertical tabs — switch views) or `nav` (sidebar page
 *  navigation — a `<nav>` list of links with `aria-current="page"`). */
export type VerticalTabMenuAs = 'tabs' | 'nav';

/** Look of the items: `default` (VerticalTabItem rows, 36px, 14/500, 20px glyph) or `dashboard`
 *  (a dashboard rail: full-width 40px link rows at 14/600 with an 18px glyph, radius 12, one grey
 *  pill that slides to the current row and a lighter wash that follows the pointer; always a
 *  `<nav>` of links with `aria-current="page"`, arrows, Home and End move between rows). */
export type VerticalTabMenuAppearance = 'default' | 'dashboard';

/** An item described as an object — for a per-item icon, count, tooltip, link or
 *  a disabled item. `SidebarNav` section `items` use the same shape. */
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
  /** `appearance="dashboard"`: the heading of the group this row sits in; consecutive rows with
   *  the same group share one small uppercase heading. */
  group?: string;
}

/**
 * Vertical tabs, or an in-page link list with `as="nav"`. For an app's sidebar
 * navigation use `SidebarNav`: it draws the same `VerticalTabItem` rows from
 * the same entry shape, with groups, counts and an icon rail.
 */
export interface VerticalTabMenuProps {
  /** Figma "🧩 Type" — `card` framed container or `list` bare stack. Not used by `dashboard`. */
  type?: VerticalTabMenuType;
  /** Look of the items, see `VerticalTabMenuAppearance`. Default `default`. Fill the `header`
   *  and `footer` slots to put content above and under the dashboard rows, inside the nav. */
  appearance?: VerticalTabMenuAppearance;
  /** `appearance="dashboard"`: shape of the current row's indicator, `fill` (default) or a
   *  `tick` at the left edge. */
  indicator?: NavTrackIndicator;
  /** `appearance="dashboard"`: focus ring colour, `neutral` ink (default) or `brand`. */
  focusRing?: 'brand' | 'neutral';
  /** `appearance="dashboard"`: class names added to the rows' parts by part name (`trk`, `ind`,
   *  `gl`, `it`, `lb`, `cnt`, `grp`, `grpl`, ...), for a host that restyles them. */
  partClasses?: Readonly<Record<string, string>>;
  /** `tabs` (default) — role=tablist with arrow-key roving, optionally linked to
   *  panels. `nav` — sidebar navigation: `<nav>` + list, Tab between items, no
   *  arrow keys, active item exposed as `aria-current="page"`. */
  as?: VerticalTabMenuAs;
  /** Figma "divider" — render the overline label header. It names the tablist /
   *  nav; without it, pass `aria-label` or `aria-labelledby`. */
  divider?: boolean;
  /** Header label text (Figma "OR"). Rendered uppercase via CSS; it is also the
   *  menu's accessible name, so give it a real name. Default `navigation.tabs.menu` ("Menu"). */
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
  /** One highlight layer glides to the hovered or focused tab instead of each tab painting its own
   *  hover fill (the motion of the website's nav tiles); the selected tab keeps its own fill.
   *  `as="tabs"` only. Off by default; no animation under `prefers-reduced-motion`. */
  glide?: boolean;
  /** Who paints the selected tab: each tab its own fill (`own`, default), or one shared
   *  highlight that rests on the selected tab and slides to the hovered or focused one
   *  (`slide`; the tabs then use `highlight="shared"`). `as="tabs"` only; no animation
   *  under `prefers-reduced-motion`. */
  highlight?: 'own' | 'slide';
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <VerticalTabMenu :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<VerticalTabMenuProps>(), {
  defaultValue: 0,
  type: 'card',
  appearance: 'default',
  indicator: undefined,
  focusRing: 'neutral',
  partClasses: undefined,
  as: 'tabs',
  divider: true,
  glide: false,
  highlight: 'own',
  label: undefined,
});
const tabsEl = ref<HTMLElement | null>(null);
const glideLayer = ref<HTMLSpanElement | null>(null);
const slideOn = computed(() => props.highlight === 'slide' && props.as !== 'nav');
const glideOn = computed(() => (props.glide || slideOn.value) && props.as !== 'nav');
// Read inside the effect, so the layer is re-wired when the option changes.
useGlideHighlight(tabsEl, glideLayer, () => glideOn.value, {
  items: '[role="tab"]',
  get rest() {
    return slideOn.value ? '[aria-selected="true"]' : undefined;
  },
  get skip() {
    return slideOn.value ? undefined : '[aria-selected="true"]';
  },
});
const { ariaLabel, restAttrs } = useAriaLabel();
const t = useMessages(enNavigationTabs);
const labelText = computed(() => props.label ?? t('navigation.tabs.menu'));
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
  /** `appearance="dashboard"`: content above the rows, inside the nav. */
  header?(): unknown;
  /** `appearance="dashboard"`: content under the rows, inside the nav. */
  footer?(): unknown;
}>();

const emit = defineEmits<{
  'update:modelValue': [index: number];
  valueChange: [index: number];
  /** `appearance="dashboard"`: every click on a row, before it becomes current. Call
   *  `event.preventDefault()` to stay on the page. */
  linkClick: [index: number, event: MouseEvent];
}>();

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
const navItems = computed(() => entries.value.map((e) => ({ label: e.label, icon: e.icon, count: e.count, href: e.href, disabled: e.disabled, group: e.group })));
const withPanels = computed(() => !isNav.value && !!slots.panel);

const menuClass = computed(() => clsx(styles.menu, styles[props.type]));

// The header names the menu unless the caller names it explicitly.
const nameAttrs = computed(() => ({
  'aria-label':
    ariaLabel.value ?? (!props.divider && props.ariaLabelledby == null ? labelText.value : undefined),
  'aria-labelledby':
    props.ariaLabelledby ?? (ariaLabel.value == null && props.divider ? headerId : undefined),
}));

// Per-item semantics: tabs get an id, aria-controls and a roving tabindex;
// nav items get nav semantics (and render as <a> when they have an href).
// `tabMenuVerticalItemProps` is spread last, so it can override any of these.
function itemAttrs(entry: VerticalTabMenuEntry, index: number) {
  const row = navEntryItemAttrs(entry, { defaultGlyph: true, nav: isNav.value });
  const semantics = isNav.value
    ? {}
    : {
        id: tabId(index),
        'aria-controls': withPanels.value ? panelId(index) : undefined,
        ...nav.getItemProps(index),
      };
  return { ...row, ...(slideOn.value ? { highlight: 'shared' as const } : {}), ...semantics, ...props.tabMenuVerticalItemProps };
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
  <NavTrack
    v-if="appearance === 'dashboard'"
    :items="navItems"
    :value="active"
    look="dashboard"
    orientation="vertical"
    :indicator="indicator"
    :focus-ring="focusRing"
    :part-classes="partClasses"
    :aria-label="ariaLabel ?? (ariaLabelledby == null ? labelText : undefined)"
    :aria-labelledby="ariaLabelledby"
    v-bind="restAttrs()"
    @pick="select"
    @link-click="(index: number, event: MouseEvent) => emit('linkClick', index, event)"
  >
    <template v-if="slots.header" #start><slot name="header" /></template>
    <template v-if="slots.footer" #end><slot name="footer" /></template>
  </NavTrack>
  <div v-else :class="styles.root" v-bind="restAttrs()">
    <component :is="isNav ? 'nav' : 'div'" :data-type="type" :class="menuClass" v-bind="isNav ? nameAttrs : {}">
      <div v-if="divider" :id="headerId" :class="styles.header" @pointerenter="titleWhenCut">{{ labelText }}</div>
      <ul v-if="isNav" role="list" :class="styles.tabs">
        <li v-for="(entry, index) in entries" :key="index">
          <VerticalTabItem
            :class="styles.item"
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
        ref="tabsEl"
        role="tablist"
        aria-orientation="vertical"
        v-bind="nameAttrs"
        :class="clsx(styles.tabs, glideOn && glideHostClass)"
      >
        <span v-if="glideOn" ref="glideLayer" :class="glideLayerClass" aria-hidden="true" />
        <VerticalTabItem
          v-for="(entry, index) in entries"
          :key="index"
          :class="styles.item"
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
