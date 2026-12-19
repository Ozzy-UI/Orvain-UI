<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { iconCheck, iconLayers02, iconCommand } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import AvatarButton from '../../../AvatarButton/AvatarButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Card from '../../../Card/Card.vue';
import PriceTag from '../../../PriceTag/PriceTag.vue';
import Text from '../../../Text/Text.vue';
import { TourIcon, tourParts } from '../TourParts';
import { styles } from './styles';
import type { TourTargetName } from './types';
const COPIED_MS = 1800;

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
  timer = setTimeout(() => (copied.value = false), COPIED_MS);
  emit('copy');
}
const FEATS = ['featUnlimited', 'featLibrary', 'featSupport'] as const;
</script>

<template>
  <div :class="tourParts.bar">
    <TourIcon :icon="iconLayers02" />
    <span :class="styles.crumbs"><Text as="span" :size="14" weight="semiBold" tone="muted">{{ t('data.tourSpotlight.blocks') }}</Text><Text as="b" :size="14" weight="bold">{{ t('data.tourSpotlight.pageTitle') }}</Text></span>
    <FlatButton :ref="setTarget('whatsNew')" variant="soft" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" :class="styles.wn" @click="emit('whatsNew', $event.currentTarget as HTMLElement)">{{ t('data.tourSpotlight.whatsNew') }}</FlatButton>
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
      pill
      :full-width="false"
      :aria-label="t('data.tourSpotlight.previewWidth')"
      :items="DEVICES.map((d) => ({ value: d, label: t(`data.tourSpotlight.${d}`) }))"
      :model-value="device"
      @value-change="(v: string) => pick(v as TourDevice)"
    />
    <span :class="tourParts.sp" />
    <FlatButton :ref="setTarget('copy')" variant="soft" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" :class="styles.gbtn" :aria-label="copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode')" @click="copy">
      <template #swapLeftIcon><IconBase :icon="copied ? iconCheck : iconCommand" :size="16" /></template>
      <span :class="styles.lb">{{ copied ? t('data.tourSpotlight.copied') : t('data.tourSpotlight.copyCode') }}</span>
    </FlatButton>
  </div>
  <div :class="styles.pv" role="tabpanel" :aria-label="t('data.tourSpotlight.preview')">
    <div :class="[styles.pvf, device === 'tablet' && styles.pvfTablet, device === 'phone' && styles.pvfPhone]">
      <Card variant="flat" radius="xl" padding="md" :class="styles.price">
        <Text :size="12" weight="semiBold" tone="muted">{{ t('data.tourSpotlight.planTeam') }}</Text>
        <PriceTag :amount="Number.parseFloat(t('data.tourSpotlight.price').replace(/[^\d.]/g, '')) || 0" :symbol="t('data.tourSpotlight.price').replace(/[\d\s.,]/g, '')" :unit="t('data.tourSpotlight.perSeat')" size="lg" :animate="false" />
        <ul :class="styles.feats">
          <li v-for="k in FEATS" :key="k"><IconBase :icon="iconCheck" :size="16" /><Text :size="12" weight="medium" tone="secondary">{{ t(`data.tourSpotlight.${k}`) }}</Text></li>
        </ul>
        <FlatButton variant="primary" intent="neutral" size="xsm" pill :left-icon="false" :right-icon="false" :class="styles.pbtn">{{ t('data.tourSpotlight.startTrial') }}</FlatButton>
      </Card>
    </div>
  </div>
</template>
