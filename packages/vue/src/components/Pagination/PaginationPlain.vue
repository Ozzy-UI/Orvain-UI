<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import {
  checkPageInput,
  digitsOnly,
  enCommon,
  enNavigationPager,
  enNavigationPagerMore,
  enNavigationPagination,
  fieldDigits,
  formatPageCount,
  loadStep,
  observePagerNarrow,
  pagerKeyTarget,
  pagerWindow5,
  pagerWindow7,
  type PagerSlot,
} from '@orvain/utils';
import {
  iconArrowLeftDouble,
  iconArrowRight,
  iconArrowRightDouble,
  iconArrowUp,
  iconCheck,
  iconChevronLeft,
  iconChevronRight,
} from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import BareInput from '../BareInput/BareInput.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import RollText from '../RollText/RollText.vue';
import ProgressBar from '../ProgressBar/ProgressBar.vue';
import NarrowDash from '../NarrowDash/NarrowDash.vue';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import { useAriaLabel } from '../../internal/useAriaLabel';
import styles from '@orvain/styles/components/Pagination/Pagination.module.css';
import type {
  PaginationEndKind,
  PaginationNavContent,
  PaginationNavStyle,
  PaginationSize,
} from './Pagination.vue';
const GO_DONE_MS = 900;

/** `variant="plain"`: the trackless pager of the pagination blocks. Internal; reached through `Pagination`. */
const props = withDefaults(
  defineProps<{
    page?: number;
    defaultPage?: number;
    pageCount: number;
    size?: PaginationSize;
    navContent?: PaginationNavContent;
    edgeButtons?: boolean;
    ofTotal?: boolean;
    ofLabel?: string;
    hidePrevious?: boolean;
    hideNext?: boolean;
    hideOnSinglePage?: boolean;
    previousLabel?: string;
    nextLabel?: string;
    getItemAriaLabel?: (kind: 'page' | 'previous' | 'next' | 'first' | 'last', page: number, selected: boolean) => string;
    track?: boolean | 'pill';
    navStyle?: PaginationNavStyle;
    navPlacement?: 'inline' | 'split';
    focusableEnds?: boolean;
    glide?: boolean;
    rollDigits?: boolean;
    previewPage?: number;
    editable?: boolean;
    fieldDescribedBy?: string;
    goToPage?: boolean;
    goToDescribedBy?: string;
    hidePages?: boolean;
    range?: { from: number; to: number; total: number };
    listClassName?: string;
    loadMore?: boolean;
    itemCount?: number;
    pageSize?: number;
    loading?: boolean;
    backToTop?: boolean;
  }>(),
  {
    page: undefined,
    defaultPage: 1,
    size: undefined,
    navContent: 'both',
    ofLabel: undefined,
    previousLabel: undefined,
    nextLabel: undefined,
    getItemAriaLabel: undefined,
    track: false,
    navStyle: 'ghost',
    navPlacement: 'inline',
    previewPage: undefined,
    fieldDescribedBy: undefined,
    goToDescribedBy: undefined,
    range: undefined,
    listClassName: undefined,
    itemCount: 0,
    pageSize: 1,
  },
);
const emit = defineEmits<{
  (e: 'update:page', page: number): void;
  (e: 'pageChange', page: number): void;
  (e: 'disabledEndPress', kind: PaginationEndKind): void;
  (e: 'fieldDraftChange', draft: string | null): void;
  (e: 'goToDraftChange', draft: string): void;
  (e: 'backToTop'): void;
}>();
const slots = defineSlots<{
  default?(): unknown;
  trailing?(): unknown;
  rowsPerPage?(): unknown;
  rangeLabel?(): unknown;
}>();

const t = useMessages(enCommon, enNavigationPagination, enNavigationPager, enNavigationPagerMore);
const { ariaLabel } = useAriaLabel(() => t('navigation.pagination.label'));
const previousText = computed(() => props.previousLabel ?? t('common.previous'));
const nextText = computed(() => props.nextLabel ?? t('common.next'));
const small = computed(() => props.size === 32 || props.size === 28);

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
const isFirst = computed(() => current.value <= 1);
const isLast = computed(() => current.value >= total.value);
function go(target: number) {
  const next = Math.min(Math.max(1, target), total.value);
  if (next !== current.value) setPage(next);
}

