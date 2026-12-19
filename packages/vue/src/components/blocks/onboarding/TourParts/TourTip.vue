<script setup lang="ts">
import { ref } from 'vue';
import { KbdKey } from '../../../KbdKey';
import Tooltip from '../../../Tooltip/Tooltip.vue';
import { tooltipFloatingOptions, tooltipPlacementFor, tooltipTailOptions } from '../../../Tooltip/tooltipPlacement';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { tourParts } from './styles';
import type { TourTipState } from './useTourTip';

/**
 * The hover tip of the tour blocks: the library Tooltip (with the shortcut as a KbdKey) hung from the control
 * by useFloating, which flips and shifts it inside the viewport. Hidden from assistive tech (the control has its
 * own name).
 */
const props = defineProps<{ tip: TourTipState | null }>();
const GAP = 4;
const PAD = 8;
const px = (cs: CSSStyleDeclaration, n: string) => parseFloat(cs.getPropertyValue(n)) || 0;
const bubble = ref<unknown>(null);
const base = () => (props.tip?.side === 'right' ? 'left' : 'bottom-center');
const { layout } = useFloating({
  open: () => !!props.tip,
  anchor: () => props.tip?.target ?? null,
  floating: () => bubble.value as { $el?: unknown } | null,
  options: () => tooltipFloatingOptions(base(), { gap: GAP, padding: PAD }),
  measure: (el) => {
    const cs = getComputedStyle(el);
    return tooltipTailOptions({ tail: true, tailWidth: px(cs, '--tt-tail-w'), tailHeight: px(cs, '--tt-tail-h'), tailOffset: px(cs, '--tt-tail-offset'), gap: GAP });
  },
});
</script>

<template>
  <Tooltip
    v-if="tip"
    :ref="(c: unknown) => (bubble = c)"
    data-tourtip=""
    :placement="layout ? tooltipPlacementFor(layout.side, layout.align) : base()"
    :class="[floatingClass, tourParts.tip]"
    aria-hidden="true"
  >
    {{ tip.text }}
    <template v-if="tip.kc" #shortcut><KbdKey size="xs" :label="tip.kc" /></template>
  </Tooltip>
</template>
