<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import FileTypeIcon, { type FileTypeIconType } from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { iconTimelineCheck } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import QuoteBlock from '../TimelineParts/QuoteBlock.vue';
import TimelineState from '../TimelineParts/TimelineState.vue';
import styles from '@orvain/styles/components/blocks/data/GroupedTimelineBlock/GroupedTimelineBlock.module.css';

/** `tooltip`: a plain title (with a sub-label, an action, a file line and body text). `caption`: a sentence of labels, body text and a quote. */
export type GroupedTimelineBlockContent = 'tooltip' | 'caption';
/** A piece of quoted text; `{ mention }` renders an @mention chip. */
export type TimelineQuotePart = string | { mention: string };

export interface GroupedTimelineBlockProps {
  /** Default `tooltip`. */
  content?: GroupedTimelineBlockContent;
  /** Primary label. The `labels` slot replaces the label row. */
  label?: string;
  /** Secondary label next to it. */
  subLabel?: string;
  /** File line text (tooltip). The file line shows when this is set. */
  fileLabel?: string;
  /** Green tick before the file icon. Default true. */
  checked?: boolean;
  /** File type icon. Default `PDF`; `null` hides it. */
  fileType?: FileTypeIconType | null;
  /** Body text. */
  description?: string;
  /** Quote under the labels (content `caption`): a QuoteBlock. */
  quote?: TimelineQuotePart[];
  /** Label of the action button (tooltip). The button renders when this is set. */
  actionLabel?: string;
  /** Shows the shared loading, empty or could-not-load box in place of the row. */
  state?: 'loading' | 'empty' | 'error';
  /** The grey Retry pill shows in the `error` state when this is set; emits `retry`. */
  retry?: boolean;
}

const props = withDefaults(defineProps<GroupedTimelineBlockProps>(), {
  content: 'tooltip',
  label: undefined,
  subLabel: undefined,
  fileLabel: undefined,
  checked: true,
  fileType: 'PDF',
  description: undefined,
  quote: undefined,
  actionLabel: undefined,
});

const emit = defineEmits<{
  /** Retry was pressed in the `error` state. */
  (e: 'retry'): void;
  /** The action button was activated. */
  (e: 'action', event: MouseEvent): void;
}>();

defineSlots<{
  /** Replaces the label row (e.g. a sentence of TimelineMessageLabel items). */
  labels?(): unknown;
  /** Overrides `label` with rich content. */
  label?(): unknown;
  /** Overrides `subLabel` with rich content. */
  subLabel?(): unknown;
  /** Overrides `fileLabel` with rich content. */
  fileLabel?(): unknown;
  /** Overrides `description` with rich content. */
  description?(): unknown;
}>();

const slots = useSlots();
const hasLabels = computed(
  () => !!slots.labels || !!slots.label || !!slots.subLabel || props.label != null || props.subLabel != null,
);
</script>

<!-- The content of one grouped-timeline row: plain text next to the node, no bubble. -->
<template>
  <TimelineState v-if="state" :state="state" :retry="retry" @retry="emit('retry')" />
  <div v-else :class="clsx(styles.root, content === 'caption' && styles.caption)">
    <template v-if="content === 'caption'">
      <div v-if="hasLabels" :class="styles.labels">
        <slot name="labels">
          <span v-if="label != null || $slots.label" :class="styles.label"><slot name="label">{{ label }}</slot></span>
          <span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
        </slot>
      </div>
      <p v-if="description != null || $slots.description" :class="styles.description"><slot name="description">{{ description }}</slot></p>
      <QuoteBlock v-if="quote?.length" :parts="quote" />
    </template>

    <template v-else>
      <div :class="styles.header">
        <div :class="styles.labels">
          <slot name="labels">
            <span v-if="label != null || $slots.label" :class="styles.label"><slot name="label">{{ label }}</slot></span>
            <span v-if="subLabel != null || $slots.subLabel" :class="styles.subLabel"><slot name="subLabel">{{ subLabel }}</slot></span>
          </slot>
        </div>
        <FlatButton
          v-if="actionLabel"
          pill
          variant="secondary"
          intent="neutral"
          size="sm"
          :left-icon="false"
          :right-icon="false"
          @click="emit('action', $event)"
        >
          {{ actionLabel }}
        </FlatButton>
      </div>
      <div v-if="fileLabel != null || $slots.fileLabel" :class="styles.fileLayer">
        <IconBase v-if="checked" :icon="iconTimelineCheck" :size="16" :class="styles.check" aria-hidden="true" />
        <FileTypeIcon v-if="fileType" :type="fileType" :size="18" :class="styles.fileIcon" />
        <span :class="styles.fileLabel"><slot name="fileLabel">{{ fileLabel }}</slot></span>
      </div>
      <p v-if="description != null || $slots.description" :class="styles.description"><slot name="description">{{ description }}</slot></p>
    </template>
  </div>
</template>
