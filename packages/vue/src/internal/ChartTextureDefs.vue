<script setup lang="ts">
import { computed } from 'vue';
import { chartConstants, type ChartTexture } from '@orvain/utils';
import tex from '@orvain/styles/internal/ChartTexture.module.css';

/**
 * The SVG twin of `ChartTexture.module.css`: one `<pattern>` (hatch) or
 * `<linearGradient>` for a `texture`, painted from the same tokens and
 * `--chart-*` custom properties. Render it inside the mark's `<defs>`.
 */
const props = defineProps<{
  /** Id the mark references with `fill="url(#id)"`. */
  id: string;
  /** `hatch` or `gradient`; the other textures are CSS-only (`ChartTexture.module.css`) and draw nothing here. */
  texture: ChartTexture;
  /** Hatch line angle in degrees, read like a CSS gradient angle (default: the token value). */
  angle?: number;
  /** Hatch line thickness in user units (default: the token value). */
  line?: number;
  /** Hatch line spacing in user units (default: the token value). */
  pitch?: number;
  /** Gradient stop colours (CSS colours, may be `var(...)`); default the series colour at the token opacities. */
  from?: string;
  to?: string;
}>();

/* Geometry: the one texture registry of the chart engine (utils charts/constants), mirrored from chart.json. */
const HATCH = chartConstants.TEXTURES.hatch;

const hatch = computed(() => ({
  pitch: props.pitch ?? HATCH.pitch,
  line: props.line ?? HATCH.line,
  rotate: `rotate(${(props.angle ?? HATCH.angle) - 90})`,
}));
</script>

<template>
  <pattern
    v-if="texture === 'hatch'"
    :id="id"
    :width="hatch.pitch"
    :height="hatch.pitch"
    patternUnits="userSpaceOnUse"
    :patternTransform="hatch.rotate"
  >
    <rect :class="tex.svgHatch" :width="hatch.line" :height="hatch.pitch" />
  </pattern>
  <linearGradient v-else-if="texture === 'gradient'" :id="id" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" :class="tex.svgFrom" :style="from ? { stopColor: from, stopOpacity: 1 } : undefined" />
    <stop offset="1" :class="tex.svgTo" :style="to ? { stopColor: to, stopOpacity: 1 } : undefined" />
  </linearGradient>
</template>
