<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId, watch, type ComponentPublicInstance, type FunctionalComponent } from 'vue';
import { iconCheckStraight, type IconSource } from '@orvain/icons';
import { useTabIndicatorSlide } from '../../internal/tabIndicatorSlide';
import IconBase from '../Icon/IconBase.vue';
import DropdownMenuItem from '../DropdownMenuItem/DropdownMenuItem.vue';
import type { IconProps } from '../Icon/Icon.vue';
import { HorizontalTabItem, type HorizontalTabItemProps } from '../HorizontalTabItem';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/HorizontalTabMenu/HorizontalTabMenu.module.css';
import navStyles from '@orvain/styles/internal/NavTrack.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { enNavigationTabs, fitTabs, placeTabIndicator, prefersReducedMotion } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import NavTrack from '../../internal/NavTrack.vue';
import type { NavTrackIndicator, NavTrackMore } from '../../internal/navTrack';
import { componentEl } from '../../internal/componentEl';
import ScrollFade from '../ScrollFade/ScrollFade.vue';

/** A tab described as an object — for icons, counts or a disabled tab. */
export interface HorizontalTabMenuItem {
  /** Visible label (also the tab's `title`, so an ellipsized label stays readable). */
  label: string;
  /** Figma "left icon" / "swap left" — leading glyph. */
  icon?: IconSource;
  /** Figma "number" — count rendered in a soft neutral Badge. */
  count?: number;
  /** Greys the tab out; arrow keys and Home/End skip it. */
  disabled?: boolean;
  /** `appearance="imageCard"`: the picture of the card (its `label` names the tab). */
  image?: string;
  /** `appearance="imageCard"`: which part of the picture stays in view when it is cropped to
   *  the card, as a CSS `object-position` ("50% 30%"). Default the centre. */
  imagePosition?: string;
  /** A 5px dot after the label: `true` shows it (this tab holds something, e.g. a section with
   *  text), `false` keeps its place empty so the tab does not change width when it appears. */
  dot?: boolean;
  /** DOM id of the tab. Default: generated. */
  id?: string;
  /** Id of the panel this tab controls (`aria-controls`). Several tabs may name one shared
   *  panel. Default: the panel the `panel` slot draws for the tab, if any. */
  panelId?: string;
  /** `as="nav"`: where the link points. Default `#`. */
  href?: string;
}

/**
 * Look of the tabs: the ruled, brand-underlined `line` tabs (default); `underline`, quiet text
 * tabs with a 2px ink line that slides under the active one; `pill`, tabs whose active one sits
 * on a soft pill that slides between them; or `imageCard`, a row of photo cards.
 *
 * With `as="nav"` the links take the nav looks: `underline` (and `line`) 52px links on a 1px
 * rule with a bar under the current one; `pill` 40px links, radius 20, padding 10/16, 14/600 on
 * a sliding grey pill; `subtle` (nav only) the same links at radius 12, padding 8/12.
 */
export type HorizontalTabMenuAppearance = 'line' | 'underline' | 'pill' | 'subtle' | 'imageCard';

/** Semantics: `tabs` (WAI-ARIA tabs that switch a panel, default) or `nav` (links in a `<nav>`
 *  landmark, the current one marked `aria-current="page"`, for moving between pages). */
export type HorizontalTabMenuAs = 'tabs' | 'nav';

/** `as="nav"` only: how counts are drawn on the links. `plain` and `pill` draw the nav's grey
 *  pill, `brand` the brand pill, `dot` a dot on the link and `stack` a small pill on the icon
 *  with the label under the icon. Tabs (`as="tabs"`) always draw the soft Badge. */
export type HorizontalTabMenuCountLook = 'plain' | 'pill' | 'brand' | 'dot' | 'stack';

/** `as="nav"`: the shape of the current link's indicator. `auto` (default) is `line` for the
 *  underline look and `fill` for the others. See `NavTrackIndicator`. */
export type HorizontalTabMenuIndicator = 'auto' | NavTrackIndicator;
/** What the `more` slot gets (`as="nav"` with `fold`): the More link (`anchor`), the folded links
 *  with their indexes, the `current` index, `close(restoreFocus)` and `pick(index)`. */
export type HorizontalTabMenuMore = NavTrackMore;
/** Colour of the tabs that are not current, see `restingTone`. */
export type HorizontalTabMenuRestingTone = 'muted' | 'secondary';

