<script setup lang="ts">
import { clsx } from 'clsx';
import Skeleton from '../../../Skeleton/Skeleton.vue';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

const CHECK = 'calc(var(--orvain-global-spacing-5) * 1px)';
const TILE = 'calc(var(--orvain-global-spacing-8) * 1px)';
const BAR = 'calc(var(--orvain-global-spacing-2-5) * 1px)';
const R_CHECK = 'calc(var(--orvain-border-radius-tag) * 1px)';
const R_TILE = 'calc(var(--orvain-border-radius-md-plus) * 1px)';

export interface TableSkeletonProps {
  cells: number;
  passiveAt: number[];
  rows?: number;
  check?: boolean;
  tile?: boolean;
  /** The last cell stays blank (a row-actions column). Default `true`; `false` when every column holds data. */
  actions?: boolean;
}

/** Placeholder rows (library Skeleton shapes) while a table loads. `passiveAt` lists the cell indexes that leave as the table narrows; `rows` is how many (default 5). Internal to the table blocks. */
const props = withDefaults(defineProps<TableSkeletonProps>(), { rows: 5, check: true, tile: true, actions: true });
</script>

<template>
  <div v-for="i in props.rows" :key="i" :class="clsx(parts.gr, parts.grBody, parts.skel)" aria-hidden="true">
    <div v-if="props.check" :class="parts.c"><Skeleton shape="rect" :width="CHECK" :height="CHECK" :radius="R_CHECK" /></div>
    <div v-for="ci in props.cells" :key="ci" :class="clsx(parts.c, props.passiveAt.includes(ci - 1) && parts.passive)">
      <template v-if="!props.actions || ci !== props.cells">
        <Skeleton v-if="ci === 1 && props.tile" shape="rect" :class="parts.skC32" :width="TILE" :height="TILE" :radius="R_TILE" />
        <div :class="parts.skW">
          <Skeleton shape="text" :width="ci === 1 ? '62%' : '70%'" :height="BAR" />
          <Skeleton v-if="ci === 1" shape="text" width="38%" :height="BAR" />
        </div>
      </template>
    </div>
  </div>
</template>
