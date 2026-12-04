<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { enNavigationCommandMenu, enNavigationShared } from '@orvain/utils';
import type { KbdShortcutGroupItem } from '../KbdShortcutGroup/KbdShortcutGroup.vue';
import LiveRegion from '../LiveRegion/LiveRegion.vue';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import CommandMenuSearch from './CommandMenuSearch.vue';
import CommandMenuList from './CommandMenuList.vue';
import CommandMenuGroup from './CommandMenuGroup.vue';
import CommandMenuItem from './CommandMenuItem.vue';
import CommandMenuEmpty from './CommandMenuEmpty.vue';
import CommandMenuFooter from './CommandMenuFooter.vue';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuItemData {
  /** Unique within the menu. */
  id: string;
  title: string;
  subtitle?: string;
  /** Muted trailing text (the `meta` slot takes a node). */
  meta?: string;
  keys?: string[];
  /** More words the filter matches. */
  keywords?: string[];
  disabled?: boolean;
}

export interface CommandMenuGroupData {
  label: string;
  items: CommandMenuItemData[];
}

export interface CommandMenuProps {
  /** The options, in labelled groups. Leave unset and fill the default slot to compose the parts yourself. */
  groups?: CommandMenuGroupData[];
  /** Controlled search text (`v-model:query`). */
  query?: string;
  /** Initial search text while uncontrolled. */
  defaultQuery?: string;
  /** Filter the groups by the text (title, subtitle, keywords). Off when the options are filtered elsewhere. Default true. */
  filter?: boolean;
  placeholder?: string;
  /** Accessible name of the field. Default `navigation.commandMenu.searchLabel`. */
  searchLabel?: string;
  /** Accessible name of the listbox. Default `navigation.commandMenu.listLabel`. */
  listLabel?: string;
  /** Empty title. Default "No results for “query”". Also the `emptyTitle` slot. */
  emptyTitle?: string;
  /** Also the `emptyDescription` slot. */
  emptyDescription?: string;
  /** Footer hints; `false` hides the footer. */
  hints?: KbdShortcutGroupItem[] | false;
  /** Hints at the right end of the footer. */
  endHints?: KbdShortcutGroupItem[];
  /** The wider (760px) palette. */
  wide?: boolean;
}

const props = withDefaults(defineProps<CommandMenuProps>(), {
  groups: undefined,
  query: undefined,
  defaultQuery: undefined,
  filter: true,
  placeholder: undefined,
  searchLabel: undefined,
  listLabel: undefined,
  emptyTitle: undefined,
  emptyDescription: undefined,
  hints: undefined,
  endHints: undefined,
  wide: false,
});

const emit = defineEmits<{
  'update:query': [query: string];
  queryChange: [query: string];
  select: [item: CommandMenuItemData];
  close: [];
}>();

defineSlots<{
  /** Compose the palette from the parts instead of `groups`. */
  default?(): unknown;
  /** The leading visual of each option (React `items[].lead`), scoped per item. */
  lead?(props: { item: CommandMenuItemData }): unknown;
  /** Replaces the empty title. */
  emptyTitle?(): unknown;
  /** Replaces the empty description. */
  emptyDescription?(): unknown;
}>();

const el = ref<HTMLElement | null>(null);
defineExpose({ el });

const t = useMessages(enNavigationCommandMenu, enNavigationShared);
const uid = useId();
const lid = `${uid}-list`;
const [query, setQuery] = useControllableState<string>({
  value: () => props.query,
  defaultValue: props.defaultQuery ?? '',
  onChange: (v) => {
    emit('update:query', v);
    emit('queryChange', v);
  },
  name: 'CommandMenu query',
});
const q = computed(() => query.value.trim().toLowerCase());
const matches = (item: CommandMenuItemData, s: string) =>
  [item.title, item.subtitle ?? '', ...(item.keywords ?? [])].some((x) => x.toLowerCase().includes(s));
