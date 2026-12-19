<script setup lang="ts">
/**
 * The link row behind `HorizontalTabMenu as="nav"` and `VerticalTabMenu appearance="dashboard"`:
 * links (the library tab items, drawn as links) in a nav landmark with `aria-current="page"`, one
 * sliding indicator (optionally elastic), rolling counts and an optional fold into "More".
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type ComponentPublicInstance } from 'vue';
import { clsx } from 'clsx';
import {
  enNavigationTabNav,
  enNavigationTabs,
  foldToFit,
  formatNavCount,
  hideIndicator,
  navKeyIndex,
  navVisible,
  placeIndicator,
  placeIndicatorElastic,
  relBox,
  rowFits,
  shapeBox,
  sumCounts,
  type NavShape,
} from '@orvain/utils';
import { iconMoreHorizontal } from '@orvain/icons';
import IconBase from '../components/Icon/IconBase.vue';
import DropdownMenuItem from '../components/DropdownMenuItem/DropdownMenuItem.vue';
import HorizontalTabItem from '../components/HorizontalTabItem/HorizontalTabItem.vue';
import Menu from '../components/Menu/Menu.vue';
import LiveRegion from '../components/LiveRegion/LiveRegion.vue';
import Text from '../components/Text/Text.vue';
import { useMessages } from './useMessages';
import { usePresence } from './usePresence';
import { floatingClass, useFloating } from './useFloating';
import { useDismiss } from './useDismiss';
import { useIsClient } from './useIsClient';
import { useListNavigation } from './useListNavigation';
import NavTrackCount from './NavTrackCount.vue';
import NavTrackLink from './NavTrackLink.vue';
import { navTrackCx, navTrackReduced, type NavTrackCountLook, type NavTrackIndicator, type NavTrackItem, type NavTrackLook, type NavTrackMore } from './navTrack';
import styles from '@orvain/styles/internal/NavTrack.module.css';

const props = withDefaults(
  defineProps<{
    items: NavTrackItem[];
    /** Index of the current link. */
    value: number;
    look?: NavTrackLook;
    orientation?: 'horizontal' | 'vertical';
    lineWidth?: 2 | 3;
    indicator?: NavTrackIndicator | undefined;
    elastic?: boolean;
    fold?: boolean;
    countLook?: NavTrackCountLook;
    /** Class names added to the parts, by part name (see NavTrack.module.css). */
    partClasses?: Readonly<Record<string, string>> | undefined;
  }>(),
  { look: 'subtle', orientation: 'horizontal', lineWidth: 2, indicator: undefined, elastic: false, fold: false, countLook: 'pill', partClasses: undefined },
);
const emit = defineEmits<{
  /** A link was chosen (click, Enter, Space or a More row). */
  (e: 'pick', index: number): void;
  /** Every click on a link, before it is chosen: `event.preventDefault()` stays on the page. */
  (e: 'linkClick', index: number, event: MouseEvent): void;
}>();
const slots = defineSlots<{
  start?: () => unknown;
  end?: () => unknown;
  /** Draws the More popup instead of the built-in menu; rendered next to the nav while it is open. */
  more?: (more: NavTrackMore) => unknown;
}>();

const tn = useMessages(enNavigationTabNav);
const tt = useMessages(enNavigationTabs);
const cx = navTrackCx(() => props.partClasses);
const shapeOf: Record<NavTrackIndicator, NavShape> = { fill: 'pill', line: 'bar', lineFull: 'barWide', tick: 'tick', dash: 'headline' };
const shape = computed(() => shapeOf[props.indicator ?? (props.look === 'underline' ? 'line' : 'fill')]);
const thick = computed(() => (props.lineWidth === 3 ? 3 : 2));
const vertical = computed(() => props.look === 'dashboard');
const tabLook = computed(() => (props.look === 'underline' ? 'underline' : 'pill'));

const navEl = ref<HTMLElement | null>(null);
const isClient = useIsClient();
const trk = ref<HTMLElement | null>(null);
const ind = ref<HTMLElement | null>(null);
const moreItem = ref<ComponentPublicInstance | null>(null);
const more = computed(() => ((moreItem.value?.$el as HTMLButtonElement | undefined) ?? null));
const links = new Map<number, HTMLElement>();
const hidden = ref<number[]>([]);
const moreOpen = ref(false);
const said = ref('');
let sayTimer = 0;

const counts = computed(() => {
  const c: Record<string, number> = {};
  props.items.forEach((it, i) => {
    if (it.count != null) c[String(i)] = it.count;
  });
  return c;
});
const hiddenSum = computed(() => sumCounts(counts.value, hidden.value.map(String)));
const hiddenItems = computed(() => hidden.value.flatMap((i) => (props.items[i] ? [{ it: props.items[i]!, index: i }] : [])));
const itemsKey = computed(() => props.items.map((it) => `${it.label}\u0001${it.href ?? ''}\u0001${it.group ?? ''}\u0001${it.disabled ? 1 : 0}`).join('\u0002'));

function setLink(index: number, c: Element | ComponentPublicInstance | null) {
  const el = c ? ((c as ComponentPublicInstance).$el ?? c) : null;
  if (el) links.set(index, el as HTMLElement);
  else links.delete(index);
}

