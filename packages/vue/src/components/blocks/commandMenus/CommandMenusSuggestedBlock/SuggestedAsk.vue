<script setup lang="ts">
import { computed, useId } from 'vue';
import { CmAskController, enDataCommandMenus } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import Tag from '../../../Tag/Tag.vue';
import KbdKey from '../../../KbdKey/KbdKey.vue';
import CommandMenuGroup from '../../../CommandMenu/CommandMenuGroup.vue';
import { useMessages } from '../../../../internal/useMessages';
import { CM_LEAD_PX, CmGl, CmLeadView, CmList, CmPalette, cmLeadPx, useCmController, cmItem } from '../CommandMenusParts';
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
      <CommandMenuGroup :label-id="`${lid}-tries`" :label="t('data.commandMenus.tryTyping')">
        <div :class="styles.strip">
          <Tag v-for="[a, b] in tries" :key="a + b" variant="soft" size="sm" action :class="styles.tryChip" @click="ctrl.tryType(a + b)">
            <i>{{ a.trim() }}</i
            >&nbsp;{{ b }}
          </Tag>
        </div>
      </CommandMenuGroup>
    </template>
    <CmList :rows="rows" :lid="lid" :label="t('data.commandMenus.suggestions')" :active="s.act">
      <template #row="{ row, i }">
        <CommandMenuItem
          v-if="row.hit"
          v-bind="cmItem(ctrl, lid, s, row, i, [styles.two, styles.hitrow].join(' '))"
        >
          <template #lead><CmLeadView :lead="row" :px="CM_LEAD_PX.two" /></template>
          <template #title>
            <span :class="styles.say">
              <template v-for="(part, pi) in row.say ?? []" :key="pi">
                <b v-if="'b' in part">{{ part.b }}</b>
                <Tag v-else variant="soft" size="sm">
                  <template v-if="part.lead" #avatar><CmLeadView :lead="part.lead" :px="CM_LEAD_PX.chip" /></template>
                  <template v-if="part.glyph" #leading><CmGl :name="part.glyph" /></template>
                  {{ part.tok }}
                </Tag>
              </template>
            </span>
          </template>
          <template #end>
            <span :class="styles.ret" aria-hidden="true"><KbdKey size="xs" quiet label="↵" />{{ t('data.commandMenus.run') }}</span>
          </template>
        </CommandMenuItem>
        <CommandMenuItem
          v-else-if="row.top"
          v-bind="cmItem(ctrl, lid, s, row, i, [styles.two, styles.hitrow].join(' '))"
          :title="row.t"
          :query="q"
        >
          <template #lead><CmLeadView :lead="row" :px="CM_LEAD_PX.two" /></template>
          <template v-if="row.m" #subtitle><NarrowDash :text="row.m" spaced decorative /></template>
          <template #end>
            <span :class="styles.ret" aria-hidden="true"><KbdKey size="xs" quiet label="↵" />{{ t('data.commandMenus.open') }}</span>
          </template>
        </CommandMenuItem>
        <CommandMenuItem v-else v-bind="cmItem(ctrl, lid, s, row, i, styles.two)" :title="row.t" :query="q">
          <template #lead><CmLeadView :lead="row" :px="cmLeadPx(row.m)" /></template>
          <template v-if="row.m" #subtitle><NarrowDash :text="row.m" spaced decorative /></template>
          <template #end><CmGl name="right" :class-name="styles.go" /></template>
        </CommandMenuItem>
      </template>
    </CmList>
  </CmPalette>
</template>
