<script setup lang="ts">
import { computed } from 'vue';
import { enNavigationPager, formatPageCount, pageRecords } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import Range from './Range.vue';
import styles from '@orvain/styles/components/blocks/nav/PagerBlocks/PagerBlocks.module.css';

const props = defineProps<{ page: number; total: number; perPage: number; items: number; noun: string }>();
const t = useMessages(enNavigationPager);
const rec = computed(() => pageRecords(props.page, props.perPage, props.items));
const parts = computed(() => t('navigation.pager.pageOfTotal', { page: '\u0000', total: formatPageCount(props.total) }).split('\u0000'));
</script>

<template>
  <p :class="styles.count" aria-live="polite">
    {{ parts[0] }}<b>{{ formatPageCount(page) }}</b
    >{{ parts[1] }}<span :class="styles.dot">·</span><Range :from="rec.from" :to="rec.to" /> {{ t('navigation.pager.of', { total: formatPageCount(items) }) }}{{ noun ? ` ${noun}` : '' }}
  </p>
</template>