/** How keyboard focus relates to selection (WAI-ARIA tabs).
 *  - `automatic` — arrow keys move focus AND select (light panels). Default.
 *  - `manual`    — arrow keys only move focus; Enter/Space selects (panels that load data). */
export type HorizontalTabMenuActivation = 'automatic' | 'manual';

export interface HorizontalTabMenuProps {
  /** `tabs` (default) — a tablist that switches panels. `nav` — links in a `<nav>` landmark
   *  (name it with `aria-label`): the current link carries `aria-current="page"`, every link is in
   *  the Tab order, the arrow keys, Home and End move between links, Space follows a link. One
   *  indicator slides to the current link. The `panel` slot, `activation` and
   *  `imageCard` are not used. */
  as?: HorizontalTabMenuAs;
  /** The tabs, left-to-right (Figma "✌️ Quantity" = `items.length`). A string
   *  is a label-only tab; an object adds an icon, a count or `disabled`. */
  items: (string | HorizontalTabMenuItem)[];
  /** Active item index (`v-model`). Left unbound, the component owns it (starts at 0). */
  modelValue?: number;
  /** Initial active index when uncontrolled. Defaults to `0`. */
  defaultValue?: number;
  /** Keyboard activation model — see `HorizontalTabMenuActivation`. */
  activation?: HorizontalTabMenuActivation;
  /**
   * Look of the tabs. `imageCard` draws each tab as a small photo card (`image` + `label`): the
   * selected card grows to 2.6 times the width of the others and shows its name, the others are
   * dimmed, the name sits on a dark scrim at its foot. For choosing between pictures; it pairs
   * with a `panel` slot that shows the chosen one large. The items' `icon` and `count` are not
   * used. Default `line`.
   */
  appearance?: HorizontalTabMenuAppearance;
  /** `as="nav"` only: how counts are drawn on the links (see `HorizontalTabMenuCountLook`). Tabs
   *  always draw the soft Badge. */
  countLook?: HorizontalTabMenuCountLook;
  /** `as="nav"`, underline look: thickness of the line under the current link, 2 (default) or 3px.
   *  Its top corners are rounded by the same amount. */
  lineWidth?: 2 | 3;
  /** `as="nav"`: shape of the current link's indicator. Default `auto`. */
  indicator?: HorizontalTabMenuIndicator;
  /** `as="nav"`: the indicator first stretches to cover both links, then its tail catches up,
   *  so a move reads as one gesture (an instant move under `prefers-reduced-motion`). */
  elastic?: boolean;
  /** Keep one row and fold what does not fit into "More" at the end, re-measured whenever the
   *  row resizes. `as="nav"`: a "More" link (its count is the sum of the folded ones); the
   *  current link never folds. `as="tabs"` (not `imageCard`): the first tabs that fit stay, the
   *  rest go under a "More" menu button after the tab list (a menu of DropdownMenuItem rows,
   *  the chosen one ticked); choosing a folded tab gives "More" its name and the selected look.
   *  The tab list then never scrolls. */
  fold?: boolean;
  /** `appearance="pill"` tabs: the pills sit in a grey capsule track and the selected one is a
   *  raised white thumb, 40px tall (the capsule of the tab blocks). Off by default. */
  track?: boolean;
  /** Tabs with `fold`: the word on the "More" button. Default `navigation.tabs.more` ("More"). */
  moreText?: string;
  /** Tabs with `fold`: the name of the "More" button while a folded tab is the selected one.
   *  Default: `moreLabel`, then the tab's label. */
  moreSelectedLabel?: (label: string) => string;
  /** Tabs with `fold`: the accessible name of the "More" menu button. Default `navigation.tabs.more` ("More"). */
  moreLabel?: string;
  /** `as="nav"`: class names added to the nav's parts by part name (`trk` track, `ind`
   *  indicator, `gl` glide, `it` link, `lb` label, `cnt` count, `more`, ...), for a host that
   *  restyles them; a CSS module with those class names can be passed whole. */
  partClasses?: Readonly<Record<string, string>>;
  /** `underline` only: page tabs on a 1px hairline. 42px tabs flush with their text (2px each
   *  side), 22px apart, the count 7px after the label; no hover wash; the 2px line (radius 2)
   *  sits on the tab's bottom edge, over the hairline. The row wraps onto more lines when it
   *  does not fit, instead of scrolling. */
  ruled?: boolean;
  /** `underline` and `pill`: colour of the tabs that are not current. `muted` rgb(115,115,115)
   *  (default) or `secondary`, the darker grey of text on a fill (rgb(74,74,78) light), which
   *  also colours the current tab's count. */
  restingTone?: HorizontalTabMenuRestingTone;
  /** `activation="manual"`: a faint line previews the tab the arrows moved to, until Enter or
   *  Space opens it (or focus leaves the tabs). Off by default. */
  pendingLine?: boolean;
  /** Id of the element labelling the tablist. */
  ariaLabelledby?: string;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <HorizontalTabMenu :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to every inner `<HorizontalTabItem>` (spread last).
   *  @example <HorizontalTabMenu :tab-menu-item-props="{ weight: 'thick' }" /> */
  tabMenuItemProps?: Partial<HorizontalTabItemProps>;
}

