<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { PaginationItem } from '../PaginationItem';
import { buildPaginationRange, keepPaginationFocus } from '../Pagination/range';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/PaginationGroup/PaginationGroup.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/**
 * Figma "🧩 Group Type" axis — the layout / control family.
 * `01`–`05` = Pagination Group v1; `v2-01` = Pagination Group v2 / Type 01 —
 * "rows per page" segmented control. (The old `06` pill bar duplicated
 * <Pagination>; use `<Pagination variant="v2">` for Figma Group v2 / Type 02.)
 */
export type PaginationGroupType = '01' | '02' | '03' | '04' | '05' | 'v2-01';
/** Figma "📌 State" axis — which page is current (first / a middle / last). */
export type PaginationGroupState = 'firstActive' | 'allActive' | 'lastActive';

export interface PaginationGroupProps {
  /** Figma "🧩 Group Type" — 01 (icon nav) / 02 (chevron + jump) / 03 (Previous-Next text) / 04 (chevron + Go to) / 05 (skeuomorphic pill) / v2-01 (rows per page). */
  groupType?: PaginationGroupType;
  /** Current page (1-indexed, `v-model:page`). */
  page?: number;
  /** Initial page when uncontrolled. Falls back to the `state` preset. */
  defaultPage?: number;
  /** Total number of pages. Defaults to the Figma sample count (01: 10, 02–05: 26). */
  pageCount?: number;
  /** Figma "📌 State" preset — the initial page when neither `page` nor `defaultPage` is given (first / a middle page / last). */
  state?: PaginationGroupState;
  /** Type v2-01 only — selected rows per page (`v-model:rowsPerPage`). */
  rowsPerPage?: number;
  /** Type v2-01 only — initial rows per page when uncontrolled. Default: the middle option. */
  defaultRowsPerPage?: number;
  /** Type v2-01 only — the options. Default `[5, 10, 20]` (Figma). */
  rowsPerPageOptions?: number[];
}

const props = withDefaults(defineProps<PaginationGroupProps>(), {
  groupType: '01',
  page: undefined,
  defaultPage: undefined,
  pageCount: undefined,
  state: 'firstActive',
  rowsPerPage: undefined,
  defaultRowsPerPage: undefined,
  rowsPerPageOptions: () => [5, 10, 20],
});
const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  /** `v-model:page` — a page cell, Previous / Next / First / Last, the jump menu, Go or Enter picked a page. */
  (e: 'update:page', page: number): void;
  /** Same as `update:page` (parity with React `onPageChange`). */
  (e: 'pageChange', page: number): void;
  /** `v-model:rowsPerPage` — a rows-per-page option was picked (type v2-01). */
  (e: 'update:rowsPerPage', rows: number): void;
  /** Same as `update:rowsPerPage` (parity with React `onRowsPerPageChange`). */
  (e: 'rowsPerPageChange', rows: number): void;
}>();

/** Figma's 12-unit nav-box arrows (drawn at 20px, 0.8 stroke → 1.33px). */
const NAV_ARROW = {
  prev: 'M7 3.5L4.85356 5.64645C4.65829 5.8417 4.65829 6.1583 4.85356 6.35355L7 8.5',
  next: 'M5 3.5L7.14645 5.64645C7.3417 5.8417 7.3417 6.1583 7.14645 6.35355L5 8.5',
  first: 'M5.75014 3L2.75014 6L5.75014 9M9.25014 3L6.25014 6L9.25014 9',
  last: 'M6.25014 3L9.25014 6L6.25014 9M2.75014 3L5.75014 6L2.75016 9',
} as const;

const id = useId();
const jumpId = `${id}-jump`;
const inputId = `${id}-goto`;

/** Figma sample page count per layout (used when `pageCount` is omitted). */
const total = computed(() => {
  if (props.pageCount !== undefined) return Math.max(1, Math.floor(props.pageCount));
  return props.groupType === '01' ? 10 : 26;
});

