<script setup lang="ts">
import type { FlagCode } from '@orvain/assets';
import type { AuthCountry } from '@orvain/utils';
import Flag from '../../../Asset/Flag.vue';

/** The round flag of a country. */
const props = withDefaults(defineProps<{ country: AuthCountry; size?: number }>(), { size: 20 });
</script>

<template>
  <Flag :code="props.country.code as FlagCode" :size="props.size" />
</template>
