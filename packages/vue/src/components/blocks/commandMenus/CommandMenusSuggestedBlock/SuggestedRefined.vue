<script setup lang="ts">
import { computed, useId } from 'vue';
import { CmSuggestedController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
import { CmEmpty, CmGl, CmLeadView, CmList, CmPalette, cmLeadPx, useCmController, cmItem } from '../CommandMenusParts';
import CommandMenuItem from '../../../CommandMenu/CommandMenuItem.vue';
import NarrowDash from '../../../NarrowDash/NarrowDash.vue';

const props = defineProps<{
  globalShortcut: boolean;
  defaultOpen: boolean;
  className?: string | undefined;
}>();
const emit = defineEmits<{ run: [key: string] }>();
const t = useMessages(enDataCommandMenus);
const lid = useId();
const [ctrl, s] = useCmController(() => new CmSuggestedController({ open: props.defaultOpen }), (k) => emit('run', k));
const rows = computed(() => (s.value, ctrl.rows()));
const q = computed(() => s.value.q.trim());
</script>

<template>
  <CmPalette
    :ctrl="ctrl"
    :s="s"
    :label="t('data.commandMenus.dialogCommand')"
    :placeholder="t('data.commandMenus.searchOrJump')"
    :class-name="props.className"
    :height="640"
    :list-id="lid"
    :active-suffix="rows[s.act]?.k"
    :global-shortcut="globalShortcut"
    :default-open="defaultOpen"
    :hints="[
      { keys: ['↑', '↓'], label: t('data.commandMenus.navigate') },
      { keys: ['↵'], label: t('data.commandMenus.open') },
    ]"
  >
    <CmList v-if="rows.length" :rows="rows" :lid="lid" :label="t('data.commandMenus.suggestions')" :active="s.act">
      <template #row="{ row, i }">
        <CommandMenuItem v-bind="cmItem(ctrl, lid, s, row, i, styles.two)" :title="row.t" :query="q">
          <template #lead><CmLeadView :lead="row" :px="cmLeadPx(row.m)" /></template>
          <template v-if="row.m" #subtitle><NarrowDash :text="row.m" spaced decorative /></template>
          <template #end><CmGl name="right" :class-name="styles.go" /></template>
        </CommandMenuItem>
      </template>
    </CmList>
    <CmEmpty v-else :title="t('data.commandMenus.emptySugg', { q })" :help="t('data.commandMenus.emptySuggHelp')" />
  </CmPalette>
</template>
