<script setup lang="ts">
import Divider from '../../../Divider/Divider.vue';
import { computed, ref } from 'vue';
import type { IconSource } from '@orvain/icons';
import { iconArchive, iconCheck, iconClose, iconDownload, iconUndo } from '@orvain/icons';
import {
  emptySelection,
  enCommon,
  enDataCheckboxes,
  formatMoney,
  pruneSelection,
  reducedMotion,
  ROLL_TEXT_MARK,
  rowsIn,
  rowsOut,
  selectionMark,
  sumRows,
  toggleAllRows,
  toggleRow,
  toggleRowGroup,
  type RowSelection,
  type TransactionRow,
} from '@orvain/utils';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import RollText from '../../../RollText/RollText.vue';
import KeyValueList from '../../../KeyValueList/KeyValueList.vue';
import KeyValueItem from '../../../KeyValueList/KeyValueItem.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import Badge from '../../../Badge/Badge.vue';
import Checkbox from '../../../Checkbox/Checkbox.vue';
import IconSquare from './IconSquare.vue';
import Panel from './Panel.vue';
import EmptyState from '../../state/EmptyState/EmptyState.vue';
import { checkboxHandlers, checkedAttrs, markAttrs, styles } from './styles';
import { useAnnounce, useTimers } from './useCheckboxes';
import { LiveRegion } from '../../../LiveRegion';
import IslandToast from '../../alerts/ToastParts/IslandToast.vue';
const UNDO_MS = 5000;

export type SelectableTableLook = 'refined' | 'bar' | 'total';
export interface SelectableTableGroup {
  key: string;
  /** "This week" */
  label: string;
  /** "Mar 9–15" */
  range: string;
}

/** The three selectable tables: one selection model (set, range anchor, visible rows), three looks. */
const props = withDefaults(
  defineProps<{
    look: SelectableTableLook;
    title: string;
    description?: string | undefined;
    rows: TransactionRow<IconSource>[];
    /** `total` look: the week groups the rows' `group` names. */
    groups?: SelectableTableGroup[];
    locale?: string;
  }>(),
  { description: undefined, groups: () => [], locale: 'en-US' },
);
const emit = defineEmits<{
  export: [rows: TransactionRow<IconSource>[]];
  archive: [rows: TransactionRow<IconSource>[]];
  reconcile: [rows: TransactionRow<IconSource>[]];
}>();

const t = useMessages(enCommon, enDataCheckboxes);
const refined = computed(() => props.look === 'refined');
const bar = computed(() => props.look === 'bar');
const total = computed(() => props.look === 'total');
const rows = ref([...props.rows]);
const sel = ref<RowSelection>(emptySelection());
const filter = ref('all');
const gone = ref<string[]>([]);
const undo = ref<TransactionRow<IconSource>[] | null>(null);
const exported = ref(false);
const done = ref<string[]>([]);
const { text: liveText, say } = useAnnounce();
const { later } = useTimers();
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, reducedMotion() ? 0 : ms));

const inFilter = (r: TransactionRow<IconSource>, f: string) => f === 'all' || (f === 'in' ? r.amount > 0 : r.amount < 0);
const visible = computed(() => rows.value.filter((r) => inFilter(r, filter.value)));
const keys = computed(() => visible.value.map((r) => r.key));
const picked = computed(() => rows.value.filter((r) => sel.value.keys.includes(r.key)));
const n = computed(() => picked.value.length);
const money = (a: number, signed = false) => formatMoney(a, signed, props.locale);
const allMark = computed(() => selectionMark(sel.value, keys.value));
const sum = computed(() => sumRows(picked.value));
const dateOf = (d: string) => d.replace(/, \d{4}$/, '');

