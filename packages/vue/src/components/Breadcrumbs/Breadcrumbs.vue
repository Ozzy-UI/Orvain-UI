<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { BREAKPOINTS, moduleClass } from '@orvain/utils';
import { BreadcrumbItem } from '../BreadcrumbItem';
import {
  BreadcrumbSeparator,
  type BreadcrumbSeparatorProps,
  type BreadcrumbSeparatorType,
} from '../BreadcrumbSeparator';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** One entry of the current crumb's dropdown menu (a sibling page). */
export interface BreadcrumbMenuItem {
  label: string;
  href: string;
}

/** One breadcrumb segment. Rendered as a BreadcrumbItem. */
export interface BreadcrumbCrumb {
  /** Visible label. */
  label?: string;
  /** Render the leading glyph (default `true`). */
  icon?: boolean;
  /** Leading glyph name (defaults to the rounded "home-rounded" house). */
  iconName?: IconSource;
  /** Icon tooltip text / icon-only accessible name (defaults to `label`). */
  iconLabel?: string;
  /** Destination — renders the crumb as an `<a>` instead of a `<button>`. Breadcrumbs
   *  are navigation, so prefer an `href` on every crumb. The current (last) crumb
   *  without `href` renders as plain text carrying `aria-current="page"`. */
  href?: string;
  /** Sibling pages offered by the current (last) crumb's dropdown. When non-empty the
   *  crumb draws the trailing chevron and becomes a menu button (`aria-haspopup="menu"`).
   *  A bare `true` / empty list draws no chevron (it would promise a menu that does not
   *  exist). Honoured on the current (last) crumb only. */
  dropdown?: boolean | BreadcrumbMenuItem[];
  /** Explicit accessible name override. */
  'aria-label'?: string;
}

export interface BreadcrumbsProps {
  /** The breadcrumb trail, root → current. The last crumb is the current page. */
  items: BreadcrumbCrumb[];
  /** Figma "➖ Divider" axis — which BreadcrumbSeparator glyph sits between crumbs. */
  separator?: BreadcrumbSeparatorType;
  /** Collapse the trail behind a `…` when it has more than this many crumbs (Figma "5+"). */
  maxItems?: number;
  /** Viewport width (px) below which the trail collapses automatically, as if
   *  `maxItems` were 3 (never more than `maxItems`). Default `768` (breakpoint.tablet.min); `0` disables. */
  collapseBelow?: number;
  /** How many leading crumbs to keep visible when collapsed. */
  itemsBeforeCollapse?: number;
  /** How many trailing crumbs to keep visible when collapsed. */
  itemsAfterCollapse?: number;
  /** Accessible name for the `…` button (expands the hidden crumbs inline). */
  expandLabel?: string;
  /** Overrides forwarded to every `<BreadcrumbSeparator>` rendered by this component (2 instances).
   *  @example <Breadcrumbs :page-separator-props="{ type: 'chevron' }" /> */
  pageSeparatorProps?: Partial<BreadcrumbSeparatorProps>;
}

type Slot =
  | { kind: 'crumb'; crumb: BreadcrumbCrumb; index: number }
  | { kind: 'ellipsis' };

/** `maxItems` applied below `collapseBelow`. */
const NARROW_MAX_ITEMS = 3;

const props = withDefaults(defineProps<BreadcrumbsProps>(), {
  separator: 'chevron',
  collapseBelow: BREAKPOINTS.tablet.min,
  itemsBeforeCollapse: 1,
  itemsAfterCollapse: 1,
  expandLabel: 'Show all breadcrumbs',
});
const { ariaLabel } = useAriaLabel(() => 'Breadcrumb');

const expanded = ref(false);
const listEl = ref<HTMLOListElement | null>(null);

// The `…` button unmounts on expand, which would drop focus to <body>: move focus
// to the first revealed crumb once the full trail has rendered.
async function expand() {
  expanded.value = true;
  await nextTick();
  const rows = Array.from(listEl.value?.children ?? []).slice(props.itemsBeforeCollapse);
  for (const row of rows) {
    const target = row.querySelector<HTMLElement>('a[href], button');
    if (target) {
      target.focus();
      break;
    }
  }
}

const lastIndex = computed(() => props.items.length - 1);

