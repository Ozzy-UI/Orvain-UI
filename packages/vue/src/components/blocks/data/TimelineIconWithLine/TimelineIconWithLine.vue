<script setup lang="ts">
import { clsx } from 'clsx';
import { iconTimelineCar } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import TimelineConnectorLine, { type TimelineProgressState } from '../TimelineConnectorLine/TimelineConnectorLine.vue';
import TimelineStatusIcon, { type TimelineStatusIconState } from '../TimelineStatusIcon/TimelineStatusIcon.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineIconWithLine/TimelineIconWithLine.module.css';

/** Figma "Lines": connectors above and below (`both`) or only below (`bottom`, first item).
 *  `top` and `none` end a timeline (last item), with and without the line above. */
export type TimelineIconWithLineLines = 'both' | 'bottom' | 'top' | 'none';
/** Figma "Style": `v1` lines touch the circle, `v2` leaves a 4px gap. */
export type TimelineIconWithLineVersion = 'v1' | 'v2';

export interface TimelineIconWithLineProps {
  /** Figma "State". Default `default`. */
  state?: TimelineProgressState;
  /** Figma "Lines". Default `both`. */
  lines?: TimelineIconWithLineLines;
  /** Figma "Style". Default `v1`. */
  version?: TimelineIconWithLineVersion;
  /** Swap icon. Default the Figma car glyph. */
  icon?: IconSource;
  /** Spoken status; when set the circle gets `role="img"` with this name. */
  statusLabel?: string;
}

withDefaults(defineProps<TimelineIconWithLineProps>(), {
  state: 'default',
  lines: 'both',
  version: 'v1',
  icon: () => iconTimelineCar,
  statusLabel: undefined,
});

const ICON_STATE: Record<TimelineProgressState, TimelineStatusIconState> = {
  default: 'default',
  active: 'active',
  'in-progress': 'in-progress',
  error: 'error',
  success: 'success',
  disabled: 'cancelled',
};
</script>

<!-- Figma "Combined Timeline Icon [1.0]" (7237:3512). -->
<template>
  <span :class="clsx(styles.root, styles[version])">
    <TimelineConnectorLine
      v-if="lines === 'both' || lines === 'top'"
      :state="state"
      :class="clsx(styles.bar, styles.barTop)"
    />
    <TimelineStatusIcon
      :class="styles.circle"
      appearance="border"
      :state="ICON_STATE[state]"
      :icon="icon"
      :status-label="statusLabel"
    />
    <!-- `top` keeps an invisible lower half so the circle stays centred. -->
    <TimelineConnectorLine
      v-if="lines !== 'none'"
      :state="state"
      :class="clsx(styles.bar, styles.barBottom, lines === 'top' && styles.barHidden)"
    />
  </span>
</template>
