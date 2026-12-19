<script setup lang="ts">
import { TourGlide } from '../TourParts';
import { tourCarouselOffset, tourProgress, type OrvainTranslate } from '@orvain/utils';
import { TourCardDescription, TourCardTitle } from '../../../TourCard';
import Hero from './Hero.vue';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

/** The glide card: an inset picture strip that slides in step with the card, a rolling counter, a progress line, a round Back and an ink Next. */
defineProps<{ ctl: TourController; t: OrvainTranslate; titleId: string; bodyId: string; heroSrc?: string | undefined }>();
</script>

<template>
  <div :class="styles.media" aria-hidden="true">
    <div :class="styles.strip" :style="{ transform: `translateX(${tourCarouselOffset(ctl.shown)}%)` }">
      <div v-for="s in ctl.steps" :key="s.key"><Hero :kind="s.hero" :src="heroSrc" :copied="t('data.tourSpotlight.copied')" /></div>
    </div>
  </div>
  <TourGlide
    :index="ctl.shown"
    :total="ctl.n"
    :copy="{ stepWord: t('data.tourSpotlight.stepWord'), of: t('data.tourSpotlight.stepOfTotal', { total: ctl.n }), skip: t('data.tourSpotlight.skip'), back: t('data.tourSpotlight.back'), next: t('data.tourSpotlight.next'), finish: t('data.tourSpotlight.finish') }"
    :progress="tourProgress(ctl.shown, ctl.n)"
    marks
    @skip="ctl.skip()"
    @back="ctl.back()"
    @next="ctl.next()"
  >
    <TourCardTitle :id="titleId" :key="`t${ctl.shown}`" swap>{{ ctl.step.title }}</TourCardTitle>
    <TourCardDescription :id="bodyId" :key="`b${ctl.shown}`" swap>{{ ctl.step.body }}</TourCardDescription>
  </TourGlide>
</template>
