<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import type { IconSource } from '@orvain/icons';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { HorizontalTabItem, type HorizontalTabItemProps } from '../HorizontalTabItem';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/HorizontalTabMenu/HorizontalTabMenu.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** A tab described as an object — for icons, counts or a disabled tab. */
export interface HorizontalTabMenuItem {
  /** Visible label (also the tab's `title`, so an ellipsized label stays readable). */
  label: string;
  /** Figma "left icon" / "swap left" — leading glyph. */
  icon?: IconSource;
  /** Figma "number" — count rendered in the red badge. */
  count?: number;
  /** Greys the tab out; arrow keys and Home/End skip it. */
  disabled?: boolean;
}

/** How keyboard focus relates to selection (WAI-ARIA tabs).
 *  - `automatic` — arrow keys move focus AND select (light panels). Default.
 *  - `manual`    — arrow keys only move focus; Enter/Space selects (panels that load data). */
export type HorizontalTabMenuActivation = 'automatic' | 'manual';

export interface HorizontalTabMenuProps {
  /** The tabs, left-to-right (Figma "✌️ Quantity" = `items.length`). A string
   *  is a label-only tab; an object adds an icon, a count or `disabled`. */
  items: (string | HorizontalTabMenuItem)[];
  /** Active item index (`v-model`). Left unbound, the component owns it (starts at 0). */
  modelValue?: number;
  /** Initial active index when uncontrolled. Defaults to `0`. */
  defaultValue?: number;
  /** Keyboard activation model — see `HorizontalTabMenuActivation`. */
  activation?: HorizontalTabMenuActivation;
  /** Figma "button" — render the trailing compact overflow ("more") button. */
  button?: boolean;
  /** Accessible name for the compact overflow button. */
  moreLabel?: string;
  /** Set when the "more" button opens a menu: adds `aria-haspopup="menu"` and
   *  reflects the menu's open state as `aria-expanded`. */
  moreExpanded?: boolean;
  /** Id of the element labelling the tablist. */
  ariaLabelledby?: string;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <HorizontalTabMenu :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to every inner `<HorizontalTabItem>` (spread last).
   *  @example <HorizontalTabMenu :tab-menu-item-props="{ state: 'default', label: 'Label' }" /> */
  tabMenuItemProps?: Partial<HorizontalTabItemProps>;
}

const props = withDefaults(defineProps<HorizontalTabMenuProps>(), {
  defaultValue: 0,
  activation: 'automatic',
  button: false,
  moreLabel: 'More',
  moreExpanded: undefined,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  'update:modelValue': [index: number];
  valueChange: [index: number];
  /** Fires when the compact overflow button is activated. */
  moreClick: [];
}>();

const slots = defineSlots<{
  /** Renders the tab panel (`role="tabpanel"`) for the active tab. When
   *  provided, each tab is linked to its panel via `aria-controls` /
   *  `aria-labelledby`. */
  panel?(props: { index: number; item: HorizontalTabMenuItem }): unknown;
}>();

const [active, setActive] = useControllableState<number>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue,
  onChange: (index) => {
    emit('update:modelValue', index);
    emit('valueChange', index);
  },
  name: 'HorizontalTabMenu modelValue',
});

// Keyboard-focused tab while focus is inside the list (manual activation
// lets it differ from the selected tab); drives the roving tabindex.
const focused = ref<number | null>(null);
// Set while an arrow / Home / End key is being handled, so automatic
// activation selects what the key moved to (and focus alone doesn't).
let movingByKey = false;

const listEl = ref<HTMLElement | null>(null);
const baseId = useId();
const tabId = (index: number) => `${baseId}-tab-${index}`;
const panelId = (index: number) => `${baseId}-panel-${index}`;

const tabs = computed<HorizontalTabMenuItem[]>(() =>
  props.items.map((item) => (typeof item === 'string' ? { label: item } : item)),
);

// Edge fade: flag which side(s) of the list have tabs scrolled out of view.
const overflowStart = ref(false);
const overflowEnd = ref(false);
let resizeObserver: ResizeObserver | null = null;
function measureOverflow() {
  const el = listEl.value;
  if (!el) return;
  overflowStart.value = el.scrollLeft > 1;
  overflowEnd.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
}
function observeList() {
  const el = listEl.value;
  resizeObserver?.disconnect();
  if (!el) return;
  measureOverflow();
  if (typeof ResizeObserver === 'undefined') return;
  resizeObserver = new ResizeObserver(measureOverflow);
  resizeObserver.observe(el);
  Array.from(el.children).forEach((c) => resizeObserver?.observe(c));
}
onMounted(observeList);
onBeforeUnmount(() => resizeObserver?.disconnect());
watch(() => props.items.length, () => nextTick(observeList));

// Chromium's focus scroll does nothing when the target is partly visible, so
// scroll the tab fully into the (scrollable) list ourselves.
function reveal(index: number) {
  const tabEls = listEl.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const reduce =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  tabEls?.[index]?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest',
    behavior: reduce ? 'auto' : 'smooth',
  });
}

function select(index: number) {
  setActive(index);
  reveal(index);
}

// Keep the selected tab visible when the selection changes from outside.
watch(active, (index) => reveal(index), { flush: 'post' });
useTabIndicatorSlide(() => Array.from(listEl.value?.querySelectorAll('[role="tab"]') ?? []), active);

