<script setup lang="ts">
import { iconArrowUpRight } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { TourCardClose, TourCardDescription, TourCardFooter, TourCardProgress, TourCardSection, TourCardText, TourCardTitle } from '../../../TourCard';
import Hero from './Hero.vue';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

/** The refined card: a picture, a centred title and description, a Learn more link, segments, Back and Next (Got it at the end). */
defineProps<{ ctl: TourController; t: OrvainTranslate; titleId: string; bodyId: string; heroSrc?: string | undefined; learnMoreHref?: string | undefined }>();
</script>

<template>
  <div>
    <div :class="styles.hero"><Hero :kind="ctl.step.hero" :src="heroSrc" :copied="t('data.tourSpotlight.copied')" /></div>
    <TourCardSection :class="styles.rcSpot">
      <TourCardText align="center">
        <TourCardTitle :id="titleId" size="lg">{{ ctl.step.title }}</TourCardTitle>
        <TourCardDescription :id="bodyId">{{ ctl.step.body }}</TourCardDescription>
        <a :class="styles.lm" :href="learnMoreHref ?? '#learn-more'" @click="!learnMoreHref && $event.preventDefault()">{{ t('data.tourSpotlight.learnMore') }}<IconBase :icon="iconArrowUpRight" :size="15" /></a>
      </TourCardText>
    </TourCardSection>
    <TourCardFooter>
      <template #progress><TourCardProgress :current="ctl.shown" :total="ctl.n" :label="t('data.tourSpotlight.stepOf', { current: ctl.shown + 1, total: ctl.n })" :class="styles.prog" /></template>
      <FlatButton variant="tertiary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" data-act="back" :disabled="ctl.shown === 0" @click="ctl.back()">{{ t('data.tourSpotlight.back') }}</FlatButton>
      <FlatButton variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" data-act="next" @click="ctl.next()">{{ ctl.shown === ctl.n - 1 ? t('data.tourSpotlight.gotIt') : t('data.tourSpotlight.next') }}</FlatButton>
    </TourCardFooter>
    <TourCardClose look="soft" :aria-label="t('data.tourSpotlight.skipTour')" :data-tip="t('data.tourSpotlight.skipTour')" :data-kc="t('data.tourSpotlight.shortcutEsc')" @click="ctl.skip()" />
  </div>
</template>