function pick(key: string, shift: boolean) {
  sel.value = toggleRow(sel.value, keys.value, key, shift);
}
function doExport() {
  if (!n.value) return;
  exported.value = true;
  emit('export', picked.value);
  say(t('data.checkboxes.exportedCount', { count: n.value }));
  later(() => (exported.value = false), bar.value ? 1600 : 1800);
}
async function doArchive() {
  if (!n.value) return;
  const ks = [...sel.value.keys];
  const out = rows.value.filter((r) => ks.includes(r.key));
  gone.value = ks;
  await wait(240);
  rows.value = rows.value.filter((r) => !ks.includes(r.key));
  sel.value = emptySelection();
  gone.value = [];
  undo.value = out;
  emit('archive', out);
  say(t('data.checkboxes.archivedCount', { count: out.length }));
  if (bar.value) later(() => (undo.value = null), UNDO_MS);
}
function restore() {
  if (!undo.value) return;
  const order = props.rows.map((r) => r.key);
  rows.value = [...rows.value, ...undo.value].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));
  sel.value = { keys: undo.value.map((r) => r.key), anchor: null };
  undo.value = null;
  say(t('data.checkboxes.restored'));
}
function reconcile() {
  if (!n.value) return;
  done.value = [...new Set([...done.value, ...sel.value.keys])];
  emit('reconcile', picked.value);
  const count = n.value;
  sel.value = emptySelection();
  say(t('data.checkboxes.reconciledCount', { count }));
}
function clear() {
  sel.value = emptySelection();
  say(t('data.checkboxes.selectionCleared'));
}
function setFilter(v: string) {
  filter.value = v;
  sel.value = pruneSelection(sel.value, rows.value.filter((r) => inFilter(r, v)).map((r) => r.key));
}
function onKey(e: KeyboardEvent) {
  if (bar.value && e.key === 'Escape' && n.value) {
    e.preventDefault();
    clear();
  }
}
const groupRows = (g: SelectableTableGroup) => rows.value.filter((r) => r.group === g.key);
</script>

