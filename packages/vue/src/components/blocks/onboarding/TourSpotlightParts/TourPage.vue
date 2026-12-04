<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { iconCheck, iconLayers02, iconCommand } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import AvatarButton from '../../../AvatarButton/AvatarButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { styles } from './styles';
import type { TourTargetName } from './types';

export type TourDevice = 'desktop' | 'tablet' | 'phone';
const DEVICES: readonly TourDevice[] = ['desktop', 'tablet', 'phone'];

/** The block page the tour walks over: a bar with "What's new", a width switch, Copy code and a pricing card. */
const props = defineProps<{
  t: OrvainTranslate;
  avatarSrc?: string | undefined;
  setTarget: (name: TourTargetName) => (el: unknown) => void;
}>();
const emit = defineEmits<{ whatsNew: [button: HTMLElement]; device: [device: TourDevice]; copy: [] }>();

const device = ref<TourDevice>('desktop');
const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));
const bindGroup = (c: unknown) => props.setTarget('device')((c as { $el?: HTMLElement } | null)?.$el ?? null);
function pick(d: TourDevice) {
  device.value = d;
  emit('device', d);
}
function copy() {
  copied.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => (copied.value = false), 1800);
  emit('copy');
}
const FEATS = ['featUnlimited', 'featLibrary', 'featSupport'] as const;
</script>

<template>
  <div :class="styles.bar">
    <span :class="styles.bm" aria-hidden="true"><IconBase :icon="iconLayers02" :size="16" /></span>
    <span :class="styles.crumbs"><span>{{ t('data.tourSpotlight.blocks') }}</span><b>{{ t('data.tourSpotlight.pageTitle') }}</b></span>
    <FlatButton :ref="setTarget('whatsNew')" variant="soft" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" :class="styles.wn" @click="emit('whatsNew', $event.currentTarget as HTMLElement)"><template #swapLeftIcon><i :class="styles.wnDot" aria-hidden="true" /></template>{{ t('data.tourSpotlight.whatsNew') }}</FlatButton>
    <AvatarButton
      :size="32"
      presence="online"
      :src="avatarSrc || undefined"
      :aria-label="t('data.tourSpotlight.profile')"
      :data-tip="t('data.tourSpotlight.yourStatus')"
    />
  </div>
  <div :class="styles.tools">
    <SegmentedControl
      :ref="bindGroup"
      size="36"
      tabs
      :full-width="false"
      :aria-label="t('data.tourSpotlight.previewWidth')"
      :items="DEVICES.map((d) => ({ value: d, label: t(`data.tourSpotlight.${d}`) }))"
      :model-value="device"
      @value-change="(v: string) => pick(v as TourDevice)"
    />
    <span :class="styles.sp" />
    <FlatButton :ref="setTarget('copy')" variant="soft" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" :class="styles.gbtn" :aria-label="copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode')" @click="copy">
      <template #swapLeftIcon><IconBase :icon="copied ? iconCheck : iconCommand" :size="16" /></template>
      <span :class="styles.lb">{{ copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode') }}</span>
    </FlatButton>
  </div>
  <div :class="styles.pv" role="tabpanel" :aria-label="t('data.tourSpotlight.preview')">
    <div :class="[styles.pvf, device === 'tablet' && styles.pvfTablet, device === 'phone' && styles.pvfPhone]">
      <div :class="styles.price">
        <span :class="styles.ovl">{{ t('data.tourSpotlight.planTeam') }}</span>
        <div :class="styles.amt">{{ t('data.tourSpotlight.price') }} <small>{{ t('data.tourSpotlight.perSeat') }}</small></div>
        <ul :class="styles.feats">
          <li v-for="k in FEATS" :key="k"><IconBase :icon="iconCheck" :size="16" />{{ t(`data.tourSpotlight.${k}`) }}</li>
        </ul>
        <FlatButton variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" :class="styles.pbtn">{{ t('data.tourSpotlight.startTrial') }}</FlatButton>
      </div>
    </div>
  </div>
</template>