/* Seven slots, or five when the box the pager sits in is narrow (its own width, not the window). */
const navEl = ref<HTMLElement | null>(null);
const narrow = ref(false);
let stopNarrow: (() => void) | undefined;
watch(
  navEl,
  (el) => {
    stopNarrow?.();
    stopNarrow = undefined;
    const host = el?.parentElement;
    if (host) stopNarrow = observePagerNarrow(host, (v) => (narrow.value = v));
  },
  { flush: 'post' },
);
onBeforeUnmount(() => stopNarrow?.());

const ARROWS = {
  first: iconArrowLeftDouble,
  previous: iconChevronLeft,
  next: iconChevronRight,
  last: iconArrowRightDouble,
};
const DATA_K = { first: 'first', previous: 'prev', next: 'next', last: 'last' } as const;

function labelFor(kind: 'page' | PaginationEndKind, target: number, selected: boolean): string {
  if (props.getItemAriaLabel) return props.getItemAriaLabel(kind, target, selected);
  if (kind === 'page') return t('navigation.pagination.page', { page: formatPageCount(target) });
  return t(
    kind === 'first'
      ? 'navigation.pagination.firstPage'
      : kind === 'previous'
        ? 'navigation.pagination.previousPage'
        : kind === 'next'
          ? 'navigation.pagination.nextPage'
          : 'navigation.pagination.lastPage',
  );
}

type End = {
  kind: PaginationEndKind;
  disabled: boolean;
  target: number;
  content: PaginationNavContent;
  name: string;
  visible: string;
  cls: string;
  liCls: string | undefined;
};
function end(kind: PaginationEndKind): End {
  const disabled = kind === 'first' || kind === 'previous' ? isFirst.value : isLast.value;
  const target =
    kind === 'first'
      ? 1
      : kind === 'last'
        ? total.value
        : kind === 'previous'
          ? current.value - 1
          : current.value + 1;
  const edge = kind === 'first' || kind === 'last';
  const content: PaginationNavContent =
    edge || props.navContent === 'icon' ? 'icon' : props.navContent;
  const visible = kind === 'previous' ? previousText.value : nextText.value;
  // a labelled end is named by its words when they are not the default "Previous" / "Next"
  const name =
    content === 'icon' ||
    props.getItemAriaLabel ||
    visible === (kind === 'previous' ? t('common.previous') : t('common.next'))
      ? labelFor(kind, target, false)
      : visible;
  return {
    kind,
    disabled,
    target,
    content,
    name,
    visible,
    cls: clsx(
      styles.plainItem,
      styles.plainEnd,
      content !== 'icon' && styles.plainWord,
      content !== 'icon' && props.navStyle === 'soft' && styles.plainSoft,
      content !== 'icon' && props.navStyle === 'raised' && styles.plainRaised,
    ),
    liCls: kind === 'previous' ? styles.plainPrev : kind === 'next' ? styles.plainNext : undefined,
  };
}
const startEnds = computed(() => [
  ...(props.edgeButtons && !narrow.value ? [end('first')] : []),
  ...(props.hidePrevious ? [] : [end('previous')]),
]);
const finishEnds = computed(() => [
  ...(props.hideNext ? [] : [end('next')]),
  ...(props.edgeButtons && !narrow.value ? [end('last')] : []),
]);
function press(e: End) {
  if (e.disabled) {
    emit('disabledEndPress', e.kind);
    return;
  }
  go(e.target);
}

const slotsRow = computed<PagerSlot[]>(() =>
  narrow.value
    ? pagerWindow5(current.value, total.value)
    : pagerWindow7(current.value, total.value),
);

/* ── glide: the lens sits under the current page; a resize or the first draw places it without gliding ── */
const list = ref<HTMLUListElement | null>(null);
function place(snap: boolean) {
  const ul = list.value;
  const lens = ul?.querySelector<HTMLElement>('[data-lens]');
  const now = [...(ul?.querySelectorAll<HTMLElement>('[aria-current="page"]') ?? [])].find(
    (e) => e.offsetParent !== null,
  );
  if (!lens || !now) return;
  if (snap) lens.classList.add(styles.plainLensSnap!);
  lens.style.width = `${now.offsetWidth}px`;
  lens.style.transform = `translate(${now.offsetLeft}px, ${now.offsetTop - 4}px)`;
  if (snap)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => lens.classList.remove(styles.plainLensSnap!)),
    );
}
let ro: ResizeObserver | undefined;
onMounted(() => {
  if (!props.glide) return;
  place(true);
  if (list.value && typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => place(true));
    ro.observe(list.value);
  }
});
onBeforeUnmount(() => ro?.disconnect());
watch([current, narrow], async () => {
  if (!props.glide) return;
  await nextTick();
  place(false);
});

