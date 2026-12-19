<script setup lang="ts">
import { computed } from 'vue';
import { enDataTimeline } from '@orvain/utils';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/LoadMoreRow.module.css';

export interface LoadMoreRowProps {
  /** How many entries are still hidden: the label reads "Show 4 more". Without it the label is "Load more". */
  count?: number;
  /** Replaces the label (or use the default slot). */
  label?: string;
  /** Loading: the button shows its spinner and ignores clicks. */
  loading?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<LoadMoreRowProps>(), { count: undefined, label: undefined, loading: false, disabled: false });

const emit = defineEmits<{
  /** The button was activated. */
  (e: 'click'): void;
}>();

defineSlots<{
  /** Replaces the label. */
  default?: () => unknown;
}>();

const t = useMessages(enDataTimeline);
const text = computed(() => props.label ?? (props.count != null ? t('data.timeline.showMore', { count: props.count }) : t('data.timeline.loadMore')));
</script>

<!-- The "Show N more" / "Load more" row at the end of a timeline: one secondary pill button (FlatButton). -->
<template>
  <div :class="styles.root">
    <FlatButton pill variant="secondary" intent="neutral" size="sm" :left-icon="false" :right-icon="false" :loading="loading" :disabled="disabled" @click="emit('click')">
      <slot>{{ text }}</slot>
    </FlatButton>
  </div>
</template>