function place(snap: boolean) {
  const tr = trk.value;
  const i = ind.value;
  if (!tr || !i) return;
  const el = links.get(props.value);
  const target = el && !el.hidden ? el : more.value && !more.value.hidden ? more.value : null;
  if (!target || !navVisible(target)) {
    hideIndicator(i);
    return;
  }
  const inner = shape.value === 'pill' && props.countLook === 'stack' ? (target.querySelector<HTMLElement>('[data-icw]') ?? target) : target;
  const r = shapeBox(
    shape.value,
    relBox(inner, tr),
    shape.value === 'headline' ? parseFloat(getComputedStyle(inner).paddingLeft) || 12 : undefined,
    shape.value === 'bar' || shape.value === 'barWide' ? thick.value : 3,
  );
  if (props.elastic && !snap) placeIndicatorElastic(i, r, navTrackReduced());
  else placeIndicator(i, r, snap);
}

function refit() {
  const tr = trk.value;
  const m = more.value;
  if (!props.fold || !tr || !m) return;
  const list = props.items.flatMap((_, i) => {
    const el = links.get(i);
    return el ? [{ id: String(i), el }] : [];
  });
  const ids = foldToFit({ items: list, more: m, current: String(props.value), fits: () => rowFits(tr, [...list.map((x) => x.el), m]) }).map(Number);
  if (!(hidden.value.length === ids.length && hidden.value.every((x, k) => x === ids[k]))) hidden.value = ids;
  if (!ids.length) moreOpen.value = false;
}

let ro: ResizeObserver | null = null;
let raf = 0;
function observe() {
  ro?.disconnect();
  const run = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      refit();
      place(true);
    });
  };
  ro = typeof ResizeObserver === 'function' ? new ResizeObserver(run) : null;
  if (trk.value) ro?.observe(trk.value);
  links.forEach((el) => ro?.observe(el));
  return run;
}

onMounted(() => {
  refit();
  place(false);
  const run = observe();
  void document.fonts?.ready.then(run);
});
onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  ro?.disconnect();
  window.clearTimeout(sayTimer);
});
watch(
  () => [props.value, JSON.stringify(counts.value), itemsKey.value],
  async () => {
    await nextTick();
    refit();
    place(false);
    observe();
  },
);

function choose(index: number) {
  const it = props.items[index];
  if (!it || it.disabled) return;
  emit('pick', index);
  window.clearTimeout(sayTimer);
  said.value = '';
  sayTimer = window.setTimeout(() => {
    said.value = tn('navigation.tabNav.currentPage', { label: it.label });
  }, 30);
}

function onLinkClick(index: number, e: MouseEvent) {
  emit('linkClick', index, e);
  if (props.items[index]?.disabled) {
    e.preventDefault();
    return;
  }
  choose(index);
}

function onKeyDown(e: KeyboardEvent) {
  const tr = trk.value;
  if (!tr) return;
  const list = [...tr.querySelectorAll<HTMLElement>('[data-it]')].filter((el) => navVisible(el) && el.getAttribute('aria-disabled') !== 'true');
  const i = list.indexOf(document.activeElement as HTMLElement);
  if (i < 0) return;
  const n = navKeyIndex(e.key, i, list.length, props.orientation);
  if (n != null) {
    e.preventDefault();
    list[n]!.focus();
  } else if (e.key === ' ' && (e.target as HTMLElement).tagName === 'A') {
    e.preventDefault();
    (e.target as HTMLElement).click();
  } else if (e.key === 'ArrowDown' && e.target === more.value && !moreOpen.value) {
    e.preventDefault();
    moreOpen.value = true;
  }
}

const groups = computed(() => {
  const out: { name: string; rows: { it: NavTrackItem; index: number }[] }[] = [];
  props.items.forEach((it, index) => {
    const g = out[out.length - 1];
    if (g && g.name === (it.group ?? '')) g.rows.push({ it, index });
    else out.push({ name: it.group ?? '', rows: [{ it, index }] });
  });
  return out;
});
const grouped = computed(() => props.items.some((x) => x.group));

