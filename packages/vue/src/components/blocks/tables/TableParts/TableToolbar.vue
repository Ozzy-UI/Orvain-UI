<script setup lang="ts">
import { iconChevronDown, iconRefresh, iconSortUpDown } from '@orvain/icons';
import { enDataTables } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import SearchField from '../../../SearchField/SearchField.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import Heading from '../../../Heading/Heading.vue';
import Text from '../../../Text/Text.vue';
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import TablePhoneStrip from './TablePhoneStrip.vue';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

export interface TableToolbarProps {
  title: string;
  titleId: string;
  /** Tabs with counts; leave out for a table with none. */
  tabs?: { value: string; label: string }[];
  tab?: string;
  searchLabel: string;
  query: string;
  sortLabel: string;
  sortOpen: boolean;
  loading: boolean;
  tri: boolean | 'mixed';
  shown: number;
  /** `false` leaves the strip out, for a block that draws it inside the table's own container. */
  strip?: boolean;
  /** The strip's select-all name; default "Select all shown rows". */
  selectAllLabel?: string;
  /** The tabs' accessible name; default "Filter rows". */
  tabsLabel?: string;
}

/** Title, tabs, search, Sort by and Refresh, plus the phone's select-all strip. Internal to the table blocks. */
const props = withDefaults(
  defineProps<TableToolbarProps>(),
  { strip: true },
);
const emit = defineEmits<{
  'update:tab': [v: string];
  tabChange: [v: string];
  'update:query': [v: string];
  queryChange: [v: string];
  sort: [el: HTMLElement];
  refresh: [];
  toggleAll: [];
}>();
const setTab = (v: string) => {
  emit('update:tab', v);
  emit('tabChange', v);
};
const setQuery = (v: string) => {
  emit('update:query', v);
  emit('queryChange', v);
};
const tr = useMessages(enDataTables);
defineSlots<{ line?(): unknown; /** Your own buttons, after Refresh (Add, Export…). */ actions?(): unknown }>();
</script>

<template>
  <div :class="parts.hd">
    <div :class="parts.hdText">
      <Heading :id="props.titleId" as="h4" :size="16" weight="semiBold" tracking="none" leading="snug" :class="parts.hdTitle">{{ props.title }}</Heading>
      <Text as="p" :size="14" tone="muted" :class="parts.hdLine"><slot name="line" /></Text>
    </div>
  </div>
  <div :class="parts.tools">
    <span v-if="props.tabs" :class="parts.seg">
      <SegmentedControl size="2xs" pill :full-width="false" :aria-label="props.tabsLabel ?? tr('data.tables.filterRows')" :model-value="props.tab" :items="props.tabs" @update:model-value="setTab" />
    </span>
    <span :class="parts.grow" />
    <SearchField
      :model-value="props.query"
      :size="36"
      pill
      clearable
      hide-action-button
      :class="parts.field"
      :aria-label="props.searchLabel"
      :clear-label="tr('data.tables.clearSearch')"
      :placeholder="props.searchLabel"
      autocomplete="off"
      :spellcheck="false"
      @update:model-value="setQuery"
      @keydown.esc="($event.target as HTMLElement).tagName === 'INPUT' && props.query && ($event.preventDefault(), $event.stopPropagation(), setQuery(''))"
    />
    <FlatButton variant="secondary" intent="neutral" size="xsm" pill :class="parts.sortBtn" aria-haspopup="menu" :aria-expanded="props.sortOpen" @click="emit('sort', $event.currentTarget as HTMLElement)">
      <template #swapLeftIcon><IconBase :icon="iconSortUpDown" :size="16" /></template>
      <template #swapRightIcon><IconBase :icon="iconChevronDown" :size="16" :class="parts.sortChev" /></template>
      {{ props.sortLabel }}
    </FlatButton>
    <IconButton :size="36" look="secondary" shape="round" :icon="iconRefresh" :aria-label="tr('data.tables.refresh')" :aria-disabled="props.loading || undefined" @click="emit('refresh')">
      <SpinnerInline v-if="props.loading" type="arc" :size="16" aria-hidden="true" />
    </IconButton>
    <slot name="actions" />
  </div>
  <TablePhoneStrip v-if="props.strip" :tri="props.tri" :shown="props.shown" :select-all-label="props.selectAllLabel" @toggle-all="emit('toggleAll')" />
</template>
