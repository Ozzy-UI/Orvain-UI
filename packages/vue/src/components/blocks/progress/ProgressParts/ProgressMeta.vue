<script setup lang="ts">
import base from '@orvain/styles/components/blocks/progress/ProgressBase/ProgressBase.module.css';
import Text from '../../../Text/Text.vue';

defineSlots<{ default?: () => unknown }>();

/** The small grey line under a label in every progress block: one size, weight and line height. Internal to the progress blocks. */
</script>

<template>
  <Text as="span" :size="12" weight="medium" :leading="1.4" tone="mutedOnFill" numeric :class="base.meta"><slot /></Text>
</template>
