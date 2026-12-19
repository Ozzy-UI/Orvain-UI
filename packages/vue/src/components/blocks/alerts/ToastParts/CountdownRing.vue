<script setup lang="ts">
import { computed } from 'vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';
import { PILL, type PillStatus } from './pill';

/** The countdown ring: a full Progress Ring a block runs down through `--c` / `--p` / `--f`; with a status, the case's disc sits inside. */
const props = withDefaults(
  defineProps<{
    /** The pill toasts: a solid disc in the case's colour, its mark inside, the ring running round it (32px box, radius 15). */
    status?: PillStatus | undefined;
    /** Box in px when there is no status: the alert's × ring draws 32 (radius 15). */
    size?: number;
    radius?: number;
    /** A class for the ring's svg. */
    className?: string | undefined;
  }>(),
  { status: undefined, size: 32, radius: 15, className: undefined },
);
const p = computed(() => (props.status ? PILL[props.status] : null));
</script>

<template>
  <ProgressRing v-if="!status" :class="className" :value="1" :max="1" :size="size" :radius="radius" />
  <template v-else-if="p">
    <ProgressRing v-if="status !== 'busy'" :class="className" :value="1" :max="1" :size="32" :radius="15" :style="{ '--c': p.ring }" />
    <IconTile v-if="p.icon" appearance="solid" :intent="p.intent" :size="24" :icon-size="16" :icon="p.icon" />
    <IconTile v-else appearance="solid" :intent="p.intent" :size="24">
      <SpinnerInline type="line" :size="14" aria-hidden="true" />
    </IconTile>
  </template>
</template>
