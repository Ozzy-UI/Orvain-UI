<script setup lang="ts">
import { computed, ref } from 'vue';
import { enDataFormBlocks, formSummaryTitle, type FormSummary } from '@orvain/utils';
import SegmentedProgress from '../../../SegmentedProgress/SegmentedProgress.vue';
import { useMessages } from '../../../../internal/useMessages';
import RollText from '../../../RollText/RollText.vue';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

/**
 * The shared error summary: a title line ("2 fields need a look" and a quiet rolling "N of M fixed")
 * over the DS Segmented Progress (labelled look), one segment per field that failed, named under its
 * bar. A segment is red until its field is fixed, then green; tapping one jumps to its field. It folds
 * away when the last is fixed. It is an alert region and takes focus when it opens.
 */
const props = defineProps<{ summary: FormSummary; errors: Record<string, string> }>();
const t = useMessages(enDataFormBlocks);
const emit = defineEmits<{ jump: [key: string] }>();
const el = ref<HTMLElement | null>(null);
defineExpose({ focus: () => el.value?.focus({ preventScroll: true }) });
const segments = computed(() =>
  props.summary.items.map((it) => ({
    key: it.key,
    label: it.short,
    caption: it.short,
    ...(!it.fixed && props.errors[it.key] ? { description: props.errors[it.key] } : {}),
    status: it.fixed ? ('done' as const) : ('failed' as const),
    intent: it.fixed ? ('success' as const) : ('error' as const),
  })),
);
</script>

<template>
  <section ref="el" :class="styles.sum" tabindex="-1" role="alert" aria-labelledby="fm-sum-title">
    <span :class="styles.sumHead">
      <span id="fm-sum-title" :class="styles.sumTitle">{{ formSummaryTitle(props.summary) }}</span>
      <span :class="styles.sumCount"><RollText look="chars" :value="String(props.summary.total - props.summary.left)" :class="styles.rollText" />{{ ' ' }}{{ t('data.formBlocks.ofFixed', { total: props.summary.total }) }}</span>
    </span>
    <SegmentedProgress appearance="labelled" size="sm" :label="t('data.formBlocks.fieldsToFix')" :segments="segments" @segment-click="(key: string) => emit('jump', key)" />
  </section>
</template>
