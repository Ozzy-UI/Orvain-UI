<script setup lang="ts">
import {
  computed,
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useAttrs,
  watch,
  type Component,
  type FunctionalComponent,
} from 'vue';
import { clsx } from 'clsx';
import { iconMoreHorizontalRounded, type IconSource } from '@orvain/icons';
import {
  attachFitFold,
  bcGlideScale,
  moduleClass,
  enNavigationBreadcrumbs,
  reducedMotionNow,
  type BcFitFoldApi,
} from '@orvain/utils';
import { BreadcrumbItem } from '../BreadcrumbItem';
import {
  BreadcrumbSeparator,
  type BreadcrumbSeparatorProps,
  type BreadcrumbSeparatorType,
} from '../BreadcrumbSeparator';
import { IconButton } from '../IconButton';
import IconBase from '../Icon/IconBase.vue';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/Breadcrumbs/Breadcrumbs.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import CrumbMenu from './CrumbMenu.vue';
import BreadcrumbsChevron from './BreadcrumbsChevron.vue';

/** One entry of a crumb's menu (a sibling page). */
export interface BreadcrumbMenuItem {
  label: string;
  href: string;
}

/** One breadcrumb segment. Rendered as a BreadcrumbItem. */
export interface BreadcrumbCrumb {
  /** Stable key (defaults to the position). */
  id?: string;
  /** Visible label. */
  label?: string;
  /** Render the leading glyph. Figma look: default `true`. Trail looks: a 16px glyph, on
   *  when `iconName` is given, else off (pass `true` for the house). */
  icon?: boolean;
  /** Leading glyph name (defaults to the house). In the trail looks, giving one draws it, and
   *  on the first crumb it shows alone while the trail is narrow (phones). */
  iconName?: IconSource;
  /** The accessible name of an icon-only crumb (defaults to `label`); the Figma look's icon tooltip. */
  iconLabel?: string;
  /** Trail look: lead the crumb with the `#lead` slot (an avatar, a file icon, a symbol…). */
  lead?: boolean;
  /** The home crumb: keeps its lead and hides its label while the trail is narrow (trail look). */
  compact?: boolean;
  /** Destination — renders the crumb as an `<a>` instead of a `<button>`. Breadcrumbs
   *  are navigation, so prefer an `href` on every crumb. The current (last) crumb
   *  without `href` renders as plain text carrying `aria-current="page"`. */
  href?: string;
  /** Props for `linkAs` (a router link's `to`…), trail looks. */
  linkProps?: Record<string, unknown>;
  /** Sibling pages offered by the current (last) crumb's dropdown. Figma look: the crumb
   *  itself becomes the menu button. Trail look: same as `menu`. A bare `true` / empty list
   *  draws no chevron. */
  dropdown?: boolean | BreadcrumbMenuItem[];
  /** Sibling pages offered by ANY crumb (trail look): the chevron after the crumb is its
   *  own menu button; the rows are DropdownMenuItem links. */
  menu?: BreadcrumbMenuItem[];
  /** The chevron button's accessible name. Default "{label} menu". */
  menuLabel?: string;
  /** Trail look: your own menu behind the chevron, from the `#menu` slot (it gets
   *  `chevron`, the chevron button to draw). Wins over `menu`. */
  customMenu?: boolean;
  /** Trail look: the `#separator` slot replaces the separator before this crumb. */
  customSeparator?: boolean;
  /** Trail look: the `#crumb` slot draws the crumb (e.g. a crumb that is itself a menu button). */
  custom?: boolean;
  /** Extra class on the crumb element. */
  className?: string;
  /** Extra class on the crumb's list item. */
  itemClassName?: string;
  /** Attributes for the crumb's list item (trail looks). */
  itemProps?: Record<string, unknown>;
  /** Attributes for the crumb element: handlers, a data attribute… (trail looks). */
  crumbProps?: BreadcrumbElementProps;
  /** Attributes for the label element (trail looks). */
  labelProps?: BreadcrumbElementProps;
  /** Explicit accessible name override. */
  'aria-label'?: string;
}