// "More" menu — lists every tab so overflowed ones are reachable by mouse.
// A consumer that passes `moreExpanded` keeps its own menu.
const menuOpen = ref(false);
const moreEl = ref<HTMLButtonElement | null>(null);
const menuEl = ref<HTMLElement | null>(null);
const { present: menuPresent } = usePresence(
  () => !!props.button && menuOpen.value && props.moreExpanded == null,
  menuEl,
);
// 4px under the strip, 12px in from its right edge (under the "more" button).
useFloating({
  open: () => menuPresent.value,
  anchor: () => menuEl.value?.parentElement,
  floating: () => menuEl.value,
  options: () => ({ offset: 4, align: 'end', crossOffset: -12, rtl: false }),
});

const menuNav = useListNavigation({
  count: () => tabs.value.length,
  getLabel: (i) => tabs.value[i]?.label ?? '',
});

function closeMenu(restoreFocus: boolean) {
  menuOpen.value = false;
  if (restoreFocus) moreEl.value?.focus();
}

function onMoreClick() {
  emit('moreClick');
  if (props.moreExpanded == null) menuOpen.value = !menuOpen.value;
}

// On open, focus the checked item (its onFocus makes it the active one).
watch(
  menuOpen,
  (open) => {
    if (!open) return;
    const list = Array.from(menuEl.value?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
    (list.find((el) => el.getAttribute('aria-checked') === 'true') ?? list[0])?.focus();
  },
  { flush: 'post' },
);

useDismiss({
  open: menuOpen,
  ignore: [menuEl, moreEl],
  onDismiss: (reason) => closeMenu(reason === 'escape'),
});

// On each menu item (not the menu): focus always sits on an item (roving tabindex).
function onMenuKeyDown(event: KeyboardEvent) {
  if (menuNav.onKeyDown(event)) return;
  if (event.key === 'Tab') closeMenu(false);
}

function pickFromMenu(index: number) {
  if (tabs.value[index]?.disabled) return;
  menuOpen.value = false;
  select(index);
  const el = listEl.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[index];
  el?.focus();
  el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// Horizontal tablist keyboard model (WAI-ARIA): Left/Right rove and wrap,
// Home/End jump to the ends; disabled tabs are skipped. Automatic activation
// selects the focused tab; manual activation leaves selection to Enter/Space
// (the tab's native click).
const tabNav = useListNavigation({
  count: () => tabs.value.length,
  isDisabled: (i) => !!tabs.value[i]?.disabled,
  orientation: 'horizontal',
  activeIndex: () => focused.value ?? active.value,
  onActiveIndexChange: (index) => {
    focused.value = index;
    if (!movingByKey) return;
    if (props.activation === 'automatic') select(index);
    else reveal(index);
  },
});
// On each tab (not the tablist): focus always sits on a tab (roving tabindex).
function onKeyDown(event: KeyboardEvent) {
  if ((event.target as HTMLElement).getAttribute('role') !== 'tab') return;
  movingByKey = true;
  tabNav.onKeyDown(event);
  movingByKey = false;
}

function onListFocusOut(event: FocusEvent) {
  const list = event.currentTarget as HTMLElement;
  if (!list.contains(event.relatedTarget as Node | null)) focused.value = null;
}
</script>

<template>
  <div :class="styles.root" v-bind="restAttrs()">
    <div :class="styles.strip">
      <div
        ref="listEl"
        role="tablist"
        aria-orientation="horizontal"
        :aria-label="ariaLabel"
        :aria-labelledby="ariaLabelledby"
        :class="styles.list"
        :data-overflow-start="overflowStart || undefined"
        :data-overflow-end="overflowEnd || undefined"
        @scroll.passive="measureOverflow"
        @focusout="onListFocusOut"
      >
        <HorizontalTabItem
          v-for="(tab, index) in tabs"
          :id="tabId(index)"
          :key="index"
          :aria-controls="slots.panel ? panelId(index) : undefined"
          :label="tab.label"
          :title="tab.label"
          :count="tab.count"
          :left-icon="tab.icon != null"
          :right-icon="false"
          :disabled="tab.disabled"
          :active="index === active"
          v-bind="{ ...tabNav.getItemProps(index), ...tabMenuItemProps }"
          @click="select(index)"
          @keydown="onKeyDown"
        >
          <template v-if="tab.icon != null" #leadingIcon>
            <IconBase :icon="tab.icon" :size="20" :stroke-width="1.5" :class="styles.leadingIcon" v-bind="iconProps ?? {}" />
          </template>
        </HorizontalTabItem>
      </div>
      <button
        v-if="button"
        ref="moreEl"
        type="button"
        :aria-label="moreLabel"
        aria-haspopup="menu"
        :aria-expanded="moreExpanded ?? menuOpen"
        :class="styles.more"
        @click="onMoreClick"
      >
        <!-- Figma "arrow-down-s-line" — filled 20px glyph. -->
        <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M10 10.879L13.7125 7.1665L14.773 8.227L10 13L5.227 8.227L6.2875 7.1665L10 10.879Z" />
        </svg>
      </button>
      <div
        v-if="menuPresent"
        ref="menuEl"
        role="menu"
        :aria-label="ariaLabel ?? moreLabel"
        :class="[floatingClass, styles.menu]"
      >
        <button
          v-for="(tab, index) in tabs"
          :key="index"
          type="button"
          role="menuitemradio"
          :aria-checked="index === active"
          :aria-disabled="tab.disabled || undefined"
          v-bind="menuNav.getItemProps(index)"
          @click="pickFromMenu(index)"
          @keydown="onMenuKeyDown"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>
    <template v-if="slots.panel">
      <div
        v-for="(tab, index) in tabs"
        :id="panelId(index)"
        :key="index"
        role="tabpanel"
        :aria-labelledby="tabId(index)"
        :hidden="index !== active"
        tabindex="0"
        :class="styles.panel"
      >
        <slot v-if="index === active" name="panel" :index="index" :item="tab" />
      </div>
    </template>
  </div>
</template>
