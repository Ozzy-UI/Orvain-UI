<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
import { CmActionsController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { useMessages } from '../../../../internal/useMessages';
import { CmEmpty, CmGl, CmLeadView, CmList, CmPalette, cmItem, useCmController } from '../CommandMenusParts';
import CommandMenuItem from '../../../CommandMenu/CommandMenuItem.vue';
import NarrowDash from '../../../NarrowDash/NarrowDash.vue';
import Fold from '../../../Fold/Fold.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';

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
    timer = setTimeout(() => (tick.value += 1), 280);
  },
);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <!-- eslint-disable vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/interactive-supports-focus -- the actions are not focusable on purpose: focus stays on the combobox (aria-activedescendant, WAI-ARIA APG) -->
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
          <CommandMenuItem v-bind="cmItem(ctrl, lid, s, row, i, styles.two)" :title="row.t" :query="q">
            <template #lead><CmLeadView :lead="row" :px="32" /></template>
            <template v-if="row.m" #subtitle><NarrowDash :text="row.m" spaced decorative /></template>
            <template #end>
              <VisuallyHidden>{{ t('data.commandMenus.actionsHint', { n: ctrl.actions(row).length }) }}</VisuallyHidden>
              <span
                aria-hidden="true"
                @click.stop="
                  ctrl.setActive(i);
                  ctrl.toggle(row.k);
                "
                ><CmGl name="right" :class-name="styles.rchev"
              /></span>
            </template>
          </CommandMenuItem>
          <Fold :open="s.unfolded === row.k" :class="styles.racts">
            <div role="group" :aria-label="t('data.commandMenus.actionsFor', { name: row.t })">
              <span
                v-for="(a, j) in ctrl.actions(row)"
                :id="`${lid}-${row.k}-a${j}`"
                :key="a.k"
                role="option"
                :aria-selected="i === s.act && s.sub === j"
                :class="[styles.ab, i === s.act && s.sub === j ? styles.abAct : undefined]"
                @pointerdown.prevent
                @click.stop="ctrl.run(i, a.k)"
              >
                <CmGl :name="a.glyph" />{{ a.label }}
              </span>
            </div>
          </Fold>
        </div>
      </template>
    </CmList>
    <CmEmpty v-else :title="t('data.commandMenus.emptySugg', { q })" :help="t('data.commandMenus.emptySuggHelp')" />
  </CmPalette>
</template>
