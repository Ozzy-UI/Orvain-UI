<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
import { iconChevronRight } from '@orvain/icons';
import { CmActionsController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
import { CmEmpty, CmGl, CmLeadView, CmList, CmPalette, cmItem, cmLeadPx, useCmController } from '../CommandMenusParts';
import CommandMenuItem from '../../../CommandMenu/CommandMenuItem.vue';
import NarrowDash from '../../../NarrowDash/NarrowDash.vue';
import IconButtonFace from '../../../IconButton/IconButtonFace.vue';
import Tag from '../../../Tag/Tag.vue';
import Fold from '../../../Fold/Fold.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
const DWELL_280_MS = 280;

const props = defineProps<{
  globalShortcut: boolean;
  defaultOpen: boolean;
  className?: string | undefined;
}>();
const emit = defineEmits<{ run: [key: string] }>();
const t = useMessages(enDataCommandMenus);
const lid = useId();
const [ctrl, s] = useCmController(() => new CmActionsController({ open: props.defaultOpen }), (k) => emit('run', k));
const rows = computed(() => (s.value, ctrl.rows()));
const q = computed(() => s.value.q.trim());
const suffix = computed(() => (s.value, ctrl.activeSuffix()));
// the highlight is re-placed once the row has finished unfolding
const tick = ref(0);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => s.value.unfolded,
  () => {
    clearTimeout(timer);
    timer = setTimeout(() => (tick.value += 1), DWELL_280_MS);
  },
);
onBeforeUnmount(() => clearTimeout(timer));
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
    :active-suffix="suffix"
    :global-shortcut="globalShortcut"
    :default-open="defaultOpen"
    :hints="[
      { keys: ['↑', '↓'], label: t('data.commandMenus.navigate') },
      { keys: ['→'], label: t('data.commandMenus.actions') },
      { keys: ['↵'], label: t('data.commandMenus.run') },
    ]"
  >
    <CmList v-if="rows.length" :refresh="tick" :rows="rows" :lid="lid" :label="t('data.commandMenus.suggestions')" :active="s.act">
      <template #row="{ row, i }">
        <div :class="[styles.rg, s.unfolded === row.k ? styles.rgOpen : undefined]">
          <CommandMenuItem
            v-bind="
              cmItem(ctrl, lid, s, row, i, styles.two, () => {
                ctrl.setActive(i);
                ctrl.toggle(row.k);
              })
            "
            :title="row.t"
            :query="q"
          >
            <template #lead><CmLeadView :lead="row" :px="cmLeadPx(row.m)" /></template>
            <template v-if="row.m" #subtitle><NarrowDash :text="row.m" spaced decorative /></template>
            <template #end>
              <VisuallyHidden>{{ t('data.commandMenus.actionsHint', { n: ctrl.actions(row).length }) }}</VisuallyHidden>
              <IconButtonFace data-own="" :size="24" :icon="iconChevronRight" :class="styles.rchev" />
            </template>
          </CommandMenuItem>
          <Fold :open="s.unfolded === row.k" :class="styles.racts">
            <div role="group" :aria-label="t('data.commandMenus.actionsFor', { name: row.t })">
              <Tag
                v-for="(a, j) in ctrl.actions(row)"
                :id="`${lid}-${row.k}-a${j}`"
                :key="a.k"
                variant="soft"
                size="30"
                action
                :tone="i === s.act && s.sub === j ? 'ink' : 'neutral'"
                :state="i === s.act && s.sub === j ? 'hover' : 'default'"
                role="option"
                :aria-selected="i === s.act && s.sub === j"
                :tabindex="-1"
                @pointerdown.prevent
                @click.stop="ctrl.run(i, a.k)"
              >
                <template #leading><CmGl :name="a.glyph" /></template>
                {{ a.label }}
              </Tag>
            </div>
          </Fold>
        </div>
      </template>
    </CmList>
    <CmEmpty v-else :title="t('data.commandMenus.emptySugg', { q })" :help="t('data.commandMenus.emptySuggHelp')" />
  </CmPalette>
</template>
