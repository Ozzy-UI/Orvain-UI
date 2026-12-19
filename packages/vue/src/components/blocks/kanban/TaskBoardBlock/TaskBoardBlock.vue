<script setup lang="ts">
import type { TaskBoardAddDetail, TaskBoardFilters, TaskBoardMoveDetail, TaskBoardUpdateDetail } from '@orvain/utils';
import TaskBoard, { type TaskBoardOptions } from '../TaskBoard/TaskBoard.vue';

export type TaskBoardBlockProps = TaskBoardOptions;

/**
 * Task board: a grey frame of white cards under one filter bar (priority, assignee, tag); on a phone the columns become a label-on-active switch.
 *
 * Tasks are data in (`tasks`, `columns`, `people`) and changes out (`move`,
 * `add`, `update`, `filterChange`). Drag a card with the mouse or by its grip
 * on touch; from the keyboard Space picks it up, the arrows move it, Space
 * drops and Escape cancels; its ⋯ menu has Move to as well.
 */
const props = defineProps<TaskBoardBlockProps>();
const emit = defineEmits<{
  retry: [];
  move: [detail: TaskBoardMoveDetail];
  add: [detail: TaskBoardAddDetail];
  update: [detail: TaskBoardUpdateDetail];
  filterChange: [filters: TaskBoardFilters];
}>();
</script>

<template>
  <TaskBoard
    v-bind="props"
    look="refined"
    @move="(d) => emit('move', d)"
    @add="(d) => emit('add', d)"
    @update="(d) => emit('update', d)"
    @filter-change="(f) => emit('filterChange', f)"
    @retry="emit('retry')"
  />
</template>
