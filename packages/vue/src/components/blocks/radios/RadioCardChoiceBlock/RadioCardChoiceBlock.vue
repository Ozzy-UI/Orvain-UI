<script setup lang="ts">
import { ref } from 'vue';
import { enDataRadios, type HandOffOption } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useAnnounce } from '../../checkboxes/CheckboxParts/useCheckboxes';
import { RadioAvatar, RadioCard, cb, rs, useRadioCards, Tag } from '../RadioParts';
import { LiveRegion } from '../../../LiveRegion';

export interface RadioCardChoiceBlockProps {
  /** The cards of the group: the first is usually the person, the last "keep it with me". */
  options: HandOffOption[];
  defaultValue: string;
  /** Names the group for assistive tech. */
  label: string;
}

/**
 * Radio card: the card on the block surface with a brand tint when chosen, sitting in a group so it behaves like a
 * radio (picking one releases the other). One tab stop; the arrows move and select.
 */
const props = defineProps<RadioCardChoiceBlockProps>();
const emit = defineEmits<{ change: [value: string] }>();
const t = useMessages(enDataRadios);
const { say, text } = useAnnounce();
const value = ref(props.defaultValue);
const g = useRadioCards({
  value: () => value.value,
  onChange: (v) => {
    value.value = v;
    say(t('data.radios.selected', { name: props.options.find((o) => o.value === v)!.label }));
    emit('change', v);
  },
});
</script>

<template>
  <div :class="cb.root">
    <LiveRegion role="status" :message="text" />
    <div :class="rs.one" role="radiogroup" :aria-label="label">
      <RadioCard v-for="o in props.options" :key="o.value" :item="g.item(o.value)" radio="end" lead-type="avatars" :class="[rs.solo, o.role && rs.soloTop]" :label="o.label" :detail="o.role" :description="o.description">
        <template #lead><RadioAvatar :src="o.src" :initials="o.initials" /></template>
        <template #tags><Tag v-if="o.badge" tone="new" :label="o.badge" /></template>
      </RadioCard>
    </div>
  </div>
</template>
