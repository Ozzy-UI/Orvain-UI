<script setup lang="ts">
import { computed } from 'vue';
import { ButtonGroup } from '../../../ButtonGroup';
import styles from '@orvain/styles/components/blocks/groups/GroupBlocks/GroupBlocks.module.css';
import GGlyph from './GGlyph.vue';
import type { GroupGlyph } from './glyphs';

export interface ToggleItem {
  key: string;
  label?: string;
  glyph?: GroupGlyph;
  /** The accessible name when the button shows only a glyph. */
  name?: string;
  keyshortcuts?: string;
}

/**
 * A connected group: the shared ButtonGroup (bordered, dividers, outer corners round) in the
 * block's colours. Every cell is a button with `aria-pressed`; pressing one reports its key and
 * the block decides whether several can be on.
 */
const props = defineProps<{
  label: string;
  items: readonly ToggleItem[];
  pressed: readonly string[];
  full?: boolean;
  icons?: boolean;
  square?: boolean;
}>();
const emit = defineEmits<{ toggle: [key: string] }>();
const cells = computed(() =>
  props.items.map((it) => ({ value: it.key, label: it.label, 'aria-label': it.name, keyshortcuts: it.keyshortcuts })),
);
const glyph = (key: string) => props.items.find((it) => it.key === key)?.glyph;
</script>

<template>
  <ButtonGroup
    :class="styles.bg"
    :label="label"
    :items="cells"
    selection="multi"
    :model-value="pressed"
    :full="full"
    :icon-only="icons || square"
    @press="emit('toggle', $event)"
  >
    <template #item="{ item }"><GGlyph v-if="glyph(item.value)" :name="glyph(item.value)!" />{{ item.label }}</template>
  </ButtonGroup>
</template>
