<script setup lang="ts">
import { computed, useId } from 'vue';
import { CmAskController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import Tag from '../../../Tag/Tag.vue';
import { useMessages } from '../../../../internal/useMessages';
import { CmGl, CmLeadView, CmList, CmPalette, CmText, cmOption, useCmController, cmItem } from '../CommandMenusParts';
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
const [ctrl, s] = useCmController(() => new CmAskController({ open: props.defaultOpen }), (k) => emit('run', k));
const rows = computed(() => (s.value, ctrl.rows()));
const q = computed(() => s.value.q.trim());
const tries = computed(() => (s.value, ctrl.tries()));
</script>

<template>
  <CmPalette
    :ctrl="ctrl"
    :s="s"
    :label="t('data.commandMenus.dialogCommand')"
    :placeholder="t('data.commandMenus.phAsk')"
    :class-name="props.className"
    :height="640"
    :list-id="lid"
    :active-suffix="rows[s.act]?.k"
    :global-shortcut="globalShortcut"
    :default-open="defaultOpen"
    :hints="[
      { keys: ['↑', '↓'], label: t('data.commandMenus.navigate') },
      { keys: ['↵'], label: t('data.commandMenus.run') },
    ]"
  >
    <template v-if="tries.length" #above>
      <div :class="styles.tries" role="group" :aria-label="t('data.commandMenus.tryTyping')">
        <p :class="styles.ovl">{{ t('data.commandMenus.tryTyping') }}</p>
        <Tag v-for="[a, b] in tries" :key="a + b" variant="soft" size="sm" shape="rounded" action :class="styles.tryChip" @click="ctrl.tryType(a + b)">
          <i>{{ a.trim() }}</i
          >&nbsp;{{ b }}
        </Tag>
      </div>
    </template>
    <CmList :rows="rows" :lid="lid" :label="t('data.commandMenus.suggestions')" :active="s.act">
      <template #row="{ row, i }">
        <div v-if="row.hit" v-bind="cmOption(ctrl, lid, s, row, i, styles.mi, styles.hitrow)">
          <CmLeadView :lead="row" :px="32" :class-name="styles.lead" />
          <span :class="styles.t">
            <span :class="styles.say">
              <template v-for="(part, pi) in row.say ?? []" :key="pi">
                <b v-if="'b' in part">{{ part.b }}</b>
                <span v-else :class="[styles.tk, !part.lead && !part.glyph ? styles.tkNp : undefined]">
                  <CmLeadView v-if="part.lead" :lead="part.lead" :px="20" />
                  <CmGl v-if="part.glyph" :name="part.glyph" />
                  <span>{{ part.tok }}</span>
                </span>
              </template>
            </span>
          </span>
          <span :class="styles.ret" aria-hidden="true"><CmGl name="enter" />{{ t('data.commandMenus.run') }}</span>
        </div>
        <div v-else-if="row.top" v-bind="cmOption(ctrl, lid, s, row, i, styles.mi, styles.hitrow)">
          <CmLeadView :lead="row" :px="40" />
          <CmText :title="row.t" :meta="row.m" :query="q" />
          <span :class="styles.ret" aria-hidden="true"><CmGl name="enter" />{{ t('data.commandMenus.open') }}</span>
        </div>
        <CommandMenuItem v-else v-bind="cmItem(ctrl, lid, s, row, i, styles.two)" :title="row.t" :query="q">
          <template #lead><CmLeadView :lead="row" :px="32" /></template>
          <template v-if="row.m" #subtitle><NarrowDash :text="row.m" spaced decorative /></template>
          <template #end><CmGl name="right" :class-name="styles.go" /></template>
        </CommandMenuItem>
      </template>
    </CmList>
  </CmPalette>
</template>
