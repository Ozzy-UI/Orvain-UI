<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { iconShare, iconTrash } from '@orvain/icons';
import {
  tableDayNumber,
  tableFormatDate,
  tableNextSort,
  tablePrune,
  tableTabCounts,
  tableToggle,
  tableToggleAll,
  tableTri,
  tableVisible,
  type TableSelection,
  type TableSort,
  enDataTablesTb,
  prefersReducedMotion,
} from '@orvain/utils';
import { useCopyDone } from '../../../../internal/useCopyDone';
import { useMessages } from '../../../../internal/useMessages';
import IconButton from '../../../IconButton/IconButton.vue';
import ListToast from '../../lists/ListParts/ListToast.vue';
import TableBarButton from '../TableParts/TableBarButton.vue';
import TableCheck from '../TableParts/TableCheck.vue';
import TableEmpty from '../TableParts/TableEmpty.vue';
import TableHeaderRow, { type HeaderCol } from '../TableParts/TableHeaderRow.vue';
import TableMenu from '../TableParts/TableMenu.vue';
import TableSelectionBar from '../TableParts/TableSelectionBar.vue';
import TableSkeleton from '../TableParts/TableSkeleton.vue';
import TableToolbar from '../TableParts/TableToolbar.vue';
import { flipRows, rowTops } from '../TableParts/flipRows';
import Text from '../../../Text/Text.vue';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';
import styles from '@orvain/styles/components/blocks/tables/CompactRowsBlock/CompactRowsBlock.module.css';
import CompactBlank from './CompactBlank.vue';
import CompactTip from './CompactTip.vue';
import { useRovingGrid } from './useRovingGrid';
import type { CompactProject, CompactRowsBlockProps, CompactTab } from './types';
import { VisuallyHidden } from '../../../VisuallyHidden';
const REFRESHING_MS = 1100;

/**
 * Compact rows (refined): the same 48px table with every control working.
 * Tabs with counts in a sliding capsule, a pill search that filters as you
 * type, headers that sort (aria-sort and an arrow that flips), "—" for none
 * and "Not set" for a gap, quiet row actions with delayed tooltips (Delete
 * folds the row and the footer offers Undo; Share copies the link and the
 * icon turns into a check), Shift-click ranges and a sticky header. The grid
 * is one tab stop with a roving focus (APG grid). On a phone each row is a
 * card and a row of sort chips replaces the header.
 */
const props = withDefaults(defineProps<CompactRowsBlockProps>(), { defaultTab: 'all', loading: false });
const emit = defineEmits<{
  /** Retry was pressed in the could-not-load state. */
  retry: [];
  /** Rows were deleted (they can still be restored with Undo). */
  delete: [rows: CompactProject[]];
  /** Undo restored deleted rows. */
  restore: [rows: CompactProject[]];
  /** Share was pressed on a row. */
  share: [row: CompactProject];
}>();

const TABS: CompactTab[] = ['all', 'active', 'inactive'];
const TAB_LABEL = { all: 'data.tablesTb.crTabAll', active: 'data.tablesTb.crTabActive', inactive: 'data.tablesTb.crTabInactive' } as const;
const SORT_NAME = { name: 'data.tablesTb.crSortProject', due: 'data.tablesTb.crSortDeadline', owner: 'data.tablesTb.crSortOwner' } as const;
const SORT_ITEM = {
  'name-asc': 'data.tablesTb.crSortProjectAsc',
  'name-desc': 'data.tablesTb.crSortProjectDesc',
  'due-asc': 'data.tablesTb.crSortDeadlineAsc',
  'due-desc': 'data.tablesTb.crSortDeadlineDesc',
  'owner-asc': 'data.tablesTb.crSortOwnerAsc',
  'owner-desc': 'data.tablesTb.crSortOwnerDesc',
} as const;
type SortKey = keyof typeof SORT_NAME;
const t = useMessages(enDataTablesTb);
const sortName = (k: string) => t(SORT_NAME[k as SortKey]);
const plural = (n: number) => t(n === 1 ? 'data.tablesTb.crProjectOne' : 'data.tablesTb.crProjectMany', { count: n });
const dirWord = (dir: 'asc' | 'desc') => t(dir === 'asc' ? 'data.tablesTb.ascending' : 'data.tablesTb.descending');
const heading = computed(() => props.title ?? t('data.tablesTb.crProjects'));/** Blank values sort after every real one (none before not set). */
const dueKey = (r: CompactProject) => (r.due ? tableDayNumber(r.due) : r.due === null ? 9e9 : 9e9 + 1);
const ownerKey = (r: CompactProject) => (r.owner ? r.owner.toLowerCase() : r.owner === null ? 'zzzz1' : 'zzzz2');