function onListKey(e: KeyboardEvent) {
  const target = pagerKeyTarget(e.key, current.value, total.value);
  if (target === undefined) return;
  if (!(e.target as HTMLElement).closest('[data-k^="p"]')) return;
  e.preventDefault();
  go(target);
  requestAnimationFrame(() => {
    const now = [...(list.value?.querySelectorAll<HTMLElement>('[aria-current="page"]') ?? [])];
    (now.find((el) => el.offsetParent !== null) ?? now[0])?.focus({ preventScroll: true });
  });
}

function replay(el: HTMLElement | null | undefined) {
  const cls = styles.plainShake;
  if (!el || !cls) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/* ── the editable of-N field ── */
const draft = ref<string | null>(null);
function setDraft(next: string | null) {
  draft.value = next;
  emit('fieldDraftChange', next);
}
const fieldBox = ref<HTMLLabelElement>();
const fieldInput = ref<{ input?: HTMLInputElement | null }>();
const fieldId = useId();
const fieldText = computed(() => draft.value ?? formatPageCount(current.value));
const fieldBad = computed(
  () => checkPageInput(draft.value ?? '', total.value, current.value).kind === 'range',
);
const ofText = computed(() =>
  props.ofLabel
    ? `${props.ofLabel} ${formatPageCount(total.value)}`
    : t('navigation.pager.of', { total: formatPageCount(total.value) }),
);
function selectSoon() {
  requestAnimationFrame(() => fieldInput.value?.input?.select());
}
function onFieldInput(e: Event) {
  const el = e.target as HTMLInputElement;
  const raw = el.value;
  const clean = digitsOnly(raw);
  if (raw.replace(/,/g, '') !== clean) replay(fieldBox.value);
  setDraft(clean);
  el.value = clean;
}
function onFieldKey(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault();
    const c = checkPageInput(draft.value ?? '', total.value, current.value);
    if (c.kind === 'range' || c.kind === 'empty') {
      replay(fieldBox.value);
      return;
    }
    go(c.page);
    setDraft(null);
    selectSoon();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    setDraft(null);
    selectSoon();
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    go(current.value + (e.key === 'ArrowUp' ? 1 : -1));
    setDraft(null);
    selectSoon();
  }
}

/* ── the go-to-page field ── */
const goValue = ref('');
function setGoValue(next: string) {
  goValue.value = next;
  emit('goToDraftChange', next);
}
const goDone = ref(false);
const goBox = ref<HTMLSpanElement>();
const goInputId = useId();
let goTimer = 0;
onBeforeUnmount(() => window.clearTimeout(goTimer));
const goCheck = computed(() => checkPageInput(goValue.value, total.value, current.value));
const goBad = computed(() => goCheck.value.kind === 'range');
function submitGo() {
  const c = goCheck.value;
  if (c.kind !== 'ok') {
    if (c.kind === 'range') replay(goBox.value);
    return;
  }
  go(c.page);
  setGoValue('');
  goDone.value = true;
  window.clearTimeout(goTimer);
  goTimer = window.setTimeout(() => (goDone.value = false), GO_DONE_MS);
}
function onGoInput(e: Event) {
  const el = e.target as HTMLInputElement;
  const clean = digitsOnly(el.value);
  setGoValue(clean);
  el.value = clean;
}
function onGoKey(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault();
    submitGo();
  } else if (e.key === 'Escape' && goValue.value) {
    e.preventDefault();
    setGoValue('');
  }
}
// the page the go-to-page field is about to open is outlined in the row
const peek = computed(
  () =>
    props.previewPage ??
    (props.goToPage && goCheck.value.kind === 'ok' ? goCheck.value.page : undefined),
);