/** What the `#collapsed` slot gets. */
export interface BreadcrumbCollapsedInfo {
  /** The crumbs behind "…", in trail order. */
  hidden: readonly BreadcrumbCrumb[];
  /** Their positions in `items`. */
  indices: readonly number[];
  /** Reveal every crumb in place (moves focus to the first revealed crumb). */
  expand: () => void;
  /** True for the copy `fit` measures (never seen or reached): draw it without behaviour. */
  measuring: boolean;
}

/** Attributes the `#menu` slot binds on `chevron`, the crumb's chevron menu button. */
export interface BreadcrumbChevronProps {
  'aria-haspopup'?: 'menu' | boolean;
  'aria-expanded'?: boolean;
  'aria-controls'?: string | undefined;
  'aria-label'?: string;
  onClick?: () => void;
  onKeydown?: (e: KeyboardEvent) => void;
}

/** The chevron menu button the `#menu` slot draws (its own button, after the crumb). */
export type BreadcrumbChevron = Component;

/** Attributes for a crumb or label element (handlers, a data attribute, aria-describedby…). */
export type BreadcrumbElementProps = Record<string, unknown>;

/** What `linkAs` receives: the link's attributes plus each crumb's `linkProps`. */
export type BreadcrumbLinkProps = Record<string, unknown> & { href?: string };

export type BreadcrumbsAppearance = 'trail' | 'glide' | 'figma';
export type BreadcrumbsCollapse = 'expand' | 'menu';

export interface BreadcrumbsProps {
  /** The breadcrumb trail, root → current. The last crumb is the current page. */
  items: BreadcrumbCrumb[];
  /** `trail` (default): 32px crumbs, 14/600 current page, drawn 16px marks, hover only tints.
   *  `glide`: the trail in a grey capsule; the current page rests on a white thumb and a
   *  soft highlight glides under the crumb you point at or tab to. `figma`: the Figma
   *  "Breadcrumbs Group [1.0]" look (28px crumbs, underline hover). */
  appearance?: BreadcrumbsAppearance;
  /** Which BreadcrumbSeparator glyph sits between crumbs. */
  separator?: BreadcrumbSeparatorType;
  /** Collapse the trail behind a `…` when it has more than this many crumbs (Figma "5+"). */
  maxItems?: number;
  /** Container width (px) below which the trail collapses automatically, as if
   *  `maxItems` were 3, and compact crumbs drop their label. The width is the trail's own
   *  box (a ResizeObserver), not the viewport (the Figma look measures its parent). Default
   *  `480`; `0` disables. */
  collapseBelow?: number;
  /** How many leading crumbs to keep visible when collapsed. */
  itemsBeforeCollapse?: number;
  /** How many trailing crumbs to keep visible when collapsed. */
  itemsAfterCollapse?: number;
  /** What `…` does: `expand` reveals the hidden crumbs in place; `menu` (trail looks) opens
   *  a menu of them and shows how many it holds. Default `expand`. */
  collapse?: BreadcrumbsCollapse;
  /** Trail looks: keep the trail on one line and fold as many crumbs as it takes to fit
   *  the container, oldest first (the root and the current page stay; the current page
   *  truncates last). Re-measured whenever the room or the trail changes. */
  fit?: boolean;
  /** Trail looks: wrap by crumb (default `true`); `false` holds the trail to one line with
   *  the current page shrinking. `fit` implies `false`. */
  wrap?: boolean;
  /** Accessible name for the `…` button. Default `navigation.breadcrumbs.expand`
   *  ("Show all breadcrumbs") for `expand`, "{n} more breadcrumbs" for `menu`. */
  expandLabel?: string | ((hidden: number) => string);
  /** Controlled (`v-model:expanded`): the hidden crumbs are shown in place. */
  expanded?: boolean;
  /** Trail looks: draw crumb links with this component (a router link) instead of `<a>`;
   *  each crumb's `linkProps` are bound on it. */
  linkAs?: Component;
  /** A cut label shows its full name in a delayed tooltip (trail looks). Default `true`. */
  truncationTooltip?: boolean;
  /** Overrides forwarded to every `<BreadcrumbSeparator>` rendered by this component.
   *  @example <Breadcrumbs :page-separator-props="{ type: 'chevron' }" /> */
  pageSeparatorProps?: Partial<BreadcrumbSeparatorProps>;
}