const props = withDefaults(defineProps<HorizontalTabMenuProps>(), {
  as: 'tabs',
  defaultValue: 0,
  activation: 'automatic',
  appearance: 'line',
  countLook: 'plain',
  lineWidth: 2,
  indicator: 'auto',
  elastic: false,
  fold: false,
  track: false,
  moreText: undefined,
  moreSelectedLabel: undefined,
  moreLabel: undefined,
  partClasses: undefined,
  ruled: false,
  restingTone: 'muted',
  pendingLine: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
const t = useMessages(enNavigationTabs);
const moreName = computed(() => props.moreLabel ?? t('navigation.tabs.more'));
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  'update:modelValue': [index: number];
  valueChange: [index: number];
  /** `as="nav"`: every click on a link (or a "More" row), before it becomes current. Call
   *  `event.preventDefault()` to stay on the page (single-page apps, demos). */
  linkClick: [index: number, event: MouseEvent];
}>();

const slots = defineSlots<{
  /** Renders the tab panel (`role="tabpanel"`) for the active tab. When
   *  provided, each tab is linked to its panel via `aria-controls` /
   *  `aria-labelledby`. */
  panel?(props: { index: number; item: HorizontalTabMenuItem }): unknown;
  /** With `fold`: draws the More popup instead of the built-in menu of DropdownMenuItem rows
   *  (it gets the More link or button, the folded links or tabs, `close` and `pick`). It renders
   *  next to the nav, or inside the tab strip, while More is open. */
  more?(props: HorizontalTabMenuMore): unknown;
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
const navItems = computed(() => tabs.value.map((tab) => ({ label: tab.label, icon: tab.icon, count: tab.count, href: tab.href, disabled: tab.disabled })));
const navLook = computed(() => (props.appearance === 'pill' ? 'pill' : props.appearance === 'subtle' ? 'subtle' : 'underline'));
const navCountLook = computed(() => (props.countLook === 'brand' || props.countLook === 'dot' || props.countLook === 'stack' ? props.countLook : 'pill'));
const baseId = useId();
const tabId = (index: number) => tabs.value[index]?.id ?? `${baseId}-tab-${index}`;
const panelId = (index: number) => tabs.value[index]?.panelId ?? `${baseId}-panel-${index}`;
// `aria-controls`: the tab's own `panelId`, else the panel drawn for it.
const controlsOf = (index: number) => tabs.value[index]?.panelId ?? (slots.panel ? panelId(index) : undefined);

const tabs = computed<HorizontalTabMenuItem[]>(() =>
  props.items.map((item) => (typeof item === 'string' ? { label: item } : item)),
);

// The line / underline / pill tab list is a ScrollFade (its hidden edge(s) fade
// while tabs are scrolled out of view); a function ref keeps `listEl` its element.
function setFadeList(target: Element | ComponentPublicInstance | null) {
  listEl.value = componentEl(target);
}
// Without `fold` or `track` the list sits in the strip directly (no row element).
const Passthrough: FunctionalComponent = (_, { slots: inner }) => inner.default?.();
function setRow(target: Element | ComponentPublicInstance | null) {
  rowEl.value = target instanceof HTMLElement ? target : null;
}

// Chromium's focus scroll does nothing when the target is partly visible, so
// scroll the tab fully into the (scrollable) list ourselves.
function reveal(index: number) {
  if (foldOn.value) return;
  const tabEls = listEl.value?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
  const reduce =
    prefersReducedMotion();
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
// The indicator slides to "More" when the selected tab is a folded one.
useTabIndicatorSlide(
  () => tabEls().map((el, i) => (i >= shownNow.value ? foldMoreEl.value : el)),
  active,
);

// Fold (tabs): the first tabs that fit stay in the row, the rest sit under "More".
const foldOn = computed(() => props.fold && props.as !== 'nav' && props.appearance !== 'imageCard');
const trackOn = computed(() => props.track && (props.appearance === 'pill' || props.appearance === 'subtle'));
const shown = ref(props.items.length);
const shownNow = computed(() => (foldOn.value ? Math.min(shown.value, tabs.value.length) : tabs.value.length));
const foldedActive = computed(() => foldOn.value && active.value >= shownNow.value);
const foldOpen = ref(false);
const stripEl = ref<HTMLElement | null>(null);
const rowEl = ref<HTMLElement | null>(null);
const foldMoreC = ref<ComponentPublicInstance | null>(null);
const foldMoreEl = computed(() => componentEl(foldMoreC.value) as HTMLButtonElement | null);
const foldMenuEl = ref<HTMLElement | null>(null);
const tabEls = () => Array.from(listEl.value?.querySelectorAll<HTMLElement>('[role="tab"]') ?? []);
// Measure the tabs and "More" against the strip (again on every resize).
function fit() {
  const strip = stripEl.value;
  const more = foldMoreEl.value;
  if (!foldOn.value || !strip || !more) return;
  const widths = tabEls().map((el) => el.offsetWidth);
  if (widths.length !== tabs.value.length || widths.some((w) => !w)) return;
  const px = (el: Element | null, key: 'paddingLeft' | 'paddingRight' | 'columnGap') =>
    (el && parseFloat(getComputedStyle(el)[key])) || 0;
  const pad = px(rowEl.value, 'paddingLeft') + px(rowEl.value, 'paddingRight');
  shown.value = fitTabs(widths, more.offsetWidth, strip.clientWidth - pad - 0.5, px(listEl.value, 'columnGap'));
}
const tabsKey = computed(() => tabs.value.map((tab) => `${tab.label}:${tab.count ?? ''}`).join('|'));
watch([foldOn, active, tabsKey, trackOn], fit, { flush: 'post' });
let foldObserver: ResizeObserver | undefined;
let foldLive = true;
onMounted(() => {
  fit();
  if (typeof ResizeObserver === 'function') {
    foldObserver = new ResizeObserver(fit);
    if (stripEl.value) foldObserver.observe(stripEl.value);
  }
  if (typeof document !== 'undefined' && document.fonts?.ready) void document.fonts.ready.then(() => foldLive && fit());
});
onBeforeUnmount(() => {
  foldLive = false;
  foldObserver?.disconnect();
});

// The "More" menu of the folded tabs (APG menu button).
const foldedTabs = computed(() => (foldOn.value ? tabs.value.map((tab, index) => ({ tab, index })).slice(shownNow.value) : []));
const { present: foldMenuPresent } = usePresence(() => foldOn.value && foldOpen.value && foldedTabs.value.length > 0 && !slots.more, foldMenuEl);
useFloating({
  open: () => foldMenuPresent.value,
  anchor: () => foldMoreEl.value,
  floating: () => foldMenuEl.value,
  options: () => ({ offset: 4, align: 'end', rtl: false }),
});
const foldNav = useListNavigation({ count: () => foldedTabs.value.length, getLabel: (i) => foldedTabs.value[i]?.tab.label ?? '' });
function closeFold(restoreFocus: boolean) {
  foldOpen.value = false;
  if (restoreFocus) foldMoreEl.value?.focus({ preventScroll: true });
}
function pickFolded(index: number) {
  if (tabs.value[index]?.disabled) return;
  setActive(index);
  closeFold(true);
}
watch(
  () => foldedTabs.value.length,
  (n) => {
    if (!n) foldOpen.value = false;
  },
);
watch(
  foldOpen,
  (open) => {
    if (!open || slots.more) return;
    const rows = Array.from(foldMenuEl.value?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
    (rows.find((el) => el.getAttribute('aria-checked') === 'true') ?? rows[0])?.focus({ preventScroll: true });
  },
  { flush: 'post' },
);
useDismiss({ open: () => foldOpen.value && !slots.more, ignore: [foldMenuEl, foldMoreEl], onDismiss: (reason) => closeFold(reason === 'escape') });
function onFoldMenuKeyDown(event: KeyboardEvent) {
  if (foldNav.onKeyDown(event)) {
    // The row's root is a wrapper component, so focus the row element itself.
    foldMenuEl.value?.querySelectorAll<HTMLElement>('[role^="menuitem"]')[foldNav.activeIndex.value]?.focus({ preventScroll: true });
    return;
  }
  if (event.key === 'Tab') closeFold(false);
}
function onFoldMoreKeyDown(event: KeyboardEvent) {
  if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !foldOpen.value) {
    event.preventDefault();
    foldOpen.value = true;
  }
}
const activeLabel = computed(() => tabs.value[active.value]?.label ?? '');
const foldMoreName = computed(() =>
  foldedActive.value
    ? props.moreSelectedLabel
      ? props.moreSelectedLabel(activeLabel.value)
      : `${moreName.value}, ${activeLabel.value}`
    : props.moreLabel,
);
const customMore = computed<HorizontalTabMenuMore>(() => ({
  anchor: foldMoreEl.value,
  items: foldedTabs.value.map(({ tab, index }) => ({
    item: { label: tab.label, icon: tab.icon, count: tab.count, disabled: tab.disabled },
    index,
  })),
  current: active.value,
  close: closeFold,
  pick: pickFolded,
}));
const itemLook = computed(() => (props.appearance === 'subtle' ? 'pill' : (props.appearance as 'line' | 'underline' | 'pill')));

// Horizontal tablist keyboard model (WAI-ARIA): Left/Right rove and wrap,
// Home/End jump to the ends; disabled tabs are skipped. Automatic activation
// selects the focused tab; manual activation leaves selection to Enter/Space
// (the tab's native click).
const tabNav = useListNavigation({
  count: () => tabs.value.length,
  isDisabled: (i) => !!tabs.value[i]?.disabled || i >= shownNow.value,
  orientation: 'horizontal',
  activeIndex: () => focused.value ?? (foldedActive.value ? 0 : active.value),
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

// Pending line: under the tab the arrows moved to while it is not the selected one.
const pendEl = ref<HTMLSpanElement | null>(null);
const pendingIndex = computed(() => (props.pendingLine && props.activation === 'manual' && focused.value != null && focused.value !== active.value ? focused.value : null));
watch(
  pendingIndex,
  (index) => {
    if (index == null) return;
    const reduce = prefersReducedMotion();
    const tab = listEl.value?.querySelectorAll<HTMLElement>('[role="tab"]')[index] ?? null;
    placeTabIndicator(listEl.value, pendEl.value, tab, 'line', reduce);
  },
  { flush: 'post' },
);
</script>

<template>
  <NavTrack
    v-if="as === 'nav'"
    :items="navItems"
    :value="active"
    :look="navLook"
    :line-width="lineWidth"
    :indicator="indicator === 'auto' ? undefined : indicator"
    :elastic="elastic"
    :fold="fold"
    :count-look="navCountLook"
    :part-classes="partClasses"
    :aria-label="ariaLabel"
    :aria-labelledby="ariaLabelledby"
    v-bind="restAttrs()"
    @pick="setActive"
    @link-click="(index: number, event: MouseEvent) => emit('linkClick', index, event)"
  >
    <template v-if="slots.more" #more="more"><slot name="more" v-bind="more" /></template>
  </NavTrack>
  <div v-else-if="appearance === 'imageCard'" :class="styles.root" v-bind="restAttrs()">
    <div
      ref="listEl"
      role="tablist"
      aria-orientation="horizontal"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :class="styles.imageList"
      :style="{ gridTemplateColumns: tabs.map((_, i) => (i === active ? '2.6fr' : '1fr')).join(' ') }"
      @focusout="onListFocusOut"
    >
      <button
        v-for="(tab, index) in tabs"
        :id="tabId(index)"
        :key="index"
        type="button"
        role="tab"
        :aria-selected="index === active"
        :aria-controls="controlsOf(index)"
        :aria-label="tab.label"
        :title="tab.label"
        :disabled="tab.disabled"
        :style="tab.imagePosition ? { '--tab-card-image-position': tab.imagePosition } : undefined"
        :class="styles.imageTab"
        v-bind="tabNav.getItemProps(index)"
        @click="select(index)"
        @keydown="onKeyDown"
      >
        <img v-if="tab.image" :class="styles.imagePhoto" :src="tab.image" alt="" draggable="false" />
        <span :class="styles.imageLabel" aria-hidden="true">{{ tab.label }}</span>
      </button>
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
  <div v-else :class="styles.root" v-bind="restAttrs()">
    <div ref="stripEl" :class="clsx(styles.strip, appearance !== 'line' && styles.stripQuiet)">
      <component :is="foldOn || trackOn ? 'div' : Passthrough" :ref="setRow" :class="foldOn || trackOn ? clsx(styles.row, trackOn && styles.track) : undefined">
        <component
          :is="foldOn ? 'div' : ScrollFade"
          :ref="setFadeList"
          role="tablist"
          aria-orientation="horizontal"
          :aria-label="ariaLabel"
          :aria-labelledby="ariaLabelledby"
          v-bind="foldOn ? {} : { orientation: 'horizontal', size: 32 }"
          :class="clsx(styles.list, appearance === 'underline' && styles.listUnderline, appearance === 'underline' && ruled && styles.listRuled, (appearance === 'underline' || appearance === 'pill' || appearance === 'subtle') && restingTone === 'secondary' && styles.restSecondary, (appearance === 'pill' || appearance === 'subtle') && styles.listPill, foldOn && styles.listFold)"
          @focusout="onListFocusOut"
        >
          <span v-if="pendingLine" ref="pendEl" :class="clsx(styles.pending, pendingIndex != null && styles.pendingOn)" aria-hidden="true" />
          <HorizontalTabItem
            v-for="(tab, index) in tabs"
            :id="tabId(index)"
            :key="index"
            :aria-controls="controlsOf(index)"
            :label="tab.label"
            :title="tab.label"
            :count="tab.count"
            :look="itemLook" :dot="tab.dot"
            :left-icon="tab.icon != null"
            :right-icon="false"
            :disabled="tab.disabled"
            :active="index === active"
            v-bind="{ ...tabNav.getItemProps(index), ...(index >= shownNow ? { tabindex: -1, class: styles.foldGone } : {}), ...tabMenuItemProps }"
            @click="select(index)"
            @keydown="onKeyDown"
          >
            <template v-if="tab.icon != null" #leadingIcon>
              <IconBase :icon="tab.icon" :size="20" :class="styles.leadingIcon" v-bind="iconProps ?? {}" />
            </template>
          </HorizontalTabItem>
        </component>
        <HorizontalTabItem
          v-if="foldOn"
          ref="foldMoreC"
          menu
          :open="foldOpen"
          :look="itemLook"
          :left-icon="false"
          :label="foldedActive ? activeLabel : (moreText ?? t('navigation.tabs.more'))"
          :active="foldedActive"
          aria-haspopup="menu"
          :aria-label="foldMoreName"
          :tabindex="foldedTabs.length ? 0 : -1"
          :class="clsx(styles.foldMore, !foldedTabs.length && styles.foldGone)"
          @click="foldOpen = !foldOpen"
          @keydown="onFoldMoreKeyDown"
        />
      </component>
      <div v-if="foldMenuPresent" ref="foldMenuEl" role="menu" :aria-label="moreName" :class="[floatingClass, navStyles.menu]">
        <DropdownMenuItem
          v-for="({ tab, index }, k) in foldedTabs"
          :key="index"
          role="menuitemradio"
          :aria-checked="index === active"
          :row-size="36"
          :label="tab.label"
          :show-leading="tab.icon != null"
          :show-checkbox="false"
          :show-sub-label="false"
          :disabled="tab.disabled ?? false"
          v-bind="foldNav.getItemProps(k)"
          @keydown="onFoldMenuKeyDown"
          @click="pickFolded(index)"
        >
          <template v-if="tab.icon != null" #leading><IconBase :icon="tab.icon" :size="16" /></template>
          <template v-if="index === active" #trailing><IconBase :icon="iconCheckStraight" :size="16" :stroke-width="2" /></template>
        </DropdownMenuItem>
      </div>
      <slot v-if="foldOn && foldOpen && slots.more" name="more" v-bind="customMore" />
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
