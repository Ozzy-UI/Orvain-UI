<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import Heading from '../../../Heading/Heading.vue';
import Text from '../../../Text/Text.vue';
import IconSquare from '../../checkboxes/CheckboxParts/IconSquare.vue';
import { rs } from './styles';

/** Icon square, title, line; the `end` slot is anything pinned right and the default slot a control after it. */
withDefaults(defineProps<{ icon?: IconSource | undefined; tone?: 'ink' | 'blue' | 'violet' | 'green' | 'orange'; title: string; description?: string | undefined; headingId?: string | undefined }>(), { icon: undefined, tone: 'ink', description: undefined, headingId: undefined });
defineSlots<{ end?(): unknown; default?(): unknown }>();
</script>

<template>
  <header :class="rs.hd">
    <IconSquare v-if="icon" :icon="icon" :tone="tone" />
    <div :class="rs.hdTx">
      <Heading :id="headingId" :level="4" :size="16" weight="bold" tracking="none" leading="snug" :class="rs.hdT">{{ title }}</Heading>
      <Text v-if="description" :size="14" tone="mutedOnFill" :leading="1.4" :class="rs.hdD">{{ description }}</Text>
    </div>
    <slot name="end" />
    <slot />
  </header>
</template>
