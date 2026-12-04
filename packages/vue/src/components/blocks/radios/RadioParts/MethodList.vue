<script setup lang="ts">
import { enDataRadios, type PaymentMethod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import MarkTile from './MarkTile.vue';
import RadioCard from './RadioCard.vue';
import { useFlight } from './usePane';
import { useRadioCards } from './useRadioGroup';
import Badge from '../../../Badge/Badge.vue';
import { rs } from './styles';
import { defineComponent, h } from 'vue';

/** The radio group of saved payment methods: mark tile, name and last digits, Default tag, detail. */
const props = defineProps<{
  methods: PaymentMethod[];
  /** The chosen method. */
  value: string;
  /** The method that is the default (it wears the tag). */
  defaultValue: string;
  label: string;
  labelledBy?: string | undefined;
  compact?: boolean | undefined;
  /** The element the Default tag's flight is measured against. */
  root: () => HTMLElement | null;
}>();
const emit = defineEmits<{ change: [value: string]; blocked: [reason: string] }>();
const t = useMessages(enDataRadios);
const memo: { current: { x: number; y: number } | null } = { current: null };
const g = useRadioCards({
  value: () => props.value,
  onChange: (v) => emit('change', v),
  skip: (v) => !!props.methods.find((m) => m.value === v)?.disabled,
  onBlocked: (v) => emit('blocked', props.methods.find((m) => m.value === v)?.reason ?? ''),
});

/** The Default tag (a Badge); every row has its own and the one that mounts flies from where the last one was. */
const DefaultTag = defineComponent({
  props: { label: { type: String, required: true } },
  setup(p) {
    const el = useFlight(memo, props.root);
    return () => h('span', { ref: el, class: rs.defTag }, [h(Badge, { appearance: 'soft', intent: 'brand', size: '2xs', pill: true, label: p.label })]);
  },
});
</script>

<template>
  <div :class="[rs.stack, rs.pm, compact && rs.cmp]" role="radiogroup" :aria-label="labelledBy ? undefined : label" :aria-labelledby="labelledBy">
    <RadioCard v-for="m in methods" :key="m.value" :item="g.item(m.value)" mid :label="m.label">
      <template #lead><MarkTile :mark="m.mark" :size="compact ? 32 : 40" /></template>
      <template #label>{{ m.label }}<template v-if="m.last"> <span :class="rs.dots">••••</span> {{ m.last }}</template></template>
      <template #tags><DefaultTag v-if="m.value === defaultValue" :label="t('data.radios.defaultTag')" /></template>
      <template #description><span v-if="m.disabled" :class="rs.cdErr">{{ m.detail }}</span><template v-else>{{ m.detail }}</template></template>
    </RadioCard>
  </div>
</template>
