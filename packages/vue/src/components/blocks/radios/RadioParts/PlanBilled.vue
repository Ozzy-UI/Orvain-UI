<script setup lang="ts">
import { computed } from 'vue';
import { enDataRadios, formatWhole, type RadioPlanOption } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import SwapText from './SwapText.vue';

/** How a plan is billed, as one line that swaps when the period changes. */
const props = defineProps<{ plan: RadioPlanOption; yearly: boolean }>();
const t = useMessages(enDataRadios);
const text = computed(() => (!props.plan.yearly ? t('data.radios.freeForever') : props.yearly ? t('data.radios.billedYearly', { total: formatWhole(props.plan.yearly * 12) }) : t('data.radios.billedMonthly')));
</script>

<template>
  <SwapText :value="text" />
</template>
