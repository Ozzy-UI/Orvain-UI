<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { observeWidthStep, type WidthStep, enCommon, enNavigationPagination, enNavigationPager, formatPageCount } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/Pagination/Pagination.module.css';
import { iconArrowLeftDouble, iconArrowRightDouble, iconChevronLeft, iconChevronRight } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import { mirrorRtl } from './mirror';
import { buildPaginationRange, keepPaginationFocus, type PaginationRangeItem } from './range';
import { useMessages } from '../../internal/useMessages';
import { useAriaLabel } from '../../internal/useAriaLabel';
import PaginationPlain from './PaginationPlain.vue';
import Text from '../Text/Text.vue';
import NarrowDash from '../NarrowDash/NarrowDash.vue';

/**
 * Figma "Size" — row height 36 / 32 / 28. Omit it to follow the width of the box it sits in
 * (28 below 768px, 32 up to 1440px, 36 above).
 */
export type PaginationSize = 36 | 32 | 28;

/**
 * Visual family.
 * - `default` — the grey pill track (white selected page, white Previous, black Next).
 * - `v2` — Figma "Pagination Group v2 / Type 02": dark square selected page,
 *   white skeuomorphic 48px Previous / Next with arrows, 16px gap.
 * - `tiles` — the orvain.dev website pager: grey 16px-radius track, white
 *   bordered 36px number tiles, dark selected tile, white Previous / Next
 *   tiles (raised with `fancy`).
 * - `plain` — the trackless pager of the pagination blocks: transparent 36px
 *   items (radius 10), the current page filled with ink and a white 14/600
 *   label, seven slots (five when the box it sits in is 460px or narrower).
 *   Only this look takes the options marked "plain" below.
 * - `counter` — no controls, only where you are: "3 of 6" from `page` and
 *   `pageCount`, or "1–3 of 6" from `range` (a carousel showing several at
 *   once), the numbers in the numeric text style. Only `page`, `defaultPage`,
 *   `pageCount`, `range` and `tone` apply.
 */
export type PaginationVariant = 'default' | 'v2' | 'tiles' | 'plain' | 'counter';

/** Plain look: how labelled Previous / Next are drawn — a word (`ghost`), a word on the hover tint (`soft`) or raised onto white (`raised`). */
export type PaginationNavStyle = 'ghost' | 'soft' | 'raised';

/** Which end a press on a disabled (but focusable) end was aimed at. */
export type PaginationEndKind = 'first' | 'previous' | 'next' | 'last';

/** What Previous / Next show: chevron + label (default), the label only, or the chevron only. */
export type PaginationNavContent = 'both' | 'label' | 'icon';

