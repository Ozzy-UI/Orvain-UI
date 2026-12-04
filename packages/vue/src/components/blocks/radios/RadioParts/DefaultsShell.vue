<script setup lang="ts">
import { computed, ref, useId } from 'vue';
import { iconSettings, type IconSource } from '@orvain/icons';
import { enDataRadios, ROLL_TEXT_MARK } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import RollText from '../../../RollText/RollText.vue';
import Panel from '../../checkboxes/CheckboxParts/Panel.vue';
import { useAnnounce } from '../../checkboxes/CheckboxParts/useCheckboxes';
import ChoiceGroup, { type DefaultsGroup, type DefaultsLayout } from './ChoiceGroup.vue';
import ChoiceMedia from './ChoiceMedia.vue';
import RadioHeader from './RadioHeader.vue';
import SaveFooter from './SaveFooter.vue';
import { useDraft } from './useRadioGroup';
import { rs } from './styles';
import { LiveRegion } from '../../../LiveRegion';
import { rollClass } from '../../checkboxes/CheckboxParts/styles';

/** The shared frame of the workspace-defaults blocks: header, groups, a footer that counts unsaved changes. */
const props = withDefaults(
  defineProps<{
    width: 760 | 776 | 620;
    layout: DefaultsLayout;
    title: string;
    description?: string | undefined;
    icon?: IconSource;
    groups: DefaultsGroup[];
    /** Footer line while everything is saved. */
    savedNote?: string | undefined;
    /** The live sentence above the groups (compact layout): the first two groups fill it. */
    sentence?: { lead?: string; between?: string; end?: string } | undefined;
  }>(),
  { description: undefined, icon: () => iconSettings, savedNote: undefined, sentence: undefined },
);
const emit = defineEmits<{ save: [values: Record<string, string>] }>();
const t = useMessages(enDataRadios);
const head = useId();
const { say, text } = useAnnounce();
const d = useDraft(Object.fromEntries(props.groups.map((g) => [g.key, g.defaultValue])));
const swapped = ref(false);
function pick(key: string, v: string) {
  d.set(key, v);
  swapped.value = true;
  const g = props.groups.find((x) => x.key === key)!;
  say(t('data.radios.selected', { name: g.options.find((o) => o.value === v)!.label }));
}
const tokens = computed(() => props.groups.slice(0, 2).map((g) => g.options.find((o) => o.value === d.draft.value[g.key])!));
function save() {
  d.commit();
  emit('save', { ...d.draft.value });
}
function cancel() {
  d.revert();
  say(t('data.radios.discarded'));
}
</script>

<template>
  <Panel :width="width" :aria-labelledby="head">
    <LiveRegion role="status" :message="text" />
    <RadioHeader :icon="icon" :title="title" :description="description" :heading-id="head" />
    <div :class="rs.bd">
      <p v-if="sentence" :class="rs.sent" aria-live="polite">
        {{ sentence.lead ?? t('data.radios.sentenceLead') }}{{ ' ' }}
        <template v-for="(o, i) in tokens" :key="`${i}-${o.value}`">
          <span :class="[rs.tok, swapped && rs.tokIn]">
            <ChoiceMedia :choice="o" :size="22" />
            <span :class="rs.tokNm">{{ o.label }}</span>
          </span>
          <template v-if="i === 0">{{ ` ${sentence.between ?? t('data.radios.sentenceBetween')} ` }}</template>
          <span v-else :class="rs.sentEnd">{{ sentence.end ?? t('data.radios.sentenceEnd') }}</span>
        </template>
      </p>
      <ChoiceGroup v-for="g in groups" :key="g.key" :group="g" :value="d.draft.value[g.key]!" :layout="layout" @change="(v: string) => pick(g.key, v)" @blocked="say" />
    </div>
    <SaveFooter :dirty="d.dirty.value > 0" @save="save" @cancel="cancel">
      <RollText v-if="d.dirty.value" look="digits" :sentence="t(d.dirty.value === 1 ? 'data.radios.unsavedOne' : 'data.radios.unsaved', { count: ROLL_TEXT_MARK })" :value="d.dirty.value" strong :class="rollClass" />
      <template v-else>{{ savedNote ?? t('data.radios.allSaved') }}</template>
    </SaveFooter>
  </Panel>
</template>
