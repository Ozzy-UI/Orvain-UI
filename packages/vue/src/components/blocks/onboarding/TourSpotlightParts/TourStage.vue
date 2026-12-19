<script setup lang="ts">
import { iconRefreshRounded } from '@orvain/icons';
import { useId } from 'vue';
import type { OrvainTranslate } from '@orvain/utils';
import TourLayer from './TourLayer.vue';
import TourPage, { type TourDevice } from './TourPage.vue';
import { TourReplay, TourRoot, TourTip, tourParts, useTourTip } from '../TourParts';
import { styles } from './styles';
import type { TourController } from './useTourSpotlight';

/** The block's frame: the page, the tour layer, the replay pill and the tooltips, with the live region for "Step n of m". */
const props = withDefaults(defineProps<{ ctl: TourController; t: OrvainTranslate; glide?: boolean; avatarSrc?: string | undefined; replay?: boolean }>(), { glide: false, replay: true });
const emit = defineEmits<{ device: [device: TourDevice]; copy: [] }>();
defineSlots<{ card?(props: { titleId: string; bodyId: string }): unknown; default?(): unknown }>();
const id = useId();
const titleId = `${id}t`;
const bodyId = `${id}d`;
const { tip, tipProps } = useTourTip();
const stage = {
  ...tipProps,
  onKeydown: (e: KeyboardEvent) => props.ctl.onKeyDown(e),
  onFocusin: (e: FocusEvent) => {
    props.ctl.onFocusIn(e);
    tipProps.onFocusin(e);
  },
};
</script>

<template>
  <TourRoot :live="ctl.live">
    <!-- The stage hears Escape, the arrows and Tab for the tour running over it; every control inside is a real button. -->
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <div :ref="ctl.bind.stage" :class="[tourParts.app, styles.app]" v-bind="stage">
      <TourPage :t="t" :avatar-src="avatarSrc" :set-target="ctl.setTarget" @whats-new="(b) => ctl.start(b, 0)" @device="(d) => emit('device', d)" @copy="emit('copy')" />
      <TourLayer :ctl="ctl" :glide="glide" :title-id="titleId" :body-id="bodyId"><slot name="card" :title-id="titleId" :body-id="bodyId" /></TourLayer>
      <TourReplay v-if="replay" :icon="iconRefreshRounded" return-here :hidden="!ctl.ended" @click="(e: MouseEvent) => ctl.start(e.currentTarget as HTMLElement, ctl.resumeAt)">{{ ctl.resumeAt > 0 ? t('data.tourSpotlight.resume', { current: ctl.resumeAt + 1, total: ctl.n }) : t('data.tourSpotlight.replay') }}</TourReplay>
      <slot />
      <TourTip :tip="tip" />
    </div>
  </TourRoot>
</template>