const heads = computed<HeaderCol[]>(() => [
  { key: 'name', label: t('data.tablesTb.crColProject'), sort: true },
  { key: 'desc', label: t('data.tablesTb.crColDescription'), passive: true },
  { key: 'team', label: t('data.tablesTb.crColTeam'), passive: true },
  { key: 'due', label: t('data.tablesTb.crColDeadline'), sort: true },
  { key: 'owner', label: t('data.tablesTb.crColOwner'), sort: true },
  { key: 'act', label: '', act: true },
]);

const uid = useId();
const gridRef = ref<HTMLElement | null>(null);
const refreshing = ref(false);
const sortOpen = ref(false);
const sortAnchor = ref<HTMLElement | null>(null);
const all = ref<CompactProject[]>([...props.rows]);
const tab = ref<string>(props.defaultTab);
const query = ref('');
const sort = ref<TableSort | null>({ key: 'due', dir: 'asc' });
const sel = ref<TableSelection>({ keys: new Set(), anchor: null });
const say = ref('');
const gone = ref<{ list: CompactProject[]; at: number[]; label: string } | null>(null);
const leaving = ref<ReadonlySet<string>>(new Set());
const sharedId = ref<string | null>(null);
const shareCopy = useCopyDone();
const shared = computed(() => (shareCopy.done.value ? sharedId.value : null));
const scrolled = ref(false);
let refreshTimer: ReturnType<typeof setTimeout> | undefined;
let before: Map<string, number> | null = null;

const announce = (m: string) => {
  say.value = m;
};

const find = computed(() => ({
  query: query.value,
  tab: tab.value,
  sort: sort.value,
  text: (r: CompactProject) => `${r.name} ${r.description} ${r.owner ?? ''}`,
  tabOf: (r: CompactProject) => (r.active ? 'active' : 'inactive'),
  sorts: { name: (r: CompactProject) => r.name.toLowerCase(), due: dueKey, owner: ownerKey },
}));
const shown = computed(() => tableVisible(all.value, find.value));
const shownKeys = computed(() => shown.value.map((r) => r.id));
const counts = computed(() => tableTabCounts(all.value, TABS, (r) => (r.active ? 'active' : 'inactive')));
const tabItems = computed(() => TABS.map((k) => ({ value: k, label: `${t(TAB_LABEL[k])} ${counts.value[k] ?? 0}` })));
const selected = computed(() => all.value.filter((r) => sel.value.keys.has(r.id)));
const triAll = computed(() => (shownKeys.value.length ? tableTri(shownKeys.value, sel.value.keys) : false));
const sub = computed(() =>
  sel.value.keys.size
    ? t('data.tablesTb.crOfSelected', { count: sel.value.keys.size, total: all.value.length })
    : [plural(shown.value.length), query.value.trim() ? t('data.tablesTb.crMatching', { query: query.value.trim() }) : '']
        .filter(Boolean)
        .join(' ')
        .concat(sort.value ? ` · ${t('data.tablesTb.crSortedByLine', { name: sortName(sort.value.key) })}` : ''),
);
const loading = computed(() => props.loading || refreshing.value);
const refresh = () => {
  if (refreshing.value) return;
  refreshing.value = true;
  announce(t('data.tablesTb.crRefreshing'));
  refreshTimer = setTimeout(() => (refreshing.value = false), REFRESHING_MS);
};
const sortLabel = computed(() => (sort.value ? sortName(sort.value.key).replace(/^./, (c) => c.toUpperCase()) : t('data.tablesTb.crSortGroup')));
const sortItems = computed(() => (Object.keys(SORT_ITEM) as (keyof typeof SORT_ITEM)[]).map((k) => ({ key: k, label: t(SORT_ITEM[k]), checked: !!sort.value && k === `${sort.value.key}-${sort.value.dir}` })));
const pickSort = (k: string) => {
  const [key, dir] = k.split('-') as [string, 'asc' | 'desc'];
  if (gridRef.value) before = rowTops(gridRef.value);
  sort.value = { key, dir };
  announce(t('data.tablesTb.sortedBy', { name: sortName(key), dir: dirWord(dir) }));
};
const openSort = (el: HTMLElement) => {
  sortAnchor.value = el;
  sortOpen.value = true;
};
const barOn = computed(() => selected.value.length > 0);

