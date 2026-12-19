<script setup lang="ts">
import KanbanCard from '../../../KanbanCard/KanbanCard.vue';
import Skeleton from '../../../Skeleton/Skeleton.vue';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

const SK_LINE = 'calc(var(--orvain-global-spacing-3) * 1px)';
const SK_TAG_H = 'calc(var(--orvain-global-spacing-5) * 1px)';
const SK_TAG_W = ['calc(var(--orvain-global-spacing-12) * 1px)', 'var(--orvain-kanban-layout-skeleton-tag-width-short)'];
const SK_PILL = 'calc(var(--orvain-border-radius-full) * 1px)';

/** KanbanSkeletonCard: a card of Skeleton shapes (title lines, two tags, a face) shown while a board loads. */
export interface KanbanSkeletonCardProps {
  /** Lines of title. Default 2. */
  lines?: number | undefined;
  /** A cover image on top. Default off. */
  cover?: boolean | undefined;
}

const props = withDefaults(defineProps<KanbanSkeletonCardProps>(), { lines: 2, cover: false });
</script>

<template>
  <KanbanCard padded aria-hidden="true">
    <template v-if="props.cover" #cover><Skeleton shape="rect" width="100%" height="100%" :radius="0" /></template>
    <div :class="styles.skeletonBody">
      <Skeleton shape="text" :lines="props.lines" :height="SK_LINE" />
      <div :class="styles.skeletonMeta">
        <Skeleton shape="rect" :width="SK_TAG_W[0]" :height="SK_TAG_H" :radius="SK_PILL" />
        <Skeleton shape="rect" :width="SK_TAG_W[1]" :height="SK_TAG_H" :radius="SK_PILL" />
        <span :class="styles.skeletonGrow" />
        <Skeleton shape="circle" width="var(--kb-face)" />
      </div>
    </div>
  </KanbanCard>
</template>