type Slot =
  | { kind: 'crumb'; crumb: BreadcrumbCrumb; index: number }
  | { kind: 'ellipsis' };

/** `maxItems` applied below `collapseBelow`. */
const NARROW_MAX_ITEMS = 3;
/** How long the glide thumb takes to reach a picked crumb before it opens. */
const GLIDE_MS = 230;

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<BreadcrumbsProps>(), {
  appearance: 'trail',
  separator: 'chevron',
  collapseBelow: 480,
  itemsBeforeCollapse: 1,
  itemsAfterCollapse: 1,
  collapse: 'expand',
  fit: false,
  wrap: true,
  expandLabel: undefined,
  expanded: undefined,
  truncationTooltip: true,
});
const emit = defineEmits<{
  'update:expanded': [expanded: boolean];
  /** `…` revealed the hidden crumbs (`true`). */
  expandedChange: [expanded: boolean];
  /** A crumb was activated. Call `event.preventDefault()` to handle the navigation yourself
   *  (a router). In the glide look it is emitted once the thumb has slid to the crumb. */
  navigate: [crumb: BreadcrumbCrumb, index: number, event: MouseEvent];
}>();

defineSlots<{
  /** Trail looks: what leads a crumb whose `lead` is true. */
  lead?(p: { crumb: BreadcrumbCrumb; index: number }): unknown;
  /** Trail looks: drawn in each crumb's list item after the separator, before the crumb. */
  before?(p: { crumb: BreadcrumbCrumb; index: number }): unknown;
  /** Trail looks: drawn in each crumb's list item after the crumb (and its menu). */
  after?(p: { crumb: BreadcrumbCrumb; index: number }): unknown;
  /** Trail looks: replaces the separator before a crumb whose `customSeparator` is true. */
  separator?(p: { crumb: BreadcrumbCrumb; index: number }): unknown;
  /** Trail looks: draws a crumb whose `custom` is true. */
  crumb?(p: { crumb: BreadcrumbCrumb; index: number }): unknown;
  /** Trail looks: the menu of a crumb whose `customMenu` is true; draw `chevron` (bind the
   *  menu's trigger ref and attributes on it). */
  menu?(p: { crumb: BreadcrumbCrumb; index: number; chevron: BreadcrumbChevron }): unknown;
  /** Trail looks: draws `…` (`measuring` is the copy `fit` measures: no behaviour). */
  collapsed?(p: BreadcrumbCollapsedInfo): unknown;
  /** Trail looks: a last list item after the current page (a control of the trail). */
  end?(): unknown;
}>();

const t = useMessages(enNavigationBreadcrumbs);
const { ariaLabel } = useAriaLabel(() => t('navigation.breadcrumbs.label'));
const figma = computed(() => props.appearance === 'figma');
const glide = computed(() => props.appearance === 'glide');

const expandedState = ref(false);
const expanded = computed(() => props.expanded ?? expandedState.value);
const navEl = ref<HTMLElement | null>(null);
const listEl = ref<HTMLOListElement | null>(null);
const measureEl = ref<HTMLOListElement | null>(null);
defineExpose({ nav: navEl, list: listEl });

// The `…` button unmounts on expand, which would drop focus to <body>: move focus
// to the first revealed crumb once the full trail has rendered.
async function expand() {
  expandedState.value = true;
  emit('update:expanded', true);
  emit('expandedChange', true);
  await nextTick();
  const rows = Array.from(listEl.value?.children ?? []).slice(props.itemsBeforeCollapse);
  for (const row of rows) {
    const target = row.querySelector<HTMLElement>('a[href], button');
    if (target) {
      target.focus({ preventScroll: true });
      break;
    }
  }
}

const lastIndex = computed(() => props.items.length - 1);

