<script setup lang="ts">
import { computed, useId } from 'vue';
import { clsx } from 'clsx';
import { enDataTextAreaBlocks, type TaModel } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import Badge from '../../../Badge/Badge.vue';
import type { BadgeIntent } from '../../../Badge/Badge.vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import ModelTile from '../../../ModelTile/ModelTile.vue';
import PopMenu from './PopMenu.vue';
import { useMenu, type MenuTriggerProps } from './menuTrigger';

/** The model card: one choice among the models, with what each costs a message. */
const props = withDefaults(defineProps<{ models: readonly TaModel[]; value: string; announce?: (message: string) => void; below?: boolean; alignEnd?: boolean; dock?: boolean }>(), { announce: undefined, below: false, alignEnd: false, dock: false });
const emit = defineEmits<{ change: [id: string] }>();
defineSlots<{ trigger(p: MenuTriggerProps): unknown }>();
const t = useMessages(enDataTextAreaBlocks);
const m = useMenu('listbox');
const tid = useId();
const cur = computed(() => props.models.find((x) => x.id === props.value) ?? props.models[0]!);
/** A model's tag tone on the Badge intents. */
const TAG_INTENT: Record<NonNullable<TaModel['tag']>['tone'], BadgeIntent> = { accent: 'brand', plain: 'neutral', ok: 'success', warn: 'warning' };
function choose(x: TaModel) {
  emit('change', x.id);
  m.open.value = false;
  m.btn.value?.focus({ preventScroll: true });
  props.announce?.(t('data.textAreaBlocks.modelSelected', { name: x.name }));
}
</script>

<template>
  <span :ref="(el) => (m.anchor.value = el as HTMLElement | null)" :class="clsx(styles.anch)">
    <slot name="trigger" v-bind="m.slot()" />
    <PopMenu :open="m.open.value" :anchor="m.anchor.value" :trigger="m.btn.value" :label="t('data.textAreaBlocks.model')" role="listbox" :below="below" :align-end="alignEnd" :dock="dock" :class-name="clsx(styles.menuCard, styles.modelCard)" @close="m.close">
      <template #header>
        <div :class="styles.cardHead">
          <b :id="tid">{{ t('data.textAreaBlocks.model') }}</b>
          <span>{{ t('data.textAreaBlocks.forConversation') }}</span>
        </div>
      </template>
      <DropdownMenuItem
        v-for="x in models"
        :key="x.id"
        role="option"
        :data-k="x.id"
        :tabindex="-1"
        bare
        roomy
        :row-size="44"
        selection="single"
        :checked="x.id === value"
        :show-sub-label="false"
        :show-checkbox="false"
        :label="x.name"
        :second-line="x.hint"
        @click="choose(x)"
      >
        <template #leading><ModelTile :model="x.mark" size="lg" /></template>
        <template v-if="x.tag" #tag><Badge appearance="soft" size="2xs" pill :intent="TAG_INTENT[x.tag.tone]" :label="x.tag.text" /></template>
      </DropdownMenuItem>
      <template #footer>
        <div :class="styles.cardFoot">{{ t('data.textAreaBlocks.creditsAMessage', { name: cur.name, n: cur.credits }) }}</div>
      </template>
    </PopMenu>
  </span>
</template>
