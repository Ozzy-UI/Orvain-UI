<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { AGENT_STATUS_GLYPHS, enGeneralAgent, roundedRectPath, type AgentStatus } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { statusWordKey } from './statusWords';
import SpinnerInline from '../Spinner/SpinnerInline.vue';
import styles from '@orvain/styles/components/StatusIcon/StatusIcon.module.css';

/** Where a task is: `pending`, `running`, `waiting` (needs you), `done`,
 *  `failed`, `paused`, `skipped`; or a finding's severity: `critical`,
 *  `warning` (should fix), `note`. */
export type StatusIconStatus = AgentStatus;
/** `icon` (16px), `badge` (15px, on a tile's corner) or `outline` (a ring
 *  around a tile that fills with `progress`). */
export type StatusIconAppearance = 'icon' | 'badge' | 'outline';

/**
 * StatusIcon — the small mark that says where a task is: a spinner while it
 * runs, a check that draws itself when it is done, a red cross, an amber "!"
 * when it needs you. As a `badge` it sits on a tile's corner; as an `outline`
 * it rings a tile (the default slot) and fills with the task's progress.
 */
export interface StatusIconProps {
  status: StatusIconStatus;
  /** Default `icon`. */
  appearance?: StatusIconAppearance;
  /** `outline` only: how far the task is, 0 to 1. The ring fills clockwise from 12 o'clock. */
  progress?: number;
  /** `outline` only: the wrapped tile's side in px. Default 30 (a `md` Logo tile). */
  tileSize?: number;
  /** `outline` only: the wrapped tile's corner radius in px. Default 9. */
  tileRadius?: number;
  /** Accessible name. Default the status word ("Running", "Needs you").
   *  An `outline` without a label is decorative (the row around it says the status). */
  label?: string;
}

const props = withDefaults(defineProps<StatusIconProps>(), {
  appearance: 'icon',
  tileSize: 30,
  tileRadius: 9,
});
defineSlots<{
  /** `outline`: the tile (a Logo tile or an AiMark star). */
  default?(): unknown;
}>();

const GAP = 4;
const t = useMessages(enGeneralAgent);
const word = computed(() => props.label ?? t(statusWordKey(props.status)));
const glyph = computed(() => AGENT_STATUS_GLYPHS[props.status]);
const side = computed(() => props.tileSize + GAP * 2);
const ringPath = computed(() => roundedRectPath(0.75, 0.75, side.value - 1.5, side.value - 1.5, props.tileRadius + GAP));
const clamped = computed(() => (props.progress == null ? null : Math.max(0, Math.min(1, props.progress))));
const fill = computed(() => clamped.value ?? (props.status === 'done' ? 1 : 0));
const corner = computed(() => ['done', 'failed', 'skipped', 'critical', 'warning', 'note'].includes(props.status));
const showsProgress = computed(() => clamped.value != null && props.status !== 'done' && props.status !== 'pending');
</script>

<template>
  <span
    v-if="appearance === 'outline'"
    :class="clsx(styles.root, styles.outline)"
    :data-status="status"
    data-appearance="outline"
    :data-progress="showsProgress ? '' : undefined"
  >
    <slot />
    <svg :class="styles.outlineSvg" :viewBox="`0 0 ${side} ${side}`" aria-hidden="true" focusable="false">
      <path :class="styles.outlineTrack" :d="ringPath" path-length="100" />
      <path :class="styles.outlineFill" :d="ringPath" path-length="100" :stroke-dashoffset="100 - fill * 100" />
    </svg>
    <span v-if="corner" :class="clsx(styles.root, styles.badge, styles.corner)" :data-status="status" data-si="corner">
      <svg :class="styles.svg" viewBox="0 0 16 16" aria-hidden="true" focusable="false" :data-base="glyph.base">
        <circle v-if="glyph.base === 'disc'" :class="styles.disc" cx="8" cy="8" r="8" />
        <circle v-else-if="glyph.base === 'ring'" :class="styles.ring" cx="8" cy="8" r="6.5" />
        <path v-for="(d, i) in glyph.strokes" :key="d" :class="clsx(styles.glyph, glyph.draw && i === 0 && styles.check)" :d="d" />
        <circle v-if="glyph.dot" :class="styles.glyphFill" :cx="glyph.dot[0]" :cy="glyph.dot[1]" :r="glyph.dot[2]" />
      </svg>
    </span>
    <span :class="styles.dot" data-si="dot" aria-hidden="true" />
    <span v-if="label" :class="styles.srOnly">{{ label }}</span>
  </span>
  <span
    v-else
    :class="clsx(styles.root, appearance === 'badge' && styles.badge)"
    :data-status="status"
    :data-appearance="appearance"
    role="img"
    :aria-label="word"
  >
    <!-- Running: the library Spinner (an arc on a track), filling the icon box. -->
    <SpinnerInline v-if="glyph.base === 'spinner'" type="arc" track :size="16" :class="styles.spinner" aria-hidden="true" />
    <svg v-else :class="styles.svg" viewBox="0 0 16 16" aria-hidden="true" focusable="false" :data-base="glyph.base">
      <circle v-if="glyph.base === 'disc'" :class="styles.disc" cx="8" cy="8" :r="appearance === 'badge' ? 8 : 7.25" />
      <circle v-else-if="glyph.base === 'ring'" :class="styles.ring" cx="8" cy="8" r="6.5" />
      <circle v-else-if="glyph.base === 'dashed'" :class="clsx(styles.ring, styles.dashed)" cx="8" cy="8" r="6.5" />
      <path v-for="(d, i) in glyph.strokes" :key="d" :class="clsx(styles.glyph, glyph.draw && i === 0 && styles.check)" :d="d" />
      <circle v-if="glyph.dot" :class="styles.glyphFill" :cx="glyph.dot[0]" :cy="glyph.dot[1]" :r="glyph.dot[2]" />
    </svg>
  </span>
</template>