/* ── load more: the button keeps its width while it works ── */
const loadBtn = ref<InstanceType<typeof FlatButton>>();
const lock = ref<number | undefined>();
watch(
  () => props.loading,
  (now) => {
    if (!now) lock.value = undefined;
  },
);
const shown = computed(() =>
  Math.min(current.value * Math.max(1, props.pageSize), props.itemCount),
);
const left = computed(() => loadStep(shown.value, props.itemCount, Math.max(1, props.pageSize)));
function loadNext() {
  if (props.loading || left.value === 0) return;
  lock.value = (loadBtn.value?.$el as HTMLElement | undefined)?.offsetWidth;
  setPage(current.value + 1);
  // no `loading` from the parent: nothing to wait for
  void nextTick(() => {
    if (!props.loading) lock.value = undefined;
  });
}

const hasRange = computed(() => !!props.range || !!slots.rangeLabel);
const withRows = computed(() => !!slots.rowsPerPage);
const side = computed(() => !withRows.value && hasRange.value);
const listCls = computed(() =>
  clsx(
    styles.plainList,
    props.track === 'pill' ? styles.plainPill : props.track && styles.plainTrack,
    props.glide && styles.plainGlide,
    props.hidePages && styles.plainNoWrap,
    props.listClassName,
  ),
);
const navCls = computed(() =>
  clsx(
    styles.plain,
    props.navPlacement === 'split' && styles.plainSplit,
    props.goToPage && styles.plainStack,
    withRows.value && styles.plainFooter,
    side.value && styles.plainSide,
  ),
);
</script>