const shown = computed(() =>
  (props.groups ?? [])
    .map((g) => ({ ...g, items: props.filter && q.value ? g.items.filter((it) => matches(it, q.value)) : g.items }))
    .filter((g) => g.items.length > 0),
);
const flat = computed(() => shown.value.flatMap((g) => g.items));
const act = ref(0);
watch(q, () => (act.value = 0));
const active = computed(() => flat.value[Math.min(act.value, flat.value.length - 1)]);
const optId = (it: CommandMenuItemData) => `${uid}-o-${it.id}`;
const indexOf = (it: CommandMenuItemData) => flat.value.indexOf(it);

const move = (to: number) => {
  const list = flat.value;
  if (!list.length) return;
  let i = (to + list.length) % list.length;
  for (let n = 0; n < list.length && list[i]!.disabled; n++)
    i = (i + (to < act.value ? -1 : 1) + list.length) % list.length;
  act.value = i;
  document.getElementById(optId(list[i]!))?.scrollIntoView?.({ block: 'nearest' });
};

function onKeyDown(e: KeyboardEvent) {
  const list = flat.value;
  if (e.key === 'ArrowDown') move(act.value + 1);
  else if (e.key === 'ArrowUp') move(act.value - 1);
  else if (e.key === 'Home' && list.length) move(0);
  else if (e.key === 'End' && list.length) move(list.length - 1);
  else if (e.key === 'Enter') {
    if (active.value && !active.value.disabled) emit('select', active.value);
  } else if (e.key === 'Escape') {
    if (query.value) setQuery('');
    else emit('close');
  } else return;
  e.preventDefault();
}

const hasFooter = computed(
  () => props.hints !== false && ((props.hints?.length ?? 0) > 0 || (props.endHints?.length ?? 0) > 0),
);
const announce = computed(() =>
  q.value
    ? t(flat.value.length === 1 ? 'navigation.shared.resultOne' : 'navigation.shared.resultOther', {
        count: flat.value.length,
      })
    : '',
);
</script>

<template>
  <div ref="el" :class="clsx(styles.root, wide && styles.wide)">
    <slot v-if="!groups" />
    <template v-else>
      <CommandMenuSearch
        :list-id="lid"
        :active-id="active ? optId(active) : undefined"
        :aria-label="searchLabel ?? t('navigation.commandMenu.searchLabel')"
        :placeholder="placeholder ?? t('navigation.commandMenu.searchPlaceholder')"
        :model-value="query"
        @update:model-value="setQuery"
        @keydown="onKeyDown"
      />
      <CommandMenuList v-if="flat.length" :id="lid" :aria-label="listLabel ?? t('navigation.commandMenu.listLabel')">
        <CommandMenuGroup v-for="(g, gi) in shown" :key="g.label" :label-id="`${uid}-g${gi}`" :label="g.label">
          <CommandMenuItem
            v-for="it in g.items"
            :id="optId(it)"
            :key="it.id"
            :title="it.title"
            :subtitle="it.subtitle"
            :query="query"
            :meta="it.meta"
            :keys="it.keys"
            :disabled="!!it.disabled"
            :active="active === it"
            @pointermove="() => !it.disabled && act !== indexOf(it) && (act = indexOf(it))"
            @pointerdown.prevent
            @click="() => !it.disabled && emit('select', it)"
          >
            <template v-if="$slots.lead" #lead><slot name="lead" :item="it" /></template>
          </CommandMenuItem>
        </CommandMenuGroup>
      </CommandMenuList>
      <template v-else>
        <div :id="lid" role="listbox" :aria-label="listLabel ?? t('navigation.commandMenu.listLabel')" />
        <CommandMenuEmpty
          :title="emptyTitle ?? t('navigation.commandMenu.noResultsFor', { query: query.trim() })"
          :description="emptyDescription"
        >
          <template v-if="$slots.emptyTitle" #title><slot name="emptyTitle" /></template>
          <template v-if="$slots.emptyDescription" #description><slot name="emptyDescription" /></template>
        </CommandMenuEmpty>
      </template>
      <CommandMenuFooter v-if="hasFooter" :hints="hints || []" :end-hints="endHints ?? []" />
      <LiveRegion role="status" :message="announce" />
    </template>
  </div>
</template>
