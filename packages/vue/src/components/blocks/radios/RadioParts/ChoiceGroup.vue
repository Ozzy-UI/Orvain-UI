<script setup lang="ts">
import { computed, useId } from 'vue';
import type { DefaultChoice } from '@orvain/utils';
import FieldLabel from '../../../FieldLabel/FieldLabel.vue';
import ChoiceMedia from './ChoiceMedia.vue';
import RadioCard from './RadioCard.vue';
import Tag from './Tag.vue';
import { useRadioCards } from './useRadioGroup';
import { rs } from './styles';

export interface DefaultsGroup {
  key: string;
  title: string;
  description?: string;
  options: DefaultChoice[];
  defaultValue: string;
}
export type DefaultsLayout = 'cards' | 'compact' | 'tiles';

/** One setting with a single choice: a heading and its options, as cards, compact cards or tiles. */
const props = defineProps<{ group: DefaultsGroup; value: string; layout: DefaultsLayout }>();
const emit = defineEmits<{ change: [value: string]; blocked: [reason: string] }>();
const id = useId();
const g = useRadioCards({
  value: () => props.value,
  onChange: (v) => emit('change', v),
  skip: (v) => !!props.group.options.find((o) => o.value === v)?.disabled,
  onBlocked: (v) => emit('blocked', props.group.options.find((o) => o.value === v)?.reason ?? ''),
});
const grid = computed(() => (props.layout === 'cards' ? rs.grid2 : props.layout === 'compact' ? [rs.grid3, rs.cmp] : [rs.grid3, rs.tl3]));
</script>

<template>
  <div :class="rs.sec">
    <FieldLabel :class="rs.secHd" :label="group.title" :label-id="id" v-bind="group.description ? { hint: group.description } : {}" />
    <div :class="grid" role="radiogroup" :aria-labelledby="id">
      <template v-for="o in group.options" :key="o.value">
        <RadioCard v-if="layout === 'tiles'" :item="g.item(o.value)" radio="end" :class="rs.tile3" :label="o.label">
          <template #lead>
            <span :class="rs.ico">
              <ChoiceMedia :choice="o" :size="52" />
              <svg v-if="o.mark" :class="rs.ring" viewBox="0 0 66 66" aria-hidden="true"><rect x="1" y="1" width="64" height="64" rx="20" :path-length="1" /></svg>
              <svg v-else :class="rs.ring" viewBox="0 0 66 66" aria-hidden="true"><circle cx="33" cy="33" r="32" :path-length="1" /></svg>
            </span>
          </template>
          <template #description>{{ o.short ?? o.detail }}<span v-if="o.badge" :class="rs.tTag"><Tag tone="new" :label="o.badge" /></span></template>
        </RadioCard>
        <RadioCard v-else :item="g.item(o.value)" radio="end" mid :label="o.label" :detail="layout === 'compact' ? (o.short ?? o.detail) : o.detail">
          <template #lead><ChoiceMedia :choice="o" :size="layout === 'compact' ? 32 : undefined" /></template>
          <template #tags>
            <Tag v-if="layout === 'cards' && o.role" :tone="o.roleTone === 'ent' ? 'ent' : 'plain'" :label="o.role" />
            <Tag v-if="o.badge" tone="new" :label="o.badge" />
          </template>
        </RadioCard>
      </template>
    </div>
  </div>
</template>