export interface PaginationProps {
  /** Controlled current page (1-indexed, `v-model:page`). */
  page?: number;
  /** Initial page for uncontrolled use. Ignored when `page` is provided. Default 1. */
  defaultPage?: number;
  /** Total number of pages (>= 1). */
  pageCount: number;
  /** How many siblings to show on either side of the current page. Default 1; 0 below 768px (compact phone range). */
  siblingCount?: number;
  /** How many pages to always render at each boundary. Default 1. */
  boundaryCount?: number;
  /** Figma "Separated" — render Previous/Next as detached pills outside the page-items pill. */
  separated?: boolean;
  /** Figma "Fancy" — apply skeuomorphic shadow to the selected page and to enabled Prev/Next. */
  fancy?: boolean;
  /** Visual family — `default` pill track or the Figma Group v2 / Type 02 look. Default `default`. */
  variant?: PaginationVariant;
  /** Figma "Size" — 36 / 32 / 28. Default: follows the width of its container. */
  size?: PaginationSize;
  /** What Previous / Next show. Default `both` (below 768px always the chevron only). */
  navContent?: PaginationNavContent;
  /** First / Last page buttons (« ») outside Previous / Next (hidden below 768px). Default `false`. */
  edgeButtons?: boolean;
  /** Keep the page window a constant width near the ends (page 1 of 26 → `1 2 3 4 5 … 26`). Default `false`. */
  fixedRange?: boolean;
  /** Stepper form: the current page, "of", and the last page instead of the page range. Default `false`. */
  ofTotal?: boolean;
  /** Text between the current and the last page in the `ofTotal` form. Default `navigation.pagination.of` ("of"). */
  ofLabel?: string;
  /** Hide the Previous button. */
  hidePrevious?: boolean;
  /** Hide the Next button. */
  hideNext?: boolean;
  /** Render nothing when there is only one page. Default `false` (both ends shown disabled). */
  hideOnSinglePage?: boolean;
  /** Visible Previous label (rendered as written — no case transform).
   *  Default `common.previous` ("Previous"). A custom label is also the button's
   *  accessible name, unless `getItemAriaLabel` is set. */
  previousLabel?: string;
  /** Visible Next label (rendered as written — no case transform).
   *  Default `common.next` ("Next"). A custom label is also the button's
   *  accessible name, unless `getItemAriaLabel` is set. */
  nextLabel?: string;
  /** Builds the `aria-label` for each page button. */
  getItemAriaLabel?: (kind: 'page' | 'previous' | 'next' | 'first' | 'last', page: number, selected: boolean) => string;
  /**
   * URL-based paging: return the href for a page and every page / Prev / Next
   * renders as an `<a>` link. Plain clicks emit `pageChange` and are handled
   * client-side (default prevented); modified clicks (new tab…) still follow the link.
   */
  getItemHref?: (page: number) => string;
  /** Disabled ends stay in the Tab order: `aria-disabled` instead of `disabled`, and a press emits `disabledEndPress`. Default `false`. */
  focusableEnds?: boolean;
  /** Plain: a grey track behind the row (`true`, radius 14), or one round capsule (`'pill'`, round ends). Default `false`. */
  track?: boolean | 'pill';
  /** Plain: how labelled Previous / Next look. Default `ghost`. */
  navStyle?: PaginationNavStyle;
  /** Plain: `split` puts the numbers on their own line with Previous at the start and Next at the end under them. Default `inline`. */
  navPlacement?: 'inline' | 'split';
  /** Plain: the ink mark is a lens that glides to the new current page. Default `false`. */
  glide?: boolean;
  /** Plain: page numbers roll into place when they change (RollText). Default `false`. */
  rollDigits?: boolean;
  /** Plain: outline this page in the row (the page a field is about to go to). */
  previewPage?: number;
  /** Plain, with `ofTotal`: the current page is a field. Type a page and press Enter; the arrows step, Escape puts it back. Default `false`. */
  editable?: boolean;
  /** Plain: id of the line that describes the editable field (its error message). */
  fieldDescribedBy?: string;
  /** Plain: a "Go to page [ ] of N →" field under the row. It checks as you type and outlines the page in the row. Default `false`. */
  goToPage?: boolean;
  /** Plain: id of the line that describes the go-to-page field. */
  goToDescribedBy?: string;
  /** Plain: no page numbers, only the ends (a table footer). Default `false`. */
  hidePages?: boolean;
  /** Plain: a range label before the ends: "21–40 of 248" (or the `rangeLabel` slot). Counter: the span in view ("1–3 of 6"; "3 of 6" when `from` equals `to`). */
  range?: { from: number; to: number; total: number };
  /** Counter: `onPhoto` sets it in the on-dark ink, for a counter over a photo. Default `default`. */
  tone?: 'default' | 'onPhoto';
  /** Plain: classes for the list that holds the items. */
  listClassName?: string;
  /** Plain: a load-more form instead of pages: a bar that fills and one "Load N more" button. `page` counts the loaded pages. Default `false`. */
  loadMore?: boolean;
  /** Plain, with `loadMore`: how many records the set holds. */
  itemCount?: number;
  /** Plain, with `loadMore`: how many one press adds. */
  pageSize?: number;
  /** Plain, with `loadMore`: the button shows a spinner and keeps its width. */
  loading?: boolean;
  /** Plain, with `loadMore`: a "Back to top" button beside it once everything is loaded. */
  backToTop?: boolean;
}