// Narrow containers: collapse automatically (as if maxItems were 3) below
// `collapseBelow`, measured on the trail's own box, not the viewport.
const narrow = ref(false);
let narrowRo: ResizeObserver | undefined;
function watchWidth() {
  narrowRo?.disconnect();
  narrowRo = undefined;
  // The trail looks fill their container; the Figma look shrinks to fit, so it reads its parent.
  const el = figma.value ? navEl.value?.parentElement : navEl.value;
  if (!props.collapseBelow || !el || typeof ResizeObserver === 'undefined') {
    narrow.value = false;
    return;
  }
  // An unmeasured box (0, as in a test DOM) never counts as narrow.
  const update = () => {
    const w = el.getBoundingClientRect().width;
    narrow.value = w > 0 && w < props.collapseBelow;
  };
  narrowRo = new ResizeObserver(update);
  narrowRo.observe(el);
  update();
}
onMounted(watchWidth);
watch(() => [props.collapseBelow, props.appearance], () => nextTick(watchWidth));
onBeforeUnmount(() => narrowRo?.disconnect());

// Fit: fold as many crumbs as it takes to fit one line (oldest first).
const fitHidden = ref(0);
let fitApi: BcFitFoldApi | null = null;
function attachFit() {
  fitApi?.destroy();
  fitApi = null;
  const nav = navEl.value;
  const measure = measureEl.value;
  if (!props.fit || figma.value || !nav || !measure) return;
  fitApi = attachFitFold({ nav, measure, onFit: (h) => (fitHidden.value = h) });
}
onMounted(attachFit);
watch(() => [props.fit, props.appearance], () => nextTick(attachFit));
// Changes only when the trail does (items is often a fresh array every render).
const trailKey = computed(() =>
  props.items.map((c, i) => c.id ?? `${i}:${c.label ?? ''}`).join('\u0000'),
);
watch(trailKey, () => fitApi?.refresh(), { flush: 'post' });
onBeforeUnmount(() => fitApi?.destroy());

const fitting = computed(() => props.fit && !figma.value);
const fold = computed(() => {
  const n = props.items.length;
  if (fitting.value) {
    const hidden = Math.min(fitHidden.value, Math.max(0, n - 2));
    return { before: 1, after: n - 1 - hidden, max: hidden > 0 ? n - hidden : undefined };
  }
  return {
    // Website phones: Home (icon only) … current page.
    before: narrow.value ? Math.min(props.itemsBeforeCollapse, 1) : props.itemsBeforeCollapse,
    after: narrow.value ? 1 : props.itemsAfterCollapse,
    max: narrow.value
      ? Math.min(props.maxItems ?? NARROW_MAX_ITEMS, NARROW_MAX_ITEMS)
      : props.maxItems,
  };
});
const collapsed = computed(
  () =>
    fold.value.max != null &&
    props.items.length > fold.value.max &&
    // Only collapse when the `…` would actually hide at least one crumb.
    props.items.length > fold.value.before + fold.value.after &&
    (!expanded.value || fitting.value),
);
const hiddenIndices = computed(() =>
  collapsed.value
    ? Array.from(
        { length: props.items.length - fold.value.before - fold.value.after },
        (_, i) => fold.value.before + i,
      )
    : [],
);

// Collapsed: keep N leading + ellipsis + M trailing crumbs (WAI-ARIA pattern).
const slots = computed<Slot[]>(() => {
  if (!collapsed.value) {
    return props.items.map((crumb, i) => ({ kind: 'crumb', crumb, index: i }));
  }
  const before: Slot[] = props.items
    .slice(0, fold.value.before)
    .map((crumb, i) => ({ kind: 'crumb', crumb, index: i }));
  const tailStart = props.items.length - fold.value.after;
  const after: Slot[] = props.items
    .slice(tailStart)
    .map((crumb, i) => ({ kind: 'crumb', crumb, index: tailStart + i }));
  return [...before, { kind: 'ellipsis' }, ...after];
});

const ellipsisLabel = (hidden: number) =>
  typeof props.expandLabel === 'function'
    ? props.expandLabel(hidden)
    : (props.expandLabel ??
      (props.collapse === 'menu'
        ? hidden === 1
          ? t('navigation.breadcrumbs.hiddenOne')
          : t('navigation.breadcrumbs.hiddenMany', { n: hidden })
        : t('navigation.breadcrumbs.expand')));

const menuName = (crumb: BreadcrumbCrumb) =>
  crumb.menuLabel ??
  t('navigation.breadcrumbs.menu', { label: crumb.label ?? t('navigation.breadcrumbs.currentPage') });

