<script setup lang="ts">
import { kanbanRootClass } from './kanbanRoot';

/** KanbanBoardRoot: a `div` that carries the board's size vars, for a board that has no root of its own to put the class on. */
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="kanbanRootClass"><slot /></div>
</template>