const props = withDefaults(defineProps<PaginationProps>(), {
  page: undefined,
  defaultPage: 1,
  siblingCount: 1,
  boundaryCount: 1,
  separated: false,
  fancy: false,
  variant: 'default',
  size: undefined,
  navContent: 'both',
  edgeButtons: false,
  ofTotal: false,
  ofLabel: undefined,
  fixedRange: false,
  hidePrevious: false,
  hideNext: false,
  hideOnSinglePage: false,
  previousLabel: undefined,
  nextLabel: undefined,
  getItemAriaLabel: undefined,
  getItemHref: undefined,
  focusableEnds: false,
  glide: false,
  rollDigits: false,
  previewPage: undefined,
  editable: false,
  fieldDescribedBy: undefined,
  goToPage: false,
  goToDescribedBy: undefined,
  hidePages: false,
  range: undefined,
  tone: undefined,
  listClassName: undefined,
  loadMore: false,
  loading: false,
  backToTop: false,
});
defineSlots<{
  /** Plain: what sits between Previous and Next instead of the page numbers (list items). */
  default?(): unknown;
  /** Plain: one more list item after the ends (a "Go to…" finder). */
  trailing?(): unknown;
  /** Plain: a rows-per-page control at the start of the row; the range label and the ends sit at the end. */
  rowsPerPage?(): unknown;
  /** Plain: the range label's content, written by the caller (instead of `range`). */
  rangeLabel?(): unknown;
}>();
const t = useMessages(enCommon, enNavigationPagination);
const { ariaLabel } = useAriaLabel(() => t('navigation.pagination.label'));
const ofText = computed(() => props.ofLabel ?? t('navigation.pagination.of'));
const previousText = computed(() => props.previousLabel ?? t('common.previous'));
const nextText = computed(() => props.nextLabel ?? t('common.next'));

// One naming scheme across Pagination + PaginationGroup: "Page N" (the
// current one is flagged by aria-current), "Previous page", "Next page".
const defaultGetItemAriaLabel = (kind: 'page' | 'previous' | 'next' | 'first' | 'last', page: number): string => {
  if (kind === 'previous') return t('navigation.pagination.previousPage');
  if (kind === 'next') return t('navigation.pagination.nextPage');
  if (kind === 'first') return t('navigation.pagination.firstPage');
  if (kind === 'last') return t('navigation.pagination.lastPage');
  return t('navigation.pagination.page', { page });
};

const emit = defineEmits<{
  /** Emitted when the user activates a page item or Prev/Next. */
  (e: 'update:page', page: number): void;
  (e: 'pageChange', page: number): void;
  /** A press on an end that cannot move (with `focusableEnds`), to say "Already on the first page". */
  (e: 'disabledEndPress', kind: PaginationEndKind): void;
  /** Plain: the editable field's text while it is being typed (`null` once it shows the page again). */
  (e: 'fieldDraftChange', draft: string | null): void;
  /** Plain: the go-to-page field's text as it is typed (`''` after it goes). */
  (e: 'goToDraftChange', draft: string): void;
  /** Plain, with `loadMore`: "Back to top" was pressed. */
  (e: 'backToTop'): void;
}>();

const [page, setPage] = useControllableState<number>({
  value: () => props.page,
  defaultValue: props.defaultPage,
  onChange: (next) => {
    emit('update:page', next);
    emit('pageChange', next);
  },
  name: 'Pagination page',
});

const total = computed(() => Math.max(1, props.pageCount));
const current = computed(() => Math.min(Math.max(1, page.value), total.value));
// Narrow (< 768px of the container the pager sits in, not the window): compact
// range with no siblings (1 … 5 … 10), so the row fits 320px. The same width
// picks the 28 / 32 / 36 tier (`data-narrow` / `data-wide` drive the CSS).
const step = ref<WidthStep>('mid');
const navEl = ref<HTMLElement | null>(null);
const compact = computed(() => step.value === 'narrow');
let stopObserving: (() => void) | undefined;
watch(
  navEl,
  (el) => {
    stopObserving?.();
    stopObserving = undefined;
    const host = el?.parentElement;
    if (host) stopObserving = observeWidthStep(host, (v) => (step.value = v));
  },
  { flush: 'post' },
);
onBeforeUnmount(() => stopObserving?.());
const items = computed<(PaginationRangeItem | 'of')[]>(() =>
  props.ofTotal
    ? [current.value, 'of', total.value]
    : buildPaginationRange(current.value, total.value, compact.value ? 0 : Math.max(0, props.siblingCount), Math.max(0, props.boundaryCount), props.fixedRange),
);
const isFirst = computed(() => current.value <= 1);
const isLast = computed(() => current.value >= total.value);
const labelFor = computed(() => props.getItemAriaLabel ?? defaultGetItemAriaLabel);
// Prev / Next are named by their visible label (WCAG 2.5.3 label in name). The
// default "Previous" / "Next" keep the fuller "Previous page" / "Next page".
const navName = (kind: 'previous' | 'next', target: number, visible: string) =>
  props.getItemAriaLabel || visible === (kind === 'previous' ? t('common.previous') : t('common.next'))
    ? labelFor.value(kind, target, false)
    : visible;
/** `<button>`, or `<a>` when `getItemHref` is set. */
const tag = computed(() => (props.getItemHref ? 'a' : 'button'));