// withDefaults guarantees a value at runtime; this also narrows it away from
// `| undefined` for the BreadcrumbSeparator `type` binding (vue-tsc template quirk).
const sepType = computed<BreadcrumbSeparatorType>(() => props.separator);

// ── Figma look ──
const figmaRows = (crumb: BreadcrumbCrumb, index: number): BreadcrumbMenuItem[] =>
  index === lastIndex.value && Array.isArray(crumb.dropdown) ? crumb.dropdown : [];

function figmaProps(crumb: BreadcrumbCrumb, index: number) {
  const isCurrent = index === lastIndex.value;
  const iconLabel = crumb.iconLabel ?? crumb.label;
  const hasMenu = figmaRows(crumb, index).length > 0;
  // Build conditionally — `exactOptionalPropertyTypes` rejects explicit `undefined`.
  return {
    active: isCurrent,
    // Website: every crumb is padded with the hover pill.
    fill: true,
    // Only the current page may carry the dropdown chevron, and only when a menu sits
    // behind it; trail links never do.
    rightChevron: hasMenu,
    // Phones: a leading crumb with an icon shows the icon only (website);
    // its label stays the accessible name via iconLabel.
    ...(crumb.label !== undefined && {
      label: narrow.value && index === 0 && crumb.iconName !== undefined ? '' : crumb.label,
    }),
    ...(crumb.icon !== undefined && { icon: crumb.icon }),
    ...(crumb.iconName !== undefined && { iconName: crumb.iconName }),
    ...(iconLabel !== undefined && { iconLabel }),
    ...(crumb['aria-label'] !== undefined && { 'aria-label': crumb['aria-label'] }),
    ...(crumb.className !== undefined && { class: crumb.className }),
    // A crumb with a dropdown menu is a menu button (default `button`), never a link.
    ...(!hasMenu && crumb.href != null ? { as: 'a' as const, href: crumb.href } : {}),
    // The current page is not navigation: plain text with aria-current, not a Tab stop.
    ...(!hasMenu && crumb.href == null && isCurrent ? { as: 'span' as const } : {}),
  };
}

// ── Trail looks ──
function trailProps(crumb: BreadcrumbCrumb, index: number, measuring: boolean) {
  const isCurrent = index === lastIndex.value;
  // A leading crumb with an `iconName` shows the icon only on a narrow trail (as the
  // website look did); `iconLabel` then names it.
  const iconOnly = index === 0 && crumb.iconName !== undefined && crumb.icon !== false;
  const label =
    narrow.value && (iconOnly || crumb.compact) && crumb.iconLabel !== undefined ? crumb.iconLabel : crumb.label;
  const p: Record<string, unknown> = {
    variant: 'trail',
    ...(label !== undefined && { label }),
    ...(crumb.icon !== undefined && { icon: crumb.icon }),
    ...(crumb.iconName !== undefined && { iconName: crumb.iconName }),
    ...(crumb.labelProps !== undefined && { labelProps: crumb.labelProps }),
    active: isCurrent,
    compact: !!crumb.compact || iconOnly,
    shape: glide.value ? 'capsule' : 'default',
    truncationTooltip: props.truncationTooltip && !measuring,
    ...(crumb.className !== undefined && { class: crumb.className }),
  };
  // The current page (and the measured copy) is plain text, not a Tab stop.
  if (measuring || isCurrent) return Object.assign(p, { as: 'span' }, measuring ? {} : crumb.crumbProps);
  const link =
    crumb.href != null
      ? props.linkAs
        ? { as: 'a', linkAs: props.linkAs, href: crumb.href, ...crumb.linkProps }
        : { as: 'a', href: crumb.href }
      : {};
  return Object.assign(
    p,
    link,
    crumb['aria-label'] !== undefined ? { 'aria-label': crumb['aria-label'] } : {},
    crumb.crumbProps,
    {
      onClick: (e: MouseEvent) => {
        (crumb.crumbProps?.onClick as ((ev: MouseEvent) => void) | undefined)?.(e);
        activate(crumb, index, e);
      },
    },
  );
}
const trailRows = (crumb: BreadcrumbCrumb, index: number) =>
  crumb.menu ?? (index === lastIndex.value && Array.isArray(crumb.dropdown) ? crumb.dropdown : []);
