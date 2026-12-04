<script setup lang="ts">
import { enDataRadios, formatWhole, radioPlanPrice, type RadioPlanOption } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import RollText from '../../../RollText/RollText.vue';
import { rollClass } from '../../checkboxes/CheckboxParts/styles';

/** The rolling price of a plan, with "/mo" after it. */
defineProps<{ plan: RadioPlanOption; yearly: boolean }>();
const t = useMessages(enDataRadios);
</script>

<template>
  <RollText look="digits" :value="formatWhole(radioPlanPrice(plan, yearly))" :class="rollClass" /><small>{{ t('data.radios.perMonth') }}</small>
</template>