const SIZE_CLASS: Record<PaginationSize, string | undefined> = {
  36: styles.size36,
  32: styles.size32,
  28: styles.size28,
};

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.separated && styles.separated,
    props.fancy && styles.fancy,
    props.variant === 'v2' && styles.v2,
    props.variant === 'tiles' && styles.tiles,
    props.navContent === 'label' && styles.navLabelOnly,
    props.navContent === 'icon' && styles.navIconOnly,
    props.size !== undefined && SIZE_CLASS[props.size],
  ),
);

/** Element attributes for a page / Prev / Next control (button or link). */
function controlAttrs(target: number, disabled: boolean, end = false) {
  // focusableEnds: a dead end keeps its place in the Tab order and says so when pressed
  if (end && disabled && props.focusableEnds) {
    return props.getItemHref ? { 'aria-disabled': 'true' } : { type: 'button', 'aria-disabled': 'true' };
  }
  if (props.getItemHref) {
    // <a> has no `disabled`: no href (not focusable, not followable) + aria-disabled.
    return {
      href: disabled ? undefined : props.getItemHref(target),
      'aria-disabled': disabled ? 'true' : undefined,
    };
  }
  return { type: 'button', disabled };
}

/** Click on an end: a focusable dead end reports the press instead of moving. */
function goEnd(kind: PaginationEndKind, target: number, disabled: boolean, event: MouseEvent) {
  if (disabled && props.focusableEnds) {
    event.preventDefault();
    emit('disabledEndPress', kind);
    return;
  }
  goTo(target, event);
}

/** The counter look: "3 of 6" or "1–3 of 6". */
const tPager = useMessages(enNavigationPager);
const counter = computed(() => {
  const from = props.range?.from ?? props.page ?? props.defaultPage;
  return { from, to: props.range ? props.range.to : from, total: props.range?.total ?? props.pageCount };
});

/** The plain look's props: the classic-only ones stay here, the page is driven from here. */
const plainProps = computed(() => {
  const { siblingCount, boundaryCount, separated, fancy, variant, fixedRange, getItemHref, defaultPage, page: _page, tone, ...rest } = props;
  void [siblingCount, boundaryCount, separated, fancy, variant, fixedRange, getItemHref, defaultPage, _page, tone];
  return { ...rest, page: current.value };
});

