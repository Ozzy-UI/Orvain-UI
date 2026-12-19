<script setup lang="ts">
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import TimelineIconWithLine from '../TimelineIconWithLine/TimelineIconWithLine.vue';
import type { TimelineProgressState } from '../TimelineConnectorLine/TimelineConnectorLine.vue';
import TimeStamp from './TimeStamp.vue';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/TimelineRow.module.css';

export interface TimelineRowProps {
  /** The state of the node: `active` is the current step, `success` a done one, `default` one that waits. Default `default`. */
  state?: TimelineProgressState;
  /** The glyph in the node. Without one the node is empty (the current node draws a small mark). */
  icon?: IconSource;
  /** The time column before the node, drawn as a TimeStamp (or use the `time` slot). */
  time?: string;
  /** The last row: the rail ends at its node. */
  last?: boolean;
  /** The rail below this row leads to something that has not happened yet, so it is dashed. */
  futureRail?: boolean;
  /** For a row that opens something (the content shows more): sets `aria-expanded`. Only meaningful when `interactive`. */
  expanded?: boolean;
  /** Spoken status of the node. */
  statusLabel?: string;
  /** Where the trailing slot sits: `hug` right after the content (default), `end` on the row's far edge, so the
   *  trailing items of every row line up in one column (times down a rail). */
  trailingAt?: 'hug' | 'end';
  /** Makes the row interactive: it gets hover, focus-visible, `role="button"`, Enter / Space and a `click` event. */
  interactive?: boolean;
}

const props = withDefaults(defineProps<TimelineRowProps>(), {
  state: 'default',
  icon: undefined,
  time: undefined,
  last: false,
  futureRail: false,
  expanded: undefined,
  statusLabel: undefined,
  trailingAt: 'hug',
  interactive: false,
});

const emit = defineEmits<{
  /** The interactive row was activated (click, Enter or Space). */
  (e: 'click'): void;
}>();

defineSlots<{
  /** The main content. */
  default?: () => unknown;
  /** A custom time column (replaces the `time` prop). */
  time?: () => unknown;
  /** Content at the end of the row (a badge, an action). */
  trailing?: () => unknown;
}>();

function onKeydown(event: KeyboardEvent) {
  if (!props.interactive || event.target !== event.currentTarget) return;
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    emit('click');
  }
}
</script>

<!-- One row of a timeline: an optional time column, the node on the grey rail, the content and a trailing slot.
     Built on TimelineIconWithLine, so the node and rail look is the shared one. The row is only highlighted on hover
     when it is interactive; the current row is marked with the softer surface. -->
<!-- role="button", the tab stop and the key handler are set together when the row is interactive. -->
<!-- eslint-disable vuejs-accessibility/no-static-element-interactions -->
<template>
  <div
    :data-state="state"
    :data-interactive="interactive || undefined"
    :aria-current="state === 'active' ? 'step' : undefined"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    :aria-expanded="interactive ? expanded : undefined"
    :class="clsx(styles.root)"
    @click="interactive && emit('click')"
    @keydown="onKeydown"
  >
    <div v-if="$slots.time || time != null" :class="styles.time">
      <slot name="time"><TimeStamp>{{ time }}</TimeStamp></slot>
    </div>
    <TimelineIconWithLine
      :class="styles.node"
      :state="state"
      :lines="last ? 'none' : 'bottom'"
      :bottom-look="futureRail ? 'dashed' : 'solid'"
      :icon="icon"
      :status-label="statusLabel"
    />
    <div :class="clsx(styles.content, $slots.trailing && props.trailingAt === 'hug' && styles.hug)"><slot /></div>
    <div v-if="$slots.trailing" :class="styles.trailing"><slot name="trailing" /></div>
  </div>
</template>
