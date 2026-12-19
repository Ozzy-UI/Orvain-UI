<script setup lang="ts">
import type { DDAction } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import TagPill from './TagPill.vue';
import Gl from './Gl.vue';
import Match from './Match.vue';
import Square from './Square.vue';

/**
 * A Take action row (DropdownMenuItem, rowSize 44): a solid square, the title (with a tag),
 * a description line and the arrow. As an `option` it never takes focus (the field keeps it).
 */
const props = withDefaults(
  defineProps<{
    action: DDAction;
    query?: string;
    role: 'menuitem' | 'option';
    index: number;
    selected?: boolean;
    kb?: boolean;
  }>(),
  { query: '', selected: false, kb: false },
);
function onMouseDown(e: MouseEvent) {
  if (props.role === 'option') e.preventDefault();
}
</script>

<template>
  <DropdownMenuItem
    :row-size="44"
    roomy
    wrap
    :show-sub-label="false"
    :show-checkbox="false"
    bare
    :role="role"
    :data-key="action.key"
    :data-i="index"
    :aria-selected="role === 'option' ? selected : undefined"
    :tabindex="role === 'option' ? -1 : undefined"
    :class="[styles.act, kb ? styles.actKb : undefined]"
    @mousedown="onMouseDown"
  >
    <template #label>
      <span :class="styles.t"><Match :text="action.title" :query="query" /></span>
    </template>
    <template v-if="action.tag" #tag><TagPill tint="acc">{{ action.tag }}</TagPill></template>
    <template v-if="action.description" #secondLine><Match :text="action.description" :query="query" /></template>
    <template #leading><Square :tone="action.tone" :glyph="action.glyph" /></template>
    <template #trailing><Gl name="right" :class="styles.go" /></template>
  </DropdownMenuItem>
</template>