const hasGroup = (crumb: BreadcrumbCrumb, index: number) =>
  !!crumb.customMenu || trailRows(crumb, index).length > 0;
const hiddenRows = computed(() =>
  hiddenIndices.value.map((i) => {
    const c = props.items[i]!;
    return { label: c.label ?? '', ...(c.href != null && { href: c.href }) };
  }),
);
const hiddenCrumbs = computed(() => hiddenIndices.value.map((i) => props.items[i]!));
const oneLine = computed(() => fitting.value || !props.wrap);

// ── Glide: the capsule's thumb (current page) and highlight (pointer / focus) ──
const raf2 = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));
const capEl = ref<HTMLElement | null>(null);
const thumbEl = ref<HTMLElement | null>(null);
const hoverEl = ref<HTMLElement | null>(null);
const leaving = ref(-1);
let glideTimer: ReturnType<typeof setTimeout> | undefined;
let land = false;
let capRo: ResizeObserver | undefined;

/** Puts a sliding layer (the thumb or the highlight) over `to`, relative to the capsule. */
function place(el: HTMLElement, to: Element | null, snap: boolean, isHover = false) {
  const cap = capEl.value;
  if (!cap) return;
  if (!to) {
    el.classList.remove(styles.glideHoverOn!);
    return;
  }
  const c = cap.getBoundingClientRect();
  const r = to.getBoundingClientRect();
  const k = bcGlideScale(cap);
  if (snap) el.classList.add(styles.glideSnap!);
  el.style.transform = `translate(${(r.left - c.left) / k}px, ${(r.top - c.top) / k}px)`;
  el.style.width = `${r.width / k}px`;
  el.style.height = `${r.height / k}px`;
  if (isHover) el.classList.add(styles.glideHoverOn!);
  if (snap) raf2(() => el.classList.remove(styles.glideSnap!));
}
const thumbHome = (snap: boolean) => {
  const cur = listEl.value?.querySelector('[aria-current="page"]') ?? null;
  if (thumbEl.value) place(thumbEl.value, cur, snap);
};
function glideHover(a: Element | null) {
  const hov = hoverEl.value;
  if (!hov) return;
  if (!a) {
    hov.classList.remove(styles.glideHoverOn!);
    return;
  }
  place(hov, a, !hov.classList.contains(styles.glideHoverOn!), true);
}
function attachGlide() {
  capRo?.disconnect();
  capRo = undefined;
  if (!glide.value) return;
  thumbHome(true);
  if (capEl.value && typeof ResizeObserver !== 'undefined') {
    capRo = new ResizeObserver(() => thumbHome(true));
    capRo.observe(capEl.value);
  }
}
onMounted(attachGlide);
watch(glide, () => nextTick(attachGlide));
watch(
  trailKey,
  async () => {
    if (!glide.value) return;
    await nextTick();
    thumbHome(true);
    if (land) {
      land = false;
      const links = listEl.value?.querySelectorAll<HTMLElement>('a');
      links?.item(links.length - 1)?.focus({ preventScroll: true });
    }
  },
);
onBeforeUnmount(() => {
  clearTimeout(glideTimer);
  capRo?.disconnect();
});
function onListOver(e: Event) {
  if (!glide.value) return;
  const a = (e.target as Element).closest('a');
  if (a) glideHover(a);
}
function onListOut() {
  if (glide.value) glideHover(null);
}

// Only a bound `@navigate` takes the navigation over (the glide look waits for its thumb).
const instance = getCurrentInstance();
function activate(crumb: BreadcrumbCrumb, index: number, e: MouseEvent) {
  if (!instance?.vnode.props?.onNavigate) return;
  const onNavigate = (c: BreadcrumbCrumb, i: number, ev: MouseEvent) => emit('navigate', c, i, ev);
  if (!glide.value) {
    onNavigate(crumb, index, e);
    return;
  }
  // Glide: slide the thumb to the picked crumb while the deeper ones fold away, then open it.
  e.preventDefault();
  if (leaving.value >= 0) return;
  glideHover(null);
  const link = e.currentTarget as Element | null;
  if (thumbEl.value) place(thumbEl.value, link, false);
  leaving.value = index;
  glideTimer = setTimeout(
    () => {
      land = true;
      leaving.value = -1;
      onNavigate(crumb, index, e);
    },
    reducedMotionNow() ? 0 : GLIDE_MS,
  );
}

