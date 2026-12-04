<script setup lang="ts">
import { computed, provide } from 'vue';
import Checkbox from '../../../Checkbox/Checkbox.vue';
import { checkboxInputAttrsKey } from '../../../../internal/checkboxInputAttrs';
import parts from '@orvain/styles/components/blocks/tables/TableParts/TableParts.module.css';

/** The table's checkbox: the library Checkbox is the control (a real input, tri-state, a roving-focus stop) with the
 *  `--tbl-cell-check` click area. Shift-click keeps the range. Internal to the table blocks. */
const props = withDefaults(defineProps<{ checked: boolean | 'mixed'; label: string; stop?: boolean; tabIndex?: number }>(), { stop: true, tabIndex: -1 });
const emit = defineEmits<{ toggle: [shift: boolean] }>();

// A plain Checkbox keeps fallthrough attrs on its root, so the roving-focus hooks and the keys go to its input this way.
provide(
  checkboxInputAttrsKey,
  computed(() => ({
    'data-stop': props.stop ? '' : undefined,
    tabindex: props.tabIndex,
    onClick: (e: MouseEvent) => {
      e.stopPropagation();
      emit('toggle', e.shiftKey);
    },
    onKeydown: (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        emit('toggle', e.shiftKey);
      }
    },
  })),
);
</script>

<template>
  <Checkbox :size="18" brand hit-area="large" :checked="props.checked === true" :indeterminate="props.checked === 'mixed'" :aria-label="props.label" :class="parts.cbs" />
</template>
