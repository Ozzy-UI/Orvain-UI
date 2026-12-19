<script setup lang="ts">
import { computed } from 'vue';
import type { IllustrationName } from '@orvain/assets';
import { enDataTables } from '@orvain/utils';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import EmptyState from '../../state/EmptyState/EmptyState.vue';
import { useMessages } from '../../../../internal/useMessages';

export interface TableEmptyProps {
  /** Replaces the headline of the current state. */
  title?: string;
  /** Replaces the line under the headline. */
  hint?: string;
  /** `error` is the "could not load" state: the title, the hint and a Try again button (emits `retry`). Default `neutral`. */
  tone?: 'neutral' | 'error';
  /** The search text: with it the empty grid says nothing matches. */
  query?: string;
  /** The open tab (`all` is every row). */
  tab?: string;
  /** There are rows, just not in this tab. */
  hasRows?: boolean;
  /** Replaces the picture of the neutral states (an isometric name). */
  illustration?: IllustrationName;
  /** `cell` when the grid is `role="table"`. Default `gridcell`. */
  cell?: 'cell' | 'gridcell';
  /** Outside a grid: a `status` region, without the row and cell roles. */
  standalone?: boolean;
}

/** The empty grid: could not load, no match for the query, an empty tab, or nothing at all. Neutral wording; pass `title` and `hint` for yours. Internal to the table blocks. */
const props = withDefaults(
  defineProps<TableEmptyProps>(),
  { title: undefined, hint: undefined, tone: 'neutral', query: '', tab: 'all', hasRows: false, illustration: undefined, cell: 'gridcell', standalone: false },
);
const emit = defineEmits<{ clearQuery: []; showAll: []; retry: [] }>();
/** Your own button or link under the text. */
defineSlots<{ action?(): unknown }>();
const tr = useMessages(enDataTables);
const error = computed(() => props.tone === 'error');
const inTab = computed(() => !error.value && !props.query && props.tab !== 'all' && props.hasRows);
const head = computed(() => props.title ?? (error.value ? tr('data.tables.loadFailed') : props.query ? tr('data.tables.emptyNoMatch', { query: props.query }) : inTab.value ? tr('data.tables.emptyNoneInTab', { tab: props.tab.toLowerCase() }) : tr('data.tables.emptyNone')));
const line = computed(() => props.hint ?? (error.value ? tr('data.tables.loadFailedHint') : props.query ? tr('data.tables.emptySearchHint') : inTab.value ? tr('data.tables.everythingInAnotherTab') : tr('data.tables.emptyNoneHint')));
const picture = computed<IllustrationName>(() => props.illustration ?? (error.value ? 'something-went-wrong-filled-floor' : props.query ? 'search-filled-floor' : 'inbox-filled-floor'));
</script>

<template>
  <div :role="props.standalone ? 'status' : 'row'" :data-tone="props.tone">
    <div :role="props.standalone ? undefined : props.cell">
      <EmptyState compact :illustration="picture" :title="head" :description="line || undefined">
        <template #actions>
          <FlatButton v-if="error" variant="secondary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" @click="emit('retry')">{{ tr('data.tables.retry') }}</FlatButton>
          <FlatButton v-else-if="props.query" variant="secondary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" @click="emit('clearQuery')">{{ tr('data.tables.clearSearch') }}</FlatButton>
          <FlatButton v-else-if="inTab" variant="secondary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" @click="emit('showAll')">{{ tr('data.tables.showAll') }}</FlatButton>
          <slot name="action" />
        </template>
      </EmptyState>
    </div>
  </div>
</template>