// "More": the links that do not fit, as DropdownMenuItem rows in a menu under the More link
const menuComp = ref<{ el: HTMLElement | null } | null>(null);
const menuEl = computed(() => menuComp.value?.el ?? null);
const { present: menuPresent } = usePresence(() => props.fold && moreOpen.value && hidden.value.length > 0 && !slots.more, menuEl);
useFloating({
  open: () => menuPresent.value,
  anchor: () => more.value,
  floating: () => menuEl.value,
  options: () => ({ offset: 4, align: 'end', rtl: false }),
});
const menuNav = useListNavigation({ count: () => hiddenItems.value.length, getLabel: (i) => hiddenItems.value[i]?.it.label ?? '' });
function closeMore(restore: boolean) {
  moreOpen.value = false;
  if (restore) more.value?.focus({ preventScroll: true });
}
watch(
  moreOpen,
  (open) => {
    if (open && !slots.more) menuEl.value?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus({ preventScroll: true });
  },
  { flush: 'post' },
);
useDismiss({ open: () => moreOpen.value && !slots.more, ignore: [menuEl, more], onDismiss: (reason) => closeMore(reason === 'escape') });
function onMenuKeyDown(e: KeyboardEvent) {
  if (menuNav.onKeyDown(e)) return;
  if (e.key === 'Tab') closeMore(false);
}
function pickMore(index: number, e: MouseEvent) {
  emit('linkClick', index, e);
  closeMore(false);
  choose(index);
  requestAnimationFrame(() => links.get(index)?.focus({ preventScroll: true }));
}
// the host's own More popup (the `more` slot), drawn next to the nav while More is open
const customMore = computed<NavTrackMore>(() => ({
  anchor: more.value,
  items: hiddenItems.value.map(({ it, index }) => ({ item: it, index })),
  current: props.value,
  close: closeMore,
  pick: (index: number) => {
    closeMore(false);
    choose(index);
    requestAnimationFrame(() => links.get(index)?.focus({ preventScroll: true }));
  },
}));
const moreDescription = computed(() =>
  hidden.value.length
    ? hiddenSum.value
      ? tn('navigation.tabNav.moreLabelUnread', { count: hidden.value.length, unread: formatNavCount(hiddenSum.value) })
      : tn('navigation.tabNav.moreLabel', { count: hidden.value.length })
    : undefined,
);
const navClass = computed(() =>
  clsx(
    cx('tnav'),
    props.look === 'underline' && styles.lookUnderline,
    props.look === 'pill' && styles.lookPill,
    props.look === 'subtle' && styles.lookSubtle,
    props.look === 'dashboard' && styles.lookDashboard,
    props.lineWidth === 3 && styles.line3,
  ),
);
</script>

<template>
  <nav ref="navEl" :class="navClass">
    <slot name="start" />
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- APG: arrows, Home and End on the links bubble to the track -->
    <div ref="trk" :class="cx('trk', orientation === 'vertical' && 'v')" @keydown="onKeyDown">
      <span ref="ind" :class="cx('ind')" data-indicator="" aria-hidden="true" />
      <template v-if="grouped">
        <div v-for="g in groups" :key="g.name" :class="cx('grpWrap')">
          <Text as="p" :size="12" weight="semiBold" tone="muted" :class="cx('grpl')">{{ g.name }}</Text>
          <div :class="cx('grp')" role="group" :aria-label="g.name">
            <NavTrackLink
              v-for="{ it, index } in g.rows"
              :key="index"
              :ref="(c) => setLink(index, c as ComponentPublicInstance | null)"
              :item="it"
              :index="index"
              :current="index === value"
              :hidden="hidden.includes(index)"
              :vertical="vertical"
              :tab-look="tabLook"
              :count-look="countLook"
              :cx="cx"
              @choose="onLinkClick"
            />
          </div>
        </div>
      </template>
      <template v-else>
        <NavTrackLink
          v-for="(it, index) in items"
          :key="index"
          :ref="(c) => setLink(index, c as ComponentPublicInstance | null)"
          :item="it"
          :index="index"
          :current="index === value"
          :hidden="hidden.includes(index)"
          :vertical="vertical"
          :tab-look="tabLook"
          :count-look="countLook"
          :cx="cx"
          @choose="onLinkClick"
        />
      </template>
      <HorizontalTabItem
        v-if="fold"
        ref="moreItem"
        :look="tabLook"
        menu
        :open="moreOpen"
        :class="cx('it', 'more')"
        data-it=""
        data-more=""
        aria-haspopup="true"
        :aria-description="moreDescription"
        :hidden="hidden.length === 0"
        @click="moreOpen = !moreOpen"
      >
        <template #leadingIcon><IconBase :icon="iconMoreHorizontal" :size="18" /></template>
        <span :class="cx('lb')">{{ tt('navigation.tabs.more') }}</span>
        <NavTrackCount :n="hiddenSum" :class="cx('cnt')" />
      </HorizontalTabItem>
    </div>
    <slot name="end" />
    <LiveRegion :message="said" role="status" />
    <Teleport v-if="isClient && slots.more && fold && moreOpen && hiddenItems.length && navEl?.parentElement" :to="navEl.parentElement">
      <slot name="more" v-bind="customMore" />
    </Teleport>
    <Menu v-if="menuPresent" ref="menuComp" :aria-label="tt('navigation.tabs.more')" :class="[floatingClass, styles.menu]">
      <DropdownMenuItem
        v-for="({ it, index }, k) in hiddenItems"
        :key="index"
        :href="it.href ?? '#'"
        :label="it.label"
        :show-leading="!!it.icon"
        :show-checkbox="false"
        :aria-current="index === value ? 'page' : undefined"
        v-bind="menuNav.getItemProps(k)"
        @keydown="onMenuKeyDown"
        @click="pickMore(index, $event)"
      >
        <template v-if="it.icon" #leading><IconBase :icon="it.icon" :size="16" /></template>
        <template v-if="it.count" #trailing><NavTrackCount :n="it.count" /></template>
      </DropdownMenuItem>
    </Menu>
  </nav>
</template>
