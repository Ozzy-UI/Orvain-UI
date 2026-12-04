<script setup lang="ts">
import { computed, ref } from 'vue';
import { iconGrid, iconSparkle, iconCommand, iconRefreshRounded } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import { IconSquare } from '../../checkboxes/CheckboxParts';
import { TourChecklist } from '../TourParts';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

/**
 * The hands-on tour's checklist: the shared tour checklist (TourParts), a pill with a progress ring and a menu of
 * the steps that ask you to do something (ticked as you do them) and a way to replay. Opening it pauses the tour.
 */
const props = defineProps<{ ctl: TourController; t: OrvainTranslate }>();
const ICONS = [
  { icon: iconSparkle, tone: 'blue' },
  { icon: iconGrid, tone: 'violet' },
  { icon: iconCommand, tone: 'green' },
] as const;
const dock = ref<{ el: () => HTMLElement | null } | null>(null);
const total = computed(() => props.ctl.steps.filter((s) => s.act).length);
const count = computed(() => props.ctl.done.size);
const at = computed(() => new Map(props.ctl.steps.map((s, k) => [s.key, k])));
const icon = (key: string) => ICONS[(at.value.get(key) ?? 0) % ICONS.length]!;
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
            onSelect: () => choose(k),
          },
        ]
      : [],
  ),
);
const replay = computed(() => ({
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
    :class-name="styles.dock"
    :menu-class-name="styles.clist"
    return-here
    :items="items"
    :replay="replay"
    @open="pause"
  >
    <template #leading="{ item }"><IconSquare :icon="icon(item.key).icon" :tone="icon(item.key).tone" size="sm" /></template>
    <template #replayLeading><span :class="styles.miSq"><IconBase :icon="iconRefreshRounded" :size="15" /></span></template>
  </TourChecklist>
</template>
