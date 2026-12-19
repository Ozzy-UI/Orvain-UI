<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { enGeneralAgent, roundedRectPath, statusWordKey, type AgentStatus } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import StatusGlyph from './StatusGlyph.vue';
import styles from '@orvain/styles/components/StatusIcon/StatusIcon.module.css';

/** Where a task is: `pending`, `running`, `waiting` (needs you), `done`,
 *  `failed`, `paused`, `skipped`; or a finding's severity: `critical`,
 *  `warning` (should fix), `note`. */
export type StatusIconStatus = AgentStatus;
/** `icon`, `badge` (on a tile's corner) or `outline` (a ring around a tile
 *  that shows `progress`). */
export type StatusIconAppearance = 'icon' | 'badge' | 'outline';

/**
 * StatusIcon — the small mark that says where a task is: a spinner while it
 * runs, a check that draws itself when it is done, a red cross, an amber "!"
 * when it needs you. As a `badge` it sits on a tile's corner; as an `outline`
 * it rings a tile (the default slot) and shows the task's progress.
 */
export interface StatusIconProps {
  status: StatusIconStatus;
  /** Default `icon`. */
  appearance?: StatusIconAppearance;
  /** `outline` only: how far the task is, 0 to 1. The ring shows it clockwise from 12 o'clock; it does not sweep. */
  progress?: number;
  /** `outline` only: the wrapped tile's side in px. Default 30 (a `md` Logo tile). */
  tileSize?: number;
  /** `outline` only: the wrapped tile's corner radius in px. Default 9. */
  tileRadius?: number;
  /** Accessible name of an `icon` or `badge`. Default the status word ("Running", "Needs you").
   *  An `outline` is decorative: the row around it says the status. */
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
      <path :class="styles.outlineTrack" :d="ringPath" pathLength="100" />
      <path :class="styles.outlineFill" :d="ringPath" pathLength="100" :stroke-dashoffset="100 - fill * 100" />
    </svg>
    <span v-if="corner" :class="clsx(styles.root, styles.badge, styles.corner)" :data-status="status" data-si="corner">
      <StatusGlyph :status="status" badge />
    </span>
    <span :class="styles.dot" data-si="dot" aria-hidden="true" />
  </span>
  <span
    v-else
    :class="clsx(styles.root, appearance === 'badge' && styles.badge)"
    :data-status="status"
    :data-appearance="appearance"
    role="img"
    :aria-label="word"
  >
    <StatusGlyph :status="status" :badge="appearance === 'badge'" />
  </span>
</template>
