<script setup lang="ts">
import { iconRefreshRounded } from '@orvain/icons';
import { useId } from 'vue';
import type { OrvainTranslate } from '@orvain/utils';

import TourLayer from './TourLayer.vue';
import TourPage, { type TourDevice } from './TourPage.vue';
import TourTip from '../TourParts/TourTip.vue';
import TourReplay from '../TourParts/TourReplay.vue';
import { componentEl } from '../../../../internal/componentEl';
import { cb, styles } from './styles';
import { useTourTip } from './useTourTip';
import type { TourController } from './useTourSpotlight';
import { LiveRegion } from '../../../LiveRegion';

/** The block's frame: the page, the tour layer, the replay pill and the tooltips, with the live region for "Step n of m". */
const props = withDefaults(defineProps<{ ctl: TourController; t: OrvainTranslate; glide?: boolean; hands?: boolean; avatarSrc?: string | undefined; replay?: boolean }>(), { glide: false, hands: false, replay: true });
const emit = defineEmits<{ device: [device: TourDevice]; copy: [] }>();
defineSlots<{ card?(props: { titleId: string; bodyId: string }): unknown; default?(): unknown }>();
const id = useId();
const titleId = `${id}t`;
const bodyId = `${id}d`;
const tip = useTourTip(() => props.ctl.stageEl());
const keydown = (e: KeyboardEvent) => props.ctl.onKeyDown(e);
const focusin = (e: FocusEvent) => { props.ctl.onFocusIn(e); tip.onFocusIn(e); };
</script>

<template>
  <div :class="[cb.root, styles.root]">
    <LiveRegion role="status" :message="ctl.live" />
    <div :class="styles.mock">
      <!-- The stage hears Escape, the arrows and Tab for the tour running over it; every control inside is a real button. -->
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
      <div
        :ref="ctl.bind.stage"
        :class="styles.app"
        @keydown="keydown"
        @keydown.capture="tip.onKeyDownCapture"
        @focusin="focusin"
        @focusout="tip.onFocusOut"
        @pointerover="tip.onPointerOver"
        @pointerdown="tip.onPointerDown"
      >
        <TourPage :t="t" :avatar-src="avatarSrc" :set-target="ctl.setTarget" @whats-new="(b) => ctl.start(b, 0)" @device="(d) => emit('device', d)" @copy="emit('copy')" />
        <TourLayer :ctl="ctl" :glide="glide" :hands="hands" :title-id="titleId" :body-id="bodyId"><slot name="card" :title-id="titleId" :body-id="bodyId" /></TourLayer>
        <TourReplay v-if="replay" :icon="iconRefreshRounded" return-here :hidden="!ctl.ended" @click="(e: MouseEvent) => ctl.start(e.currentTarget as HTMLElement, ctl.resumeAt)">{{ ctl.resumeAt > 0 ? t('data.tourSpotlight.resume', { current: ctl.resumeAt + 1, total: ctl.n }) : t('data.tourSpotlight.replay') }}</TourReplay>
        <slot />
        <TourTip v-if="tip.tip.value" :ref="(c) => (tip.tipEl.value = componentEl(c as never))" :tip="tip.tip.value" />
      </div>
    </div>
  </div>
</template>