watch(shownKeys, (ks) => {
  sel.value = tablePrune(sel.value, ks);
});

const toggle = (id: string, shift: boolean) => {
  sel.value = tableToggle(sel.value, shownKeys.value, id, shift);
};
const toggleAll = () => {
  sel.value = tableToggleAll(sel.value, shownKeys.value);
};
const grid = useRovingGrid({
  gridRef,
  onToggle: toggle,
  onToggleAll: toggleAll,
  onSelectAll: () => {
    sel.value = { keys: new Set(shownKeys.value), anchor: null };
    announce(t('data.tablesTb.crSelectedAnn', { label: plural(shownKeys.value.length) }));
  },
});
onMounted(grid.rove);

/* glide rows to their new place after a sort */
watch(shown, async () => {
  await nextTick();
  if (before && gridRef.value) flipRows(gridRef.value, before);
  before = null;
});

const headSort = (key: string) => {
  if (gridRef.value) before = rowTops(gridRef.value);
  const next = tableNextSort(sort.value, key);
  sort.value = next;
  announce(t('data.tablesTb.sortedBy', { name: sortName(key), dir: dirWord(next.dir) }));
};

onBeforeUnmount(() => {
  clearTimeout(refreshTimer);
});

const remove = (ids: string[]) => {
  const list = all.value.filter((r) => ids.includes(r.id));
  const at = list.map((r) => all.value.indexOf(r));
  leaving.value = new Set(ids);
  const reduced = prefersReducedMotion();
  setTimeout(() => {
    all.value = all.value.filter((r) => !ids.includes(r.id));
    leaving.value = new Set();
    sel.value = { keys: new Set([...sel.value.keys].filter((k) => !ids.includes(k))), anchor: null };
    const label = list.length === 1 ? `“${list[0]?.name}”` : plural(list.length);
    gone.value = { list, at, label };
    announce(t('data.tablesTb.crDeletedAnn', { label }));
    emit('delete', list);
  }, reduced ? 0 : 200);
};
const undo = () => {
  const g = gone.value;
  if (!g) return;
  const next = all.value.slice();
  g.list.forEach((r, i) => next.splice(Math.min(g.at[i] ?? next.length, next.length), 0, r));
  all.value = next;
  emit('restore', g.list);
  gone.value = null;
  announce(t('data.tablesTb.crRestoredLabel', { label: g.label }));
};
const share = (r: CompactProject) => {
  shareCopy.copy(`${window.location.href.split('#')[0]}#project-${r.id}`);
  emit('share', r);
  sharedId.value = r.id;
  announce(t('data.tablesTb.crLinkCopied'));
};
const stop = (id: string, col: number) => grid.cur.value = { row: id, col };
</script>