function goTo(target: number, event: MouseEvent) {
  // Links: let modified clicks (new tab / window) follow the href.
  if (props.getItemHref && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return;
  event.preventDefault();
  if (target < 1 || target > total.value) return;
  if (target === current.value) return;
  setPage(target);
  // Prev / Next turns disabled at the ends — hand focus to the current page.
  const trigger = event.currentTarget as HTMLElement | null;
  void nextTick(() => keepPaginationFocus(trigger, trigger?.closest('nav') ?? null));
}
</script>

<template>
  <Text
    v-if="variant === 'counter'"
    as="span"
    :size="14"
    weight="semiBold"
    :tone="tone === 'onPhoto' ? 'onDark' : 'mutedOnFill'"
    leading="none"
    numeric
    :class="styles.counter"
    :data-tone="tone ?? 'default'"
  >
    <Text as="b" size="inherit" weight="bold" :tone="tone === 'onPhoto' ? 'inherit' : 'primary'" leading="inherit"
      >{{ formatPageCount(counter.from) }}<template v-if="counter.to > counter.from"><NarrowDash />{{ formatPageCount(counter.to) }}</template></Text
    >
    {{ tPager('navigation.pager.of', { total: formatPageCount(counter.total) }) }}
  </Text>
  <PaginationPlain
    v-else-if="variant === 'plain'"
    v-bind="plainProps"
    @page-change="setPage"
    @disabled-end-press="emit('disabledEndPress', $event)"
    @field-draft-change="emit('fieldDraftChange', $event)"
    @go-to-draft-change="emit('goToDraftChange', $event)"
    @back-to-top="emit('backToTop')"
  >
    <template v-if="$slots.default" #default><slot /></template>
    <template v-if="$slots.trailing" #trailing><slot name="trailing" /></template>
    <template v-if="$slots.rowsPerPage" #rowsPerPage><slot name="rowsPerPage" /></template>
    <template v-if="$slots.rangeLabel" #rangeLabel><slot name="rangeLabel" /></template>
  </PaginationPlain>
  <nav
    v-else-if="!(hideOnSinglePage && total <= 1)"
    ref="navEl"
    :aria-label="ariaLabel"
    :class="rootClass"
    :data-narrow="compact || undefined"
    :data-wide="step === 'wide' || undefined"
  >
    <!-- Chevron + label are always rendered; CSS decides what shows
         (Separated / v2 → both; < 768px → chevron only, label visually hidden). -->
    <component
      :is="tag"
      v-if="edgeButtons"
      v-bind="controlAttrs(1, isFirst, true)"
      :class="clsx(styles.nav, styles.navEdge, isFirst && styles.navDisabled)"
      :aria-label="labelFor('first', 1, false)"
      @click="goEnd('first', 1, isFirst, $event)"
    >
      <span :class="styles.chevron" aria-hidden="true">
        <IconBase :icon="iconArrowLeftDouble" :stroke-width="1.8" :class="mirrorRtl" />
      </span>
    </component>
    <component
      :is="tag"
      v-if="!hidePrevious"
      v-bind="controlAttrs(current - 1, isFirst, true)"
      :class="clsx(styles.nav, styles.navPrev, isFirst && styles.navDisabled)"
      :aria-label="navName('previous', current - 1, previousText)"
      @click="goEnd('previous', current - 1, isFirst, $event)"
    >
      <span :class="styles.chevron" aria-hidden="true">
        <IconBase :icon="iconChevronLeft" :stroke-width="2.4" :class="mirrorRtl" />
      </span>
      <span :class="styles.navLabel" @pointerenter="titleWhenCut">{{ previousText }}</span>
    </component>

    <div v-if="separated" :class="styles.inner">
      <ul :class="styles.list" role="list">
        <template v-for="(it, idx) in items" :key="typeof it === 'number' ? `page-${it}-${idx}` : `${it}-${idx}`">
          <li v-if="it === 'of'" aria-hidden="true">
            <span :class="styles.ofText">{{ ofText }}</span>
          </li>
          <li v-else-if="typeof it === 'number'">
            <component
              :is="tag"
              v-bind="controlAttrs(it, false)"
              :class="clsx(styles.item, it === current && styles.itemSelected)"
              :aria-current="it === current ? 'page' : undefined"
              :aria-label="labelFor('page', it, it === current)"
              @click="goTo(it, $event)"
            >
              {{ it }}
            </component>
          </li>
          <li v-else aria-hidden="true">
            <span :class="styles.ellipsis">…</span>
          </li>
        </template>
      </ul>
    </div>
    <ul v-else :class="styles.list" role="list">
      <template v-for="(it, idx) in items" :key="typeof it === 'number' ? `page-${it}-${idx}` : `${it}-${idx}`">
        <li v-if="it === 'of'" aria-hidden="true">
            <span :class="styles.ofText">{{ ofText }}</span>
          </li>
          <li v-else-if="typeof it === 'number'">
          <component
            :is="tag"
            v-bind="controlAttrs(it, false)"
            :class="clsx(styles.item, it === current && styles.itemSelected)"
            :aria-current="it === current ? 'page' : undefined"
            :aria-label="labelFor('page', it, it === current)"
            @click="goTo(it, $event)"
          >
            {{ it }}
          </component>
        </li>
        <li v-else aria-hidden="true">
          <span :class="styles.ellipsis">…</span>
        </li>
      </template>
    </ul>

    <component
      :is="tag"
      v-if="!hideNext"
      v-bind="controlAttrs(current + 1, isLast, true)"
      :class="clsx(styles.nav, styles.navNext, isLast && styles.navDisabled)"
      :aria-label="navName('next', current + 1, nextText)"
      @click="goEnd('next', current + 1, isLast, $event)"
    >
      <span :class="styles.navLabel" @pointerenter="titleWhenCut">{{ nextText }}</span>
      <span :class="styles.chevron" aria-hidden="true">
        <IconBase :icon="iconChevronRight" :stroke-width="2.4" :class="mirrorRtl" />
      </span>
    </component>
    <component
      :is="tag"
      v-if="edgeButtons"
      v-bind="controlAttrs(total, isLast, true)"
      :class="clsx(styles.nav, styles.navEdge, isLast && styles.navDisabled)"
      :aria-label="labelFor('last', total, false)"
      @click="goEnd('last', total, isLast, $event)"
    >
      <span :class="styles.chevron" aria-hidden="true">
        <IconBase :icon="iconArrowRightDouble" :stroke-width="1.8" :class="mirrorRtl" />
      </span>
    </component>
  </nav>
</template>