<template>
  <Panel :width="683" @keydown="onKey">
    <LiveRegion role="status" :message="liveText" />
    <div :class="styles.tblHd">
      <div :class="styles.tblHdTx">
        <h4>{{ title }}</h4>
        <p v-if="refined"><RollText look="digits" :sentence="t('data.checkboxes.selectedOf', { count: ROLL_TEXT_MARK, total: rows.length })" :value="n" :class="styles.roll" /></p>
        <p v-else-if="description">{{ description }}</p>
      </div>
      <div v-if="refined" :class="styles.tblAct">
        <FlatButton variant="primary" intent="ink" size="sm" pill :right-icon="false" :done="exported" :done-label="`${t('data.checkboxes.exported')} ${n}`" :disabled="!n" @click="doExport">
          <template #swapLeftIcon><IconBase :icon="iconDownload" :size="14" /></template>
          {{ t('data.checkboxes.export') }}
        </FlatButton>
        <FlatButton variant="secondary" intent="neutral" size="sm" pill :right-icon="false" :disabled="!n" @click="doArchive">
          <template #swapLeftIcon><IconBase :icon="iconArchive" :size="14" /></template>
          {{ t('data.checkboxes.archive') }}
        </FlatButton>
      </div>
      <SegmentedControl
        v-if="bar"
        size="2xs"
        pill
        fit="content"
        :full-width="false"
        :aria-label="t('data.checkboxes.filterLabel')"
        :model-value="filter"
        :items="[
          { value: 'all', label: t('data.checkboxes.filterAll') },
          { value: 'in', label: t('data.checkboxes.filterIn') },
          { value: 'out', label: t('data.checkboxes.filterOut') },
        ]"
        @update:model-value="(v: string) => setFilter(v)"
      />
    </div>
    <Divider :class="styles.hr" />
    <div :class="styles.tb">
      <div :class="[styles.tr, styles.trTh, total && styles.trGrouped]">
        <span :class="styles.c">
          <span
            :class="styles.cbrow"
            v-bind="checkedAttrs(allMark)"
            :title="t('data.checkboxes.rangeHint')"
            :aria-description="t('data.checkboxes.rangeHint')"
            :aria-label="total ? t('data.checkboxes.selectEvery') : bar ? t('data.checkboxes.selectAllShown') : t('data.checkboxes.selectAllRows')"
            v-on="checkboxHandlers(() => (sel = toggleAllRows(sel, keys)))"
          >
            <Checkbox decorative :size="18" brand v-bind="markAttrs(allMark)" :class="styles.mark" />
            <span>{{ t('data.checkboxes.colTransaction') }}</span>
          </span>
        </span>
        <span v-if="!total" :class="[styles.c, styles.hdate]">{{ t('data.checkboxes.colDate') }}</span>
        <span :class="[styles.c, styles.cR, styles.hamt]">{{ t('data.checkboxes.colAmount') }}</span>
      </div>

      <template v-if="total">
        <template v-for="g in groups" :key="g.key">
          <div :class="styles.grp">
            <span
              :class="styles.cbrow"
              v-bind="checkedAttrs(selectionMark(sel, groupRows(g).map((r) => r.key)))"
              :aria-label="t('data.checkboxes.selectGroup', { name: g.label.toLowerCase(), range: g.range })"
              v-on="checkboxHandlers(() => (sel = toggleRowGroup(sel, groupRows(g).map((r) => r.key))))"
            >
              <Checkbox decorative :size="18" brand v-bind="markAttrs(selectionMark(sel, groupRows(g).map((r) => r.key)))" :class="styles.mark" />
              <span :class="styles.ovl">{{ g.label }} · {{ g.range }}</span>
            </span>
            <span :class="styles.grpSum">{{ money(sumRows(groupRows(g)), true) }}</span>
          </div>
          <div
            v-for="r in groupRows(g)"
            :key="r.key"
            :class="[styles.tr, styles.trBody, styles.trGrouped, sel.keys.includes(r.key) && styles.trSel, gone.includes(r.key) && styles.trGone]"
            v-bind="checkedAttrs(sel.keys.includes(r.key))"
            :aria-label="`${r.name}, ${money(r.amount, true)}, ${r.category ? `${r.category}, ` : ''}${r.date}`"
            v-on="checkboxHandlers((e) => pick(r.key, e.shiftKey))"
          >
            <span :class="styles.c">
              <span :class="styles.cbrow">
                <Checkbox decorative :size="18" brand v-bind="markAttrs(sel.keys.includes(r.key))" :class="styles.mark" />
                <IconSquare :icon="r.icon" :tone="r.tone" size="sm" />
                <span :class="styles.who">
                  <span :class="styles.nm">{{ r.name }}</span>
                  <span :class="styles.whoSm">
                    {{ r.category }} · {{ dateOf(r.date) }}
                    <Badge v-if="done.includes(r.key)" appearance="soft" intent="success" size="2xs" pill :class="styles.dtPop" :label="t('data.checkboxes.reconciled')" />
                  </span>
                </span>
              </span>
            </span>
            <span :class="[styles.c, styles.cR, styles.num, styles.amt, r.amount > 0 && styles.pos]">{{ money(r.amount, true) }}</span>
          </div>
        </template>
      </template>
      <template v-else-if="visible.length">
        <div
          v-for="r in visible"
          :key="r.key"
          :class="[styles.tr, styles.trBody, sel.keys.includes(r.key) && styles.trSel, gone.includes(r.key) && styles.trGone]"
          v-bind="checkedAttrs(sel.keys.includes(r.key))"
          :aria-label="`${r.name}, ${money(r.amount, bar)}, ${r.date}`"
          v-on="checkboxHandlers((e) => pick(r.key, e.shiftKey))"
        >
          <span :class="styles.c">
            <span :class="styles.cbrow">
              <Checkbox decorative :size="18" brand v-bind="markAttrs(sel.keys.includes(r.key))" :class="styles.mark" />
              <span :class="styles.nm">{{ r.name }}</span>
            </span>
          </span>
          <span :class="[styles.c, styles.cMut, styles.dateC]">{{ r.date }}</span>
          <span :class="[styles.c, styles.cR, styles.num, styles.amt, bar && r.amount > 0 && styles.pos]">{{ money(r.amount, bar) }}</span>
        </div>
      </template>
      <EmptyState v-else compact illustration="search-filled-floor" :title="bar && rows.length ? t('data.checkboxes.nothingHere') : t('data.checkboxes.everythingArchived')" />
    </div>

    <footer v-if="refined && undo" :class="styles.ft">
      <span :class="styles.ftEnd">
        <span v-if="undo" :class="styles.undo">
          {{ t('data.checkboxes.archivedCount', { count: undo.length }) }}
          <FlatButton variant="secondary" intent="neutral" size="xs" pill :right-icon="false" @click="restore">
            <template #swapLeftIcon><IconBase :icon="iconUndo" :size="14" /></template>
            {{ t('data.checkboxes.undo') }}
          </FlatButton>
        </span>
      </span>
    </footer>

    <div v-if="total" :class="styles.tot">
      <KeyValueList :class="styles.totLab" size="xl">
        <KeyValueItem :label="t('data.checkboxes.selectedTotal')">
          <span :class="[sum > 0 && styles.pos]"><RollText look="digits" :value="money(sum, true)" :class="styles.roll" /></span>
        </KeyValueItem>
      </KeyValueList>
      <div :class="styles.totSplit">
        <span>{{ t('data.checkboxes.totalIn') }} <b>{{ money(sumRows(rowsIn(picked))) }}</b></span>
        <span>{{ t('data.checkboxes.totalOut') }} <b>{{ money(sumRows(rowsOut(picked))) }}</b></span>
      </div>
      <div :class="styles.totEnd">
        <FlatButton variant="primary" intent="ink" size="sm" pill :right-icon="false" :disabled="!n" @click="reconcile">
          <template #swapLeftIcon><IconBase :icon="iconCheck" :size="14" /></template>
          {{ t('data.checkboxes.markReconciled') }}
        </FlatButton>
      </div>
    </div>

    <template v-if="bar">
      <div :class="[styles.padSpace, (n > 0 || undo) && styles.padOn]" />
      <div :class="[styles.selbar, n > 0 && styles.selbarOn]" role="toolbar" :aria-label="t('data.checkboxes.selectedRows')" :inert="n === 0 ? true : undefined">
        <IconButton :icon="iconClose" :size="28" look="tertiary" surface="ink" shape="round" :aria-label="t('data.checkboxes.clearSelection')" @click="clear" />
        <span :class="styles.selCnt"><RollText look="digits" :sentence="t('data.checkboxes.selectedCount', { count: ROLL_TEXT_MARK })" :value="n" :class="styles.roll" /></span>
        <span :class="styles.selSep" aria-hidden="true" />
        <FlatButton variant="primary" intent="inverseOnDark" size="xs" pill :right-icon="false" :done="exported" :done-label="t('data.checkboxes.exported')" :class="styles.selBtn" @click="doExport">
          <template #swapLeftIcon><IconBase :icon="iconDownload" :size="14" /></template>
          <span :class="styles.selLbl">{{ t('data.checkboxes.export') }}</span>
        </FlatButton>
        <FlatButton variant="tertiary" intent="inverseOnDark" size="xs" pill :right-icon="false" :class="styles.selBtn" @click="doArchive">
          <template #swapLeftIcon><IconBase :icon="iconArchive" :size="14" /></template>
          <span :class="styles.selLbl">{{ t('data.checkboxes.archive') }}</span>
        </FlatButton>
      </div>
      <div v-if="undo && !n" :class="styles.toastSlot" role="status">
        <IslandToast :duration="UNDO_MS" :dismiss-label="t('common.dismiss')" @action="restore" @dismiss="undo = null">
          <template #title>{{ t('data.checkboxes.archivedCount', { count: undo.length }) }}</template>
          <template #action>{{ t('data.checkboxes.undo') }}</template>
          <template #actionIcon><IconBase :icon="iconUndo" :size="14" /></template>
        </IslandToast>
      </div>
    </template>
  </Panel>
</template>