<template>
  <div :class="parts.root">
    <div :class="clsx(parts.card, styles.colsRefined)">
      <TableToolbar
        :title="heading"
        :title-id="`${uid}-t`"
        :tabs="tabItems"
        :tab="tab"
        :search-label="t('data.tablesTb.crSearchProjects')"
        :query="query"
        :sort-label="sortLabel"
        :sort-open="sortOpen"
        :loading="loading"
        :tri="triAll"
        :shown="shown.length"
        :select-all-label="t('data.tablesTb.crSelectAllShown')"
        @update:tab="(v: string) => (tab = v)"
        @update:query="(v: string) => (query = v)"
        @sort="openSort"
        @refresh="refresh"
        @toggle-all="toggleAll"
      >
        <template #line>{{ sub }}</template>
      </TableToolbar>
      <div :class="parts.tbl">
        <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -- APG grid: the roving stops inside take focus; keys bubble here -->
        <div
          ref="gridRef"
          :class="clsx(parts.gx, scrolled && parts.gxScrolled)"
          role="grid"
          aria-multiselectable="true"
          :aria-busy="loading"
          :aria-labelledby="`${uid}-t`"
          :aria-rowcount="shown.length + 1"
          @keydown="grid.onKeyDown"
          @scroll="scrolled = ($event.currentTarget as HTMLElement).scrollTop > 2"
        >
          <TableHeaderRow :select-all-label="t('data.tablesTb.crSelectAllShown')" :cols="heads" :sort="sort" :tri="triAll" @sort="headSort" @toggle-all="toggleAll" />
          <TableEmpty v-if="props.error" tone="error" @retry="emit('retry')" />
          <TableSkeleton v-else-if="loading" :cells="6" :passive-at="[1, 2]" />
          <TableEmpty
            v-else-if="shown.length === 0"
            :query="query"
            :tab="tab"
            :has-rows="all.length > 0"
            :title="query ? t('data.tablesTb.crNoMatch', { query }) : undefined"
            :hint="query ? t('data.tablesTb.crTrySearch') : undefined"
            @clear-query="query = ''"
            @show-all="tab = 'all'"
          />
          <template v-else>
            <div
              v-for="r in shown"
              :id="`project-${r.id}`"
              :key="r.id"
              :class="clsx(parts.gr, parts.grBody, styles.row, grid.cur.value.row === r.id && parts.grCur, leaving.has(r.id) && parts.grGone)"
              role="row"
              :data-row="r.id"
              :aria-selected="sel.keys.has(r.id)"
            >
              <div :class="clsx(parts.c, parts.cCb)" role="gridcell">
                <TableCheck :checked="sel.keys.has(r.id)" :label="t('data.tablesTb.crSelectRow', { name: r.name })" @toggle="(shift: boolean) => toggle(r.id, shift)" />
              </div>
              <div :class="clsx(parts.c, parts.cStop, styles.cName)" role="rowheader" data-stop="" tabindex="-1" @focus="stop(r.id, 1)">
                <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate full-text-on-hover :class="styles.leadName">{{ r.name }}</Text>
              </div>
              <div :class="clsx(parts.c, parts.passive, parts.cStop, styles.mut)" role="gridcell" data-stop="" tabindex="-1" @focus="stop(r.id, 2)">
                <Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate full-text-on-hover>{{ r.description }}</Text>
              </div>
              <div :class="clsx(parts.c, parts.passive, parts.cStop, styles.mut, parts.num)" role="gridcell" data-stop="" tabindex="-1" @focus="stop(r.id, 3)">
                {{ t(r.team === 1 ? 'data.tablesTb.crPersonOne' : 'data.tablesTb.crPersonMany', { count: r.team }) }}
              </div>
              <div :class="clsx(parts.c, parts.cStop, parts.num, styles.cDue)" role="gridcell" data-stop="" tabindex="-1" @focus="stop(r.id, 4)">
                <CompactBlank :value="r.due" :what="t('data.tablesTb.crColDeadline')"><template #default="{ value }"><Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate full-text-on-hover>{{ tableFormatDate(value) }}</Text></template></CompactBlank>
              </div>
              <div :class="clsx(parts.c, parts.cStop, styles.cOwn)" role="gridcell" data-stop="" tabindex="-1" @focus="stop(r.id, 5)">
                <CompactBlank :value="r.owner" :what="t('data.tablesTb.crColOwner')" />
              </div>
              <div :class="clsx(parts.c, parts.act, styles.cActs)" role="gridcell">
                <span :class="clsx(parts.qa, styles.qaRest)">
                  <CompactTip :label="t('data.tablesTb.crDelete')">
                    <IconButton shape="round" :icon="iconTrash" data-stop="" tabindex="-1" :aria-label="t('data.tablesTb.crDeleteRow', { name: r.name })" @click="remove([r.id])" />
                  </CompactTip>
                  <CompactTip :label="shared === r.id ? t('data.tablesTb.crLinkCopied') : t('data.tablesTb.crCopyLink')">
                    <IconButton shape="round" :icon="iconShare" :done="shared === r.id" data-stop="" tabindex="-1" :aria-label="t('data.tablesTb.crCopyLinkTo', { name: r.name })" @click="share(r)" />
                  </CompactTip>
                </span>
              </div>
            </div>
          </template>
        </div>
      </div>
      <div :class="styles.foot">
        <span>{{ t('data.tablesTb.crShiftHint') }}</span>
      </div>
      <div :class="clsx(parts.slot, (barOn || gone) && parts.slotOn)" />
      <TableSelectionBar :count="selected.length" :label="t('data.tablesTb.crSelectedProjects')" @clear="sel = { keys: new Set(), anchor: null }">
        <TableBarButton :icon="iconTrash" :label="t('data.tablesTb.crDeleteCount', { count: selected.length })" @press="remove(selected.map((r) => r.id))" />
      </TableSelectionBar>
      <ListToast v-if="gone && !barOn" :message="t('data.tablesTb.crDeletedLabel', { label: gone.label })" undoable @undo="undo" @done="gone = null" />
      <VisuallyHidden live>{{ say }}</VisuallyHidden>
    </div>
    <TableMenu v-if="sortOpen" :anchor="sortAnchor" :label="t('data.tablesTb.crSortGroup')" align="start" :items="sortItems" @pick="pickSort" @close="sortOpen = false" />
  </div>
</template>
