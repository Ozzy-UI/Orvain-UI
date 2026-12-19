<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { AGENT_STATUS_GLYPHS, type AgentStatus } from '@orvain/utils';
import SpinnerInline from '../Spinner/SpinnerInline.vue';
import styles from '@orvain/styles/components/StatusIcon/StatusIcon.module.css';

/** The disc, ring or spinner of a StatusIcon with its glyph: one drawing for the icon, the badge and the outline's corner. */
const props = defineProps<{ status: AgentStatus; badge?: boolean }>();
const glyph = computed(() => AGENT_STATUS_GLYPHS[props.status]);
</script>

<template>
  <!-- Running: the library Spinner (an arc on a track), filling the icon box. -->
  <SpinnerInline v-if="glyph.base === 'spinner'" type="arc" track :size="16" :class="styles.spinner" aria-hidden="true" />
  <svg v-else :class="clsx(styles.svg, glyph.draw && styles.success)" viewBox="0 0 16 16" aria-hidden="true" focusable="false" :data-base="glyph.base">
    <circle v-if="glyph.base === 'disc'" :class="styles.disc" cx="8" cy="8" :r="badge ? 8 : 7.25" />
    <circle v-else-if="glyph.base === 'ring'" :class="styles.ring" cx="8" cy="8" r="6.5" />
    <circle v-else-if="glyph.base === 'dashed'" :class="clsx(styles.ring, styles.dashed)" cx="8" cy="8" r="6.5" />
    <path v-for="(d, i) in glyph.strokes" :key="d" :class="clsx(styles.glyph, glyph.draw && i === 0 && styles.check)" :d="d" />
    <circle v-if="glyph.dot" :class="styles.glyphFill" :cx="glyph.dot[0]" :cy="glyph.dot[1]" :r="glyph.dot[2]" />
  </svg>
</template>
