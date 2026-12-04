<script setup lang="ts">
import { enDataRadios } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import { rs } from './styles';

/** Yearly / Monthly switch of a plan header (a SegmentedControl; the saving is the tag after "Yearly"). */
defineProps<{ yearly: boolean; saving?: string | undefined }>();
const emit = defineEmits<{ change: [yearly: boolean] }>();
const t = useMessages(enDataRadios);
</script>

<template>
  <SegmentedControl
    size="2xs"
    pill
    fit="content"
    :full-width="false"
    :class="rs.period"
    :aria-label="t('data.radios.billingPeriod')"
    :model-value="yearly ? 'y' : 'm'"
    :items="[{ value: 'y', label: t('data.radios.yearly'), ...(saving ? { tag: saving } : {}) }, { value: 'm', label: t('data.radios.monthly') }]"
    @update:model-value="(v: string) => emit('change', v === 'y')"
  />
</template>
