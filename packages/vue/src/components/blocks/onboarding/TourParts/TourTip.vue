<script lang="ts">
/** A tip the family's engine placed: the words, the shortcut, where it sits and whether it has faded in. */
export interface TourTipState {
  text: string;
  /** The shortcut shown after the words. */
  kc?: string | undefined;
  x: number;
  y: number;
  on: boolean;
}
</script>

<script setup lang="ts">
import { KbdKey } from '../../../KbdKey';
import Tooltip from '../../../Tooltip/Tooltip.vue';
import { tourParts } from './styles';

/**
 * The hover tip of the tour blocks: the base Tooltip with the shortcut inside, at the place the family's engine
 * worked out. Hidden from assistive tech (the control has its own name). Shared by the three tour families.
 */
defineProps<{ tip: TourTipState | null }>();
</script>

<template>
  <Tooltip v-if="tip" data-tourtip="" :tail="false" :class="[tourParts.tip, tip.on && tourParts.tipOn]" :style="{ left: `${tip.x}px`, top: `${tip.y}px` }" aria-hidden="true">
    {{ tip.text }}
    <template v-if="tip.kc" #shortcut><KbdKey size="xs" :label="tip.kc" :class="tourParts.tipKey" /></template>
  </Tooltip>
</template>
