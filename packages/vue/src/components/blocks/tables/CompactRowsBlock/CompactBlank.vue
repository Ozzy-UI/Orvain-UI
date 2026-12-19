<script setup lang="ts">
import { enDataTablesTb } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import CompactTip from './CompactTip.vue';
import Text from '../../../Text/Text.vue';
import styles from '@orvain/styles/components/blocks/tables/CompactRowsBlock/CompactRowsBlock.module.css';

/**
 * A value that can be a text, "none" or not filled in. `null` is a decision: a
 * dash read as "None". `undefined` is a gap: "Not set" in faint ink. Internal
 * to the compact rows blocks.
 */
const props = defineProps<{ value: string | null | undefined; what: string }>();
defineSlots<{ default?(p: { value: string }): unknown }>();
const t = useMessages(enDataTablesTb);
</script>

<template>
  <CompactTip v-if="props.value === null" :label="t('data.tablesTb.crNoneRecorded', { what: props.what })">
    <span :class="styles.none" role="img" :aria-label="t('data.tablesTb.crNone')">—</span>
  </CompactTip>
  <span v-else-if="props.value === undefined" :class="styles.unset">{{ t('data.tablesTb.crNotSet') }}</span>
  <slot v-else :value="props.value"><Text as="span" size="inherit" weight="inherit" tone="inherit" leading="inherit" truncate full-text-on-hover>{{ props.value }}</Text></slot>
</template>
