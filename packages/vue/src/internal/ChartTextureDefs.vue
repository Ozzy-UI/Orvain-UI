<script setup lang="ts">
import { computed } from 'vue';
import type { ChartTexture } from '@orvain/utils';
import tex from '@orvain/styles/internal/ChartTexture.module.css';

/**
 * The SVG twin of `ChartTexture.module.css`: one `<pattern>` or
 * `<linearGradient>` for a `texture`, painted from the same tokens and
 * `--chart-*` custom properties. Render it inside the mark's `<defs>`.
 */
const props = defineProps<{
  /** Id the mark references with `fill="url(#id)"`. */
  id: string;
  /** `hatch`, `stripes`, `dots` or `gradient`; `solid` draws nothing. */
  texture: ChartTexture;
  /** Line angle in degrees, read like a CSS gradient angle (default: the token value). */
  angle?: number;
  /** Line thickness in user units (default: the token value). */
  line?: number;
  /** Line spacing in user units (default: the token value). */
  pitch?: number;
  /** Gradient stop colours (CSS colours, may be `var(...)`); default the series colour at the token opacities. */
  from?: string;
  to?: string;
}>();

/* Token defaults (packages/tokens/src/chart.json): attributes can't read CSS. */
const HATCH = { angle: 45, line: 7.4, pitch: 12.5 };
const STRIPES = { angle: 135, line: 2, pitch: 6 };
const DOTS = { size: 3, gap: 3 };

const lined = computed(() => {
  const g = props.texture === 'hatch' ? HATCH : STRIPES;
  const p = props.pitch ?? g.pitch;
  return { pitch: p, line: props.line ?? g.line, rotate: `rotate(${(props.angle ?? g.angle) - 90})` };
});
const dots = computed(() => {
  const p = props.pitch ?? DOTS.size + DOTS.gap;
  return { pitch: p, r: (props.line ?? DOTS.size) / 2 };
});
</script>

<template>
  <pattern
    v-if="texture === 'hatch' || texture === 'stripes'"
    :id="id"
    :width="lined.pitch"
    :height="lined.pitch"
    patternUnits="userSpaceOnUse"
    :patternTransform="lined.rotate"
  >
    <rect v-if="texture === 'hatch'" :class="tex.svgHatch" :width="lined.line" :height="lined.pitch" />
    <template v-else>
      <rect :class="tex.svgBase" :width="lined.pitch" :height="lined.pitch" />
      <rect :class="tex.svgInk" :width="lined.line" :height="lined.pitch" />
    </template>
  </pattern>
  <pattern
    v-else-if="texture === 'dots'"
    :id="id"
    :width="dots.pitch"
    :height="dots.pitch"
    patternUnits="userSpaceOnUse"
  >
    <rect :class="tex.svgBase" :width="dots.pitch" :height="dots.pitch" />
    <circle :class="tex.svgInk" :cx="dots.pitch / 2" :cy="dots.pitch / 2" :r="dots.r" />
  </pattern>
  <linearGradient v-else-if="texture === 'gradient'" :id="id" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" :class="tex.svgFrom" :style="from ? { stopColor: from, stopOpacity: 1 } : undefined" />
    <stop offset="1" :class="tex.svgTo" :style="to ? { stopColor: to, stopOpacity: 1 } : undefined" />
  </linearGradient>
</template>
