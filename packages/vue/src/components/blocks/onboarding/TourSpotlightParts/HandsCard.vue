<script setup lang="ts">
import { computed } from 'vue';
import { iconCursor } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import { TourCardDescription, TourCardTitle } from '../../../TourCard';
import { TourHands } from '../TourParts';
import Hero from './Hero.vue';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

/** The hands-on card: the picture, a try-it row that ticks when the target is really used, and Back, Skip tour and Next (Skip step while it is open). */
const props = defineProps<{ ctl: TourController; t: OrvainTranslate; titleId: string; bodyId: string; heroSrc?: string | undefined }>();
const done = computed(() => props.ctl.done.has(props.ctl.step.key));
</script>

<template>
  <div>
    <div :class="[styles.hero, styles.heroSm]"><Hero :kind="ctl.step.hero" :src="heroSrc" :copied="t('data.tourSpotlight.copied')" /></div>
    <TourHands
      :index="ctl.shown"
      :total="ctl.n"
      :eyebrow="ctl.step.act ? t('data.tourSpotlight.tryIt') : t('data.tourSpotlight.stepN', { current: ctl.shown + 1 })"
      :task="ctl.step.act ? (done ? (ctl.step.okText ?? t('data.tourSpotlight.done')) : ctl.step.act) : undefined"
      :task-done="done"
      :task-icon="iconCursor"
      :waiting="!!ctl.step.act && !done"
      :back-label="t('data.tourSpotlight.back')"
      :skip-tour-label="t('data.tourSpotlight.skipTour')"
      :next-label="t('data.tourSpotlight.next')"
      :finish-label="t('data.tourSpotlight.finish')"
      :skip-step-label="t('data.tourSpotlight.skipStep')"
      :skip-finish-label="t('data.tourSpotlight.skipFinish')"
      marks
      @back="ctl.back()"
      @skip="ctl.skip()"
      @next="ctl.next()"
    >
      <TourCardTitle :id="titleId">{{ ctl.step.title }}</TourCardTitle>
      <TourCardDescription :id="bodyId">{{ ctl.step.body }}</TourCardDescription>
    </TourHands>
  </div>
</template>
