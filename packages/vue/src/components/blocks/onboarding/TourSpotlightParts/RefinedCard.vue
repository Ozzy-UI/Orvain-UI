<script setup lang="ts">
import type { OrvainTranslate } from '@orvain/utils';
import Link from '../../../Link/Link.vue';
import { TourCardDescription, TourCardTitle } from '../../../TourCard';
import { TourRefined } from '../TourParts';
import Hero from './Hero.vue';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

/** The refined card: a picture, a centred title and description, a Learn more link, segments, Back and Next (Got it at the end). */
defineProps<{ ctl: TourController; t: OrvainTranslate; titleId: string; bodyId: string; heroSrc?: string | undefined; learnMoreHref?: string | undefined }>();
</script>

<template>
  <TourRefined
    :index="ctl.shown"
    :total="ctl.n"
    marks
    centered
    soft-close
    :copy="{ back: t('data.tourSpotlight.back'), next: t('data.tourSpotlight.next'), last: t('data.tourSpotlight.gotIt'), skipTour: t('data.tourSpotlight.skipTour'), progress: t('data.tourSpotlight.stepOf', { current: ctl.shown + 1, total: ctl.n }), closeKey: t('data.tourSpotlight.shortcutEsc') }"
    @back="ctl.back()"
    @next="ctl.next()"
    @skip="ctl.skip()"
  >
    <template #hero><div :class="styles.hero"><Hero :kind="ctl.step.hero" :src="heroSrc" :copied="t('data.tourSpotlight.copied')" /></div></template>
    <TourCardTitle :id="titleId" size="lg">{{ ctl.step.title }}</TourCardTitle>
    <TourCardDescription :id="bodyId">{{ ctl.step.body }}</TourCardDescription>
    <Link :size="13" underline="hover" :href="learnMoreHref ?? '#learn-more'" trailing-icon="external" @click="!learnMoreHref && $event.preventDefault()">{{ t('data.tourSpotlight.learnMore') }}</Link>
  </TourRefined>
</template>
