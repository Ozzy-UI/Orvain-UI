<script setup lang="ts">
import { ref } from 'vue';
import { pageCount } from '@orvain/utils';
import { computed } from 'vue';
import PagerCard from '../PagerParts/PagerCard.vue';
import { Pagination } from '../../../Pagination';
import CountLine from '../PagerParts/CountLine.vue';
import { LiveRegion } from '../../../LiveRegion';
import { usePagerState } from '../PagerParts/usePagerState';
import { useSayEnd } from '../PagerParts/pagerMore';

export interface ChevronEndsBlockProps {
  /** How many records the set holds. */
  items?: number;
  /** Records on one page. */
  perPage?: number;
  /** Current page (1-based); leave it out to let the block keep it. */
  page?: number;
  /** First page when the block keeps it. */
  defaultPage?: number;
  /** What the records are called in the count line. */
  noun?: string;
  /** Names the nav landmark. */
  label?: string;
}

const props = withDefaults(defineProps<ChevronEndsBlockProps>(), { items: 388, perPage: 20, page: undefined, defaultPage: 10, noun: 'orders', label: 'Pagination, orders' }); // sample-text
const emit = defineEmits<{ (e: 'update:page', page: number): void; (e: 'pageChange', page: number): void }>();
const total = () => pageCount(props.items, props.perPage);
const { cur, go } = usePagerState(total, props, (p) => {
  emit('update:page', p);
  emit('pageChange', p);
});
const said = ref('');
const sayEnd = useSayEnd(said);
const last = computed(() => pageCount(props.items, props.perPage));
</script>

<template>
  <PagerCard>
    <Pagination variant="plain" track edge-buttons nav-content="icon" focusable-ends :aria-label="label" :page-count="last" :page="cur" @page-change="go" @disabled-end-press="sayEnd" />
    <CountLine :page="cur" :total="last" :per-page="perPage" :items="items" :noun="noun" />
    <LiveRegion role="status" :message="said" />
  </PagerCard>
</template>