const navClass = computed(() =>
  figma.value
    ? clsx(styles.root, moduleClass(styles, props.separator))
    : clsx(styles.trail, oneLine.value && styles.trailOne),
);
// The glide look wraps the nav in its capsule; the other looks render the nav alone.
const Passthrough: FunctionalComponent = (_, { slots }) => slots.default?.();
const attrs = useAttrs();
function setCap(el: unknown) {
  capEl.value = el instanceof HTMLElement ? el : null;
}
const capBind = computed(() => ({
  ...attrs,
  ref: setCap,
  class: [styles.glide, attrs.class],
  onPointerleave: () => glideHover(null),
}));
const navBind = computed(() => {
  if (glide.value) return {};
  const { class: _class, ...rest } = attrs;
  return rest;
});
</script>

<template>
  <component :is="glide ? 'div' : Passthrough" v-bind="glide ? capBind : {}">
    <template v-if="glide">
      <span ref="hoverEl" :class="styles.glideHover" aria-hidden="true" />
      <span ref="thumbEl" :class="styles.glideThumb" aria-hidden="true" />
    </template>
    <nav
      ref="navEl"
      v-bind="navBind"
      :aria-label="ariaLabel"
      :class="[navClass, !glide && attrs.class]"
      :data-narrow="narrow ? '' : undefined"
    >
      <!-- ── Figma look (Breadcrumbs Group [1.0]) ── -->
      <ol v-if="figma" ref="listEl" :class="styles.list">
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
            :aria-label="ellipsisLabel(hiddenIndices.length)"
            @click="expand"
          >
            <BreadcrumbSeparator type="moreHorizontal" v-bind="pageSeparatorProps ?? {}" :class="styles.ellipsisGlyph" />
          </button>
          <CrumbMenu
            v-else-if="figmaRows(slot.crumb, slot.index).length > 0"
            :rows="figmaRows(slot.crumb, slot.index)"
            :label="menuName(slot.crumb)"
          >
            <template #default="tr">
              <BreadcrumbItem :ref="tr.setRef" v-bind="{ ...figmaProps(slot.crumb, slot.index), ...tr.attrs }" />
            </template>
          </CrumbMenu>
          <BreadcrumbItem v-else v-bind="figmaProps(slot.crumb, slot.index)" />
          <BreadcrumbSeparator v-if="i !== slots.length - 1" :type="sepType" v-bind="pageSeparatorProps ?? {}" />
        </li>
      </ol>
      <!-- ── Trail looks (trail, glide) ── -->
      <template v-else>
        <ol
          ref="listEl"
          :class="[styles.trailList, glide && styles.glideList]"
          @pointerover="onListOver"
          @focusin="onListOver"
          @focusout="onListOut"
        >
          <template
            v-for="(slot, k) in slots"
            :key="slot.kind === 'ellipsis' ? 'more' : slot.index === lastIndex ? 'current' : (slot.crumb.id ?? `c${slot.index}`)"
          >
            <li v-if="slot.kind === 'ellipsis'" :class="styles.trailItem">
              <BreadcrumbSeparator v-if="k > 0" variant="trail" :type="sepType" v-bind="pageSeparatorProps ?? {}" />
              <slot
                v-if="$slots.collapsed"
                name="collapsed"
                :hidden="hiddenCrumbs"
                :indices="hiddenIndices"
                :expand="expand"
                :measuring="false"
              />
              <CrumbMenu
                v-else-if="collapse === 'menu'"
                :rows="hiddenRows"
                :label="t('navigation.breadcrumbs.hiddenMenu')"
              >
                <template #default="tr">
                  <button
                    :ref="tr.setRef"
                    type="button"
                    :class="styles.foldButton"
                    :aria-label="ellipsisLabel(hiddenIndices.length)"
                    v-bind="tr.attrs"
                  >
                    <IconBase :icon="iconMoreHorizontalRounded" :size="16" :stroke-width="1.6" />
                    <span :class="styles.foldCount" aria-hidden="true">{{ hiddenIndices.length }}</span>
                  </button>
                </template>
              </CrumbMenu>
              <IconButton v-else :size="32" :aria-label="ellipsisLabel(hiddenIndices.length)" @click="expand">
                <IconBase :icon="iconMoreHorizontalRounded" :size="16" :stroke-width="1.6" />
              </IconButton>
            </li>
            <li
              v-else
              v-bind="slot.crumb.itemProps ?? {}"
              :class="[
                styles.trailItem,
                slot.index === lastIndex && styles.trailCurrent,
                glide && leaving >= 0 && slot.index > leaving && styles.glideOut,
                slot.crumb.itemClassName,
                slot.crumb.itemProps?.class,
              ]"
            >
              <template v-if="k > 0">
                <slot
                  v-if="slot.crumb.customSeparator"
                  name="separator"
                  :crumb="slot.crumb"
                  :index="slot.index"
                />
                <BreadcrumbSeparator v-else variant="trail" :type="sepType" v-bind="pageSeparatorProps ?? {}" />
              </template>
              <slot name="before" :crumb="slot.crumb" :index="slot.index" />
              <span v-if="hasGroup(slot.crumb, slot.index)" :class="styles.group">
                <slot v-if="slot.crumb.custom" name="crumb" :crumb="slot.crumb" :index="slot.index" />
                <BreadcrumbItem v-else v-bind="trailProps(slot.crumb, slot.index, false)">
                  <template v-if="slot.crumb.lead" #lead>
                    <slot name="lead" :crumb="slot.crumb" :index="slot.index" />
                  </template>
                </BreadcrumbItem>
                <slot
                  v-if="slot.crumb.customMenu"
                  name="menu"
                  :crumb="slot.crumb"
                  :index="slot.index"
                  :chevron="BreadcrumbsChevron"
                />
                <CrumbMenu v-else :rows="trailRows(slot.crumb, slot.index)" :label="menuName(slot.crumb)">
                  <template #default="tr">
                    <BreadcrumbsChevron :ref="tr.setRef" :aria-label="menuName(slot.crumb)" v-bind="tr.attrs" />
                  </template>
                </CrumbMenu>
              </span>
              <template v-else>
                <slot v-if="slot.crumb.custom" name="crumb" :crumb="slot.crumb" :index="slot.index" />
                <BreadcrumbItem v-else v-bind="trailProps(slot.crumb, slot.index, false)">
                  <template v-if="slot.crumb.lead" #lead>
                    <slot name="lead" :crumb="slot.crumb" :index="slot.index" />
                  </template>
                </BreadcrumbItem>
              </template>
              <slot name="after" :crumb="slot.crumb" :index="slot.index" />
            </li>
          </template>
          <li v-if="$slots.end" :class="styles.trailItem"><slot name="end" /></li>
        </ol>
        <div v-if="fitting" :class="styles.measureBox" aria-hidden="true">
          <ol ref="measureEl" :class="styles.measure">
            <li v-for="(crumb, i) in items" :key="crumb.id ?? `m${i}`" :class="styles.trailItem">
              <template v-if="i > 0">
                <slot v-if="crumb.customSeparator" name="separator" :crumb="crumb" :index="i" />
                <BreadcrumbSeparator v-else variant="trail" :type="sepType" v-bind="pageSeparatorProps ?? {}" />
              </template>
              <BreadcrumbItem v-bind="trailProps(crumb, i, true)">
                <template v-if="crumb.lead" #lead>
                  <slot name="lead" :crumb="crumb" :index="i" />
                </template>
              </BreadcrumbItem>
            </li>
            <li :class="styles.trailItem">
              <BreadcrumbSeparator variant="trail" :type="sepType" v-bind="pageSeparatorProps ?? {}" />
              <slot
                v-if="$slots.collapsed"
                name="collapsed"
                :hidden="hiddenCrumbs"
                :indices="hiddenIndices"
                :expand="expand"
                :measuring="true"
              />
              <span v-else :class="styles.foldButton">
                <IconBase :icon="iconMoreHorizontalRounded" :size="16" :stroke-width="1.6" />
                <span v-if="collapse === 'menu'" :class="styles.foldCount">{{ Math.max(1, items.length - 2) }}</span>
              </span>
            </li>
          </ol>
        </div>
      </template>
    </nav>
  </component>
</template>