<template>
  <nav
    v-if="loadMore && !(hideOnSinglePage && total <= 1)"
    ref="navEl"
    :aria-label="ariaLabel"
    :class="clsx(styles.plain, styles.plainLoadMore)"
  >
    <ProgressBar
      :class="styles.plainBar"
      :value="shown"
      :max="Math.max(1, itemCount)"
      intent="neutral"
      size="xs"
      aria-hidden="true"
    />
    <div :class="styles.plainBtns">
      <FlatButton
        ref="loadBtn"
        variant="primary"
        intent="neutral"
        size="xsm"
        pill
        :left-icon="false"
        :right-icon="false"
        :class="left === 0 ? styles.plainDead : undefined"
        :style="lock ? { width: `${lock}px` } : undefined"
        :loading="loading"
        :aria-disabled="left === 0 || undefined"
        :label="
          left > 0
            ? t('navigation.pagerMore.loadMore', { count: left })
            : t('navigation.pagerMore.allLoaded', { total: formatPageCount(itemCount) })
        "
        @click="loadNext"
      />
      <FlatButton
        v-if="left === 0 && backToTop"
        variant="soft"
        intent="neutral"
        size="xsm"
        pill
        :right-icon="false"
        :label="t('navigation.pagerMore.backToTop')"
        @click="emit('backToTop')"
      >
        <template #swapLeftIcon><IconBase :icon="iconArrowUp" /></template>
      </FlatButton>
    </div>
  </nav>
  <nav
    v-else-if="!(hideOnSinglePage && total <= 1)"
    ref="navEl"
    :aria-label="ariaLabel"
    :class="navCls"
    :data-narrow="narrow || undefined"
  >
    <slot v-if="withRows" name="rowsPerPage" />
    <div :class="withRows ? styles.plainSide : styles.plainContents">
      <p v-if="hasRange" :class="styles.plainRange" aria-live="polite">
        <slot name="rangeLabel"
          >{{ formatPageCount(range!.from) }}<NarrowDash />{{ formatPageCount(range!.to) }}
          {{ t('navigation.pager.of', { total: formatPageCount(range!.total) }) }}</slot
        >
      </p>
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- APG: arrows, Home and End on the page buttons bubble to the list -->
      <ul ref="list" :class="listCls" @keydown="onListKey">
        <li v-if="glide" :class="styles.plainLens" data-lens="" aria-hidden="true" />
        <li v-for="e in startEnds" :key="e.kind" :class="e.liCls">
          <button
            type="button"
            :class="e.cls"
            :data-k="DATA_K[e.kind]"
            :aria-label="e.name"
            :aria-disabled="focusableEnds && e.disabled ? 'true' : undefined"
            :disabled="!focusableEnds && e.disabled"
            @click="press(e)"
          >
            <IconBase
              v-if="e.content !== 'label'"
              :icon="ARROWS[e.kind]"
              :class="styles.plainIcon"
            />
            <template v-if="e.content !== 'icon'">{{ e.visible }}</template>
          </button>
        </li>
        <slot>
          <template v-if="!hidePages && ofTotal">
            <li>
              <label
                v-if="editable"
                ref="fieldBox"
                :for="fieldId"
                :class="clsx(styles.plainFld, styles.plainPf, fieldBad && styles.plainFldErr)"
                :style="{ '--d': fieldDigits(fieldText) }"
              >
                <BareInput
                  :id="fieldId"
                  ref="fieldInput"
                  :size="32"
                  text-align="center"
                  type="text"
                  inputmode="numeric"
                  autocomplete="off"
                  :aria-label="
                    t('navigation.pagerMore.fieldLabel', { total: formatPageCount(total) })
                  "
                  :aria-describedby="fieldDescribedBy"
                  :aria-invalid="fieldBad || undefined"
                  :model-value="fieldText"
                  @input="onFieldInput"
                  @keydown="onFieldKey"
                  @focus="($event.currentTarget as HTMLInputElement).select()"
                  @blur="setDraft(null)"
                />
              </label>
              <span v-else :class="clsx(styles.plainItem, styles.plainNow)" aria-current="page">
                <RollText v-if="rollDigits" :value="formatPageCount(current)" />
                <template v-else>{{ formatPageCount(current) }}</template>
              </span>
            </li>
            <li aria-hidden="true">
              <span :class="styles.plainOf">{{ ofText }}</span>
            </li>
          </template>
          <template v-else-if="!hidePages">
            <template v-for="(slot, i) in slotsRow" :key="i">
              <li v-if="slot === 'gap'" aria-hidden="true">
                <span :class="clsx(styles.plainGap, small && styles.plainGapSmall)"
                  ><i /><i /><i
                /></span>
              </li>
              <li v-else>
                <button
                  type="button"
                  :class="
                    clsx(
                      styles.plainItem,
                      small && styles.plainSmall,
                      peek === slot && styles.plainPeek,
                    )
                  "
                  :data-k="`p${slot}`"
                  :aria-label="labelFor('page', slot, slot === current)"
                  :aria-current="slot === current ? 'page' : undefined"
                  @click="go(slot)"
                >
                  <RollText v-if="rollDigits" :value="formatPageCount(slot)" />
                  <template v-else>{{ formatPageCount(slot) }}</template>
                </button>
              </li>
            </template>
          </template>
        </slot>
        <li v-if="navPlacement === 'split'" :class="styles.plainBrk" aria-hidden="true" />
        <li v-for="e in finishEnds" :key="e.kind" :class="e.liCls">
          <button
            type="button"
            :class="e.cls"
            :data-k="DATA_K[e.kind]"
            :aria-label="e.name"
            :aria-disabled="focusableEnds && e.disabled ? 'true' : undefined"
            :disabled="!focusableEnds && e.disabled"
            @click="press(e)"
          >
            <template v-if="e.content !== 'icon'">{{ e.visible }}</template>
            <IconBase
              v-if="e.content !== 'label'"
              :icon="ARROWS[e.kind]"
              :class="styles.plainIcon"
            />
          </button>
        </li>
        <slot name="trailing" />
      </ul>
    </div>
    <div v-if="goToPage" :class="styles.plainGoTo">
      <label :class="styles.plainLabel" :for="goInputId">{{
        t('navigation.pager.goToPage')
      }}</label>
      <span
        ref="goBox"
        :class="clsx(styles.plainFld, styles.plainJf, goBad && styles.plainFldErr)"
        :style="{ '--d': fieldDigits(goValue, formatPageCount(total).length) }"
      >
        <BareInput
          :id="goInputId"
          :size="36"
          text-align="end"
          :class="styles.plainJumpInput"
          type="text"
          inputmode="numeric"
          autocomplete="off"
          :placeholder="formatPageCount(current)"
          :aria-describedby="goToDescribedBy"
          :aria-invalid="goBad || undefined"
          :model-value="goValue"
          @input="onGoInput"
          @keydown="onGoKey"
        />
        <span :class="styles.plainOf">{{
          t('navigation.pager.of', { total: formatPageCount(total) })
        }}</span>
        <button
          type="button"
          :class="styles.plainGseg"
          :aria-disabled="goCheck.kind !== 'ok' || undefined"
          :aria-label="
            goCheck.kind === 'ok'
              ? t('navigation.pager.goThere', { page: goCheck.page })
              : t('navigation.pager.go')
          "
          @click="submitGo"
        >
          <IconBase :icon="goDone ? iconCheck : iconArrowRight" :class="styles.plainIcon" />
        </button>
      </span>
    </div>
  </nav>
</template>
