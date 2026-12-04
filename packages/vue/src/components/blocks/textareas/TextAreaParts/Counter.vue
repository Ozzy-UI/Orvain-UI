<script setup lang="ts">
import { enDataTextAreaBlocks } from '@orvain/utils';
import { FieldHintText } from '../../../FieldHintText';
import { useMessages } from '../../../../internal/useMessages';

/** "212 / 280": the counter of the base Field Hint Text. Amber from 90%, "12 over" past the limit, hidden until `from` of the limit. */
const props = withDefaults(defineProps<{ length: number; max: number; from?: number }>(), { from: 0.8 });
const t = useMessages(enDataTextAreaBlocks);
</script>

<template>
  <FieldHintText :announce="false" :count="props.length" :count-max="props.max" :count-from="props.from" :count-over-text="t('data.textAreaBlocks.counterOver', { n: (props.length - props.max).toLocaleString('en-US') })" />
</template>
