<script setup lang="ts">
/**
 * Sparkline `type="string"`: one string tied between two voices, a knot at
 * each end. Each voice shakes it hardest near its own end and calms toward
 * the listener; when both speak its middle turns warm. At rest a still dotted
 * hairline. Levels ease in and out; with reduced motion it holds one shape.
 */
import { onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { SPARK_STRING_STRANDS, prefersReducedMotion, sparkStringPath } from '@orvain/utils';
import styles from '@orvain/styles/components/Sparkline/Sparkline.module.css';

export interface SparklineStringProps {
  /** The voice at the start (left), 0–1. */
  start: number;
  /** The voice at the end (right), 0–1. */
  end: number;
}

const props = defineProps<SparklineStringProps>();
const uid = (useId() ?? 'spark').replace(/:/g, '');
const box = ref<HTMLSpanElement | null>(null);
const amp = { start: 0, end: 0 };
let raf = 0;

const run = () => {
  cancelAnimationFrame(raf);
  const el = box.value;
  if (!el) return;
  const still = prefersReducedMotion();
  const groups = { start: el.querySelector<SVGGElement>('g[data-side="start"]'), end: el.querySelector<SVGGElement>('g[data-side="end"]') };
  const draw = () => {
    const time = performance.now() / 1000;
    const f = still ? 1 : 0.14;
    amp.start += (props.start - amp.start) * f;
    amp.end += (props.end - amp.end) * f;
    el.toggleAttribute('data-on-start', amp.start > 0.02);
    el.toggleAttribute('data-on-end', amp.end > 0.02);
    el.toggleAttribute('data-both', props.start > 0 && props.end > 0);
    for (const side of ['start', 'end'] as const) {
      const g = groups[side];
      if (!g) continue;
      g.style.opacity = Math.min(1, amp[side] * 10).toFixed(2);
      g.querySelectorAll('path').forEach((p, k) => p.setAttribute('d', sparkStringPath(amp[side], side, time, k, still)));
    }
    const settled = Math.abs(amp.start - props.start) < 0.004 && Math.abs(amp.end - props.end) < 0.004;
    if (still || (settled && props.start === 0 && props.end === 0)) return;
    raf = requestAnimationFrame(draw);
  };
  draw();
};
onMounted(run);
watch(() => [props.start, props.end], run);
onBeforeUnmount(() => cancelAnimationFrame(raf));
</script>

<template>
  <span ref="box" :class="styles.string">
    <svg viewBox="0 0 400 56" preserveAspectRatio="none">
      <defs>
        <linearGradient :id="`${uid}s`" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0" data-side="start">
          <stop offset="0" data-stop="near" />
          <stop offset="0.5" data-stop="mid" />
          <stop offset="1" data-stop="far" />
        </linearGradient>
        <linearGradient :id="`${uid}e`" gradientUnits="userSpaceOnUse" x1="400" y1="0" x2="0" y2="0" data-side="end">
          <stop offset="0" data-stop="near" />
          <stop offset="0.5" data-stop="mid" />
          <stop offset="1" data-stop="far" />
        </linearGradient>
      </defs>
      <path :class="styles.stringRest" d="M0 28H400" />
      <g data-side="start" :stroke="`url(#${uid}s)`" style="opacity: 0">
        <path v-for="(_, k) in SPARK_STRING_STRANDS" :key="k" :data-strand="k" d="M0 28H400" />
      </g>
      <g data-side="end" :stroke="`url(#${uid}e)`" style="opacity: 0">
        <path v-for="(_, k) in SPARK_STRING_STRANDS" :key="k" :data-strand="k" d="M0 28H400" />
      </g>
    </svg>
    <i :class="styles.knot" data-side="start" />
    <i :class="styles.knot" data-side="end" />
  </span>
</template>
