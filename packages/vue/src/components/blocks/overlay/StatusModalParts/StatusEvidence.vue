<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { clsx } from 'clsx';
import IconTile from '../../../IconTile/IconTile.vue';
import Tag from '../../../Tag/Tag.vue';
import SegmentedProgress from '../../../SegmentedProgress/SegmentedProgress.vue';
import type { StatusEvidence as Evidence, StatusKey } from '@orvain/utils';
import type { IconTileIntent } from '../../../IconTile/IconTile.vue';
import { STATUS_ICON } from './icons';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';

/** Stakes look: the panel above the title that draws the fact the sentence is about. Internal. */
const props = defineProps<{ status: StatusKey; evidence: Evidence }>();

// The version rolls after the first paint.
const go = ref(false);
let a = 0;
let b = 0;
onMounted(() => {
  if (props.evidence.kind !== 'roll') return;
  a = requestAnimationFrame(() => {
    b = requestAnimationFrame(() => (go.value = true));
  });
});
onBeforeUnmount(() => {
  cancelAnimationFrame(a);
  cancelAnimationFrame(b);
});

/** Information is neutral: no brand colour in a notice. */
const TILE_INTENT: Record<StatusKey, IconTileIntent> = { error: 'error', warning: 'warning', success: 'success', info: 'neutral' };

const pct = (n: number, span: number) => `${(n / span) * 100}%`;
/** One segment per seat in use; the ones over the limit are failed. */
const seats = (used: number, limit: number) => Array.from({ length: used }, (_, i) => ({ key: String(i), status: i >= limit ? ('failed' as const) : ('done' as const) }));
</script>

<template>
  <div :class="styles.ev" :data-status="status">
    <div :class="styles.evTop">
      <IconTile :icon="STATUS_ICON[status]" appearance="tone" :intent="TILE_INTENT[status]" :size="32" shape="rounded" />
      <span :class="styles.evK">{{ evidence.label }}</span>
      <template v-if="evidence.kind === 'meter'">
        <span :class="styles.big">{{ evidence.used }}<small>/ {{ evidence.limit }}</small></span>
      </template>
      <template v-else-if="evidence.kind === 'chips'">
        <span :class="styles.big">{{ evidence.count }}<small>{{ evidence.unit }}</small></span>
      </template>
      <template v-else-if="evidence.kind === 'roll'">
        <span :class="styles.big" role="img" :aria-label="evidence.name">
          {{ evidence.prefix }}<span :class="clsx(styles.roll, go && styles.rollGo)" aria-hidden="true"><span><b>{{ evidence.from }}</b><b>{{ evidence.to }}</b></span></span>
        </span>
      </template>
      <template v-else>
        <span :class="styles.big">{{ evidence.value }}<small>{{ evidence.unit }}</small></span>
      </template>
    </div>

    <template v-if="evidence.kind === 'meter'">
      <SegmentedProgress
        :class="styles.meter"
        aria-hidden="true"
        :segments="seats(evidence.used, evidence.limit)"
      />
      <div :class="styles.mlbl">
        <span>{{ evidence.leftNote }}</span>
        <span :class="styles.mOver">{{ evidence.rightNote }}</span>
      </div>
    </template>
    <template v-else-if="evidence.kind === 'chips'">
      <div :class="styles.chips">
        <Tag v-for="c in evidence.chips" :key="c" size="sm">{{ c }}</Tag>
        <Tag size="sm" tone="neutral" :class="styles.chipMore">{{ evidence.more }}</Tag>
      </div>
    </template>
    <template v-else-if="evidence.kind === 'roll'">
      <div :class="styles.mlbl">
        <span>{{ evidence.leftNote }}</span>
        <span>{{ evidence.rightNote }}</span>
      </div>
    </template>
    <template v-else>
      <div :class="styles.tbar" role="img" :aria-label="evidence.name">
        <span v-for="p in [0.25, 0.5, 0.75]" :key="p" :class="styles.tk" :style="{ left: `${p * 100}%` }" />
        <span :class="styles.win" :style="{ left: pct(evidence.start, evidence.span), width: pct(evidence.length, evidence.span) }" />
      </div>
      <div :class="styles.tticks" aria-hidden="true">
        <span v-for="tick in evidence.ticks" :key="tick">{{ tick }}</span>
      </div>
    </template>
  </div>
</template>
