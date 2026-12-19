<script setup lang="ts">
import { computed, ref } from 'vue';
import { iconGrid, iconTarget, iconCommand, iconRefreshRounded } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import { TourChecklist } from '../TourParts';
import type { TourController } from './useTourSpotlight';

/**
 * The hands-on tour's checklist: the shared TourChecklist counting the steps done by hand; opening it pauses the
 * tour, and it can replay.
 */
const props = defineProps<{ ctl: TourController; t: OrvainTranslate }>();
const ICONS = [
  { icon: iconTarget, tone: 'blue' },
  { icon: iconGrid, tone: 'violet' },
  { icon: iconCommand, tone: 'green' },
] as const;
const dock = ref<{ el: () => HTMLElement | null } | null>(null);
const total = computed(() => props.ctl.steps.filter((s) => s.act).length);
const count = computed(() => props.ctl.done.size);
function choose(k: number | 'replay') {
  const pill = dock.value?.el() ?? null;
  props.ctl.engage();
  if (k === 'replay') {
    props.ctl.resetDone();
    props.ctl.start(pill, 0);
  } else props.ctl.start(pill, k);
}
const items = computed(() =>
  props.ctl.steps.flatMap((s, k) =>
    s.act
      ? [
          {
            key: s.key,
            label: s.short,
            secondLine: props.ctl.done.has(s.key) ? props.t('data.tourSpotlight.done') : s.time,
            done: props.ctl.done.has(s.key),
            icon: ICONS[k % ICONS.length]!.icon,
            tone: ICONS[k % ICONS.length]!.tone,
            onSelect: () => choose(k),
          },
        ]
      : [],
  ),
);
const replay = computed(() => ({
  icon: iconRefreshRounded,
  label: count.value ? props.t('data.tourSpotlight.replayFromStart') : props.t('data.tourSpotlight.startTour'),
  secondLine: props.t('data.tourSpotlight.tourMeta', { count: props.ctl.n }),
  onSelect: () => choose('replay'),
}));
function pause() {
  if (props.ctl.active) props.ctl.end('pause');
}
</script>

<template>
  <TourChecklist
    ref="dock"
    :title="t('data.tourSpotlight.getStarted')"
    :pill-count="`${count}/${total}`"
    :head-count="t('data.tourSpotlight.doneCount', { done: count, total })"
    :description="t('data.tourSpotlight.dockLabel', { done: count, total })"
    :progress="total ? (count / total) * 100 : 0"
    return-here
    :items="items"
    :replay="replay"
    @open="pause"
  />
</template>