/** Figma "State" preset → page (the middle page is the one Figma highlights). */
const preset = computed(() => {
  if (props.defaultPage !== undefined) return props.defaultPage;
  if (props.state === 'firstActive') return 1;
  if (props.state === 'lastActive') return total.value;
  const middle: Partial<Record<PaginationGroupType, number>> = { '01': 2, '02': 4, '03': 3, '04': 3, '05': 12 };
  return Math.min(total.value, Math.max(1, middle[props.groupType] ?? Math.ceil(total.value / 2)));
});

// The picked page; `undefined` until the first pick, so the preset shows.
const [pickedPage, setPickedPage, isPageControlled] = useControllableState<number | undefined>({
  value: () => props.page,
  defaultValue: undefined,
  onChange: (next) => {
    if (next === undefined) return;
    emit('update:page', next);
    emit('pageChange', next);
  },
  name: 'PaginationGroup page',
});
// Uncontrolled: fall back to the preset again when its inputs change (e.g. Storybook controls).
watch(preset, () => {
  if (!isPageControlled.value) setPickedPage(undefined);
});
const current = computed(() => Math.min(Math.max(1, pickedPage.value ?? preset.value), total.value));

const [currentRows, setRows] = useControllableState<number>({
  value: () => props.rowsPerPage,
  defaultValue: () =>
    props.defaultRowsPerPage ?? props.rowsPerPageOptions[Math.floor(props.rowsPerPageOptions.length / 2)] ?? 10,
  onChange: (next) => {
    emit('update:rowsPerPage', next);
    emit('rowsPerPageChange', next);
  },
  name: 'PaginationGroup rowsPerPage',
});

// Type 05 — the jump menu stages a page; "Go" commits it.
const pending = ref(current.value);
watch(current, (v) => {
  pending.value = v;
});

const typed = ref('');

const prevEnabled = computed(() => current.value > 1);
const nextEnabled = computed(() => current.value < total.value);

function go(target: number) {
  const next = Math.min(Math.max(1, Math.round(target)), total.value);
  if (next !== current.value) setPickedPage(next);
}

/** Prev / Next / First / Last — keep keyboard focus when the button becomes disabled. */
function navClick(target: number, event: MouseEvent) {
  go(target);
  const trigger = event.currentTarget as HTMLElement | null;
  void nextTick(() => keepPaginationFocus(trigger, trigger?.closest('nav') ?? null));
}

/** Go (Type 05) — commit the staged page, then keep focus when Go becomes disabled. */
function onGo(event: MouseEvent) {
  go(pending.value);
  const origin = event.currentTarget as HTMLElement | null;
  void nextTick(() => keepPaginationFocus(origin, origin?.closest('nav') ?? null));
}


const goToInput = ref<HTMLInputElement | null>(null);

function onTyped(event: Event) {
  const el = event.target as HTMLInputElement;
  const digits = el.value.replace(/\D/g, '');
  // A pick from the page list (not typing) commits immediately.
  const { inputType } = event as Event & { inputType?: string };
  const picked = inputType === undefined || inputType === 'insertReplacementText';
  if (picked && digits !== '') {
    go(Number(digits));
    typed.value = '';
    el.value = '';
    return;
  }
  typed.value = digits;
  el.value = digits;
}

/** Mouse shortcut to the page list; keyboard users use ArrowDown in the field. */
function openPageList(event: MouseEvent) {
  event.preventDefault();
  const input = goToInput.value;
  if (!input) return;
  input.focus();
  try {
    input.showPicker?.();
  } catch {
    /* showPicker unsupported for datalist inputs in this browser — focus is enough */
  }
}

function onTypedEnter(event: KeyboardEvent) {
  if (typed.value === '') return;
  event.preventDefault();
  go(Number(typed.value));
  typed.value = '';
}