// Small screens: collapse automatically (as if maxItems were 3) below `collapseBelow`.
const narrow = ref(false);
let mq: ReturnType<typeof window.matchMedia> | null = null;
const updateNarrow = () => {
  narrow.value = mq?.matches ?? false;
};
function watchViewport() {
  mq?.removeEventListener('change', updateNarrow);
  mq = null;
  if (props.collapseBelow && typeof window !== 'undefined' && window.matchMedia) {
    mq = window.matchMedia(`(max-width: ${props.collapseBelow - 0.02}px)`);
    mq.addEventListener('change', updateNarrow);
  }
  updateNarrow();
}
onMounted(watchViewport);
watch(() => props.collapseBelow, watchViewport);
onBeforeUnmount(() => mq?.removeEventListener('change', updateNarrow));

// Website phones: Home (icon only) … current page.
const beforeCount = computed(() => (narrow.value ? Math.min(props.itemsBeforeCollapse, 1) : props.itemsBeforeCollapse));
const afterCount = computed(() => (narrow.value ? 1 : props.itemsAfterCollapse));

const effectiveMax = computed(() =>
  narrow.value
    ? Math.min(props.maxItems ?? NARROW_MAX_ITEMS, NARROW_MAX_ITEMS)
    : props.maxItems,
);

const collapsed = computed(
  () =>
    effectiveMax.value != null &&
    props.items.length > effectiveMax.value &&
    // Only collapse when the `…` would actually hide at least one crumb.
    props.items.length > beforeCount.value + afterCount.value &&
    !expanded.value,
);

// Collapsed: keep N leading + ellipsis + M trailing crumbs (WAI-ARIA pattern).
// The ellipsis is always the `moreHorizontal` glyph regardless of divider —
// matching the Figma "5+" frames.
const slots = computed<Slot[]>(() => {
  if (!collapsed.value) {
    return props.items.map((crumb, i) => ({ kind: 'crumb', crumb, index: i }));
  }
  const before: Slot[] = props.items
    .slice(0, beforeCount.value)
    .map((crumb, i) => ({ kind: 'crumb', crumb, index: i }));
  const tailStart = props.items.length - afterCount.value;
  const after: Slot[] = props.items
    .slice(tailStart)
    .map((crumb, i) => ({ kind: 'crumb', crumb, index: tailStart + i }));
  return [...before, { kind: 'ellipsis' }, ...after];
});

const rootClass = computed(() =>
  clsx(styles.root, moduleClass(styles, props.separator)),
);

// withDefaults guarantees a value at runtime; this also narrows it away from
// `| undefined` for the BreadcrumbSeparator `type` binding (vue-tsc template quirk).
const sepType = computed<BreadcrumbSeparatorType>(() => props.separator);

// ── Current-crumb dropdown menu (menu-button pattern) ──
const menuOpen = ref(false);
const menuId = useId();
const menuEl = ref<HTMLDivElement | null>(null);
const { present: menuPresent } = usePresence(() => menuOpen.value, menuEl);
// 4px under the current crumb, start-aligned.
useFloating({
  open: () => menuPresent.value,
  anchor: () => menuEl.value?.parentElement,
  floating: () => menuEl.value,
  options: () => ({ offset: 4 }),
});
let triggerEl: HTMLElement | null = null;

function menuItemsOf(crumb: BreadcrumbCrumb): BreadcrumbMenuItem[] {
  return Array.isArray(crumb.dropdown) ? crumb.dropdown : [];
}
function hasMenu(crumb: BreadcrumbCrumb, index: number) {
  return index === lastIndex.value && menuItemsOf(crumb).length > 0;
}
// Only the last crumb carries a menu.
const menuItems = computed(() => {
  const current = props.items[lastIndex.value];
  return current ? menuItemsOf(current) : [];
});
const nav = useListNavigation({
  count: () => menuItems.value.length,
  getLabel: (i) => menuItems.value[i]?.label ?? '',
});

