<script setup lang="ts">
import { computed } from 'vue';
import type { CmRow } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import GlideHost from '../../dropdowns/DropdownParts/GlideHost.vue';
import CommandMenuGroup from '../../../CommandMenu/CommandMenuGroup.vue';
import CommandMenuList from '../../../CommandMenu/CommandMenuList.vue';

/** A listbox of rows in labelled groups with one highlight that slides to the active row. */
const props = withDefaults(
  defineProps<{
    rows: readonly CmRow[];
    lid: string;
    label: string;
    /** The active row (the model's `act`). */
    active: number;
    grid?: boolean;
    /** Draw the sliding highlight (default). Off, the rows tint themselves. */
    glide?: boolean;
    groupClass?: (g: string) => string | undefined;
    className?: string;
    cols?: number;
    /** Change it to have the highlight placed again (a row finished unfolding). */
    refresh?: number;
  }>(),
  { grid: false, glide: true, groupClass: undefined, className: undefined, cols: undefined, refresh: undefined },
);
defineSlots<{ row(p: { row: CmRow; i: number }): unknown }>();

const groups = computed(() => {
  const out: { g: string; rows: { row: CmRow; i: number }[] }[] = [];
  props.rows.forEach((row, i) => {
    const last = out[out.length - 1];
    if (last && last.g === row.g) last.rows.push({ row, i });
    else out.push({ g: row.g, rows: [{ row, i }] });
  });
  return out;
});
const cls = computed(() => [props.grid ? styles.lgrid : styles.lst, props.className]);
const style = computed(() => (props.cols ? { '--cm-cols': props.cols } : undefined));
</script>

<template>
  <GlideHost
    v-if="glide"
    :id="lid"
    role="listbox"
    :aria-label="label"
    :class="cls"
    :style="style"
    :data-r="refresh"
    item-selector='[role="option"]'
    :active-key="rows[active]?.k ?? null"
    scroll
  >
    <CommandMenuGroup
      v-for="(g, gi) in groups"
      :key="g.g"
      :label-id="`${lid}-g${gi}`"
      :label="g.g"
      :class="groupClass?.(g.g)"
      :label-class-name="grid ? styles.ovl : undefined"
    >
      <template v-for="r in g.rows" :key="r.row.k"><slot name="row" :row="r.row" :i="r.i" /></template>
    </CommandMenuGroup>
  </GlideHost>
  <CommandMenuList v-else-if="!grid" :id="lid" :aria-label="label" :class="className" :style="style">
    <CommandMenuGroup
      v-for="(g, gi) in groups"
      :key="g.g"
      :label-id="`${lid}-g${gi}`"
      :label="g.g"
      :class="groupClass?.(g.g)"
      :label-class-name="grid ? styles.ovl : undefined"
    >
      <template v-for="r in g.rows" :key="r.row.k"><slot name="row" :row="r.row" :i="r.i" /></template>
    </CommandMenuGroup>
  </CommandMenuList>
  <div v-else :id="lid" role="listbox" :aria-label="label" :class="cls" :style="style">
    <CommandMenuGroup
      v-for="(g, gi) in groups"
      :key="g.g"
      :label-id="`${lid}-g${gi}`"
      :label="g.g"
      :class="groupClass?.(g.g)"
      :label-class-name="grid ? styles.ovl : undefined"
    >
      <template v-for="r in g.rows" :key="r.row.k"><slot name="row" :row="r.row" :i="r.i" /></template>
    </CommandMenuGroup>
  </div>
</template>