const pages = computed(() => Array.from({ length: total.value }, (_, i) => i + 1));
/** Types 01–04 — 5 slots (Figma "1 2 3 … 10"). */
const compactRange = computed(() => buildPaginationRange(current.value, total.value, 0, 1));
/** Type 05 — 7 slots (same defaults as <Pagination>). */
const wideRange = computed(() => buildPaginationRange(current.value, total.value, 1, 1));
const pageOf = computed(() => `Page ${current.value} of ${total.value}`);

const typeClass = computed(() => {
  switch (props.groupType) {
    case '02':
      return styles.type02;
    case '03':
      return styles.type03;
    case '04':
      return styles.type04;
    case '05':
      return styles.type05;
    case 'v2-01':
      return styles.typeRows;
    default:
      return undefined;
  }
});

const rootClass = computed(() => clsx(styles.root, typeClass.value));
</script>

<template>
  <div
    v-if="groupType === 'v2-01'"
    role="group"
    :aria-label="ariaLabel ?? 'Rows per page'"
    :class="rootClass"
  >
    <!-- v2 Type 01 — rows-per-page segmented control -->
    <button
      v-for="n in rowsPerPageOptions"
      :key="n"
      type="button"
      :class="clsx(styles.rowsOption, n === currentRows && styles.rowsOptionSelected)"
      :aria-pressed="n === currentRows"
      :aria-label="`${n} rows`"
      @click="setRows(n)"
    >
      {{ n === currentRows ? `${n} rows` : n }}
    </button>
  </div>

  <nav v-else :class="rootClass" :aria-label="ariaLabel ?? 'Pagination'">
    <!-- ── Type 01 / 02 / 04 — flat icon nav (First / Previous) ── -->
    <template v-if="groupType === '01' || groupType === '02' || groupType === '04'">
      <button
        v-if="groupType === '01'"
        type="button"
        :class="clsx(styles.navBox, styles.edgeNav)"
        :disabled="!prevEnabled"
        aria-label="First page"
        @click="navClick(1, $event)"
      >
        <svg width="20" height="20" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
          <path :d="NAV_ARROW.first" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        :class="styles.navBox"
        :disabled="!prevEnabled"
        aria-label="Previous page"
        @click="navClick(current - 1, $event)"
      >
        <svg width="20" height="20" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
          <path :d="NAV_ARROW.prev" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </template>

    <!-- ── Type 03 — text Previous ── -->
    <button
      v-if="groupType === '03'"
      type="button"
      :class="styles.textNav"
      :disabled="!prevEnabled"
      @click="navClick(current - 1, $event)"
    >
      Previous
    </button>

    <!-- ── Type 05 — skeuomorphic Previous ── -->
    <button
      v-if="groupType === '05'"
      type="button"
      :class="clsx(styles.skeuoNav, !prevEnabled && styles.skeuoNavDisabled)"
      :disabled="!prevEnabled"
      aria-label="Previous page"
      @click="navClick(current - 1, $event)"
    >
      <IconBase :icon="iconChevronLeft" :size="20" aria-hidden="true" />
    </button>

    <!-- ── Type 01 / 03 / 04 — collapsing page cells ── -->
    <template v-if="groupType === '01' || groupType === '03' || groupType === '04'">
      <template v-for="(it, i) in compactRange" :key="typeof it === 'number' ? `n${it}` : `${it}-${i}`">
        <PaginationItem
          v-if="typeof it === 'number'"
          type="number"
          appearance="fillBlack"
          :active="it === current"
          :label="String(it)"
          :aria-label="`Page ${it}`"
          :class="styles.cell"
          @click="go(it)"
        />
        <span v-else :class="styles.cellEllipsis" aria-hidden="true">…</span>
      </template>
    </template>

    <!-- ── Type 02 — current page "of" total ── -->
    <template v-if="groupType === '02'">
      <PaginationItem
        type="number"
        appearance="fillBlack"
        :active="true"
        :label="String(current)"
        :aria-label="`Page ${current}`"
        :class="styles.cell"
      />
      <span :class="styles.staticLabel">of</span>
      <!-- Total-pages cell — a shortcut to the last page (never flagged current). -->
      <PaginationItem
        type="number"
        appearance="fillBlack"
        :label="String(total)"
        :aria-label="`Last page, ${total}`"
        :class="styles.cell"
        @click="go(total)"
      />
    </template>

    <!-- ── Type 05 — pill container of cells ── -->
    <div v-if="groupType === '05'" :class="styles.pillContainer">
      <template v-for="(it, i) in wideRange" :key="typeof it === 'number' ? `n${it}` : `${it}-${i}`">
        <PaginationItem
          v-if="typeof it === 'number'"
          type="number"
          appearance="outline"
          :pill="true"
          :active="it === current"
          :label="String(it)"
          :aria-label="`Page ${it}`"
          :class="styles.cell"
          @click="go(it)"
        />
        <span v-else :class="styles.cellEllipsis" aria-hidden="true">…</span>
      </template>
    </div>

    <!-- ── Type 01 / 02 / 04 — flat icon nav (Next / Last) ── -->
    <template v-if="groupType === '01' || groupType === '02' || groupType === '04'">
      <button
        type="button"
        :class="styles.navBox"
        :disabled="!nextEnabled"
        aria-label="Next page"
        @click="navClick(current + 1, $event)"
      >
        <svg width="20" height="20" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
          <path :d="NAV_ARROW.next" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
      <button
        v-if="groupType === '01'"
        type="button"
        :class="clsx(styles.navBox, styles.edgeNav)"
        :disabled="!nextEnabled"
        aria-label="Last page"
        @click="navClick(total, $event)"
      >
        <svg width="20" height="20" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
          <path :d="NAV_ARROW.last" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </button>
    </template>

    <!-- ── Type 03 — text Next ── -->
    <button
      v-if="groupType === '03'"
      type="button"
      :class="styles.textNav"
      :disabled="!nextEnabled"
      @click="navClick(current + 1, $event)"
    >
      Next
    </button>

    <!-- ── Type 05 — skeuomorphic Next ── -->
    <button
      v-if="groupType === '05'"
      type="button"
      :class="clsx(styles.skeuoNav, !nextEnabled && styles.skeuoNavDisabled)"
      :disabled="!nextEnabled"
      aria-label="Next page"
      @click="navClick(current + 1, $event)"
    >
      <IconBase :icon="iconChevronRight" :size="20" aria-hidden="true" />
    </button>

    <!-- ── Types 02–04 — "Page n of N" + right-hand field ── -->
    <template v-if="groupType === '02' || groupType === '03' || groupType === '04'">
      <span :class="styles.staticLabel">{{ pageOf }}</span>
      <div :class="styles.rightContent">
        <template v-if="groupType === '04'">
          <label :for="inputId" :class="clsx(styles.staticLabel, styles.staticLabelActive)">Go to</label>
          <!-- "Go to" dropdown field (Figma: list icon, "E.g. 12", chevron) —
               type a page number + Enter, or open the page list and pick one. -->
          <span :class="styles.goToField">
            <svg :class="styles.jumpIcon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M11.3333 1.33333H4.66667C2.82572 1.33333 1.33333 2.82572 1.33333 4.66667V11.3333C1.33333 13.1743 2.82572 14.6667 4.66667 14.6667H11.3333C13.1743 14.6667 14.6667 13.1743 14.6667 11.3333V4.66667C14.6667 2.82572 13.1743 1.33333 11.3333 1.33333Z" stroke="currentColor" />
      <path d="M4 4.66667H4.66667M4 8H4.66667M6.66667 4.66667H12M6.66667 8H12M4 11.3333H4.66667M6.66667 11.3333H12" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" />
    </svg>
            <input
              :id="inputId"
              ref="goToInput"
              :class="styles.goToInput"
              inputmode="numeric"
              pattern="[0-9]*"
              :size="4"
              placeholder="E.g. 12"
              :list="`${inputId}-pages`"
              autocomplete="off"
              :value="typed"
              @input="onTyped"
              @keydown.enter="onTypedEnter"
            />
            <datalist :id="`${inputId}-pages`">
              <option v-for="n in pages" :key="n" :value="n" />
            </datalist>
            <span :class="styles.goToChevron" aria-hidden="true" @mousedown="openPageList">
              <svg :class="styles.jumpChevron" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path d="M5.25 7.5L8.46968 10.7197C8.76255 11.0126 9.23745 11.0126 9.53032 10.7197L12.75 7.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
            </span>
          </span>
        </template>
        <template v-else>
          <label :for="jumpId" :class="clsx(styles.staticLabel, styles.staticLabelActive)">Page</label>
          <!-- Page-jump menu — a native <select> under the Figma field chrome. -->
          <span :class="styles.jump">
            <svg :class="styles.jumpIcon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M11.3333 1.33333H4.66667C2.82572 1.33333 1.33333 2.82572 1.33333 4.66667V11.3333C1.33333 13.1743 2.82572 14.6667 4.66667 14.6667H11.3333C13.1743 14.6667 14.6667 13.1743 14.6667 11.3333V4.66667C14.6667 2.82572 13.1743 1.33333 11.3333 1.33333Z" stroke="currentColor" />
      <path d="M4 4.66667H4.66667M4 8H4.66667M6.66667 4.66667H12M6.66667 8H12M4 11.3333H4.66667M6.66667 11.3333H12" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" />
    </svg>
            <span :class="styles.jumpVal" aria-hidden="true">{{ current }}</span>
            <svg :class="styles.jumpChevron" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path d="M5.25 7.5L8.46968 10.7197C8.76255 11.0126 9.23745 11.0126 9.53032 10.7197L12.75 7.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
            <select
              :id="jumpId"
              :class="styles.jumpSelect"
              :value="current"
              @change="go(Number(($event.target as HTMLSelectElement).value))"
            >
              <option v-for="n in pages" :key="n" :value="n">{{ n }}</option>
            </select>
          </span>
          <span :class="clsx(styles.staticLabel, styles.staticLabelActive)">of {{ total }}</span>
        </template>
      </div>
    </template>

    <!-- ── Type 05 — "Go to page:" jump (stages a page) + Go (commits) ── -->
    <div v-if="groupType === '05'" :class="styles.rightContent">
      <label :for="jumpId" :class="clsx(styles.staticLabel, styles.staticLabelActive)">Go to page:</label>
      <span :class="clsx(styles.jump, styles.jumpPill)">
        <svg :class="styles.jumpIcon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path d="M11.3333 1.33333H4.66667C2.82572 1.33333 1.33333 2.82572 1.33333 4.66667V11.3333C1.33333 13.1743 2.82572 14.6667 4.66667 14.6667H11.3333C13.1743 14.6667 14.6667 13.1743 14.6667 11.3333V4.66667C14.6667 2.82572 13.1743 1.33333 11.3333 1.33333Z" stroke="currentColor" />
      <path d="M4 4.66667H4.66667M4 8H4.66667M6.66667 4.66667H12M6.66667 8H12M4 11.3333H4.66667M6.66667 11.3333H12" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" />
    </svg>
        <span :class="styles.jumpVal" aria-hidden="true">{{ pending }}</span>
        <svg :class="styles.jumpChevron" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
      <path d="M5.25 7.5L8.46968 10.7197C8.76255 11.0126 9.23745 11.0126 9.53032 10.7197L12.75 7.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
        <select
          :id="jumpId"
          :class="styles.jumpSelect"
          :value="pending"
          @change="pending = Number(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="n in pages" :key="n" :value="n">{{ n }}</option>
        </select>
      </span>
      <button
        type="button"
        :class="clsx(styles.goBtn, pending === current && styles.goBtnDisabled)"
        :disabled="pending === current"
        @click="onGo($event)"
      >
        Go
      </button>
    </div>

  </nav>
</template>