async function openMenu(trigger: HTMLElement) {
  triggerEl = trigger;
  menuOpen.value = true;
  await nextTick();
  // Opening lands on the first item; its onFocus makes it the active one.
  menuEl.value?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
}
function closeMenu(returnFocus: boolean) {
  menuOpen.value = false;
  if (returnFocus) nextTick(() => triggerEl?.focus());
}
function onTriggerClick(e: MouseEvent) {
  if (menuOpen.value) closeMenu(false);
  else openMenu(e.currentTarget as HTMLElement);
}
function onTriggerKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    openMenu(e.currentTarget as HTMLElement);
  }
}
// On each item (not the menu): focus always sits on an item (roving tabindex).
function onMenuKeyDown(e: KeyboardEvent) {
  if (nav.onKeyDown(e)) return;
  if (e.key === 'Tab') closeMenu(false);
}
useDismiss({
  open: menuOpen,
  ignore: () => [menuEl.value, triggerEl],
  onDismiss: (reason) => closeMenu(reason === 'escape'),
});

function crumbProps(crumb: BreadcrumbCrumb, index: number) {
  const isCurrent = index === lastIndex.value;
  const iconLabel = crumb.iconLabel ?? crumb.label;
  // Build conditionally — `exactOptionalPropertyTypes` rejects explicit `undefined`.
  return {
    active: isCurrent,
    // Website: every crumb is padded with the hover pill.
    fill: true,
    // Only the current page may carry the dropdown chevron, and only when a menu sits
    // behind it; trail links never do.
    rightChevron: hasMenu(crumb, index),
    // Phones: a leading crumb with an icon shows the icon only (website);
    // its label stays the accessible name via iconLabel.
    ...(crumb.label !== undefined && { label: narrow.value && index === 0 && crumb.iconName !== undefined ? '' : crumb.label }),
    ...(crumb.icon !== undefined && { icon: crumb.icon }),
    ...(crumb.iconName !== undefined && { iconName: crumb.iconName }),
    ...(iconLabel !== undefined && { iconLabel }),
    ...(crumb['aria-label'] !== undefined && { 'aria-label': crumb['aria-label'] }),
    // A crumb with a dropdown menu is a menu button (default `button`), never a link.
    ...(!hasMenu(crumb, index) && crumb.href != null ? { as: 'a' as const, href: crumb.href } : {}),
    // The current page is not navigation: plain text with aria-current, not a Tab stop.
    ...(!hasMenu(crumb, index) && crumb.href == null && isCurrent ? { as: 'span' as const } : {}),
  };
}
</script>

<template>
  <nav :class="rootClass" :aria-label="ariaLabel">
    <ol ref="listEl" :class="styles.list">
      <li
        v-for="(slot, i) in slots"
        :key="slot.kind === 'crumb' ? `c${slot.index}` : 'ellipsis'"
        :class="styles.item"
      >
        <!-- No aria-expanded: the button removes itself once the trail expands. -->
        <button
          v-if="slot.kind === 'ellipsis'"
          type="button"
          :class="styles.ellipsis"
          :aria-label="expandLabel"
          @click="expand"
        >
          <BreadcrumbSeparator type="moreHorizontal" v-bind="pageSeparatorProps ?? {}" :class="styles.ellipsisGlyph" />
        </button>
        <template v-else-if="hasMenu(slot.crumb, slot.index)">
          <BreadcrumbItem
            v-bind="crumbProps(slot.crumb, slot.index)"
            aria-haspopup="menu"
            :aria-expanded="menuOpen"
            :aria-controls="menuOpen ? menuId : undefined"
            @click="onTriggerClick"
            @keydown="onTriggerKeyDown"
          />
          <div
            v-if="menuPresent"
            :id="menuId"
            :ref="(el) => (menuEl = el as HTMLDivElement | null)"
            role="menu"
            :aria-label="`${slot.crumb.label ?? 'Current page'} menu`"
            :class="[floatingClass, styles.menu]"
          >
            <a
              v-for="(m, mi) in menuItems"
              :key="m.href + m.label"
              role="menuitem"
              :href="m.href"
              v-bind="nav.getItemProps(mi)"
              :class="styles.menuItem"
              @keydown="onMenuKeyDown"
              @click="closeMenu(true)"
            >
              {{ m.label }}
            </a>
          </div>
        </template>
        <BreadcrumbItem v-else v-bind="crumbProps(slot.crumb, slot.index)" />
        <BreadcrumbSeparator v-if="i !== slots.length - 1" :type="sepType" v-bind="pageSeparatorProps ?? {}" />
      </li>
    </ol>
  </nav>
</template>
